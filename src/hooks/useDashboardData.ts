import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Nutzer, Ferienportale, Suchanfragen, Ferienangebote, Favoriten } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { t } from '@/i18n';

/** Dashboard data + the OPTIMISTIC-WRITE API.
 *
 *  The per-entity setters (`set<Entity>`) are exported for exactly one job:
 *  optimistic updates on drag writes (onEventDrop / onEventResize /
 *  onCardMove). Call the setter FIRST — the bar/card lands instantly — then
 *  fire the PATCH in the background and call `fetchAll()` ONLY in the catch.
 *  Never await the PATCH before updating state (the UI freezes for the full
 *  round-trip on every drag) and never refetch after a successful write.
 *  There is no other mechanism (no `__optimistic`, no `mutate`).
 */
/** Entities this hook can load — the same keys the journey layer uses. */
export type DashboardEntity = 'nutzer' | 'ferienportale' | 'suchanfragen' | 'ferienangebote' | 'favoriten';

export interface DashboardDataOptions {
  /** Entities this page does NOT need (picked through useRecordSearch instead).
   *  Every flow page mounts this hook on its own route, so without `omit` a
   *  page that searches 3.000 guests server-side would still pull all 3.000
   *  through the side door. */
  omit?: DashboardEntity[];
}

export function useDashboardData(options: DashboardDataOptions = {}) {
  // A string key, not the array: an inline `omit={['gaeste']}` is a new array
  // on every render and would restart the fetch forever.
  const omitKey = (options.omit ?? []).slice().sort().join('|');
  const [nutzer, setNutzer] = useState<Nutzer[]>([]);
  const [ferienportale, setFerienportale] = useState<Ferienportale[]>([]);
  const [suchanfragen, setSuchanfragen] = useState<Suchanfragen[]>([]);
  const [ferienangebote, setFerienangebote] = useState<Ferienangebote[]>([]);
  const [favoriten, setFavoriten] = useState<Favoriten[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  /** Lists the signed-in user may not read (403 on the platform). They load as
   *  empty and the rest of the page loads normally — one forbidden list used to
   *  empty the whole dashboard (05.10.2026). Hide a block whose list is here. */
  const [forbidden, setForbidden] = useState<DashboardEntity[]>([]);

  // Every list on its own: a 403 is „not yours“, any other failure is an error.
  const settle = useCallback((settled: PromiseSettledResult<unknown>[]) => {
    const denied: DashboardEntity[] = [];
    let failure: unknown = null;
    // null = this list failed for another reason: its current data stays
    const pick = <T,>(i: number, key: DashboardEntity): T[] | null => {
      const s = settled[i];
      if (s.status === 'fulfilled') return s.value as T[];
      if ((s.reason as { status?: number } | null)?.status === 403) { denied.push(key); return []; }
      failure = failure ?? s.reason;
      return null;
    };
    { const rows = pick<Nutzer>(0, 'nutzer'); if (rows) setNutzer(rows); }
    { const rows = pick<Ferienportale>(1, 'ferienportale'); if (rows) setFerienportale(rows); }
    { const rows = pick<Suchanfragen>(2, 'suchanfragen'); if (rows) setSuchanfragen(rows); }
    { const rows = pick<Ferienangebote>(3, 'ferienangebote'); if (rows) setFerienangebote(rows); }
    { const rows = pick<Favoriten>(4, 'favoriten'); if (rows) setFavoriten(rows); }
    setForbidden(prev => (prev.join('|') === denied.join('|') ? prev : denied));
    return failure;
  }, []);

  const fetchAll = useCallback(async () => {
    setError(null);
    const omit = new Set(omitKey ? omitKey.split('|') : []);
    try {
      const failure = settle(await Promise.allSettled([
        omit.has('nutzer') ? Promise.resolve([] as Nutzer[]) : LivingAppsService.getNutzer(),
        omit.has('ferienportale') ? Promise.resolve([] as Ferienportale[]) : LivingAppsService.getFerienportale(),
        omit.has('suchanfragen') ? Promise.resolve([] as Suchanfragen[]) : LivingAppsService.getSuchanfragen(),
        omit.has('ferienangebote') ? Promise.resolve([] as Ferienangebote[]) : LivingAppsService.getFerienangebote(),
        omit.has('favoriten') ? Promise.resolve([] as Favoriten[]) : LivingAppsService.getFavoriten(),
      ]));
      if (failure) throw failure;
    } catch (err) {
      setError(err instanceof Error ? err : new Error(t('data_load_failed')));
    } finally {
      setLoading(false);
    }
  }, [omitKey, settle]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    const omit = new Set(omitKey ? omitKey.split('|') : []);
    async function silentRefresh() {
      try {
        // a failed list keeps its stale data out of the way: settle() only
        // replaces what loaded or was refused
        settle(await Promise.allSettled([
          omit.has('nutzer') ? Promise.resolve([] as Nutzer[]) : LivingAppsService.getNutzer(),
          omit.has('ferienportale') ? Promise.resolve([] as Ferienportale[]) : LivingAppsService.getFerienportale(),
          omit.has('suchanfragen') ? Promise.resolve([] as Suchanfragen[]) : LivingAppsService.getSuchanfragen(),
          omit.has('ferienangebote') ? Promise.resolve([] as Ferienangebote[]) : LivingAppsService.getFerienangebote(),
          omit.has('favoriten') ? Promise.resolve([] as Favoriten[]) : LivingAppsService.getFavoriten(),
        ]));
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    // assistant:data-changed comes from the assistant (<la-klar-assistant>)
    // after every mutation. The element additionally fires the legacy
    // dashboard-refresh event for OLD deployed bundles — do NOT subscribe to
    // both here, or every mutation fetches twice.
    window.addEventListener('assistant:data-changed', handleRefresh);
    return () => window.removeEventListener('assistant:data-changed', handleRefresh);
  }, [omitKey, settle]);

  const nutzerMap = useMemo(() => {
    const m = new Map<string, Nutzer>();
    nutzer.forEach(r => m.set(r.record_id, r));
    return m;
  }, [nutzer]);

  const ferienportaleMap = useMemo(() => {
    const m = new Map<string, Ferienportale>();
    ferienportale.forEach(r => m.set(r.record_id, r));
    return m;
  }, [ferienportale]);

  const suchanfragenMap = useMemo(() => {
    const m = new Map<string, Suchanfragen>();
    suchanfragen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [suchanfragen]);

  const ferienangeboteMap = useMemo(() => {
    const m = new Map<string, Ferienangebote>();
    ferienangebote.forEach(r => m.set(r.record_id, r));
    return m;
  }, [ferienangebote]);

  return { nutzer, setNutzer, ferienportale, setFerienportale, suchanfragen, setSuchanfragen, ferienangebote, setFerienangebote, favoriten, setFavoriten, loading, error, fetchAll, forbidden, nutzerMap, ferienportaleMap, suchanfragenMap, ferienangeboteMap };
}

/** The hook's return — the `data` prop of DashboardOverview in the Ready-Wrapper form. */
export type DashboardData = ReturnType<typeof useDashboardData>;