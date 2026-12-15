/**
 * Suchanfrage erfassen — Wizard in 5 Schritten + Prüfen.
 * Steps: 1) Nutzer wählen → 2) Suchart wählen → 3) Ferienportal (nur bei Portalsuche) →
 * 4) Zeitraum, Personen & Budget → 5) Region, Ferienart & Ausstattung → 6) Prüfen & anlegen.
 * Reads: nutzer, ferienportale. Writes: suchanfragen (Status „offen" setzt der Ablauf selbst).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup } from '@/lib/journey';
import { useSuchanfrageErfassenFlow } from '@/lib/journey/flows/SuchanfrageErfassen';
import { tx } from '@/i18n';

export default function SuchanfrageErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useSuchanfrageErfassenFlow({
    steps: {
      nutzer: 1,
      suchart: 2,
      portal: 3,
      zeitraum_von: 4, zeitraum_bis: 4, reisetage: 4, anzahl_personen: 4, alter_personen: 4, budget: 4,
      region: 5, subregion: 5, ferienart: 5, ausstattung: 5,
    },
    items: {
      nutzer: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: fieldText(r, 'email'),
      }),
      portal: r => ({
        id: r.id,
        title: fieldText(r, 'portalname'),
        subtitle: [fieldLookup(r, 'portaltyp')?.label, fieldLookup(r, 'anbindung')?.label].filter(Boolean).join(' · '),
      }),
    },
  });
  const form = flow.forms.suchanfragen;
  const isPortal = form.get('suchart') === 'portalsuche';

  return (
    <IntentWizardShell
      title={tx('Suchanfrage erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine neue Urlaubssuche mit allen Wünschen anlegen.'),
        needs: [tx('Nutzer'), tx('Anzahl der Personen'), tx('Reisewünsche')],
      }}
    >
      <WizardStep label={tx('Nutzer')} description={tx('Für wen wird der Urlaub gesucht?')}>
        <EntitySelectStep {...flow.picks.nutzer.select} {...flow.pick('nutzer')} avatar="initials"
          searchPlaceholder={tx('Name oder E-Mail …')} />
      </WizardStep>
      <WizardStep label={tx('Suchart')} description={tx('Soll ein Ferienportal oder das freie Internet durchsucht werden?')}>
        <div className="space-y-4">
          <Bound form={form} name="suchart" />
          <StepNav onNext={() => flow.validateStep(2)} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Portal')} description={tx('Welches Ferienportal soll durchsucht werden?')} enabledIf={isPortal}>
        <EntitySelectStep {...flow.picks.portal.select} {...flow.pick('portal')} avatar="none"
          searchPlaceholder={tx('Portalname …')} />
      </WizardStep>
      <WizardStep label={tx('Zeitraum & Budget')} description={tx('Wann, wie lange, mit wem und für wie viel?')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Bound form={form} name="zeitraum_von" />
            <Bound form={form} name="zeitraum_bis" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Bound form={form} name="reisetage" />
            <Bound form={form} name="anzahl_personen" />
          </div>
          <Bound form={form} name="alter_personen" hint={tx('z. B. 38, 36, 8, 5')} />
          <Bound form={form} name="budget" hint={tx('In Euro')} />
          <StepNav onNext={() => flow.validateStep(4)} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Wünsche')} description={tx('Wohin soll es gehen und was soll dabei sein?')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Bound form={form} name="region" />
            <Bound form={form} name="subregion" />
          </div>
          <Bound form={form} name="ferienart" allowClear />
          <Bound form={form} name="ausstattung" />
          <StepNav onNext={() => flow.validateStep(5)} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep forms={flow.formList} submit={flow.submit}
            items={[{ key: 'suchstatus', label: tx('Suchstatus'), value: tx('Offen') }]}
            whatHappensNext={tx('Die Suchanfrage wird mit dem Status „Offen" angelegt; danach kannst du Angebote dazu erfassen.')} />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit}
          next={[
            { label: tx('Angebote erfassen'), href: '#/intents/angebote-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Im nächsten Ablauf trägst du die gefundenen Angebote zu dieser Suche ein.')} />
      )}
    </IntentWizardShell>
  );
}
