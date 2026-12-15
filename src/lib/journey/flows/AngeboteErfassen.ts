/**
 * useAngeboteErfassenFlow — the plumbing of the flow « Angebote zur Suche erfassen », generated from the plan.
 *
 * Writes `ferienangebote` SEVERAL times — one record per entry of `flow.lists.ferienangebote`; the form is the editor of one entry: asks `suchanfrage`, `titel`, `gesamtpreis`, `preis_pro_person`, `angebotslink`, `bewertung`, `bild`, `standort`, `unterkunftstyp`, `ausstattung`, `beschreibung`, `rang`; sets `portal` itself.
Changes `suchanfragen`: the record to change is picked (`flow.pick('suchanfragen')`), the form is prefilled with its values; asks `suchstatus`, `fehlermeldung`.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 5)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   Lists (several records of one entity per run): `flow.lists.<key>` holds the
 *   entries — `add()` validates the editor form and takes its values as one more
 *   record, `remove(id)`, `edit(id)` (back into the editor), `entries`, `count`.
 *   Render the editor's fields INSIDE <ListEntries list={flow.lists.<key>}> (the
 *   block adds „Hinzufügen“ and the entry list); „Weiter“ on that step takes a
 *   filled editor as one more entry and needs at least one entry.
 *
 *   const flow = useAngeboteErfassenFlow({
 *     steps: { suchanfragen: 1, suchanfrage: 2, suchstatus: 3, fehlermeldung: 3, titel: 4, gesamtpreis: 4, preis_pro_person: 4, angebotslink: 4, bewertung: 4, bild: 4, standort: 4, unterkunftstyp: 4, ausstattung: 4, beschreibung: 4, rang: 4 },
 *     items: { suchanfrage: r => ({ id: r.id, title: fieldText(r, 'region') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <EntitySelectStep {...flow.picks.suchanfrage.select} {...flow.pick('suchanfrage')} />
 *     // the record this flow changes: <EntitySelectStep {...flow.picks.suchanfragen.select} {...flow.pick('suchanfragen')} />
 *     <Bound form={flow.forms.suchanfragen} name="suchstatus" />
 *     <Bound form={flow.forms.suchanfragen} name="fehlermeldung" />
 *     <ListEntries list={flow.lists.ferienangebote}><Bound form={flow.forms.ferienangebote} name="titel" /><Bound form={flow.forms.ferienangebote} name="gesamtpreis" /><Bound form={flow.forms.ferienangebote} name="preis_pro_person" /><Bound form={flow.forms.ferienangebote} name="angebotslink" /><Bound form={flow.forms.ferienangebote} name="bewertung" /><Bound form={flow.forms.ferienangebote} name="bild" /><Bound form={flow.forms.ferienangebote} name="standort" /><Bound form={flow.forms.ferienangebote} name="unterkunftstyp" /><Bound form={flow.forms.ferienangebote} name="ausstattung" /><Bound form={flow.forms.ferienangebote} name="beschreibung" /><Bound form={flow.forms.ferienangebote} name="rang" /></ListEntries>
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} />}
 *   </IntentWizardShell>
 */
import { useEffect, useState } from 'react';
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion,
  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep, type SummaryItem,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
import { entityLabel } from '@/lib/journey/rules';
export type AngeboteErfassenFieldKey = 'angebotslink' | 'ausstattung' | 'beschreibung' | 'bewertung' | 'bild' | 'fehlermeldung' | 'gesamtpreis' | 'preis_pro_person' | 'rang' | 'standort' | 'suchanfrage' | 'suchanfragen' | 'suchstatus' | 'titel' | 'unterkunftstyp';

export interface AngeboteErfassenForms {
  ferienangebote: StepForm<'ferienangebote'>;
  suchanfragen: StepForm<'suchanfragen'>;
}

// Alias so the option generics stay readable.
type Key = AngeboteErfassenFieldKey;

export interface AngeboteErfassenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    suchanfrage?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
    suchanfragen?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
}

/** One entry of a list the flow creates several records from (`flow.lists.<key>`). */
export interface ListEntry { id: string; values: FormValues; labels: Record<string, string>; rows: SummaryItem[] }

const DEFAULT_STEPS: Record<string, number> = {"angebotslink": 4, "ausstattung": 4, "beschreibung": 4, "bewertung": 4, "bild": 4, "fehlermeldung": 3, "gesamtpreis": 4, "preis_pro_person": 4, "rang": 4, "standort": 4, "suchanfrage": 2, "suchanfragen": 1, "suchstatus": 3, "titel": 4, "unterkunftstyp": 4};
export const ANGEBOTEERFASSEN_REVIEW_STEP = 5;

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

export function useAngeboteErfassenFlow(options: AngeboteErfassenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const [suchanfragenTargetId, setSuchanfragenTargetId] = useState<string | null>(null);
  const ferienangebote = useStepForm('ferienangebote', {
    fields: ["suchanfrage", "titel", "gesamtpreis", "preis_pro_person", "angebotslink", "bewertung", "bild", "standort", "unterkunftstyp", "ausstattung", "beschreibung", "rang"],
    steps: only(steps, ["suchanfrage", "titel", "gesamtpreis", "preis_pro_person", "angebotslink", "bewertung", "bild", "standort", "unterkunftstyp", "ausstattung", "beschreibung", "rang"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["suchanfrage", "titel", "gesamtpreis", "preis_pro_person", "angebotslink", "bewertung", "bild", "standort", "unterkunftstyp", "ausstattung", "beschreibung", "rang"]),
    messages: only(options.messages as Record<string, string> | undefined, ["suchanfrage", "titel", "gesamtpreis", "preis_pro_person", "angebotslink", "bewertung", "bild", "standort", "unterkunftstyp", "ausstattung", "beschreibung", "rang"]),
  });
  const suchanfragen = useStepForm('suchanfragen', {
    fields: ["suchstatus", "fehlermeldung"],
    steps: only(steps, ["suchstatus", "fehlermeldung"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["suchstatus", "fehlermeldung"]),
    messages: only(options.messages as Record<string, string> | undefined, ["suchstatus", "fehlermeldung"]),
  });
  const [ferienangeboteEntries, setFerienangeboteEntries] = useState<ListEntry[]>([]);
  const forms: AngeboteErfassenForms = { ferienangebote, suchanfragen };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [suchanfragen];
  const allForms: StepForm[] = [ferienangebote, suchanfragen];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  const searches = {
    suchanfrage: useRecordSearch(servicePort, 'suchanfragen', withPickPolicy('suchanfrage', {
      searchFields: ["region"] as never,
      filter: "r.v_suchstatus == 'offen'",
      where: (r: JourneyRecord) => (fieldLookup(r, "suchstatus")?.key ?? null) === "offen",
      toItem: options.items?.suchanfrage as never,
    })),
    suchanfragen: useRecordSearch(servicePort, 'suchanfragen', withPickPolicy('suchanfragen', {
      searchFields: ["region"] as never,
      filter: "r.v_suchstatus == 'offen'",
      where: (r: JourneyRecord) => (fieldLookup(r, "suchstatus")?.key ?? null) === "offen",
      toItem: options.items?.suchanfragen as never,
    })),
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  // what the person sees under the search field: the rule that narrows the
  // pick (the owner's, else the plan's) — and the link that changes it
  const hintFor = (key: string, entity: EntityKey, planned: PickWhere | null) => pickHint(key, planned,
    w => whereSentence(w, f => labelOf(entity, f), (f, v) => optionsOf(entity, f).find(o => o.key === String(v))?.label ?? String(v)),
    `#/verwaltung/anwendung?line=intent:angebote-erfassen:read:${entity}`);
  const picks = {
    suchanfrage: { ...searches.suchanfrage, select: { ...searches.suchanfrage.select, create: false as boolean, hint: hintFor('suchanfrage', 'suchanfragen', {"conditions": [{"field": "suchstatus", "op": "eq", "value": "offen"}], "mode": "all"} as PickWhere | null) } },
    suchanfragen: { ...searches.suchanfragen, select: { ...searches.suchanfragen.select, create: false as boolean, hint: hintFor('suchanfragen', 'suchanfragen', {"conditions": [{"field": "suchstatus", "op": "eq", "value": "offen"}], "mode": "all"} as PickWhere | null) } },
  };

  // Lists — several records of one entity in one run („ein paar Termine“): the
  // editor form takes one entry at a time, `add()` validates it and puts it on
  // the list, the plan creates one record per entry (02.11.2026: the wish said
  // several, the flow made exactly one and nobody reported the difference)
  const lists = {
    ferienangebote: {
      entries: ferienangeboteEntries,
      count: ferienangeboteEntries.length,
      label: entityLabel('ferienangebote'),
      /** Validates the editor and takes its values as one more `ferienangebote`; false when a required field is empty. */
      add: (): boolean => {
        if (!ferienangebote.validate()) return false;
        const rows = ferienangebote.summary().filter(r => r.value !== '—');
        const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        setFerienangeboteEntries(list => [...list, { id, values: ferienangebote.payload(), labels: { ...ferienangebote.labels }, rows }]);
        ferienangebote.reset();
        return true;
      },
      remove: (id: string) => setFerienangeboteEntries(list => list.filter(e => e.id !== id)),
      /** Takes an entry back into the editor to change it. */
      edit: (id: string) => {
        const e = ferienangeboteEntries.find(x => x.id === id);
        if (!e) return;
        setFerienangeboteEntries(list => list.filter(x => x.id !== id));
        ferienangebote.reset(e.values, e.labels);
      },
    },
  };
  const plan: PlanStep[] = [
    ...ferienangeboteEntries.map((entry, i) => ({
      key: `ferienangebote:${entry.id}`, entity: 'ferienangebote', label: `${entityLabel('ferienangebote')} ${i + 1}`,
      values: (): FormValues => ({
        ...entry.values,
        portal: policyFixedValue('ferienangebote', 'portal') ?? fromPick(picks.suchanfrage, forms.ferienangebote, "suchanfrage", r => fieldRef(r, "portal")),
      }),
      // the review lists every entry („1. Termin: …“); „Ändern“ leads back to the list's step
      review: () => entry.rows.map(r => ({ ...r, key: `ferienangebote:${entry.id}:${r.key}`, label: `${i + 1}. ${r.label}`, step: steps[r.key] })),
    } as PlanStep)),
    {
      key: 'suchanfragen', entity: 'suchanfragen', form: suchanfragen, primary: true,
      updates: () => suchanfragenTargetId ?? undefined,
      // the review names the record this step changes; "Ändern" leads back to its pick
      target: () => suchanfragenTargetId
        ? { key: 'target:suchanfragen', label: entityLabel('suchanfragen'), value: picks.suchanfragen.labelOf(suchanfragenTargetId) ?? suchanfragenTargetId, step: steps.suchanfragen }
        : undefined,    },
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'angebote-erfassen' });

  /** The record(s) this flow CHANGES: picked through {...flow.picks.<entity>.select} {...flow.pick('<entity>')};
   *  picking prefills the form with the record's current values, and the plan step updates that record. */
  const targets = {
    suchanfragen: {
      selectedId: suchanfragenTargetId,
      onSelect: (id: string) => {
        setSuchanfragenTargetId(id);
        const rec = picks.suchanfragen.recordOf(id);
        if (rec) suchanfragen.reset({ suchstatus: fieldLookup(rec, "suchstatus")?.key, fehlermeldung: fieldText(rec, "fehlermeldung"), });
      },
      get record(): JourneyRecord | undefined { return suchanfragenTargetId ? picks.suchanfragen.recordOf(suchanfragenTargetId) : undefined; },
    },
  };
  // Opened for one record — `#/intents/angebote-erfassen?record=<id>`, the dashboard's
  // flowActionFor(): that record is the one to change. Loaded, taken into the
  // pick and selected — when this flow may change it at all (the pick's rule).
  const [linkedId] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('record'));
  useEffect(() => {
    if (!linkedId) return;
    let on = true;
    void servicePort.get('suchanfragen', linkedId).then(rec => {
      if (!on || !rec || !((r: JourneyRecord) => (fieldLookup(r, "suchstatus")?.key ?? null) === "offen")(rec)) return;
      picks.suchanfragen.adopt(rec);
      targets.suchanfragen.onSelect(rec.id);
    }).catch(() => undefined);
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, [linkedId]);
  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: AngeboteErfassenFieldKey) => {
    if (field in targets) {
      const t = targets[field as keyof typeof targets];
      return { selectedId: t.selectedId, onSelect: t.onSelect };
    }
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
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
  const pickMany = (field: AngeboteErfassenFieldKey) => {
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)))    // the list's step: a filled editor is taken as one more entry; at least one entry is needed
    && (steps['suchanfrage'] !== n || (hasValues(ferienangebote) ? lists.ferienangebote.add() : ferienangeboteEntries.length > 0 || ferienangebote.validate()))    && Object.entries(targets).every(([k, t]) => steps[k] !== n || !!t.selectedId);
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); ferienangebote.reset(); setFerienangeboteEntries([]); setSuchanfragenTargetId(null); };

  return {
    slug: 'angebote-erfassen' as const,
    draftKey: 'angebote-erfassen' as const,
    entity: 'suchanfragen' as const,
    form: suchanfragen,
    forms, formList, picks, submit, steps, targets, lists,    reviewStep: ANGEBOTEERFASSEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,
    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    port: servicePort,
  };
}

export type AngeboteErfassenFlow = ReturnType<typeof useAngeboteErfassenFlow>;
