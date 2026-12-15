import type { EnrichedFavoriten, EnrichedFerienangebote, EnrichedSuchanfragen } from '@/types/enriched';
import type { Favoriten, Ferienangebote, Ferienportale, Nutzer, Suchanfragen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface SuchanfragenMaps {
  nutzerMap: Map<string, Nutzer>;
  ferienportaleMap: Map<string, Ferienportale>;
}

export function enrichSuchanfragen(
  suchanfragen: Suchanfragen[],
  maps: SuchanfragenMaps
): EnrichedSuchanfragen[] {
  return suchanfragen.map(r => ({
    ...r,
    nutzerName: resolveDisplay(r.fields.nutzer, maps.nutzerMap, 'vorname', 'nachname'),
    portalName: resolveDisplay(r.fields.portal, maps.ferienportaleMap, 'portalname'),
  }));
}

interface FerienangeboteMaps {
  suchanfragenMap: Map<string, Suchanfragen>;
  ferienportaleMap: Map<string, Ferienportale>;
}

export function enrichFerienangebote(
  ferienangebote: Ferienangebote[],
  maps: FerienangeboteMaps
): EnrichedFerienangebote[] {
  return ferienangebote.map(r => ({
    ...r,
    suchanfrageName: resolveDisplay(r.fields.suchanfrage, maps.suchanfragenMap, 'alter_personen'),
    portalName: resolveDisplay(r.fields.portal, maps.ferienportaleMap, 'portalname'),
  }));
}

interface FavoritenMaps {
  nutzerMap: Map<string, Nutzer>;
  ferienangeboteMap: Map<string, Ferienangebote>;
}

export function enrichFavoriten(
  favoriten: Favoriten[],
  maps: FavoritenMaps
): EnrichedFavoriten[] {
  return favoriten.map(r => ({
    ...r,
    nutzerName: resolveDisplay(r.fields.nutzer, maps.nutzerMap, 'vorname', 'nachname'),
    angebotName: resolveDisplay(r.fields.angebot, maps.ferienangeboteMap, 'titel'),
  }));
}
