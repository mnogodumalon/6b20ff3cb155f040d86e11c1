/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'nutzer'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.nutzer.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.nutzer.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.nutzer.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.nutzer              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   nutzer: vorname, nachname, email  ·  ← suchanfragen (list + contextual +) · ← favoriten (list + contextual +)
 *   ferienportale: portalname, webadresse, portaltyp, anbindung, aktiv  ·  ← suchanfragen (list + contextual +) · ← ferienangebote (list + contextual +)
 *   suchanfragen: nutzer, suchart, portal, zeitraum_von, zeitraum_bis, reisetage, budget, anzahl_personen, …  ·  → nutzer · → ferienportale · ← ferienangebote (list + contextual +)
 *   ferienangebote: suchanfrage, portal, titel, gesamtpreis, preis_pro_person, angebotslink, bewertung, bild, …  ·  → suchanfragen · → ferienportale · ← favoriten (list + contextual +)
 *   favoriten: nutzer, angebot, notiz, versandstatus, versanddatum  ·  → nutzer · → ferienangebote
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Nutzer, Ferienportale, Suchanfragen, Ferienangebote, Favoriten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichSuchanfragen, enrichFerienangebote, enrichFavoriten } from '@/lib/enrich';
import type { EnrichedSuchanfragen, EnrichedFerienangebote, EnrichedFavoriten } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { NutzerDialog, type NutzerDialogDefaults } from '@/components/dialogs/NutzerDialog';
import { NutzerDetails } from '@/components/details/NutzerDetails';
import { FerienportaleDialog, type FerienportaleDialogDefaults } from '@/components/dialogs/FerienportaleDialog';
import { FerienportaleDetails } from '@/components/details/FerienportaleDetails';
import { SuchanfragenDialog, type SuchanfragenDialogDefaults } from '@/components/dialogs/SuchanfragenDialog';
import { SuchanfragenDetails } from '@/components/details/SuchanfragenDetails';
import { FerienangeboteDialog, type FerienangeboteDialogDefaults } from '@/components/dialogs/FerienangeboteDialog';
import { FerienangeboteDetails } from '@/components/details/FerienangeboteDetails';
import { FavoritenDialog, type FavoritenDialogDefaults } from '@/components/dialogs/FavoritenDialog';
import { FavoritenDetails } from '@/components/details/FavoritenDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf, displayPart } from '@/lib/journey/rules';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'nutzer'; record: Nutzer }
  | { type: 'ferienportale'; record: Ferienportale }
  | { type: 'suchanfragen'; record: EnrichedSuchanfragen }
  | { type: 'ferienangebote'; record: EnrichedFerienangebote }
  | { type: 'favoriten'; record: EnrichedFavoriten };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  nutzer: EntityCrudApi<Nutzer, NutzerDialogDefaults>;
  ferienportale: EntityCrudApi<Ferienportale, FerienportaleDialogDefaults>;
  suchanfragen: EntityCrudApi<Suchanfragen, SuchanfragenDialogDefaults>;
  ferienangebote: EntityCrudApi<Ferienangebote, FerienangeboteDialogDefaults>;
  favoriten: EntityCrudApi<Favoriten, FavoritenDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { nutzer: Nutzer[]; ferienportale: Ferienportale[]; suchanfragen: EnrichedSuchanfragen[]; ferienangebote: EnrichedFerienangebote[]; favoriten: EnrichedFavoriten[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [nutzerDialog, setNutzerDialog] = useState<{ defaults?: NutzerDialogDefaults; editing?: Nutzer } | null>(null);
  const [ferienportaleDialog, setFerienportaleDialog] = useState<{ defaults?: FerienportaleDialogDefaults; editing?: Ferienportale } | null>(null);
  const [suchanfragenDialog, setSuchanfragenDialog] = useState<{ defaults?: SuchanfragenDialogDefaults; editing?: Suchanfragen } | null>(null);
  const [ferienangeboteDialog, setFerienangeboteDialog] = useState<{ defaults?: FerienangeboteDialogDefaults; editing?: Ferienangebote } | null>(null);
  const [favoritenDialog, setFavoritenDialog] = useState<{ defaults?: FavoritenDialogDefaults; editing?: Favoriten } | null>(null);
  const enrichedSuchanfragen = useMemo(() => enrichSuchanfragen(data.suchanfragen, { nutzerMap: data.nutzerMap, ferienportaleMap: data.ferienportaleMap }), [data.suchanfragen, data.nutzerMap, data.ferienportaleMap]);
  const enrichedFerienangebote = useMemo(() => enrichFerienangebote(data.ferienangebote, { suchanfragenMap: data.suchanfragenMap, ferienportaleMap: data.ferienportaleMap }), [data.ferienangebote, data.suchanfragenMap, data.ferienportaleMap]);
  const enrichedFavoriten = useMemo(() => enrichFavoriten(data.favoriten, { nutzerMap: data.nutzerMap, ferienangeboteMap: data.ferienangeboteMap }), [data.favoriten, data.nutzerMap, data.ferienangeboteMap]);

  function detailNutzer(record: Nutzer, push = false) {
    const item: OverlayItem = { type: 'nutzer', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitNutzer(fields: Nutzer['fields']) {
    const editing = nutzerDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setNutzer(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateNutzerEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('nutzer')} — ${t('crud_updated')}`, async () => {
        data.setNutzer(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateNutzerEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('nutzer', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createNutzerEntry(fields);
      undoToast(`${appLabel('nutzer')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('nutzer', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailFerienportale(record: Ferienportale, push = false) {
    const item: OverlayItem = { type: 'ferienportale', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitFerienportale(fields: Ferienportale['fields']) {
    const editing = ferienportaleDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setFerienportale(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateFerienportaleEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('ferienportale')} — ${t('crud_updated')}`, async () => {
        data.setFerienportale(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateFerienportaleEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('ferienportale', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createFerienportaleEntry(fields);
      undoToast(`${appLabel('ferienportale')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('ferienportale', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailSuchanfragen(record: Suchanfragen, push = false) {
    const rec = enrichedSuchanfragen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'suchanfragen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitSuchanfragen(fields: Suchanfragen['fields']) {
    const editing = suchanfragenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setSuchanfragen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateSuchanfragenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('suchanfragen')} — ${t('crud_updated')}`, async () => {
        data.setSuchanfragen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateSuchanfragenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('suchanfragen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createSuchanfragenEntry(fields);
      undoToast(`${appLabel('suchanfragen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('suchanfragen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailFerienangebote(record: Ferienangebote, push = false) {
    const rec = enrichedFerienangebote.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'ferienangebote', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitFerienangebote(fields: Ferienangebote['fields']) {
    const editing = ferienangeboteDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setFerienangebote(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateFerienangeboteEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('ferienangebote')} — ${t('crud_updated')}`, async () => {
        data.setFerienangebote(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateFerienangeboteEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('ferienangebote', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createFerienangeboteEntry(fields);
      undoToast(`${appLabel('ferienangebote')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('ferienangebote', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailFavoriten(record: Favoriten, push = false) {
    const rec = enrichedFavoriten.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'favoriten', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitFavoriten(fields: Favoriten['fields']) {
    const editing = favoritenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setFavoriten(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateFavoritenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('favoriten')} — ${t('crud_updated')}`, async () => {
        data.setFavoriten(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateFavoritenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('favoriten', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createFavoritenEntry(fields);
      undoToast(`${appLabel('favoriten')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('favoriten', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <NutzerDialog
        open={nutzerDialog !== null}
        onClose={() => setNutzerDialog(null)}
        onSubmit={submitNutzer}
        defaultValues={nutzerDialog?.defaults}
        recordId={nutzerDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Nutzer']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Nutzer']}
      />
      <FerienportaleDialog
        open={ferienportaleDialog !== null}
        onClose={() => setFerienportaleDialog(null)}
        onSubmit={submitFerienportale}
        defaultValues={ferienportaleDialog?.defaults}
        recordId={ferienportaleDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Ferienportale']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Ferienportale']}
      />
      <SuchanfragenDialog
        open={suchanfragenDialog !== null}
        onClose={() => setSuchanfragenDialog(null)}
        onSubmit={submitSuchanfragen}
        defaultValues={suchanfragenDialog?.defaults}
        recordId={suchanfragenDialog?.editing?.record_id}
        nutzerList={data.nutzer}
        ferienportaleList={data.ferienportale}
        enablePhotoScan={AI_PHOTO_SCAN['Suchanfragen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Suchanfragen']}
      />
      <FerienangeboteDialog
        open={ferienangeboteDialog !== null}
        onClose={() => setFerienangeboteDialog(null)}
        onSubmit={submitFerienangebote}
        defaultValues={ferienangeboteDialog?.defaults}
        recordId={ferienangeboteDialog?.editing?.record_id}
        suchanfragenList={data.suchanfragen}
        ferienportaleList={data.ferienportale}
        enablePhotoScan={AI_PHOTO_SCAN['Ferienangebote']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Ferienangebote']}
      />
      <FavoritenDialog
        open={favoritenDialog !== null}
        onClose={() => setFavoritenDialog(null)}
        onSubmit={submitFavoriten}
        defaultValues={favoritenDialog?.defaults}
        recordId={favoritenDialog?.editing?.record_id}
        nutzerList={data.nutzer}
        ferienangeboteList={data.ferienangebote}
        enablePhotoScan={AI_PHOTO_SCAN['Favoriten']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Favoriten']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'nutzer') {
            return (
              <>
                <RecordHeader title={displayNameOf('nutzer', top.record.fields as Record<string, unknown>) || appLabel('nutzer')} subtitle={undefined} />
                <NutzerDetails
                  record={top.record}
                  suchanfragenList={data.suchanfragen}
                  onOpenSuchanfragen={(r) => detailSuchanfragen(r, true)}
                  onAddSuchanfragen={perms.canWrite('suchanfragen') ? () => setSuchanfragenDialog({ defaults: { nutzer: createRecordUrl(APP_IDS.NUTZER, top.record.record_id) } }) : undefined}
                  favoritenList={data.favoriten}
                  onOpenFavoriten={(r) => detailFavoriten(r, true)}
                  onAddFavoriten={perms.canWrite('favoriten') ? () => setFavoritenDialog({ defaults: { nutzer: createRecordUrl(APP_IDS.NUTZER, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'ferienportale') {
            return (
              <>
                <RecordHeader title={displayNameOf('ferienportale', top.record.fields as Record<string, unknown>) || appLabel('ferienportale')} subtitle={undefined} />
                <FerienportaleDetails
                  record={top.record}
                  suchanfragenList={data.suchanfragen}
                  onOpenSuchanfragen={(r) => detailSuchanfragen(r, true)}
                  onAddSuchanfragen={perms.canWrite('suchanfragen') ? () => setSuchanfragenDialog({ defaults: { portal: createRecordUrl(APP_IDS.FERIENPORTALE, top.record.record_id) } }) : undefined}
                  ferienangeboteList={data.ferienangebote}
                  onOpenFerienangebote={(r) => detailFerienangebote(r, true)}
                  onAddFerienangebote={perms.canWrite('ferienangebote') ? () => setFerienangeboteDialog({ defaults: { portal: createRecordUrl(APP_IDS.FERIENPORTALE, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'suchanfragen') {
            return (
              <>
                <RecordHeader title={displayNameOf('suchanfragen', top.record.fields as Record<string, unknown>) || appLabel('suchanfragen')} subtitle={top.record.fields.zeitraum_von ? formatDate(top.record.fields.zeitraum_von) : undefined} />
                <SuchanfragenDetails
                  record={top.record}
                  nutzerList={data.nutzer}
                  onOpenNutzer={(r) => detailNutzer(r, true)}
                  ferienportaleList={data.ferienportale}
                  onOpenFerienportale={(r) => detailFerienportale(r, true)}
                  ferienangeboteList={data.ferienangebote}
                  onOpenFerienangebote={(r) => detailFerienangebote(r, true)}
                  onAddFerienangebote={perms.canWrite('ferienangebote') ? () => setFerienangeboteDialog({ defaults: { suchanfrage: createRecordUrl(APP_IDS.SUCHANFRAGEN, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'ferienangebote') {
            return (
              <>
                <RecordHeader title={displayNameOf('ferienangebote', top.record.fields as Record<string, unknown>) || appLabel('ferienangebote')} subtitle={undefined} />
                <FerienangeboteDetails
                  record={top.record}
                  suchanfragenList={data.suchanfragen}
                  onOpenSuchanfragen={(r) => detailSuchanfragen(r, true)}
                  ferienportaleList={data.ferienportale}
                  onOpenFerienportale={(r) => detailFerienportale(r, true)}
                  favoritenList={data.favoriten}
                  onOpenFavoriten={(r) => detailFavoriten(r, true)}
                  onAddFavoriten={perms.canWrite('favoriten') ? () => setFavoritenDialog({ defaults: { angebot: createRecordUrl(APP_IDS.FERIENANGEBOTE, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'favoriten') {
            return (
              <>
                <RecordHeader title={displayNameOf('favoriten', top.record.fields as Record<string, unknown>) || appLabel('favoriten')} subtitle={top.record.fields.versanddatum ? formatDate(top.record.fields.versanddatum) : undefined} />
                <FavoritenDetails
                  record={top.record}
                  nutzerList={data.nutzer}
                  onOpenNutzer={(r) => detailNutzer(r, true)}
                  ferienangeboteList={data.ferienangebote}
                  onOpenFerienangebote={(r) => detailFerienangebote(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'nutzer') return perms.canWrite('nutzer');
          if (top.type === 'ferienportale') return perms.canWrite('ferienportale');
          if (top.type === 'suchanfragen') return perms.canWrite('suchanfragen');
          if (top.type === 'ferienangebote') return perms.canWrite('ferienangebote');
          if (top.type === 'favoriten') return perms.canWrite('favoriten');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'nutzer') setNutzerDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'ferienportale') setFerienportaleDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'suchanfragen') setSuchanfragenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'ferienangebote') setFerienangeboteDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'favoriten') setFavoritenDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    nutzer: {
      openCreate: (defaults?: NutzerDialogDefaults) => (perms.canWrite('nutzer') ? setNutzerDialog({ defaults }) : refuse()),
      openEdit: (record: Nutzer) => (perms.canWrite('nutzer') ? setNutzerDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Nutzer) => detailNutzer(record, false),
      canWrite: perms.canWrite('nutzer'),
    },
    ferienportale: {
      openCreate: (defaults?: FerienportaleDialogDefaults) => (perms.canWrite('ferienportale') ? setFerienportaleDialog({ defaults }) : refuse()),
      openEdit: (record: Ferienportale) => (perms.canWrite('ferienportale') ? setFerienportaleDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Ferienportale) => detailFerienportale(record, false),
      canWrite: perms.canWrite('ferienportale'),
    },
    suchanfragen: {
      openCreate: (defaults?: SuchanfragenDialogDefaults) => (perms.canWrite('suchanfragen') ? setSuchanfragenDialog({ defaults }) : refuse()),
      openEdit: (record: Suchanfragen) => (perms.canWrite('suchanfragen') ? setSuchanfragenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Suchanfragen) => detailSuchanfragen(record, false),
      canWrite: perms.canWrite('suchanfragen'),
    },
    ferienangebote: {
      openCreate: (defaults?: FerienangeboteDialogDefaults) => (perms.canWrite('ferienangebote') ? setFerienangeboteDialog({ defaults }) : refuse()),
      openEdit: (record: Ferienangebote) => (perms.canWrite('ferienangebote') ? setFerienangeboteDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Ferienangebote) => detailFerienangebote(record, false),
      canWrite: perms.canWrite('ferienangebote'),
    },
    favoriten: {
      openCreate: (defaults?: FavoritenDialogDefaults) => (perms.canWrite('favoriten') ? setFavoritenDialog({ defaults }) : refuse()),
      openEdit: (record: Favoriten) => (perms.canWrite('favoriten') ? setFavoritenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Favoriten) => detailFavoriten(record, false),
      canWrite: perms.canWrite('favoriten'),
    },
    enriched: { nutzer: data.nutzer, ferienportale: data.ferienportale, suchanfragen: enrichedSuchanfragen, ferienangebote: enrichedFerienangebote, favoriten: enrichedFavoriten },
  };
}
