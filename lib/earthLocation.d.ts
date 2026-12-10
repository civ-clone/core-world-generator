import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/**
 * The square of `world` at `latitude` (degrees north) and `longitude` (degrees east), as the first `EarthLocation` rule
 *  that answers says, or `null` when `world` isn't one of the Earth maps any rule knows.
 */
export declare const locateOnEarth: (
  world: World,
  latitude: number,
  longitude: number,
  ruleRegistry?: RuleRegistry
) => Tile | null;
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
export declare const nearestOnEarth: (
  world: World,
  latitude: number,
  longitude: number,
  { matches, radius }?: NearestOptions,
  ruleRegistry?: RuleRegistry
) => Tile | null;
export default locateOnEarth;
