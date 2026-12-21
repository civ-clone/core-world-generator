import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Rule from '@civ-clone/core-rule/Rule';
import World from '@civ-clone/core-world/World';

/**
 * The map a game is to be played on, as far as it's known before the world is built: its grid (`World#topologyId()`),
 *  its generator (`World#generatorId()`) and its size. `earthMapKey` names an Earth map from the same four.
 */
export interface MapToPlay {
  topologyId: string;
  generatorId: string | null;
  width: number;
  height: number;
}

/** The map `world` is, as a `CivilizationAllowed` rule is asked about it. */
export const mapToPlay = (world: World): MapToPlay => ({
  topologyId: world.topologyId(),
  generatorId: world.generatorId(),
  width: world.width(),
  height: world.height(),
});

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
export class CivilizationAllowed extends Rule<
  [typeof Civilization, readonly (typeof Civilization)[], MapToPlay],
  boolean
> {}

export default CivilizationAllowed;

/**
 * Whether every `CivilizationAllowed` rule whose criteria match lets `CivilizationType` play on `map` beside `chosen`.
 *  `true` with none registered, or all of them switched off.
 */
export const civilizationAllowed = (
  CivilizationType: typeof Civilization,
  chosen: readonly (typeof Civilization)[],
  map: MapToPlay,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): boolean => {
  const rules = ruleRegistry.get(CivilizationAllowed);

  for (let index = 0; index < rules.length; index++) {
    const rule = rules[index];

    if (
      rule.validate(CivilizationType, chosen, map) &&
      rule.process(CivilizationType, chosen, map) === false
    ) {
      return false;
    }
  }

  return true;
};

/**
 * Those of `civilizations` that `civilizationAllowed` lets play on `map` beside `chosen`, in their order: the whole
 *  list, unchanged, with no rule registered (or all of them switched off).
 */
export const allowedCivilizations = (
  civilizations: (typeof Civilization)[],
  chosen: readonly (typeof Civilization)[],
  map: MapToPlay,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): (typeof Civilization)[] =>
  ruleRegistry.get(CivilizationAllowed).length === 0
    ? civilizations
    : civilizations.filter((CivilizationType) =>
        civilizationAllowed(CivilizationType, chosen, map, ruleRegistry)
      );
