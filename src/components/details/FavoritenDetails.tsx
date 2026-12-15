import type { Favoriten, Nutzer, Ferienangebote } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface FavoritenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Favoriten;
  /** N:1-Ziel „Nutzer": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  nutzerList: Nutzer[];
  /** Klick auf die Nutzer-Relation → overlay.push auf dessen Detail. */
  onOpenNutzer?: (record: Nutzer) => void;
  /** N:1-Ziel „Ferienangebote": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  ferienangeboteList: Ferienangebote[];
  /** Klick auf die Ferienangebote-Relation → overlay.push auf dessen Detail. */
  onOpenFerienangebote?: (record: Ferienangebote) => void;
}

export function FavoritenDetails({
  record,
  nutzerList,
  onOpenNutzer,
  ferienangeboteList,
  onOpenFerienangebote,
}: FavoritenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const nutzerTarget = nutzerList.find(r => r.record_id === extractRecordId(record.fields.nutzer));
  const angebotTarget = ferienangeboteList.find(r => r.record_id === extractRecordId(record.fields.angebot));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('favoriten', 'notiz')} value={record.fields.notiz} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('favoriten', 'versandstatus')} value={record.fields.versandstatus} format="pill" />
        <RecordField label={fieldLabel('favoriten', 'versanddatum')} value={record.fields.versanddatum} format="datetime" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('favoriten', 'nutzer')}
          name={nutzerTarget ? (displayNameOf('nutzer', nutzerTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[nutzerTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={nutzerTarget && onOpenNutzer ? () => onOpenNutzer!(nutzerTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('favoriten', 'angebot')}
          name={angebotTarget ? (displayNameOf('ferienangebote', angebotTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[angebotTarget?.fields.standort].filter(Boolean).join(' · ') || undefined}
          onClick={angebotTarget && onOpenFerienangebote ? () => onOpenFerienangebote!(angebotTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.FAVORITEN} recordId={record.record_id} readOnly={!perms.canWrite('favoriten')} />
    </>
  );
}
