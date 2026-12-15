import type { Ferienportale, Suchanfragen, Ferienangebote } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface FerienportaleDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Ferienportale;
  /** 1:N „Suchanfragen" (portal): VOLLE Liste — der Block filtert auf diesen Record. */
  suchanfragenList: Suchanfragen[];
  /** Zeilen-Klick → overlay.push auf das Suchanfragen-Detail (nie der Edit-Dialog). */
  onOpenSuchanfragen: (record: Suchanfragen) => void;
  /** Kontextuelles „+": öffnet den Suchanfragen-Dialog mit diesem Record vorgesetzt. */
  onAddSuchanfragen?: () => void;
  /** 1:N „Ferienangebote" (portal): VOLLE Liste — der Block filtert auf diesen Record. */
  ferienangeboteList: Ferienangebote[];
  /** Zeilen-Klick → overlay.push auf das Ferienangebote-Detail (nie der Edit-Dialog). */
  onOpenFerienangebote: (record: Ferienangebote) => void;
  /** Kontextuelles „+": öffnet den Ferienangebote-Dialog mit diesem Record vorgesetzt. */
  onAddFerienangebote?: () => void;
}

export function FerienportaleDetails({
  record,
  suchanfragenList,
  onOpenSuchanfragen,
  onAddSuchanfragen,
  ferienangeboteList,
  onOpenFerienangebote,
  onAddFerienangebote,
}: FerienportaleDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('ferienportale', 'portalname')} value={record.fields.portalname} format="text" />
        <RecordField label={fieldLabel('ferienportale', 'webadresse')} value={record.fields.webadresse} format="url" />
        <RecordField label={fieldLabel('ferienportale', 'portaltyp')} value={record.fields.portaltyp} format="pill" />
        <RecordField label={fieldLabel('ferienportale', 'anbindung')} value={record.fields.anbindung} format="pill" />
        <RecordField label={fieldLabel('ferienportale', 'aktiv')} value={record.fields.aktiv} format="bool" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('suchanfragen')}
        items={suchanfragenList.filter(r => extractRecordId(r.fields.portal) === record.record_id)}
        map={r => ({ name: displayNameOf('suchanfragen', r.fields as Record<string, unknown>) || appLabel('suchanfragen'), meta: displayPart(r.fields.zeitraum_von) })}
        onOpen={onOpenSuchanfragen}
        onAdd={onAddSuchanfragen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('ferienangebote')}
        items={ferienangeboteList.filter(r => extractRecordId(r.fields.portal) === record.record_id)}
        map={r => ({ name: displayNameOf('ferienangebote', r.fields as Record<string, unknown>) || appLabel('ferienangebote'), meta: undefined })}
        onOpen={onOpenFerienangebote}
        onAdd={onAddFerienangebote}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.FERIENPORTALE} recordId={record.record_id} readOnly={!perms.canWrite('ferienportale')} />
    </>
  );
}
