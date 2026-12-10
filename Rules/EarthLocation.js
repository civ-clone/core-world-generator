"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EarthLocation = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Which square of `world` is at a real place on the Earth, given its latitude (degrees north, -90 to 90) and longitude
 *  (degrees east, any value: 190 is -170). Each package that lays out an Earth answers for its own maps, and `null`
 *  for any other world, so it doesn't matter which rule set a game uses: ask with `locateOnEarth` (`lib/earthLocation`),
 *  which takes the first answer that isn't `null`.
 *
 * The Earth maps are drawn by hand, so the answer is approximate: the square nearest where the map has the place, give
 *  or take a square or two. To find a square of a certain kind (land, or the sea off a coast), use `nearestOnEarth`.
 */
class EarthLocation extends Rule_1.default {
}
exports.EarthLocation = EarthLocation;
exports.default = EarthLocation;
//# sourceMappingURL=EarthLocation.js.map