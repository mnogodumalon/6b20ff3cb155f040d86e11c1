import { useMemo } from 'react';
import { format } from 'date-fns';
import { IconPlus, IconSearch, IconHeart, IconStar } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
// @ts-ignore — opens the flow that owns a change
import { flowActionFor } from '@/config/plan';
import { tx, dateFnsLocale } from '@/i18n';
import { LOOKUP_OPTIONS } from '@/types/app';
import { formatDate, formatCurrency, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { KanbanWidget, type KanbanCard } from '@/components/widgets/KanbanWidget';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { suchanfragen, ferienangebote } = data;
  const crud = useEntityCrud(data);
  const enrichedSuchanfragen = crud.enriched.suchanfragen;
  const enrichedFerienangebote = crud.enriched.ferienangebote;
  const enrichedFavoriten = crud.enriched.favoriten;
  const clock = useClock();

  const columns = (LOOKUP_OPTIONS['suchanfragen']?.['suchstatus'] ?? []).map(o => ({ key: o.key, label: o.label }));

  const offene = useMemo(
    () => enrichedSuchanfragen.filter(s => lookupKey(s.fields.suchstatus) === 'offen' || !s.fields.suchstatus),
    [enrichedSuchanfragen],
  );

  const cards: KanbanCard[] = useMemo(
    () => [...enrichedSuchanfragen]
      .sort((a, b) => (a.fields.zeitraum_von ?? '').localeCompare(b.fields.zeitraum_von ?? ''))
      .map(s => {
        const key = lookupKey(s.fields.suchstatus);
        const parts = [
          s.nutzerName,
          s.fields.zeitraum_von ? formatDate(s.fields.zeitraum_von) : '',
          s.fields.budget != null ? formatCurrency(s.fields.budget) : '',
        ].filter(Boolean);
        return {
          id: `s:${s.record_id}`,
          column: key ?? 'offen',
          title: s.fields.region || s.fields.ferienart?.label || s.nutzerName || '—',
          subtitle: parts.join(' · '),
          tone: key === 'treffer' ? 'success' : key === 'keine_treffer' ? 'warning' : 'primary',
        } as KanbanCard;
      }),
    [enrichedSuchanfragen],
  );

  const angebotsAnzahl = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of enrichedFerienangebote) {
      const id = a.fields.suchanfrage?.split('/').pop();
      if (id) m.set(id, (m.get(id) ?? 0) + 1);
    }
    return m;
  }, [enrichedFerienangebote]);

  const ohneAngebote = offene.filter(s => !angebotsAnzahl.get(s.record_id));

  const topAngebote = useMemo(
    () => [...enrichedFerienangebote]
      .sort((a, b) => (a.fields.rang ?? 999) - (b.fields.rang ?? 999) || b.createdat.localeCompare(a.createdat))
      .slice(0, 8),
    [enrichedFerienangebote],
  );

  const unversendet = useMemo(
    () => enrichedFavoriten.filter(f => lookupKey(f.fields.versandstatus) !== 'versendet'),
    [enrichedFavoriten],
  );

  const bewertet = enrichedFerienangebote.filter(a => a.fields.bewertung != null);
  const avgBewertung = bewertet.length
    ? bewertet.reduce((s, a) => s + (a.fields.bewertung ?? 0), 0) / bewertet.length
    : null;

  const wer = namen(offene.map(s => s.nutzerName).filter(Boolean));
  const context = offene.length > 0
    ? tx`${wer} wartet auf Ferienangebote — ${unversendet.length} Favoriten sind noch nicht versendet.`
    : unversendet.length > 0
      ? tx`Alle Suchanfragen sind bearbeitet — ${unversendet.length} Favoriten warten noch auf den Versand.`
      : tx`Alles erledigt — Zeit für die nächste Reise.`;

  const openSuch = (id: string) => {
    const r = suchanfragen.find(x => x.record_id === id);
    if (r) crud.suchanfragen.openDetail(r);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">
            {context} <span className="hidden sm:inline">· {format(clock, 'EEEE, d. MMMM', { locale: dateFnsLocale() })}</span>
          </p>
        </div>
        {crud.suchanfragen.canWrite && (
          <Button onClick={() => crud.suchanfragen.openCreate({ suchstatus: 'offen' })}>
            <IconPlus size={16} className="shrink-0" />
            {tx('Neue Suchanfrage')}
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Offen ohne Angebote')}
              value={ohneAngebote.length}
              icon={<IconSearch size={18} className="text-muted-foreground" />}
              tone={ohneAngebote.length > 0 ? 'warning' : 'default'}
            />
            <StatStripItem
              title={tx('Favoriten nicht versendet')}
              value={unversendet.length}
              icon={<IconHeart size={18} className="text-muted-foreground" />}
            />
            <StatStripItem
              title={tx('Ø Bewertung der Angebote')}
              value={avgBewertung != null ? avgBewertung.toFixed(1) : tx('noch keine')}
              icon={<IconStar size={18} className="text-muted-foreground" />}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            cards={cards}
            columns={columns}
            onCardClick={c => openSuch(c.id.split(':')[1])}
            onAddCard={col => crud.suchanfragen.openCreate({ suchstatus: col })}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Neueste Angebote nach Rang')}
              max={6}
              items={topAngebote.map(a => ({
                id: a.record_id,
                title: a.fields.titel ?? a.suchanfrageName,
                secondLine: (
                  <>
                    <span className="font-medium text-primary">
                      {a.fields.rang != null ? tx`Rang ${a.fields.rang}` : tx('Ohne Rang')}
                    </span>
                    <span className="text-muted-foreground">
                      {a.fields.gesamtpreis != null ? ` · ${formatCurrency(a.fields.gesamtpreis)}` : ''}
                      {a.fields.bewertung != null ? ` · ★ ${a.fields.bewertung}` : ''}
                    </span>
                  </>
                ),
              }))}
              onItemClick={id => {
                const r = ferienangebote.find(x => x.record_id === id);
                if (r) crud.ferienangebote.openDetail(r);
              }}
              empty={{
                text: tx('Noch keine Angebote gespeichert.'),
                action: crud.ferienangebote.canWrite
                  ? { label: tx('Angebot erfassen'), onClick: () => crud.ferienangebote.openCreate({}) }
                  : undefined,
              }}
            />
            <WorkList
              title={tx('Favoriten noch nicht versendet')}
              max={6}
              items={unversendet.map(f => {
                const go = flowActionFor('favoriten', 'versanddatum', f.record_id, 'versendet') as (() => void) | null;
                return {
                  id: f.record_id,
                  title: f.angebotName || '—',
                  secondLine: (
                    <>
                      <span className="font-medium text-amber-600">{f.fields.versandstatus?.label ?? tx('Noch nicht versendet')}</span>
                      <span className="text-muted-foreground">{f.nutzerName ? ` · ${f.nutzerName}` : ''}{f.fields.notiz ? ` · ${f.fields.notiz}` : ''}</span>
                    </>
                  ),
                  action: go ? { label: tx('Versenden'), onClick: go } : undefined,
                };
              })}
              onItemClick={id => {
                const r = data.favoriten.find(x => x.record_id === id);
                if (r) crud.favoriten.openDetail(r);
              }}
              empty={{ text: tx('Alle Favoriten sind versendet.') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
