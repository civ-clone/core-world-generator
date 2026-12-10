import StartTileAllowed, { startTileAllowed } from '../Rules/StartTileAllowed';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Generator from '../Generator';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';

describe('StartTileAllowed', (): void => {
  const world = new World(new Generator(2, 1)),
    wonder = new Tile(0, 0, new Terrain(), world),
    plain = new Tile(1, 0, new Terrain(), world);

  it('allows any square when no rule is registered', (): void => {
    expect(startTileAllowed(wonder, new RuleRegistry())).to.true;
  });

  it('rules a square out when one matching rule says no, whatever the others say', (): void => {
    const ruleRegistry = new RuleRegistry();

    ruleRegistry.register(
      new StartTileAllowed(new Effect((): boolean => true)),
      new StartTileAllowed(
        new Criterion((tile: Tile): boolean => tile === wonder),
        new Effect((): boolean => false)
      )
    );

    expect(startTileAllowed(wonder, ruleRegistry)).to.false;
    expect(startTileAllowed(plain, ruleRegistry)).to.true;
  });

  it('ignores a rule that is switched off', (): void => {
    const ruleRegistry = new RuleRegistry(),
      rule = new StartTileAllowed(new Effect((): boolean => false));

    ruleRegistry.register(rule);
    rule.disable();

    expect(startTileAllowed(wonder, ruleRegistry)).to.true;
  });
});
