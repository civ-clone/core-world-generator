import * as topologies from '@civ-clone/core-world/topologies';
import { ITopology, TopologyId } from '@civ-clone/core-world/Topology';
import Generator from '../Generator';
import HexOddRTopology from '@civ-clone/core-world/HexOddRTopology';
import SquareTopology from '@civ-clone/core-world/SquareTopology';
import World from '@civ-clone/core-world/World';
import coordsToIndex from '../lib/coordsToIndex';
import distanceFrom from '../lib/distanceFrom';
import { expect } from 'chai';
import getNeighbours from '../lib/getNeighbours';

const { createTopology, topologyIds } = topologies;

// `coordsToIndex` from before a world could have edges, copied unchanged as
// the oracle for a world that wraps both ways.
const oldCoordsToIndex = (
  height: number,
  width: number,
  x: number,
  y: number
): number => {
  while (x < 0) {
    x += width;
  }

  while (y < 0) {
    y += height;
  }

  x = x % width;
  y = y % height;

  return y * width + x;
};

const height = 6,
  width = 5,
  wraps: [boolean, boolean][] = [
    [false, true],
    [true, false],
    [false, false],
  ],
  named = (wrapX: boolean, wrapY: boolean): string =>
    `x ${wrapX ? 'wrapping' : 'edged'}, y ${wrapY ? 'wrapping' : 'edged'}`;

describe('coordsToIndex', () => {
  it('should wrap both ways as it always has, unless told otherwise', () => {
    for (let x = -3 * width; x < 3 * width; x++) {
      for (let y = -3 * height; y < 3 * height; y++) {
        const expected = oldCoordsToIndex(height, width, x, y);

        expect(coordsToIndex(height, width, x, y)).to.equal(expected);
        expect(coordsToIndex(height, width, x, y, true, true)).to.equal(
          expected
        );
        expect(new Generator(height, width).coordsToIndex(x, y)).to.equal(
          expected
        );
      }
    }
  });

  wraps.forEach(([wrapX, wrapY]) => {
    it(`should answer -1 off an edge, and wrap the other axis (${named(
      wrapX,
      wrapY
    )})`, () => {
      const generator = new Generator(height, width, { wrapX, wrapY });

      for (let x = -2 * width; x < 3 * width; x++) {
        for (let y = -2 * height; y < 3 * height; y++) {
          const offX = x < 0 || x >= width,
            offY = y < 0 || y >= height,
            expected =
              (offX && !wrapX) || (offY && !wrapY)
                ? -1
                : oldCoordsToIndex(height, width, x, y);

          expect(
            coordsToIndex(height, width, x, y, wrapX, wrapY),
            `${x},${y}`
          ).to.equal(expected);
          expect(generator.coordsToIndex(x, y), `${x},${y}`).to.equal(expected);
        }
      }
    });
  });

  it('should answer -1 for a position that is not a number, where the world has an edge', () => {
    expect(coordsToIndex(height, width, NaN, 0, false, true)).to.equal(-1);
    expect(coordsToIndex(height, width, 0, NaN, true, false)).to.equal(-1);
  });
});

describe('a Generator whose world has edges', () => {
  it('should wrap both ways unless told otherwise', () => {
    const generator = new Generator(height, width);

    expect(generator.wrapsX()).to.equal(true);
    expect(generator.wrapsY()).to.equal(true);
    expect(generator.topology().wrapsX()).to.equal(true);
    expect(generator.topology().wrapsY()).to.equal(true);

    // Only `false` is an edge: an option that is not there, or is anything
    // else, leaves the world wrapping.
    [undefined, null, true, 0, ''].forEach((value) => {
      const other = new Generator(height, width, {
        wrapX: value,
        wrapY: value,
      });

      expect(other.wrapsX()).to.equal(true);
      expect(other.wrapsY()).to.equal(true);
    });
  });

  topologyIds.forEach((id: TopologyId) => {
    wraps.forEach(([wrapX, wrapY]) => {
      const name = `${id}, ${named(wrapX, wrapY)}`,
        build = (): Generator =>
          new Generator(height, width, { topologyId: id, wrapX, wrapY });

      it(`should build its topology with the edges its options ask for (${name})`, () => {
        const generator = build(),
          topology = generator.topology();

        expect(generator.wrapsX()).to.equal(wrapX);
        expect(generator.wrapsY()).to.equal(wrapY);
        expect(topology.id()).to.equal(id);
        expect(topology.wrapsX()).to.equal(wrapX);
        expect(topology.wrapsY()).to.equal(wrapY);
        expect(generator.topology()).to.equal(topology);
        // And the same answers once the topology is built.
        expect(generator.wrapsX()).to.equal(wrapX);
        expect(generator.wrapsY()).to.equal(wrapY);
      });

      it(`should find the neighbours its topology has, leaving out those off an edge (${name})`, () => {
        const generator = build(),
          topology = generator.topology();

        let short = 0;

        for (let index = 0; index < height * width; index++) {
          const [x, y] = generator.indexToCoords(index);

          [true, false].forEach((direct: boolean) => {
            const directions = direct
                ? topology.edgeDirections()
                : topology.directions(),
              expected = directions
                .map((direction: string) => topology.neighbour(x, y, direction))
                .filter(
                  (neighbour): neighbour is [number, number] =>
                    neighbour !== null
                )
                .map(
                  ([neighbourX, neighbourY]) => neighbourY * width + neighbourX
                ),
              neighbours = generator.getNeighbours(index, direct);

            expect(neighbours, `${index} ${direct}`).to.deep.equal(expected);
            expect(
              getNeighbours(height, width, index, direct, topology),
              `${index} ${direct}`
            ).to.deep.equal(expected);

            neighbours.forEach((neighbour: number) => {
              expect(neighbour).to.be.within(0, height * width - 1);
              expect(
                generator.getNeighbours(neighbour, direct),
                `${index} ${direct}`
              ).to.include(index);
            });

            if (neighbours.length < directions.length) {
              short++;
            }
          });
        }

        expect(short).to.be.above(0);
      });

      it(`should measure distance as its topology does, without crossing an edge (${name})`, () => {
        const generator = build(),
          topology = generator.topology(),
          wrapping = new Generator(height, width, { topologyId: id });

        for (let from = 0; from < height * width; from++) {
          for (let to = 0; to < height * width; to++) {
            const [fromX, fromY] = generator.indexToCoords(from),
              [toX, toY] = generator.indexToCoords(to),
              expected = topology.distance(fromX, fromY, toX, toY);

            expect(generator.distanceFrom(from, to)).to.equal(expected);
            expect(distanceFrom(height, width, from, to, topology)).to.equal(
              expected
            );
            expect(expected).to.be.least(wrapping.distanceFrom(from, to));
          }
        }

        // The two ends of the top row, and of the left column (two rows short
        // of the bottom, so that it is the same column on every grid).
        expect(generator.distanceFrom(0, width - 1)).to.be[
          wrapX ? 'most' : 'above'
        ](wrapping.distanceFrom(0, width - 1));
        expect(generator.distanceFrom(0, (height - 2) * width)).to.be[
          wrapY ? 'most' : 'above'
        ](wrapping.distanceFrom(0, (height - 2) * width));
      });

      it(`should give its world its edges (${name})`, () => {
        const world = new World(build());

        expect(world.wrapsX()).to.equal(wrapX);
        expect(world.wrapsY()).to.equal(wrapY);
        expect(world.topologyId()).to.equal(id);
        expect(world.topology().wrapsX()).to.equal(wrapX);
        expect(world.topology().wrapsY()).to.equal(wrapY);
      });
    });

    it(`should let a subclass say that its worlds have edges (${id})`, () => {
      class Bounded extends Generator {
        wrap(): { x: boolean; y: boolean } {
          return { x: false, y: false };
        }
      }

      // The options do not say, and are not asked.
      const generator = new Bounded(height, width, {
          topologyId: id,
          wrapX: true,
          wrapY: true,
        }),
        topology = generator.topology();

      expect(topology.wrapsX()).to.equal(false);
      expect(topology.wrapsY()).to.equal(false);
      expect(generator.coordsToIndex(-1, 0)).to.equal(-1);
      expect(generator.coordsToIndex(0, height)).to.equal(-1);
      expect(generator.coordsToIndex(width - 1, height - 1)).to.equal(
        height * width - 1
      );
      expect(new World(generator).wrapsX()).to.equal(false);
      expect(new World(generator).wrapsY()).to.equal(false);
    });
  });

  it('should take its edges from a `topology` it is given, whatever its other options say', () => {
    const topology = new SquareTopology(width, height, false, true),
      generator = new Generator(height, width, {
        topology,
        wrapX: false,
        wrapY: true,
      });

    // `SquareTopology` takes north to south first: this one has edges north
    // and south only.
    expect(generator.topology()).to.equal(topology);
    expect(generator.wrapsX()).to.equal(true);
    expect(generator.wrapsY()).to.equal(false);
    expect(generator.coordsToIndex(-1, 0)).to.equal(width - 1);
    expect(generator.coordsToIndex(0, -1)).to.equal(-1);

    // A hexagonal grid of odd height does not wrap north to south.
    const hex = new Generator(5, 4, { topology: new HexOddRTopology(4, 5) });

    expect(hex.wrapsX()).to.equal(true);
    expect(hex.wrapsY()).to.equal(false);
  });

  it('should take its edges from the topology a subclass returns, in everything it answers', () => {
    // It says nothing of wrapping anywhere else: its topology is all there
    // is to ask.
    class OwnTopology extends Generator {
      private own: ITopology = createTopology('square', width, height, {
        x: false,
        y: false,
      });

      topology(): ITopology {
        return this.own;
      }
    }

    const generator = new OwnTopology(height, width);

    expect(generator.wrapsX()).to.equal(false);
    expect(generator.wrapsY()).to.equal(false);
    expect(generator.coordsToIndex(-1, 0)).to.equal(-1);
    expect(generator.coordsToIndex(0, -1)).to.equal(-1);
    expect(generator.coordsToIndex(width, 0)).to.equal(-1);
    expect(generator.coordsToIndex(1, 1)).to.equal(width + 1);
    expect(generator.getNeighbours(0, false)).to.deep.equal([
      1,
      width + 1,
      width,
    ]);
    expect(generator.distanceFrom(0, width - 1)).to.equal(width - 1);
    expect(new World(generator).wrapsX()).to.equal(false);
    expect(new World(generator).wrapsY()).to.equal(false);
  });

  it('should go by a `topology` it is given and not by what `wrap()` asks for, in everything it answers', () => {
    class Bounded extends Generator {
      wrap(): { x: boolean; y: boolean } {
        return { x: false, y: false };
      }
    }

    const generator = new Bounded(height, width, {
      topology: new SquareTopology(width, height),
      wrapX: false,
      wrapY: false,
    });

    // The topology wraps both ways, so the world does, and so does the
    // generator's own arithmetic.
    expect(generator.wrapsX()).to.equal(true);
    expect(generator.wrapsY()).to.equal(true);
    expect(generator.coordsToIndex(-1, -1)).to.equal(height * width - 1);
    expect(generator.getNeighbours(0, false)).to.have.length(8);
    expect(generator.distanceFrom(0, width - 1)).to.equal(1);
    expect(new World(generator).wrapsX()).to.equal(true);
    expect(new World(generator).wrapsY()).to.equal(true);
    expect(generator.wrap()).to.deep.equal({ x: false, y: false });
  });

  it('should say what its options ask for, both ways by default', () => {
    expect(new Generator(height, width).wrap()).to.deep.equal({
      x: true,
      y: true,
    });
    expect(new Generator(height, width, { wrapX: false }).wrap()).to.deep.equal(
      { x: false, y: true }
    );
    expect(new Generator(height, width, { wrapY: false }).wrap()).to.deep.equal(
      { x: true, y: false }
    );
  });

  it('should need an even height on the staggered and hexagonal grids only to wrap north to south', () => {
    (['staggered-iso', 'hex-odd-r'] as TopologyId[]).forEach((id) => {
      expect(() => new Generator(5, 6, { topologyId: id }).topology()).to.throw(
        Error,
        'the height must be even'
      );
      expect(() =>
        new Generator(5, 6, { topologyId: id, wrapX: false }).topology()
      ).to.throw(Error, 'the height must be even');

      const generator = new Generator(5, 6, { topologyId: id, wrapY: false });

      expect(() => generator.topology()).not.to.throw();
      expect(generator.topology().wrapsY()).to.equal(false);
      expect(() => generator.topology().validate(6, 5)).not.to.throw();
    });
  });

  it('should refuse a topology that wraps where an edge was asked for, as a copy of core-world from before edges builds', () => {
    const exports = topologies as unknown as {
        default: (...args: unknown[]) => ITopology;
      },
      current = exports.default;

    // As core-world built them before a world could have edges: whatever is
    // asked, the grid wraps both ways.
    exports.default = (id, gridWidth, gridHeight): ITopology =>
      createTopology(id as string, gridWidth as number, gridHeight as number);

    try {
      expect(() =>
        new Generator(height, width, { wrapX: false }).topology()
      ).to.throw(
        Error,
        'Generator#topology(): asked for a world that wraps north to south only, but core-world built one that wraps both ways: the copy of core-world that core-world-generator uses predates worlds with edges.'
      );
      expect(() =>
        new Generator(height, width, { wrapY: false }).topology()
      ).to.throw(Error, 'asked for a world that wraps east to west only');
      expect(() =>
        new Generator(height, width, { wrapX: false, wrapY: false }).topology()
      ).to.throw(Error, 'asked for a world that does not wrap');
      // A world that wraps both ways is what such a copy builds.
      expect(() => new Generator(height, width).topology()).not.to.throw();
    } finally {
      exports.default = current;
    }

    expect(
      new Generator(height, width, { wrapX: false }).topology().wrapsX()
    ).to.equal(false);
  });
});
