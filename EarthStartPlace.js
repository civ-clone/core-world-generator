"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EarthStartPlace = exports.earthMapKey = void 0;
/**
 * The key one of the Earth maps is known by here: its grid (`World#topologyId()`), which Earth (`World#generatorId()`)
 *  and its size, as `'square/earth/80x50'`, `'hex-odd-r/earth-civ5/80x52'` or `'staggered-iso/earth/50x80'`.
 */
const earthMapKey = (topologyId, generatorId, width, height) => `${topologyId}/${generatorId}/${width}x${height}`;
exports.earthMapKey = earthMapKey;
const copy = (squares) => Object.fromEntries(Object.entries(squares).map(([mapKey, { x, y }]) => [mapKey, { x, y }]));
/**
 * Where a civilization starts on the Earth, as a real place (its capital, say): latitude in degrees north and longitude
 *  in degrees east. Each Earth generator turns it into a square on each of its maps, as near the place as there is land
 *  that no other civilization starts on, so a plugin that adds a civilization doesn't need to know every map.
 *
 *  `overrides` gives the square on particular maps (`earthMapKey`), where the one found isn't wanted.
 */
class EarthStartPlace {
    constructor(CivilizationType, latitude, longitude, overrides = {}) {
        if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
            throw new RangeError(`EarthStartPlace: latitude ${latitude} isn't between -90 and 90.`);
        }
        if (!Number.isFinite(longitude)) {
            throw new RangeError(`EarthStartPlace: longitude ${longitude} isn't a number.`);
        }
        this._civilizationType = CivilizationType;
        this._latitude = latitude;
        this._longitude = longitude;
        this._overrides = copy(overrides);
    }
    civilizationType() {
        return this._civilizationType;
    }
    latitude() {
        return this._latitude;
    }
    longitude() {
        return this._longitude;
    }
    /** The square given for the map `mapKey` (`earthMapKey`), or `null` when the place decides. */
    override(mapKey) {
        const coordinates = this._overrides[mapKey];
        return coordinates === undefined ? null : { ...coordinates };
    }
    overrides() {
        return copy(this._overrides);
    }
}
exports.EarthStartPlace = EarthStartPlace;
exports.default = EarthStartPlace;
//# sourceMappingURL=EarthStartPlace.js.map