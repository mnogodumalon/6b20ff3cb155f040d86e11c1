/**
 * Angebot als Favorit merken — 4-Schritt-Wizard.
 * Steps: 1) Nutzer wählen → 2) Ferienangebot wählen → 3) Notiz eintragen → 4) Prüfen & speichern.
 * Reads: nutzer, ferienangebote. Writes: favoriten (via useFavoritMerkenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldNumber } from '@/lib/journey';
import { useFavoritMerkenFlow } from '@/lib/journey/flows/FavoritMerken';
import { formatCurrency } from '@/lib/formatters';
import { tx } from '@/i18n';

export default function FavoritMerkenPage() {
  const [step, setStep] = useState(1);
  const flow = useFavoritMerkenFlow({
    steps: { nutzer: 1, angebot: 2, notiz: 3 },
    items: {
      nutzer: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldText(r, 'email'),
      }),
      angebot: r => {
        const gesamt = fieldNumber(r, 'gesamtpreis');
        const proPerson = fieldNumber(r, 'preis_pro_person');
        const bewertung = fieldNumber(r, 'bewertung');
        const rang = fieldNumber(r, 'rang');
        const stats: { label: string; value: string | number }[] = [];
        if (gesamt != null) stats.push({ label: tx('Gesamt'), value: formatCurrency(gesamt) });
        if (proPerson != null) stats.push({ label: tx('Pro Person'), value: formatCurrency(proPerson) });
        if (bewertung != null) stats.push({ label: tx('Sterne'), value: bewertung });
        if (rang != null) stats.push({ label: tx('Rang'), value: rang });
        return { id: r.id, title: fieldText(r, 'titel'), subtitle: fieldText(r, 'standort'), stats };
      },
    },
  });

  return (
    <IntentWizardShell
      title={tx('Angebot als Favorit merken')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Merke dir ein Ferienangebot für einen Nutzer, mit eigener Notiz.'),
        needs: [tx('Ein Nutzer'), tx('Ein erfasstes Ferienangebot')],
      }}
    >
      <WizardStep label={tx('Nutzer')} description={tx('Für wen soll das Angebot gemerkt werden?')}>
        <EntitySelectStep
          {...flow.picks.nutzer.select}
          {...flow.pick('nutzer')}
          avatar="initials"
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>
      <WizardStep label={tx('Angebot')} description={tx('Welches Ferienangebot möchtest du merken?')} needs={['nutzer']}>
        <EntitySelectStep
          {...flow.picks.angebot.select}
          {...flow.pick('angebot')}
          avatar="none"
          searchPlaceholder={tx('Titel oder Standort suchen …')}
        />
      </WizardStep>
      <WizardStep label={tx('Notiz')} description={tx('Was soll dir zu diesem Angebot im Gedächtnis bleiben?')} needs={['angebot']}>
        <div className="space-y-4">
          <Bound form={flow.forms.favoriten} name="notiz" rows={4} hint={tx('Zum Beispiel: Pool ist ein Muss, Anreise flexibel.')} />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Das Angebot erscheint als Favorit und kann danach per E-Mail versendet werden.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Favoriten versenden'), href: '#/intents/favoriten-versenden' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Der Versandstatus steht auf „nicht versendet“, bis du die Favoriten verschickst.')}
        />
      )}
    </IntentWizardShell>
  );
}
