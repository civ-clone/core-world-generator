import { ITopology, TopologyWrap } from '@civ-clone/core-world/Topology';
import Terrain from '@civ-clone/core-terrain/Terrain';
export interface IGenerator {
  coordsToIndex(x: number, y: number): number;
  distanceFrom(from: number, to: number): number;
  generate(): Promise<Terrain[]>;
  getNeighbours(index: number, directNeighbours: boolean): number[];
  height(): number;
  id(): string | null;
  indexToCoords(index: number): [number, number];
  options(): {
    [key: string]: any;
  };
  topology(): ITopology;
  width(): number;
  wrap(): Required<TopologyWrap>;
  wrapsX(): boolean;
  wrapsY(): boolean;
}
export declare class Generator implements IGenerator {
  private _height;
  private _options;
  private _topology;
  private _width;
  /**
   * The grid's shape is `options.topology`, an `ITopology`, if given;
   * otherwise the one `options.topologyId` names (`'square'` by default),
   * built when it is first asked for (see `topology()`).
   *
   * The world wraps both ways unless `options.wrapX` (east to west) or
   * `options.wrapY` (north to south) is `false`, which gives it edges there
   * (see `wrap()`). A `topology` that is given already has its edges, or has
   * none, and those options are not looked at.
   */
  constructor(
    height: number,
    width: number,
    options?: {
      [key: string]: any;
    }
  );
  /**
   * Where the tile at (`x`, `y`) is in the array `generate()` returns, wrapped
   * into range on each axis that wraps, or `-1` if that is off an edge of a
   * world that does not: a generator that works a position out for itself
   * checks for it. Never `-1` in a world that wraps both ways.
   *
   * Which axes wrap is asked of `topology()`, as `getNeighbours` and
   * `distanceFrom` ask it, so the three always agree with each other and with
   * the `World`, which takes its edges from the same topology.
   */
  coordsToIndex(x: number, y: number): number;
  distanceFrom(from: number, to: number): number;
  generate(): Promise<Terrain[]>;
  getNeighbours(index: number, directNeighbours?: boolean): number[];
  height(): number;
  /**
   * Which generator this is, for a world to record that it was made by it: a
   * world keeps it in a save, so a rule that plays differently on a particular
   * map (the Earth) can still tell once the game is loaded, when the generator
   * itself is long gone. `null` here: a generator whose worlds have nothing
   * particular to them needn't say.
   */
  id(): string | null;
  indexToCoords(index: number): [number, number];
  options(): {
    [key: string]: any;
  };
  /**
   * The shape of the grid this generator lays out: the `topology` option if
   * one was given, otherwise core-world's `createTopology` of the
   * `topologyId` option (`'square'` if there is none) at this generator's
   * `width()` and `height()`, made the first time it is asked for.
   *
   * It is built at the size this generator really lays out, which can differ
   * from the size its caller asked for (civ1-earth-generator's `Earth` picks
   * the nearest of its fixed maps), and lazily, so that a subclass has
   * finished constructing first. An unknown id, or a size the topology cannot
   * make (an odd height on a grid that wraps north to south), throws
   * `createTopology`'s `Error` here, the first time it is asked for.
   *
   * This topology is the one place that says which axes wrap: `wrapsX()`,
   * `wrapsY()`, `coordsToIndex`, `getNeighbours` and `distanceFrom` all ask
   * it, and a `World` takes its edges from it. A `topology` option is used as
   * it is, edges and all, whatever `wrap()` or the `wrapX` and `wrapY`
   * options say. Otherwise the grid is built with the edges `wrap()` asks
   * for.
   *
   * A copy of core-world from before a world could have edges builds a grid
   * that wraps both ways whatever it is asked, so a grid that comes back
   * wrapping where an edge was asked for is refused here rather than quietly
   * making a world without the edge.
   */
  topology(): ITopology;
  width(): number;
  /**
   * Which axes the grid this generator builds is to wrap on: `x` for east to
   * west and `y` for north to south. Both, unless the `wrapX` or the `wrapY`
   * option is `false`.
   *
   * This is what a generator whose worlds always have edges (a scenario's
   * map, say) overrides. It is only what `topology()` is built from, and is
   * not asked when a `topology` option was given: to find out whether the
   * world wraps, ask `wrapsX()` and `wrapsY()`.
   */
  wrap(): Required<TopologyWrap>;
  /**
   * Whether this generator's world wraps east to west: moving off the left or
   * right edge comes back on the other. The answer of `topology()`, which
   * builds it if need be; a subclass changes it by overriding `wrap()` (or
   * `topology()`), not this.
   */
  wrapsX(): boolean;
  /**
   * Whether this generator's world wraps north to south: moving off the top
   * or bottom edge comes back on the other. As `wrapsX()`.
   */
  wrapsY(): boolean;
}
export default Generator;
