import type { Nutzer, Suchanfragen, Favoriten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface NutzerDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Nutzer;
  /** 1:N „Suchanfragen" (nutzer): VOLLE Liste — der Block filtert auf diesen Record. */
  suchanfragenList: Suchanfragen[];
  /** Zeilen-Klick → overlay.push auf das Suchanfragen-Detail (nie der Edit-Dialog). */
  onOpenSuchanfragen: (record: Suchanfragen) => void;
  /** Kontextuelles „+": öffnet den Suchanfragen-Dialog mit diesem Record vorgesetzt. */
  onAddSuchanfragen?: () => void;
  /** 1:N „Favoriten" (nutzer): VOLLE Liste — der Block filtert auf diesen Record. */
  favoritenList: Favoriten[];
  /** Zeilen-Klick → overlay.push auf das Favoriten-Detail (nie der Edit-Dialog). */
  onOpenFavoriten: (record: Favoriten) => void;
  /** Kontextuelles „+": öffnet den Favoriten-Dialog mit diesem Record vorgesetzt. */
  onAddFavoriten?: () => void;
}

export function NutzerDetails({
  record,
  suchanfragenList,
  onOpenSuchanfragen,
  onAddSuchanfragen,
  favoritenList,
  onOpenFavoriten,
  onAddFavoriten,
}: NutzerDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('nutzer', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('nutzer', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('nutzer', 'email')} value={record.fields.email} format="email" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('suchanfragen')}
        items={suchanfragenList.filter(r => extractRecordId(r.fields.nutzer) === record.record_id)}
        map={r => ({ name: displayNameOf('suchanfragen', r.fields as Record<string, unknown>) || appLabel('suchanfragen'), meta: displayPart(r.fields.zeitraum_von) })}
        onOpen={onOpenSuchanfragen}
        onAdd={onAddSuchanfragen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('favoriten')}
        items={favoritenList.filter(r => extractRecordId(r.fields.nutzer) === record.record_id)}
        map={r => ({ name: displayNameOf('favoriten', r.fields as Record<string, unknown>) || appLabel('favoriten'), meta: displayPart(r.fields.versanddatum) })}
        onOpen={onOpenFavoriten}
        onAdd={onAddFavoriten}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.NUTZER} recordId={record.record_id} readOnly={!perms.canWrite('nutzer')} />
    </>
  );
}
