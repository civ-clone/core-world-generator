import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import EarthLocation from '../Rules/EarthLocation';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';

const check = (latitude: number, longitude: number): void => {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new RangeError(
      `earthLocation: latitude ${latitude} isn't between -90 and 90.`
    );
  }

  if (!Number.isFinite(longitude)) {
    throw new RangeError(
      `earthLocation: longitude ${longitude} isn't a number.`
    );
  }
};

/**
 * The square of `world` at `latitude` (degrees north) and `longitude` (degrees east), as the first `EarthLocation` rule
 *  that answers says, or `null` when `world` isn't one of the Earth maps any rule knows.
 */
export const locateOnEarth = (
  world: World,
  latitude: number,
  longitude: number,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Tile | null => {
  check(latitude, longitude);

  return (
    ruleRegistry
      .process(EarthLocation, world, latitude, longitude)
      .find((tile): tile is Tile => tile !== null && tile !== undefined) ?? null
  );
};

export type NearestOptions = {
  /** Which squares will do: any, unless given. */
  matches?: (tile: Tile) => boolean;
  /** How far from the place to look, in steps on the world's grid (`ITopology#steps`): 3 unless given. */
  radius?: number;
};

/**
 * The square nearest `latitude` and `longitude` on `world` (`locateOnEarth`) that `matches`, looking outwards up to
 *  `radius` steps: the fewest steps first, then the shortest distance (`ITopology#distance`), then the order the world's
 *  grid lists them (`ITopology#area`), so the same world always gives the same square. `null` when `world` isn't an
 *  Earth map, or no square that near matches.
 *
 * For instance, a mountain on land, `matches: (tile) => tile.isLand()`, or a reef in the sea off a coast,
 *  `matches: (tile) => tile.isWater() && tile.isCoast()`.
 */
export const nearestOnEarth = (
  world: World,
  latitude: number,
  longitude: number,
  { matches = (): boolean => true, radius = 3 }: NearestOptions = {},
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Tile | null => {
  const centre = locateOnEarth(world, latitude, longitude, ruleRegistry);

  if (centre === null) {
    return null;
  }

  if (matches(centre)) {
    return centre;
  }

  const topology = world.topology(),
    x = centre.x(),
    y = centre.y();

  return (
    topology
      .area(x, y, Math.max(0, Math.floor(radius)))
      .map(([tileX, tileY], index) => ({
        index,
        steps: topology.steps(x, y, tileX, tileY),
        distance: topology.distance(x, y, tileX, tileY),
        tileX,
        tileY,
      }))
      .filter(({ steps }) => steps <= radius)
      .sort(
        (a, b) =>
          a.steps - b.steps || a.distance - b.distance || a.index - b.index
      )
      .map(({ tileX, tileY }) => world.get(tileX, tileY))
      .find((tile) => matches(tile)) ?? null
  );
};

export default locateOnEarth;
