import type { Favoriten, Ferienangebote, Suchanfragen } from './app';

export type EnrichedSuchanfragen = Suchanfragen & {
  nutzerName: string;
  portalName: string;
};

export type EnrichedFerienangebote = Ferienangebote & {
  suchanfrageName: string;
  portalName: string;
};

export type EnrichedFavoriten = Favoriten & {
  nutzerName: string;
  angebotName: string;
};
