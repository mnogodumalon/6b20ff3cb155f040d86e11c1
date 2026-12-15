import type { Ferienangebote, Suchanfragen, Ferienportale, Favoriten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface FerienangeboteDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Ferienangebote;
  /** N:1-Ziel „Suchanfragen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  suchanfragenList: Suchanfragen[];
  /** Klick auf die Suchanfragen-Relation → overlay.push auf dessen Detail. */
  onOpenSuchanfragen?: (record: Suchanfragen) => void;
  /** N:1-Ziel „Ferienportale": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  ferienportaleList: Ferienportale[];
  /** Klick auf die Ferienportale-Relation → overlay.push auf dessen Detail. */
  onOpenFerienportale?: (record: Ferienportale) => void;
  /** 1:N „Favoriten" (angebot): VOLLE Liste — der Block filtert auf diesen Record. */
  favoritenList: Favoriten[];
  /** Zeilen-Klick → overlay.push auf das Favoriten-Detail (nie der Edit-Dialog). */
  onOpenFavoriten: (record: Favoriten) => void;
  /** Kontextuelles „+": öffnet den Favoriten-Dialog mit diesem Record vorgesetzt. */
  onAddFavoriten?: () => void;
}

export function FerienangeboteDetails({
  record,
  suchanfragenList,
  onOpenSuchanfragen,
  ferienportaleList,
  onOpenFerienportale,
  favoritenList,
  onOpenFavoriten,
  onAddFavoriten,
}: FerienangeboteDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const suchanfrageTarget = suchanfragenList.find(r => r.record_id === extractRecordId(record.fields.suchanfrage));
  const portalTarget = ferienportaleList.find(r => r.record_id === extractRecordId(record.fields.portal));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('ferienangebote', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('ferienangebote', 'gesamtpreis')} value={record.fields.gesamtpreis} format="text" />
        <RecordField label={fieldLabel('ferienangebote', 'preis_pro_person')} value={record.fields.preis_pro_person} format="text" />
        <RecordField label={fieldLabel('ferienangebote', 'angebotslink')} value={record.fields.angebotslink} format="url" />
        <RecordField label={fieldLabel('ferienangebote', 'bewertung')} value={record.fields.bewertung} format="text" />
        <RecordField label={fieldLabel('ferienangebote', 'bild')} className="md:col-span-2">
          {record.fields.bild ? (
            <MediaThumbnail src={record.fields.bild as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('ferienangebote', 'standort')} value={record.fields.standort} format="text" />
        <RecordField label={fieldLabel('ferienangebote', 'unterkunftstyp')} value={record.fields.unterkunftstyp} format="pill" />
        <RecordField label={fieldLabel('ferienangebote', 'ausstattung')} value={Array.isArray(record.fields.ausstattung) ? record.fields.ausstattung.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('ferienangebote', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('ferienangebote', 'rang')} value={record.fields.rang} format="text" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('ferienangebote', 'suchanfrage')}
          name={suchanfrageTarget ? (displayNameOf('suchanfragen', suchanfrageTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[suchanfrageTarget?.fields.region, suchanfrageTarget?.fields.subregion].filter(Boolean).join(' · ') || undefined}
          onClick={suchanfrageTarget && onOpenSuchanfragen ? () => onOpenSuchanfragen!(suchanfrageTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('ferienangebote', 'portal')}
          name={portalTarget ? (displayNameOf('ferienportale', portalTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={portalTarget && onOpenFerienportale ? () => onOpenFerienportale!(portalTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('favoriten')}
        items={favoritenList.filter(r => extractRecordId(r.fields.angebot) === record.record_id)}
        map={r => ({ name: displayNameOf('favoriten', r.fields as Record<string, unknown>) || appLabel('favoriten'), meta: displayPart(r.fields.versanddatum) })}
        onOpen={onOpenFavoriten}
        onAdd={onAddFavoriten}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.FERIENANGEBOTE} recordId={record.record_id} readOnly={!perms.canWrite('ferienangebote')} />
    </>
  );
}
