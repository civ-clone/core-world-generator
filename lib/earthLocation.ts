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

/** `longitude` in degrees east, brought into -180 (included) to 180 (not). */
export const normaliseLongitude = (longitude: number): number =>
  ((((longitude + 180) % 360) + 360) % 360) - 180;

/**
 * The square of `world` at `latitude` (degrees north) and `longitude` (degrees east), as the first `EarthLocation` rule
 *  that answers with a square of `world` says, or `null` when `world` isn't one of the Earth maps any rule knows. The
 *  rules are asked with the longitude brought into -180 to 180 (`normaliseLongitude`).
 *
 * The rules are found by class, so the generators and the plugin asking must share one copy of this package: with two,
 *  each sees only its own copy's rules and this is `null` everywhere.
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
      .process(EarthLocation, world, latitude, normaliseLongitude(longitude))
      .find(
        (tile): tile is Tile =>
          tile !== null && tile !== undefined && world.includes(tile)
      ) ?? null
  );
};

export type NearestOptions = {
  /** Which squares will do: any, unless given. */
  matches?: (tile: Tile) => boolean;
  /**
   * How far from the place to look, in steps on the world's grid (`ITopology#steps`): 3 unless given. A whole number of
   *  0 or more: a fraction is rounded down, and anything more than the world is wide or tall looks over all of it.
   */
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
  if (Number.isNaN(radius) || radius < 0) {
    throw new RangeError(`nearestOnEarth: radius ${radius} isn't 0 or more.`);
  }

  const centre = locateOnEarth(world, latitude, longitude, ruleRegistry);

  if (centre === null) {
    return null;
  }

  if (matches(centre)) {
    return centre;
  }

  const topology = world.topology(),
    x = centre.x(),
    y = centre.y(),
    // Never more than the world: an area that size covers it, and an endless radius would never finish.
    reach = Math.min(
      Math.floor(radius),
      Math.max(world.width(), world.height())
    );

  return (
    topology
      .area(x, y, reach)
      .map(([tileX, tileY], index) => ({
        index,
        steps: topology.steps(x, y, tileX, tileY),
        distance: topology.distance(x, y, tileX, tileY),
        tileX,
        tileY,
      }))
      .filter(({ steps }) => steps <= reach)
      .sort(
        (a, b) =>
          a.steps - b.steps || a.distance - b.distance || a.index - b.index
      )
      .map(({ tileX, tileY }) => world.get(tileX, tileY))
      .find((tile) => matches(tile)) ?? null
  );
};

export default locateOnEarth;
