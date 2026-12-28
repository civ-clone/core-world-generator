import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Rule from '@civ-clone/core-rule/Rule';

/** One of the values a `WorldChoice` can have. */
export interface WorldChoiceValue {
  /** Its name, for whoever offers it to give words to: `'wet'`. */
  key: string;
  /** What the option is set to for it. */
  value: boolean | number | string;
}

/** Something a new game can choose about its world. */
export interface WorldChoice {
  /** The engine option that holds it, which is also its name: `'climate'`. */
  key: string;
  /** What it can be, in the order to offer them. With the option unset, the generator decides. */
  values: WorldChoiceValue[];
}

/**
 * What the ruleset's own world generator lets a new game choose about its world, for whatever starts the game to offer.
 *
 * It goes with `PickGenerator`: a package that gives a generator of its own at a higher priority gives this at one too,
 * with what its generator lets a game choose, or nothing (`[]`). The first answer is the one that counts.
 *
 * Register `WorldChoices` itself, not a subclass, as for `StartTileAllowed`.
 */
export class WorldChoices extends Rule<[], WorldChoice[]> {}

export default WorldChoices;

/** What a new game can choose about its world: none from a ruleset with no `WorldChoices` rule. */
export const worldChoices = (
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): WorldChoice[] => {
  const [choices] = ruleRegistry.process(WorldChoices);

  return choices ?? [];
};
