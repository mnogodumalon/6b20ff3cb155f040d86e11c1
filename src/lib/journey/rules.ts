/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { formatDate, formatDateTime } from '@/lib/formatters';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'nutzer' | 'ferienportale' | 'suchanfragen' | 'ferienangebote' | 'favoriten';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "nutzer": "vorname" | "nachname" | "email";
  "ferienportale": "portalname" | "webadresse";
  "suchanfragen": "alter_personen" | "region" | "subregion" | "fehlermeldung";
  "ferienangebote": "titel" | "angebotslink" | "standort" | "beschreibung";
  "favoriten": "notiz";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "nutzer": never;
  "ferienportale": never;
  "suchanfragen": "nutzer" | "portal";
  "ferienangebote": "suchanfrage" | "portal";
  "favoriten": "nutzer" | "angebot";
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "nutzer": {
    "key": "nutzer",
    "appId": "6b20ff1f4dfe542378e9f84a",
    "label": "Nutzer",
    "pascal": "Nutzer",
    "single": "NutzerEntry"
  },
  "ferienportale": {
    "key": "ferienportale",
    "appId": "6b20ff24455cb7ccbecf78f2",
    "label": "Ferienportale",
    "pascal": "Ferienportale",
    "single": "FerienportaleEntry"
  },
  "suchanfragen": {
    "key": "suchanfragen",
    "appId": "6b20ff259a361277b0d6403c",
    "label": "Suchanfragen",
    "pascal": "Suchanfragen",
    "single": "SuchanfragenEntry"
  },
  "ferienangebote": {
    "key": "ferienangebote",
    "appId": "6b20ff26d5f41f3681951fce",
    "label": "Ferienangebote",
    "pascal": "Ferienangebote",
    "single": "FerienangeboteEntry"
  },
  "favoriten": {
    "key": "favoriten",
    "appId": "6b20ff27df86e52f0304684a",
    "label": "Favoriten",
    "pascal": "Favoriten",
    "single": "FavoritenEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "nutzer": {
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": true,
      "label": "E-Mail-Adresse",
      "writable": true,
      "autoComplete": "email"
    }
  },
  "ferienportale": {
    "portalname": {
      "key": "portalname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Name des Portals",
      "writable": true,
      "maxLength": 4000
    },
    "webadresse": {
      "key": "webadresse",
      "fulltype": "string/url",
      "kind": "url",
      "required": false,
      "label": "Webadresse",
      "writable": true,
      "autoComplete": "url"
    },
    "portaltyp": {
      "key": "portaltyp",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Portaltyp",
      "writable": true,
      "options": [
        "buchungsportal",
        "metasuchmaschine",
        "reiseveranstalter",
        "privatunterkuenfte",
        "online_reisebuero"
      ]
    },
    "anbindung": {
      "key": "anbindung",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": false,
      "label": "Art der Anbindung",
      "writable": true,
      "options": [
        "api",
        "web_scraping",
        "mcp"
      ]
    },
    "aktiv": {
      "key": "aktiv",
      "fulltype": "bool",
      "kind": "bool",
      "required": false,
      "label": "Portal aktiv",
      "writable": true
    }
  },
  "suchanfragen": {
    "nutzer": {
      "key": "nutzer",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Nutzer",
      "writable": true,
      "targetAppId": "6b20ff1f4dfe542378e9f84a",
      "targetEntity": "nutzer"
    },
    "suchart": {
      "key": "suchart",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Suchart",
      "writable": true,
      "options": [
        "portalsuche",
        "freie_suche"
      ]
    },
    "portal": {
      "key": "portal",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Ferienportal",
      "writable": true,
      "targetAppId": "6b20ff24455cb7ccbecf78f2",
      "targetEntity": "ferienportale"
    },
    "zeitraum_von": {
      "key": "zeitraum_von",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Reisezeitraum von",
      "writable": true
    },
    "zeitraum_bis": {
      "key": "zeitraum_bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Reisezeitraum bis",
      "writable": true
    },
    "reisetage": {
      "key": "reisetage",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Anzahl der Reisetage vor Ort",
      "writable": true
    },
    "budget": {
      "key": "budget",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Budget in Euro",
      "writable": true,
      "format": "currency"
    },
    "anzahl_personen": {
      "key": "anzahl_personen",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Anzahl der Personen",
      "writable": true
    },
    "alter_personen": {
      "key": "alter_personen",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Alter der Personen",
      "writable": true,
      "maxLength": 4000
    },
    "region": {
      "key": "region",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Region",
      "writable": true,
      "maxLength": 4000
    },
    "subregion": {
      "key": "subregion",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Subregion",
      "writable": true,
      "maxLength": 4000
    },
    "ferienart": {
      "key": "ferienart",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Ferienart",
      "writable": true,
      "options": [
        "camping",
        "ferienwohnung",
        "hotel"
      ]
    },
    "ausstattung": {
      "key": "ausstattung",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Gewünschte Ausstattung",
      "writable": true,
      "options": [
        "pool",
        "am_meer",
        "spa",
        "liftanlagen",
        "wlan"
      ]
    },
    "suchstatus": {
      "key": "suchstatus",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Suchstatus",
      "writable": true,
      "options": [
        "offen",
        "treffer",
        "keine_treffer"
      ]
    },
    "fehlermeldung": {
      "key": "fehlermeldung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Meldung bei fehlenden Treffern",
      "writable": true
    }
  },
  "ferienangebote": {
    "suchanfrage": {
      "key": "suchanfrage",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Suchanfrage",
      "writable": true,
      "targetAppId": "6b20ff259a361277b0d6403c",
      "targetEntity": "suchanfragen"
    },
    "portal": {
      "key": "portal",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Portal",
      "writable": true,
      "targetAppId": "6b20ff24455cb7ccbecf78f2",
      "targetEntity": "ferienportale"
    },
    "titel": {
      "key": "titel",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Titel",
      "writable": true,
      "maxLength": 4000
    },
    "gesamtpreis": {
      "key": "gesamtpreis",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Gesamtpreis in Euro",
      "writable": true,
      "format": "currency"
    },
    "preis_pro_person": {
      "key": "preis_pro_person",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Preis pro Person in Euro",
      "writable": true,
      "format": "currency"
    },
    "angebotslink": {
      "key": "angebotslink",
      "fulltype": "string/url",
      "kind": "url",
      "required": true,
      "label": "Link zum Angebot",
      "writable": true,
      "autoComplete": "url"
    },
    "bewertung": {
      "key": "bewertung",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Bewertung in Sternen",
      "writable": true
    },
    "bild": {
      "key": "bild",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Bild der Unterkunft",
      "writable": false
    },
    "standort": {
      "key": "standort",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Standort",
      "writable": true,
      "maxLength": 4000
    },
    "unterkunftstyp": {
      "key": "unterkunftstyp",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Unterkunftstyp",
      "writable": true,
      "options": [
        "camping",
        "ferienwohnung",
        "ferienhaus",
        "hotel"
      ]
    },
    "ausstattung": {
      "key": "ausstattung",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Ausstattungsmerkmale",
      "writable": true,
      "options": [
        "pool",
        "am_meer",
        "spa",
        "liftanlagen",
        "wlan"
      ]
    },
    "beschreibung": {
      "key": "beschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Beschreibung",
      "writable": true
    },
    "rang": {
      "key": "rang",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Rang in der Bewertung (1 bis 20)",
      "writable": true
    }
  },
  "favoriten": {
    "nutzer": {
      "key": "nutzer",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Nutzer",
      "writable": true,
      "targetAppId": "6b20ff1f4dfe542378e9f84a",
      "targetEntity": "nutzer"
    },
    "angebot": {
      "key": "angebot",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Ferienangebot",
      "writable": true,
      "targetAppId": "6b20ff26d5f41f3681951fce",
      "targetEntity": "ferienangebote"
    },
    "notiz": {
      "key": "notiz",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Notiz",
      "writable": true
    },
    "versandstatus": {
      "key": "versandstatus",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": false,
      "label": "Versandstatus",
      "writable": true,
      "options": [
        "nicht_versendet",
        "versendet"
      ]
    },
    "versanddatum": {
      "key": "versanddatum",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Versanddatum",
      "writable": true
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "nutzer": [],
  "ferienportale": [
    {
      "kind": "choice",
      "field": "portaltyp",
      "count": 5
    },
    {
      "kind": "choice",
      "field": "anbindung",
      "count": 3
    }
  ],
  "suchanfragen": [
    {
      "kind": "range",
      "from": "zeitraum_von",
      "to": "zeitraum_bis"
    },
    {
      "kind": "choice",
      "field": "suchart",
      "count": 2
    },
    {
      "kind": "choice",
      "field": "ferienart",
      "count": 3
    },
    {
      "kind": "choice",
      "field": "suchstatus",
      "count": 3
    },
    {
      "kind": "record",
      "field": "nutzer",
      "targetEntity": "nutzer"
    },
    {
      "kind": "record",
      "field": "portal",
      "targetEntity": "ferienportale"
    }
  ],
  "ferienangebote": [
    {
      "kind": "choice",
      "field": "unterkunftstyp",
      "count": 4
    },
    {
      "kind": "record",
      "field": "suchanfrage",
      "targetEntity": "suchanfragen"
    },
    {
      "kind": "record",
      "field": "portal",
      "targetEntity": "ferienportale"
    }
  ],
  "favoriten": [
    {
      "kind": "choice",
      "field": "versandstatus",
      "count": 2
    },
    {
      "kind": "record",
      "field": "nutzer",
      "targetEntity": "nutzer"
    },
    {
      "kind": "record",
      "field": "angebot",
      "targetEntity": "ferienangebote"
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "nutzer": [
    "vorname",
    "nachname"
  ],
  "ferienportale": [
    "portalname"
  ],
  "suchanfragen": [
    "alter_personen"
  ],
  "ferienangebote": [
    "titel"
  ],
  "favoriten": [
    "notiz"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
/** A date reads as a date (a target whose only readable fields are `beginn`/`ende` — Doodle KB 6),
 *  a number as a number; a record URL or a bare id is never a name (0.0.389). */
export function displayPart(v: unknown): string {
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return formatDate(s);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return formatDateTime(s);
    if (/^https?:\/\//.test(s) || /^[0-9a-f]{24}$/i.test(s)) return '';
    return s;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

/** „Nicht ausgefüllt“ for a required field, by its kind: a checkbox that is
 *  `false` is NOT filled — the person did not consent (live 03.11.2026: a
 *  consent page validated with the box unticked and the grant took it). Every
 *  other kind is isEmptyValue. */
export function isUnfilled(entity: EntityKey, key: string, v: unknown): boolean {
  if (ruleOf(entity, key)?.kind === 'bool') return v !== true;
  return isEmptyValue(v);
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
