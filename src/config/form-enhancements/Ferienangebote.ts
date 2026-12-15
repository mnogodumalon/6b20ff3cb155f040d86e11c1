// Auto-generated. Per-entity form-enhancements config for "Ferienangebote".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["titel", "suchanfrage", "angebotslink", "portal", "unterkunftstyp", "standort", {"row": ["gesamtpreis", "preis_pro_person"], "cols": "1fr 1fr"}, {"row": ["bewertung", "rang"], "cols": "1fr 1fr"}, "ausstattung", "beschreibung"],
  defaults: {},
  computed: {
    'preis_pro_person': { op: 'div', left: { kind: 'field', key: 'gesamtpreis' }, right: { kind: 'applookup', ownKey: 'suchanfrage', lookupKey: 'anzahl_personen' } },
  },
  numberFields: {
    'bewertung': { max: 5 },
    'rang': { max: 20 },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
