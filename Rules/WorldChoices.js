"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.worldChoices = exports.WorldChoices = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * What the ruleset's own world generator lets a new game choose about its world, for whatever starts the game to offer.
 *
 * It goes with `PickGenerator`: a package that gives a generator of its own at a higher priority gives this at one too,
 * with what its generator lets a game choose, or nothing (`[]`). The first answer is the one that counts.
 *
 * Register `WorldChoices` itself, not a subclass, as for `StartTileAllowed`.
 */
class WorldChoices extends Rule_1.default {
}
exports.WorldChoices = WorldChoices;
exports.default = WorldChoices;
/** What a new game can choose about its world: none from a ruleset with no `WorldChoices` rule. */
const worldChoices = (ruleRegistry = RuleRegistry_1.instance) => {
    const [choices] = ruleRegistry.process(WorldChoices);
    return choices !== null && choices !== void 0 ? choices : [];
};
exports.worldChoices = worldChoices;
//# sourceMappingURL=WorldChoices.js.map