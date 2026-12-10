"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.instance = exports.EarthStartPlaceRegistry = void 0;
const EarthStartPlace_1 = require("./EarthStartPlace");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
/**
 * The Earth start places plugins give (`EarthStartPlace`), which the Earth generators read for a civilization that has
 *  no start square of their own on a map. A civilization with a start square on a map keeps it.
 */
class EarthStartPlaceRegistry extends EntityRegistry_1.default {
    constructor() {
        super(EarthStartPlace_1.default);
    }
    /** The place registered for `CivilizationType` (the first, when there are several), or `null`. */
    getByCivilization(CivilizationType) {
        var _a;
        return ((_a = this.entries().find((place) => place.civilizationType() === CivilizationType)) !== null && _a !== void 0 ? _a : null);
    }
}
exports.EarthStartPlaceRegistry = EarthStartPlaceRegistry;
exports.instance = new EarthStartPlaceRegistry();
exports.default = EarthStartPlaceRegistry;
//# sourceMappingURL=EarthStartPlaceRegistry.js.map