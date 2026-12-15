// Auto-generated. Per-entity form-enhancements config for "Suchanfragen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["nutzer", "suchart", "portal", {"row": ["zeitraum_von", "zeitraum_bis"]}, {"row": ["anzahl_personen", "reisetage"], "cols": "1fr 1fr"}, "alter_personen", {"row": ["region", "subregion"], "cols": "1fr 1fr"}, "ferienart", "budget", "ausstattung", "suchstatus", "fehlermeldung"],
  defaults: {
    'zeitraum_von': { kind: 'today' },
    'zeitraum_bis': { kind: 'todayOffset', days: 7 },
    'suchstatus': { kind: 'lookup', key: 'offen', label: 'Offen' },
    'anzahl_personen': { kind: 'literal', value: 1 },
  },
  computed: {
    'reisetage': { kind: 'dateDiff', from: 'zeitraum_von', to: 'zeitraum_bis', unit: 'days' },
    '_suche_dauer_tage': { kind: 'dateDiff', from: 'zeitraum_von', to: 'zeitraum_bis', unit: 'days' },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
