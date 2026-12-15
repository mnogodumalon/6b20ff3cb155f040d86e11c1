import type { Suchanfragen, Nutzer, Ferienportale, Ferienangebote } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface SuchanfragenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Suchanfragen;
  /** N:1-Ziel „Nutzer": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  nutzerList: Nutzer[];
  /** Klick auf die Nutzer-Relation → overlay.push auf dessen Detail. */
  onOpenNutzer?: (record: Nutzer) => void;
  /** N:1-Ziel „Ferienportale": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  ferienportaleList: Ferienportale[];
  /** Klick auf die Ferienportale-Relation → overlay.push auf dessen Detail. */
  onOpenFerienportale?: (record: Ferienportale) => void;
  /** 1:N „Ferienangebote" (suchanfrage): VOLLE Liste — der Block filtert auf diesen Record. */
  ferienangeboteList: Ferienangebote[];
  /** Zeilen-Klick → overlay.push auf das Ferienangebote-Detail (nie der Edit-Dialog). */
  onOpenFerienangebote: (record: Ferienangebote) => void;
  /** Kontextuelles „+": öffnet den Ferienangebote-Dialog mit diesem Record vorgesetzt. */
  onAddFerienangebote?: () => void;
}

export function SuchanfragenDetails({
  record,
  nutzerList,
  onOpenNutzer,
  ferienportaleList,
  onOpenFerienportale,
  ferienangeboteList,
  onOpenFerienangebote,
  onAddFerienangebote,
}: SuchanfragenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const nutzerTarget = nutzerList.find(r => r.record_id === extractRecordId(record.fields.nutzer));
  const portalTarget = ferienportaleList.find(r => r.record_id === extractRecordId(record.fields.portal));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('suchanfragen', 'suchart')} value={record.fields.suchart} format="pill" />
        <RecordField label={fieldLabel('suchanfragen', 'zeitraum_von')} value={record.fields.zeitraum_von} format="date" />
        <RecordField label={fieldLabel('suchanfragen', 'zeitraum_bis')} value={record.fields.zeitraum_bis} format="date" />
        <RecordField label={fieldLabel('suchanfragen', 'reisetage')} value={record.fields.reisetage} format="text" />
        <RecordField label={fieldLabel('suchanfragen', 'budget')} value={record.fields.budget} format="text" />
        <RecordField label={fieldLabel('suchanfragen', 'anzahl_personen')} value={record.fields.anzahl_personen} format="text" />
        <RecordField label={fieldLabel('suchanfragen', 'alter_personen')} value={record.fields.alter_personen} format="text" />
        <RecordField label={fieldLabel('suchanfragen', 'region')} value={record.fields.region} format="text" />
        <RecordField label={fieldLabel('suchanfragen', 'subregion')} value={record.fields.subregion} format="text" />
        <RecordField label={fieldLabel('suchanfragen', 'ferienart')} value={record.fields.ferienart} format="pill" />
        <RecordField label={fieldLabel('suchanfragen', 'ausstattung')} value={Array.isArray(record.fields.ausstattung) ? record.fields.ausstattung.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('suchanfragen', 'suchstatus')} value={record.fields.suchstatus} format="pill" />
        <RecordField label={fieldLabel('suchanfragen', 'fehlermeldung')} value={record.fields.fehlermeldung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('suchanfragen', 'nutzer')}
          name={nutzerTarget ? (displayNameOf('nutzer', nutzerTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[nutzerTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={nutzerTarget && onOpenNutzer ? () => onOpenNutzer!(nutzerTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('suchanfragen', 'portal')}
          name={portalTarget ? (displayNameOf('ferienportale', portalTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={portalTarget && onOpenFerienportale ? () => onOpenFerienportale!(portalTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('ferienangebote')}
        items={ferienangeboteList.filter(r => extractRecordId(r.fields.suchanfrage) === record.record_id)}
        map={r => ({ name: displayNameOf('ferienangebote', r.fields as Record<string, unknown>) || appLabel('ferienangebote'), meta: undefined })}
        onOpen={onOpenFerienangebote}
        onAdd={onAddFerienangebote}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.SUCHANFRAGEN} recordId={record.record_id} readOnly={!perms.canWrite('suchanfragen')} />
    </>
  );
}
