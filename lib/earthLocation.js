"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nearestOnEarth = exports.locateOnEarth = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const EarthLocation_1 = require("../Rules/EarthLocation");
const check = (latitude, longitude) => {
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
        throw new RangeError(`earthLocation: latitude ${latitude} isn't between -90 and 90.`);
    }
    if (!Number.isFinite(longitude)) {
        throw new RangeError(`earthLocation: longitude ${longitude} isn't a number.`);
    }
};
/**
 * The square of `world` at `latitude` (degrees north) and `longitude` (degrees east), as the first `EarthLocation` rule
 *  that answers says, or `null` when `world` isn't one of the Earth maps any rule knows.
 */
const locateOnEarth = (world, latitude, longitude, ruleRegistry = RuleRegistry_1.instance) => {
    var _a;
    check(latitude, longitude);
    return ((_a = ruleRegistry
        .process(EarthLocation_1.default, world, latitude, longitude)
        .find((tile) => tile !== null && tile !== undefined)) !== null && _a !== void 0 ? _a : null);
};
exports.locateOnEarth = locateOnEarth;
/**
 * The square nearest `latitude` and `longitude` on `world` (`locateOnEarth`) that `matches`, looking outwards up to
 *  `radius` steps: the fewest steps first, then the shortest distance (`ITopology#distance`), then the order the world's
 *  grid lists them (`ITopology#area`), so the same world always gives the same square. `null` when `world` isn't an
 *  Earth map, or no square that near matches.
 *
 * For instance, a mountain on land, `matches: (tile) => tile.isLand()`, or a reef in the sea off a coast,
 *  `matches: (tile) => tile.isWater() && tile.isCoast()`.
 */
const nearestOnEarth = (world, latitude, longitude, { matches = () => true, radius = 3 } = {}, ruleRegistry = RuleRegistry_1.instance) => {
    var _a;
    const centre = (0, exports.locateOnEarth)(world, latitude, longitude, ruleRegistry);
    if (centre === null) {
        return null;
    }
    if (matches(centre)) {
        return centre;
    }
    const topology = world.topology(), x = centre.x(), y = centre.y();
    return ((_a = topology
        .area(x, y, Math.max(0, Math.floor(radius)))
        .map(([tileX, tileY], index) => ({
        index,
        steps: topology.steps(x, y, tileX, tileY),
        distance: topology.distance(x, y, tileX, tileY),
        tileX,
        tileY,
    }))
        .filter(({ steps }) => steps <= radius)
        .sort((a, b) => a.steps - b.steps || a.distance - b.distance || a.index - b.index)
        .map(({ tileX, tileY }) => world.get(tileX, tileY))
        .find((tile) => matches(tile))) !== null && _a !== void 0 ? _a : null);
};
exports.nearestOnEarth = nearestOnEarth;
exports.default = exports.locateOnEarth;
//# sourceMappingURL=earthLocation.js.map