import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Nutzer {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
  };
}

export interface Ferienportale {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    portalname?: string;
    webadresse?: string;
    portaltyp?: LookupValue;
    anbindung?: LookupValue;
    aktiv?: boolean;
  };
}

export interface Suchanfragen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    nutzer?: RecordUrl; // applookup -> URL zu 'Nutzer' Record
    suchart?: LookupValue;
    portal?: RecordUrl; // applookup -> URL zu 'Ferienportale' Record
    zeitraum_von?: string; // Format: YYYY-MM-DD oder ISO String
    zeitraum_bis?: string; // Format: YYYY-MM-DD oder ISO String
    reisetage?: number;
    budget?: number;
    anzahl_personen?: number;
    alter_personen?: string;
    region?: string;
    subregion?: string;
    ferienart?: LookupValue;
    ausstattung?: LookupValue[];
    suchstatus?: LookupValue;
    fehlermeldung?: string;
  };
}

export interface Ferienangebote {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    suchanfrage?: RecordUrl; // applookup -> URL zu 'Suchanfragen' Record
    portal?: RecordUrl; // applookup -> URL zu 'Ferienportale' Record
    titel?: string;
    gesamtpreis?: number;
    preis_pro_person?: number;
    angebotslink?: string;
    bewertung?: number;
    bild?: string;
    standort?: string;
    unterkunftstyp?: LookupValue;
    ausstattung?: LookupValue[];
    beschreibung?: string;
    rang?: number;
  };
}

export interface Favoriten {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    nutzer?: RecordUrl; // applookup -> URL zu 'Nutzer' Record
    angebot?: RecordUrl; // applookup -> URL zu 'Ferienangebote' Record
    notiz?: string;
    versandstatus?: LookupValue;
    versanddatum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export const APP_IDS = {
  NUTZER: '6b20ff1f4dfe542378e9f84a',
  FERIENPORTALE: '6b20ff24455cb7ccbecf78f2',
  SUCHANFRAGEN: '6b20ff259a361277b0d6403c',
  FERIENANGEBOTE: '6b20ff26d5f41f3681951fce',
  FAVORITEN: '6b20ff27df86e52f0304684a',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'ferienportale': {
    portaltyp: [{ key: "buchungsportal", get label() { return lookupLabel('ferienportale', 'portaltyp', "buchungsportal") ?? "Buchungsportal"; } }, { key: "metasuchmaschine", get label() { return lookupLabel('ferienportale', 'portaltyp', "metasuchmaschine") ?? "Metasuchmaschine"; } }, { key: "reiseveranstalter", get label() { return lookupLabel('ferienportale', 'portaltyp', "reiseveranstalter") ?? "Reiseveranstalter"; } }, { key: "privatunterkuenfte", get label() { return lookupLabel('ferienportale', 'portaltyp', "privatunterkuenfte") ?? "Privatunterkünfte"; } }, { key: "online_reisebuero", get label() { return lookupLabel('ferienportale', 'portaltyp', "online_reisebuero") ?? "Online-Reisebüro"; } }],
    anbindung: [{ key: "api", get label() { return lookupLabel('ferienportale', 'anbindung', "api") ?? "Schnittstelle (API)"; } }, { key: "web_scraping", get label() { return lookupLabel('ferienportale', 'anbindung', "web_scraping") ?? "Web-Scraping"; } }, { key: "mcp", get label() { return lookupLabel('ferienportale', 'anbindung', "mcp") ?? "MCP-Protokoll"; } }],
  },
  'suchanfragen': {
    suchart: [{ key: "portalsuche", get label() { return lookupLabel('suchanfragen', 'suchart', "portalsuche") ?? "Suche über ein Ferienportal"; } }, { key: "freie_suche", get label() { return lookupLabel('suchanfragen', 'suchart', "freie_suche") ?? "Freie Internetsuche"; } }],
    ferienart: [{ key: "camping", get label() { return lookupLabel('suchanfragen', 'ferienart', "camping") ?? "Camping"; } }, { key: "ferienwohnung", get label() { return lookupLabel('suchanfragen', 'ferienart', "ferienwohnung") ?? "Ferienwohnung"; } }, { key: "hotel", get label() { return lookupLabel('suchanfragen', 'ferienart', "hotel") ?? "Hotel"; } }],
    ausstattung: [{ key: "pool", get label() { return lookupLabel('suchanfragen', 'ausstattung', "pool") ?? "Pool"; } }, { key: "am_meer", get label() { return lookupLabel('suchanfragen', 'ausstattung', "am_meer") ?? "Am Meer"; } }, { key: "spa", get label() { return lookupLabel('suchanfragen', 'ausstattung', "spa") ?? "Spa"; } }, { key: "liftanlagen", get label() { return lookupLabel('suchanfragen', 'ausstattung', "liftanlagen") ?? "Liftanlagen in der Nähe"; } }, { key: "wlan", get label() { return lookupLabel('suchanfragen', 'ausstattung', "wlan") ?? "WLAN"; } }],
    suchstatus: [{ key: "offen", get label() { return lookupLabel('suchanfragen', 'suchstatus', "offen") ?? "Offen"; } }, { key: "treffer", get label() { return lookupLabel('suchanfragen', 'suchstatus', "treffer") ?? "Treffer gefunden"; } }, { key: "keine_treffer", get label() { return lookupLabel('suchanfragen', 'suchstatus', "keine_treffer") ?? "Keine Treffer"; } }],
  },
  'ferienangebote': {
    unterkunftstyp: [{ key: "camping", get label() { return lookupLabel('ferienangebote', 'unterkunftstyp', "camping") ?? "Camping"; } }, { key: "ferienwohnung", get label() { return lookupLabel('ferienangebote', 'unterkunftstyp', "ferienwohnung") ?? "Ferienwohnung"; } }, { key: "ferienhaus", get label() { return lookupLabel('ferienangebote', 'unterkunftstyp', "ferienhaus") ?? "Ferienhaus"; } }, { key: "hotel", get label() { return lookupLabel('ferienangebote', 'unterkunftstyp', "hotel") ?? "Hotel"; } }],
    ausstattung: [{ key: "pool", get label() { return lookupLabel('ferienangebote', 'ausstattung', "pool") ?? "Pool"; } }, { key: "am_meer", get label() { return lookupLabel('ferienangebote', 'ausstattung', "am_meer") ?? "Am Meer"; } }, { key: "spa", get label() { return lookupLabel('ferienangebote', 'ausstattung', "spa") ?? "Spa"; } }, { key: "liftanlagen", get label() { return lookupLabel('ferienangebote', 'ausstattung', "liftanlagen") ?? "Liftanlagen in der Nähe"; } }, { key: "wlan", get label() { return lookupLabel('ferienangebote', 'ausstattung', "wlan") ?? "WLAN"; } }],
  },
  'favoriten': {
    versandstatus: [{ key: "nicht_versendet", get label() { return lookupLabel('favoriten', 'versandstatus', "nicht_versendet") ?? "Noch nicht versendet"; } }, { key: "versendet", get label() { return lookupLabel('favoriten', 'versandstatus', "versendet") ?? "Per E-Mail versendet"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'nutzer': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
  },
  'ferienportale': {
    'portalname': 'string/text',
    'webadresse': 'string/url',
    'portaltyp': 'lookup/select',
    'anbindung': 'lookup/radio',
    'aktiv': 'bool',
  },
  'suchanfragen': {
    'nutzer': 'applookup/select',
    'suchart': 'lookup/radio',
    'portal': 'applookup/select',
    'zeitraum_von': 'date/date',
    'zeitraum_bis': 'date/date',
    'reisetage': 'number',
    'budget': 'number',
    'anzahl_personen': 'number',
    'alter_personen': 'string/text',
    'region': 'string/text',
    'subregion': 'string/text',
    'ferienart': 'lookup/select',
    'ausstattung': 'multiplelookup/checkbox',
    'suchstatus': 'lookup/select',
    'fehlermeldung': 'string/textarea',
  },
  'ferienangebote': {
    'suchanfrage': 'applookup/select',
    'portal': 'applookup/select',
    'titel': 'string/text',
    'gesamtpreis': 'number',
    'preis_pro_person': 'number',
    'angebotslink': 'string/url',
    'bewertung': 'number',
    'bild': 'file',
    'standort': 'string/text',
    'unterkunftstyp': 'lookup/select',
    'ausstattung': 'multiplelookup/checkbox',
    'beschreibung': 'string/textarea',
    'rang': 'number',
  },
  'favoriten': {
    'nutzer': 'applookup/select',
    'angebot': 'applookup/select',
    'notiz': 'string/textarea',
    'versandstatus': 'lookup/radio',
    'versanddatum': 'date/datetimeminute',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateNutzer = StripLookup<Nutzer['fields']>;
export type CreateFerienportale = StripLookup<Ferienportale['fields']>;
export type CreateSuchanfragen = StripLookup<Suchanfragen['fields']>;
export type CreateFerienangebote = StripLookup<Ferienangebote['fields']>;
export type CreateFavoriten = StripLookup<Favoriten['fields']>;