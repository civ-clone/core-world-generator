"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startTileAllowed = exports.StartTileAllowed = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether a player may start on `tile`. Every one of these rules whose criteria match must answer `true`: one `false`
 * rules the square out, and with none registered any square the ruleset's own picker chooses will do.
 *
 * A ruleset doesn't need one: its `PickStartTile` rule already chooses by its own terms. It's for a square no player
 * should start on whatever the ruleset says, such as a natural wonder an add-on puts on the map. A picker asks it
 * (`startTileAllowed`) of each square it would choose from, when it chooses, so a rule registered after the world was
 * ranked still counts.
 *
 * Register `StartTileAllowed` itself, not a subclass: registering a subclass's rule doesn't clear the registry's cached
 * list of `StartTileAllowed` rules, so once that list has been asked for, the subclass's rule would never be.
 */
class StartTileAllowed extends Rule_1.default {
}
exports.StartTileAllowed = StartTileAllowed;
exports.default = StartTileAllowed;
/**
 * Whether every `StartTileAllowed` rule whose criteria match lets a player start on `tile`. `true` with none
 * registered, which costs one lookup of the registry's own cached list.
 */
const startTileAllowed = (tile, ruleRegistry = RuleRegistry_1.instance) => {
    const rules = ruleRegistry.get(StartTileAllowed);
    for (let index = 0; index < rules.length; index++) {
        const rule = rules[index];
        if (rule.validate(tile) && rule.process(tile) === false) {
            return false;
        }
    }
    return true;
};
exports.startTileAllowed = startTileAllowed;
//# sourceMappingURL=StartTileAllowed.js.map