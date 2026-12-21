"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.allowedCivilizations = exports.civilizationAllowed = exports.CivilizationAllowed = exports.mapToPlay = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Rule_1 = require("@civ-clone/core-rule/Rule");
/** The map `world` is, as a `CivilizationAllowed` rule is asked about it. */
const mapToPlay = (world) => ({
    topologyId: world.topologyId(),
    generatorId: world.generatorId(),
    width: world.width(),
    height: world.height(),
});
exports.mapToPlay = mapToPlay;
/**
 * Whether a civilization may play on `map`, beside the civilizations `chosen` already. Every one of these rules whose
 *  criteria match must answer `true`: one `false` rules the civilization out, and with none registered (or all of
 *  them switched off) any of them may play.
 *
 * It's for civilizations that can't share a map, such as two whose fixed starts on an Earth map are too close to play
 *  from. It's asked before the world is built (in a game's setup) as well as when the players are seated, so it gets
 *  the map rather than the world.
 *
 * Register `CivilizationAllowed` itself, not a subclass: registering a subclass's rule doesn't clear the registry's
 *  cached list of `CivilizationAllowed` rules, so once that list has been asked for, the subclass's rule would never
 *  be.
 */
class CivilizationAllowed extends Rule_1.default {
}
exports.CivilizationAllowed = CivilizationAllowed;
exports.default = CivilizationAllowed;
/**
 * Whether every `CivilizationAllowed` rule whose criteria match lets `CivilizationType` play on `map` beside `chosen`.
 *  `true` with none registered, or all of them switched off.
 */
const civilizationAllowed = (CivilizationType, chosen, map, ruleRegistry = RuleRegistry_1.instance) => {
    const rules = ruleRegistry.get(CivilizationAllowed);
    for (let index = 0; index < rules.length; index++) {
        const rule = rules[index];
        if (rule.validate(CivilizationType, chosen, map) &&
            rule.process(CivilizationType, chosen, map) === false) {
            return false;
        }
    }
    return true;
};
exports.civilizationAllowed = civilizationAllowed;
/**
 * Those of `civilizations` that `civilizationAllowed` lets play on `map` beside `chosen`, in their order: the whole
 *  list, unchanged, with no rule registered (or all of them switched off).
 */
const allowedCivilizations = (civilizations, chosen, map, ruleRegistry = RuleRegistry_1.instance) => ruleRegistry.get(CivilizationAllowed).length === 0
    ? civilizations
    : civilizations.filter((CivilizationType) => (0, exports.civilizationAllowed)(CivilizationType, chosen, map, ruleRegistry));
exports.allowedCivilizations = allowedCivilizations;
//# sourceMappingURL=CivilizationAllowed.js.map