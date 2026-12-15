/**
 * Favoriten versenden — 2-Schritt-Wizard.
 * Steps: 1) Noch nicht versendeten Favoriten wählen → 2) Prüfen & Versand bestätigen.
 * Reads: favoriten (nicht versendet; Nutzer und Angebot als Namen). Writes: favoriten (versanddatum, via useFavoritenVersendenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText } from '@/lib/journey';
import { useFavoritenVersendenFlow } from '@/lib/journey/flows/FavoritenVersenden';
import { tx } from '@/i18n';

export default function FavoritenVersendenPage() {
  const [step, setStep] = useState(1);
  const flow = useFavoritenVersendenFlow({
    steps: { favoriten: 1 },
    items: {
      favoriten: (r, ctx) => ({
        id: r.id,
        title: ctx.ref('angebot') ?? tx('Ohne Angebot'),
        subtitle: [ctx.ref('nutzer'), fieldText(r, 'notiz')].filter(Boolean).join(' — '),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Favoriten versenden')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Einen noch nicht versendeten Favoriten per E-Mail an dein Konto senden.'),
        needs: [tx('Ein gemerkter Favorit, der noch nicht versendet wurde')],
      }}
    >
      <WizardStep label={tx('Favorit')} description={tx('Welchen noch nicht versendeten Favoriten möchtest du senden?')}>
        <EntitySelectStep
          {...flow.picks.favoriten.select}
          {...flow.pick('favoriten')}
          avatar="none"
          searchPlaceholder={tx('Angebot oder Notiz suchen …')}
          emptyText={tx('Alle Favoriten sind bereits versendet. Merke zuerst ein neues Angebot als Favorit.')}
        />
      </WizardStep>
      <WizardStep label={tx('Prüfen')} description={tx('Prüfe den Favoriten und bestätige den Versand.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'versanddatum', label: tx('Versanddatum'), value: tx('Jetzt') }]}
            whatHappensNext={tx('Der Favorit geht per E-Mail an dein Konto, Versandstatus und Datum werden gesetzt.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Du findest die E-Mail in deinem Postfach.')}
          next={[
            { label: tx('Weiteren Favoriten merken'), href: '#/intents/favorit-merken' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
