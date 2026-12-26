// --- Expired Place Refresh ---
// Saved, favourite and recent addresses keep Google's place id, and Google retires ids over time: Routes
// then answers 404. The address is looked up again by its name and the search retried once.
// No Expo imports, so it runs directly under `node --test`.
import type { JourneyEndpoint, PlaceSuggestion } from '../types';

type Lookup = (query: string) => Promise<PlaceSuggestion[]>;

// Only an exact name match is accepted — routing to a lookalike address would be worse than an error.
async function refresh(endpoint: JourneyEndpoint, lookup: Lookup): Promise<JourneyEndpoint> {
  if (endpoint.kind !== 'place') return endpoint;
  const matches = await lookup(`${endpoint.label}, ${endpoint.secondaryLabel}`.slice(0, 100));
  const match = matches.find((m) => m.mainText === endpoint.label);
  return match ? { ...endpoint, placeId: match.placeId } : endpoint;
}

export async function withFreshPlaces<T>(
  origin: JourneyEndpoint,
  destination: JourneyEndpoint,
  search: (origin: JourneyEndpoint, destination: JourneyEndpoint) => Promise<T>,
  lookup: Lookup
): Promise<T> {
  try {
    return await search(origin, destination);
  } catch (err) {
    if (!(err instanceof Error && err.message.endsWith(' 404'))) throw err;
    const [freshOrigin, freshDestination] = await Promise.all([refresh(origin, lookup), refresh(destination, lookup)]);
    return search(freshOrigin, freshDestination);
  }
}
