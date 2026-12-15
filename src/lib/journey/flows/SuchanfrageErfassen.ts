/**
 * useSuchanfrageErfassenFlow — the plumbing of the flow « Suchanfrage erfassen », generated from the plan.
 *
 * Writes `suchanfragen`: asks `nutzer`, `suchart`, `portal`, `zeitraum_von`, `zeitraum_bis`, `reisetage`, `budget`, `anzahl_personen`, `alter_personen`, `region`, `subregion`, `ferienart`, `ausstattung`; sets `suchstatus` itself.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 4)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   const flow = useSuchanfrageErfassenFlow({
 *     steps: { nutzer: 1, portal: 2, suchart: 3, zeitraum_von: 3, zeitraum_bis: 3, reisetage: 3, budget: 3, anzahl_personen: 3, alter_personen: 3, region: 3, subregion: 3, ferienart: 3, ausstattung: 3 },
 *     items: { nutzer: r => ({ id: r.id, title: fieldText(r, 'vorname') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <EntitySelectStep {...flow.picks.nutzer.select} {...flow.pick('nutzer')} />
 *     <EntitySelectStep {...flow.picks.portal.select} {...flow.pick('portal')} />
 *     <Bound form={flow.forms.suchanfragen} name="suchart" />
 *     <Bound form={flow.forms.suchanfragen} name="zeitraum_von" />
 *     <Bound form={flow.forms.suchanfragen} name="zeitraum_bis" />
 *     <Bound form={flow.forms.suchanfragen} name="reisetage" />
 *     <Bound form={flow.forms.suchanfragen} name="budget" />
 *     <Bound form={flow.forms.suchanfragen} name="anzahl_personen" />
 *     <Bound form={flow.forms.suchanfragen} name="alter_personen" />
 *     <Bound form={flow.forms.suchanfragen} name="region" />
 *     <Bound form={flow.forms.suchanfragen} name="subregion" />
 *     <Bound form={flow.forms.suchanfragen} name="ferienart" />
 *     <Bound form={flow.forms.suchanfragen} name="ausstattung" />
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} />}
 *   </IntentWizardShell>
 */
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion,
  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep, type SummaryItem,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
export type SuchanfrageErfassenFieldKey = 'alter_personen' | 'anzahl_personen' | 'ausstattung' | 'budget' | 'ferienart' | 'nutzer' | 'portal' | 'region' | 'reisetage' | 'subregion' | 'suchart' | 'zeitraum_bis' | 'zeitraum_von';

export interface SuchanfrageErfassenForms {
  suchanfragen: StepForm<'suchanfragen'>;
}

// Alias so the option generics stay readable.
type Key = SuchanfrageErfassenFieldKey;

export interface SuchanfrageErfassenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    nutzer?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
    portal?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
}

const DEFAULT_STEPS: Record<string, number> = {"alter_personen": 3, "anzahl_personen": 3, "ausstattung": 3, "budget": 3, "ferienart": 3, "nutzer": 1, "portal": 2, "region": 3, "reisetage": 3, "subregion": 3, "suchart": 3, "zeitraum_bis": 3, "zeitraum_von": 3};
export const SUCHANFRAGEERFASSEN_REVIEW_STEP = 4;

function fromPick<T>(pick: { recordOf(id: string): JourneyRecord | undefined }, form: StepForm, field: string, read: (r: JourneyRecord) => T): T | undefined {
  const id = form.get(field);
  const rec = typeof id === 'string' && id ? pick.recordOf(id) : undefined;
  return rec ? read(rec) : undefined;
}
function isoDaysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// Returns T, not Partial<T>: a Record's index signature is already "maybe
// absent", and Partial<Record<string, string>> does not assign to the
// Record<string, string> useStepForm wants (tsc, live 23.09.2026 — eight
// errors, one per hook, caught only in the sandbox build).
function only<T extends Record<string, unknown>>(obj: T | undefined, keys: string[]): T | undefined {
  if (!obj) return undefined;
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out as T;
}

function hasValues(form: StepForm): boolean {
  return form.keys.some(k => !isEmptyValue(form.values[k]));
}

export function useSuchanfrageErfassenFlow(options: SuchanfrageErfassenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const suchanfragen = useStepForm('suchanfragen', {
    fields: ["nutzer", "suchart", "portal", "zeitraum_von", "zeitraum_bis", "reisetage", "budget", "anzahl_personen", "alter_personen", "region", "subregion", "ferienart", "ausstattung"],
    steps: only(steps, ["nutzer", "suchart", "portal", "zeitraum_von", "zeitraum_bis", "reisetage", "budget", "anzahl_personen", "alter_personen", "region", "subregion", "ferienart", "ausstattung"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["nutzer", "suchart", "portal", "zeitraum_von", "zeitraum_bis", "reisetage", "budget", "anzahl_personen", "alter_personen", "region", "subregion", "ferienart", "ausstattung"]),
    messages: only(options.messages as Record<string, string> | undefined, ["nutzer", "suchart", "portal", "zeitraum_von", "zeitraum_bis", "reisetage", "budget", "anzahl_personen", "alter_personen", "region", "subregion", "ferienart", "ausstattung"]),
  });
  const forms: SuchanfrageErfassenForms = { suchanfragen };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [suchanfragen];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  const searches = {
    nutzer: useRecordSearch(servicePort, 'nutzer', withPickPolicy('nutzer', {
      searchFields: ["vorname", "nachname", "email"] as never,
      toItem: options.items?.nutzer as never,
    })),
    portal: useRecordSearch(servicePort, 'ferienportale', withPickPolicy('portal', {
      searchFields: ["portalname"] as never,
      filter: "r.v_aktiv == True",
      where: (r: JourneyRecord) => r.fields["aktiv"] === true,
      toItem: options.items?.portal as never,
    })),
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  // what the person sees under the search field: the rule that narrows the
  // pick (the owner's, else the plan's) — and the link that changes it
  const hintFor = (key: string, entity: EntityKey, planned: PickWhere | null) => pickHint(key, planned,
    w => whereSentence(w, f => labelOf(entity, f), (f, v) => optionsOf(entity, f).find(o => o.key === String(v))?.label ?? String(v)),
    `#/verwaltung/anwendung?line=intent:suchanfrage-erfassen:read:${entity}`);
  // a fixed value the flow sets itself, as a review row with the link that changes it
  const setting = (entity: EntityKey, field: string, value: unknown): SummaryItem => ({
    key: `setting:${entity}.${field}`, label: labelOf(entity, field),
    value: optionsOf(entity, field).find(o => o.key === String(value))?.label ?? String(value ?? ''),
    href: `#/verwaltung/anwendung?line=intent:suchanfrage-erfassen:write:${entity}.${field}`,
  });
  const picks = {
    nutzer: { ...searches.nutzer, select: { ...searches.nutzer.select, create: false as boolean, hint: hintFor('nutzer', 'nutzer', null as PickWhere | null) } },
    portal: { ...searches.portal, select: { ...searches.portal.select, create: false as boolean, hint: hintFor('portal', 'ferienportale', {"conditions": [{"field": "aktiv", "op": "eq", "value": "true"}], "mode": "all"} as PickWhere | null) } },
  };

  const plan: PlanStep[] = [
    {
      key: 'suchanfragen', entity: 'suchanfragen', form: suchanfragen, primary: true,
      values: (): FormValues => ({
        suchstatus: policyFixedValue('suchanfragen', 'suchstatus') ?? "offen",
      }),

      // the review shows what this step sets itself — changeable on „Deine Anwendung“, not here
      settings: () => [setting('suchanfragen', 'suchstatus', policyFixedValue('suchanfragen', 'suchstatus') ?? "offen")],
    },
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'suchanfrage-erfassen' });

  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: SuchanfrageErfassenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return {
      selectedId: (typeof owner.get(field) === 'string' ? (owner.get(field) as string) : null) || null,
      // `field as never` collapsed the conditional SetArgs<E, never> to never and
      // no argument was assignable any more (tsc, live 23.09.2026); widen `set`
      // itself instead — the label stays a required third argument.
      onSelect: (id: string) => (owner.set as (k: string, v: unknown, l?: string) => void)(field, id, search?.labelOf(id)),
    };
  };
  /** Props for a multi-record pick step: {...flow.picks.x.select} {...flow.pickMany('x')} */
  const pickMany = (field: SuchanfrageErfassenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)));
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); };

  return {
    slug: 'suchanfrage-erfassen' as const,
    draftKey: 'suchanfrage-erfassen' as const,
    entity: 'suchanfragen' as const,
    form: suchanfragen,
    forms, formList, picks, submit, steps,    reviewStep: SUCHANFRAGEERFASSEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,
    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    port: servicePort,
  };
}

export type SuchanfrageErfassenFlow = ReturnType<typeof useSuchanfrageErfassenFlow>;
