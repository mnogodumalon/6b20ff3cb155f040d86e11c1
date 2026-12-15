/**
 * Angebote erfassen — 4-Schritt-Wizard.
 * Steps: 1) Offene Suchanfrage wählen → 2) Ferienangebote erfassen (mehrere) → 3) Ergebnis wählen (ggf. Meldung) → 4) Prüfen & speichern.
 * Reads: suchanfragen (offene). Writes: ferienangebote (mehrere), suchanfragen (Status/Meldung aktualisieren).
 * Composes: IntentWizardShell, EntitySelectStep, ListEntries, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldNumber, fieldDate } from '@/lib/journey';
import { useAngeboteErfassenFlow } from '@/lib/journey/flows/AngeboteErfassen';
import { tx } from '@/i18n';

function shortDate(iso: string | null): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'dd.MM.yyyy');
  } catch {
    return iso;
  }
}

export default function AngeboteErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useAngeboteErfassenFlow({
    steps: {
      suchanfragen: 1,
      titel: 2, gesamtpreis: 2, preis_pro_person: 2, angebotslink: 2, bewertung: 2, bild: 2,
      standort: 2, unterkunftstyp: 2, ausstattung: 2, beschreibung: 2, rang: 2,
      suchstatus: 3, fehlermeldung: 3,
    },
    items: {
      suchanfragen: r => {
        const von = shortDate(fieldDate(r, 'zeitraum_von'));
        const bis = shortDate(fieldDate(r, 'zeitraum_bis'));
        const personen = fieldNumber(r, 'anzahl_personen');
        const zeitraum = von && bis ? `${von} – ${bis}` : von || bis;
        return {
          id: r.id,
          title: fieldText(r, 'region') || tx('Ohne Region'),
          subtitle: [zeitraum, personen != null ? tx`${personen} Personen` : '']
            .filter(Boolean)
            .join(' · '),
        };
      },
    },
  });

  const status = flow.forms.suchanfragen.get('suchstatus');
  const statusKey = typeof status === 'string' ? status : (status as { key?: string } | null)?.key;

  const checkStatus = () => {
    if (!flow.validateStep(3)) return false;
    if (statusKey !== 'treffer' && statusKey !== 'keine_treffer') {
      return tx('Bitte wähle, ob Treffer gefunden wurden oder nicht.');
    }
    return true;
  };

  return (
    <IntentWizardShell
      title={tx('Angebote erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Speichere gefundene Ferienangebote zu einer offenen Suchanfrage.'),
        needs: [tx('Titel und Link der Angebote'), tx('Preise und Bewertung')],
      }}
    >
      <WizardStep label={tx('Suchanfrage')} description={tx('Zu welcher offenen Suchanfrage hast du Angebote gefunden?')}>
        <EntitySelectStep
          {...flow.picks.suchanfragen.select}
          {...flow.pick('suchanfragen')}
          searchPlaceholder={tx('Region suchen …')}
          emptyText={tx('Es gibt keine offene Suchanfrage.')}
        />
      </WizardStep>

      <WizardStep label={tx('Angebote')} description={tx('Erfasse ein Angebot nach dem anderen und füge es hinzu.')}>
        <ListEntries list={flow.lists.ferienangebote}>
          <Bound form={flow.forms.ferienangebote} name="titel" />
          <Bound form={flow.forms.ferienangebote} name="angebotslink" />
          <Bound form={flow.forms.ferienangebote} name="gesamtpreis" />
          <Bound form={flow.forms.ferienangebote} name="preis_pro_person" />
          <Bound form={flow.forms.ferienangebote} name="bewertung" />
          <Bound form={flow.forms.ferienangebote} name="rang" />
          <Bound form={flow.forms.ferienangebote} name="standort" />
          <Bound form={flow.forms.ferienangebote} name="unterkunftstyp" />
          <Bound form={flow.forms.ferienangebote} name="ausstattung" />
          <Bound form={flow.forms.ferienangebote} name="bild" />
          <Bound form={flow.forms.ferienangebote} name="beschreibung" />
        </ListEntries>
        <StepNav
          onBack={() => setStep(1)}
          onNext={() => flow.validateStep(2)}
          nextStepLabel={tx('Ergebnis')}
        />
      </WizardStep>

      <WizardStep label={tx('Ergebnis')} description={tx('Wurden Treffer gefunden? Bei keinen Treffern trägst du die Meldung ein.')}>
        <div className="space-y-4">
          <Bound form={flow.forms.suchanfragen} name="suchstatus" />
          {statusKey === 'keine_treffer' && (
            <Bound form={flow.forms.suchanfragen} name="fehlermeldung" />
          )}
        </div>
        <StepNav onBack={() => setStep(2)} onNext={checkStatus} nextStepLabel={tx('Prüfen')} />
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Die Angebote werden gespeichert und der Status der Suchanfrage wird aktualisiert.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Angebot als Favorit merken'), href: '#/intents/favorit-merken' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
