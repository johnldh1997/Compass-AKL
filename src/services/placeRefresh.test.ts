import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withFreshPlaces } from './placeRefresh.ts';
import type { JourneyEndpoint } from '../types.ts';

const place = (placeId: string, label: string): JourneyEndpoint => ({ kind: 'place', placeId, label, secondaryLabel: 'Auckland' });
const here: JourneyEndpoint = { kind: 'coordinates', lat: -36.8, lon: 174.7, label: 'Here' };
const notFound = new Error('Google route request failed 404');
const search = async (_o: JourneyEndpoint, d: JourneyEndpoint) => {
  if (d.kind === 'place' && d.placeId === 'old') throw notFound;
  return d;
};

test('an expired place id is looked up again and the search retried', async () => {
  const result = await withFreshPlaces(here, place('old', 'Sylvia Park'), search, async () => [
    { placeId: 'new', mainText: 'Sylvia Park', secondaryText: 'Auckland' },
  ]);
  assert.equal(result.kind === 'place' && result.placeId, 'new');
});

test('a differently named suggestion is not used, so the 404 stays', async () => {
  await assert.rejects(
    withFreshPlaces(here, place('old', 'Sylvia Park'), search, async () => [
      { placeId: 'new', mainText: 'Sylvia Park Road', secondaryText: 'Auckland' },
    ]),
    notFound
  );
});

test('other failures are not retried', async () => {
  let calls = 0;
  await assert.rejects(
    withFreshPlaces(here, here, async () => {
      calls++;
      throw new Error('Aborted');
    }, async () => [])
  );
  assert.equal(calls, 1);
});
