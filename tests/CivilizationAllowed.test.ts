import CivilizationAllowed, {
  MapToPlay,
  allowedCivilizations,
  civilizationAllowed,
  mapToPlay,
} from '../Rules/CivilizationAllowed';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Generator from '../Generator';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';

describe('CivilizationAllowed', (): void => {
  class Roman extends Civilization {}
  class Carthaginian extends Civilization {}
  class Zulu extends Civilization {}

  const earth: MapToPlay = {
      topologyId: 'square',
      generatorId: 'earth',
      width: 80,
      height: 50,
    },
    random: MapToPlay = { ...earth, generatorId: null },
    // Carthage is too close to Rome on this Earth.
    apart = (): CivilizationAllowed =>
      new CivilizationAllowed(
        new Criterion(
          (
            CivilizationType: typeof Civilization,
            chosen: readonly (typeof Civilization)[],
            map: MapToPlay
          ): boolean => map.generatorId === 'earth'
        ),
        new Effect(
          (
            CivilizationType: typeof Civilization,
            chosen: readonly (typeof Civilization)[]
          ): boolean =>
            !(
              (CivilizationType === Carthaginian && chosen.includes(Roman)) ||
              (CivilizationType === Roman && chosen.includes(Carthaginian))
            )
        )
      );

  it('allows any civilization when no rule is registered', (): void => {
    expect(
      civilizationAllowed(Carthaginian, [Roman], earth, new RuleRegistry())
    ).to.true;
  });

  it('rules a civilization out when one matching rule says no', (): void => {
    const ruleRegistry = new RuleRegistry();

    ruleRegistry.register(
      new CivilizationAllowed(new Effect((): boolean => true)),
      apart()
    );

    expect(civilizationAllowed(Carthaginian, [Roman], earth, ruleRegistry)).to
      .false;
    expect(civilizationAllowed(Roman, [Carthaginian], earth, ruleRegistry)).to
      .false;
    expect(civilizationAllowed(Carthaginian, [Zulu], earth, ruleRegistry)).to
      .true;
    expect(civilizationAllowed(Carthaginian, [Roman], random, ruleRegistry)).to
      .true;
  });

  it('ignores a rule that is switched off', (): void => {
    const ruleRegistry = new RuleRegistry(),
      rule = apart();

    ruleRegistry.register(rule);
    rule.disable();

    expect(civilizationAllowed(Carthaginian, [Roman], earth, ruleRegistry)).to
      .true;
  });

  it('filters a list, and gives the same list back with no rule', (): void => {
    const ruleRegistry = new RuleRegistry(),
      civilizations = [Roman, Carthaginian, Zulu];

    expect(
      allowedCivilizations(civilizations, [Roman], earth, ruleRegistry)
    ).to.equal(civilizations);

    ruleRegistry.register(apart());

    expect(
      allowedCivilizations(civilizations, [Roman], earth, ruleRegistry)
    ).to.eql([Roman, Zulu]);
  });

  it("describes a world's map", (): void => {
    const world = new World(new Generator(2, 3));

    expect(mapToPlay(world)).to.eql({
      topologyId: world.topologyId(),
      generatorId: world.generatorId(),
      width: 3,
      height: 2,
    });
  });
});
