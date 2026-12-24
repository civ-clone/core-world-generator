/**
 * Where the tile at (`x`, `y`) is in a world's flat array of `height` rows of
 * `width` tiles.
 *
 * A coordinate outside the world is wrapped back into it on an axis that
 * wraps, as both do unless told otherwise. On an axis that does not
 * (`wrapX` for east to west, `wrapY` for north to south) there is no tile
 * there, and the answer is `-1`.
 */
export declare const coordsToIndex: (
  height: number,
  width: number,
  x: number,
  y: number,
  wrapX?: boolean,
  wrapY?: boolean
) => number;
export default coordsToIndex;
