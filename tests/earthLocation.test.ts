import EarthStartPlace, { earthMapKey } from '../EarthStartPlace';
import {
  locateOnEarth,
  nearestOnEarth,
  normaliseLongitude,
} from '../lib/earthLocation';
import HexOddRTopology from '@civ-clone/core-world/HexOddRTopology';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Criterion from '@civ-clone/core-rule/Criterion';
import EarthLocation from '../Rules/EarthLocation';
import EarthStartPlaceRegistry from '../EarthStartPlaceRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Generator from '../Generator';
import Land from '@civ-clone/core-terrain/Types/Land';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Water from '@civ-clone/core-terrain/Types/Water';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';

class Ground extends Land {}
class Sea extends Water {}

// A 10 x 6 world, sea but for the land marked `#`, made by a generator with `id`.
const layout = [
    '..........',
    '..........',
    '..##......',
    '..##......',
    '..........',
    '..........',
  ],
  build = async (
    id: string | null,
    ruleRegistry: RuleRegistry,
    rows: string[] = layout,
    options: { [key: string]: any } = {}
  ) => {
    class Fixed extends Generator {
      id(): string | null {
        return id;
      }

      async generate(): Promise<Terrain[]> {
        return Array.from(rows.join('')).map((letter) =>
          letter === '#' ? new Ground() : new Sea()
        );
      }
    }

    return new World(
      new Fixed(rows.length, rows[0].length, options),
      ruleRegistry
    ).build();
  },
  // A rule for the world made by `id`: one square per 36 degrees of longitude and 30 of latitude.
  answers = (id: string) =>
    new EarthLocation(
      new Criterion((world: World) => world.generatorId() === id),
      new Effect(
        (world: World, latitude: number, longitude: number): Tile =>
          world.get(
            Math.floor(((((longitude + 180) % 360) + 360) % 360) / 36),
            Math.min(5, Math.floor((90 - latitude) / 30))
          )
      )
    );

describe('locateOnEarth', (): void => {
  it('is null when no rule answers', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('elsewhere', ruleRegistry);

    ruleRegistry.register(answers('earth'));

    expect(locateOnEarth(world, 0, 0, ruleRegistry)).null;
  });

  it('is the first answer that is not null', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry);

    ruleRegistry.register(
      new EarthLocation(new Effect((): null => null)),
      answers('earth')
    );

    const tile = locateOnEarth(world, 10, -100, ruleRegistry)!;

    expect([tile.x(), tile.y()]).eql([2, 2]);
  });

  it('asks with the longitude between -180 and 180', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry),
      asked: number[] = [];

    ruleRegistry.register(
      new EarthLocation(
        new Effect((world: World, latitude: number, longitude: number) => {
          asked.push(longitude);

          return null;
        })
      )
    );

    [190, -190, 540, 180, -180].forEach((longitude) =>
      locateOnEarth(world, 0, longitude, ruleRegistry)
    );

    expect(asked).eql([-170, 170, -180, -180, -180]);
    expect(normaliseLongitude(359.5)).equal(-0.5);
  });

  it('sees a rule registered after the first question', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry);

    expect(locateOnEarth(world, 10, -100, ruleRegistry)).null;

    ruleRegistry.register(answers('earth'));

    expect(locateOnEarth(world, 10, -100, ruleRegistry)).equal(world.get(2, 2));
  });

  it("ignores an answer that isn't a square of the world", async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry),
      other = await build('earth', ruleRegistry);

    ruleRegistry.register(
      new EarthLocation(new Effect((): Tile => other.get(0, 0))),
      answers('earth')
    );

    expect(locateOnEarth(world, 10, -100, ruleRegistry)).equal(world.get(2, 2));
  });

  it('refuses a latitude off the globe', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry);

    expect(() => locateOnEarth(world, 91, 0, ruleRegistry)).throw(RangeError);
    expect(() => locateOnEarth(world, 0, NaN, ruleRegistry)).throw(RangeError);
  });
});

describe('nearestOnEarth', (): void => {
  it('is the square itself when it matches', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry);

    ruleRegistry.register(answers('earth'));

    const tile = nearestOnEarth(
      world,
      10,
      -100,
      { matches: (tile) => tile.isLand() },
      ruleRegistry
    )!;

    expect([tile.x(), tile.y()]).eql([2, 2]);
  });

  it('looks outwards for one that matches, nearest first', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry);

    ruleRegistry.register(answers('earth'));

    // (5, 2) is sea, two steps east of the land at (3, 2).
    const land = nearestOnEarth(
        world,
        10,
        20,
        { matches: (tile) => tile.isLand() },
        ruleRegistry
      )!,
      // (2, 2) is land; the sea nearest it, in the grid's order.
      sea = nearestOnEarth(
        world,
        10,
        -100,
        { matches: (tile) => tile.isWater() },
        ruleRegistry
      )!;

    expect([land.x(), land.y()]).eql([3, 2]);
    expect(sea.isWater()).true;
    expect(world.topology().steps(2, 2, sea.x(), sea.y())).equal(1);
    expect(
      nearestOnEarth(
        world,
        10,
        -100,
        { matches: (tile) => tile.isWater() },
        ruleRegistry
      )
    ).equal(sea);
  });

  it('is null when nothing within the radius matches, or the world is not an Earth', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry),
      other = await build('elsewhere', ruleRegistry);

    ruleRegistry.register(answers('earth'));

    expect(
      nearestOnEarth(
        world,
        70,
        160,
        { matches: (tile) => tile.isLand(), radius: 1 },
        ruleRegistry
      )
    ).null;
    expect(nearestOnEarth(other, 10, -100, {}, ruleRegistry)).null;
  });
});

describe('nearestOnEarth, nearest first', (): void => {
  // A rule that always answers (2, 2).
  const atCentre = new EarthLocation(
    new Effect((world: World): Tile => world.get(2, 2))
  );

  it('takes the fewest steps, then the shortest distance', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      // Land one step diagonally (1, 1) and one step straight (2, 3) from (2, 2): straight is nearer.
      world = await build('earth', ruleRegistry, [
        '......',
        '.#....',
        '......',
        '..#...',
        '......',
        '......',
      ]);

    ruleRegistry.register(atCentre);

    expect(
      nearestOnEarth(
        world,
        0,
        0,
        { matches: (tile) => tile.isLand() },
        ruleRegistry
      )
    ).equal(world.get(2, 3));
  });

  it('looks round the seam', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry, [
        '........',
        '........',
        '........',
        '.......#',
        '........',
        '........',
      ]);

    ruleRegistry.register(
      new EarthLocation(new Effect((world: World): Tile => world.get(0, 3)))
    );

    expect(
      nearestOnEarth(
        world,
        0,
        0,
        { matches: (tile) => tile.isLand(), radius: 1 },
        ruleRegistry
      )
    ).equal(world.get(7, 3));
  });

  it('counts steps on the hexagonal grid', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      // On odd-r rows, (1, 1) neighbours (2, 2) but (3, 1) is two steps away.
      world = await build(
        'earth',
        ruleRegistry,
        ['......', '.#.#..', '......', '......', '......', '......'],
        { topology: new HexOddRTopology(6, 6) }
      );

    ruleRegistry.register(atCentre);

    expect(world.topologyId()).equal('hex-odd-r');
    expect(
      nearestOnEarth(
        world,
        0,
        0,
        { matches: (tile) => tile.isLand(), radius: 1 },
        ruleRegistry
      )
    ).equal(world.get(1, 1));
  });

  it('looks over the whole world for an endless radius, and refuses a negative one', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      world = await build('earth', ruleRegistry, [
        '......',
        '......',
        '......',
        '......',
        '......',
        '.....#',
      ]);

    ruleRegistry.register(atCentre);

    expect(
      nearestOnEarth(
        world,
        0,
        0,
        { matches: (tile) => tile.isLand(), radius: Infinity },
        ruleRegistry
      )
    ).equal(world.get(5, 5));
    expect(
      nearestOnEarth(
        world,
        0,
        0,
        { matches: (tile) => tile.isLand(), radius: 0 },
        ruleRegistry
      )
    ).null;
    expect(() =>
      nearestOnEarth(world, 0, 0, { radius: -1 }, ruleRegistry)
    ).throw(RangeError);
  });
});

describe('EarthStartPlace', (): void => {
  class Somewhere extends Civilization {}
  class Elsewhere extends Civilization {}

  it('keys a map by its grid, Earth and size', (): void => {
    expect(earthMapKey('hex-odd-r', 'earth-civ5', 80, 52)).equal(
      'hex-odd-r/earth-civ5/80x52'
    );
  });

  it('keeps its place and its overrides', (): void => {
    const place = new EarthStartPlace(Somewhere, 35, 139, {
      'square/earth/80x50': { x: 72, y: 18 },
    });

    expect(place.civilizationType()).equal(Somewhere);
    expect([place.latitude(), place.longitude()]).eql([35, 139]);
    expect(place.override('square/earth/80x50')).eql({ x: 72, y: 18 });
    expect(place.override('square/earth/104x65')).null;
  });

  it('refuses a latitude off the globe', (): void => {
    expect(() => new EarthStartPlace(Somewhere, -91, 0)).throw(RangeError);
  });

  it('gives copies of its overrides', (): void => {
    const place = new EarthStartPlace(Somewhere, 35, 139, {
      'square/earth/80x50': { x: 72, y: 18 },
    });

    place.overrides()['square/earth/80x50'].x = 0;

    expect(place.override('square/earth/80x50')).eql({ x: 72, y: 18 });
  });

  it('is found by civilization, the last registered first', (): void => {
    const registry = new EarthStartPlaceRegistry(),
      place = new EarthStartPlace(Somewhere, 35, 139),
      moved = new EarthStartPlace(Somewhere, 34, 135);

    registry.register(place);

    expect(registry.getByCivilization(Somewhere)).equal(place);
    expect(registry.getByCivilization(Elsewhere)).null;

    registry.register(moved);

    expect(registry.getByCivilization(Somewhere)).equal(moved);
  });
});
