import WorldChoices, { WorldChoice, worldChoices } from '../Rules/WorldChoices';
import Effect from '@civ-clone/core-rule/Effect';
import { High } from '@civ-clone/core-rule/Priorities';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import { expect } from 'chai';

const climate: WorldChoice = {
  key: 'climate',
  values: [
    { key: 'dry', value: -1 },
    { key: 'wet', value: 1 },
  ],
};

describe('WorldChoices', (): void => {
  it('has nothing to choose when no rule is registered', (): void => {
    expect(worldChoices(new RuleRegistry())).to.deep.equal([]);
  });

  it("gives the ruleset's own, in its order", (): void => {
    const ruleRegistry = new RuleRegistry(),
      age: WorldChoice = { key: 'age', values: [{ key: 'old', value: 1 }] };

    ruleRegistry.register(new WorldChoices(new Effect(() => [climate, age])));

    expect(worldChoices(ruleRegistry)).to.deep.equal([climate, age]);
  });

  it('gives those of the highest priority alone, even when they are none', (): void => {
    const ruleRegistry = new RuleRegistry();

    ruleRegistry.register(
      new WorldChoices(new Effect(() => [climate])),
      new WorldChoices(new High(), new Effect(() => []))
    );

    expect(worldChoices(ruleRegistry)).to.deep.equal([]);
  });
});
