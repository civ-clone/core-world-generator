"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.coordsToIndex = void 0;
/**
 * Where the tile at (`x`, `y`) is in a world's flat array of `height` rows of
 * `width` tiles.
 *
 * A coordinate outside the world is wrapped back into it on an axis that
 * wraps, as both do unless told otherwise. On an axis that does not
 * (`wrapX` for east to west, `wrapY` for north to south) there is no tile
 * there, and the answer is `-1`.
 */
const coordsToIndex = (height, width, x, y, wrapX = true, wrapY = true) => {
    if (wrapX) {
        while (x < 0) {
            x += width;
        }
        x = x % width;
    }
    else if (!(x >= 0 && x < width)) {
        return -1;
    }
    if (wrapY) {
        while (y < 0) {
            y += height;
        }
        y = y % height;
    }
    else if (!(y >= 0 && y < height)) {
        return -1;
    }
    return y * width + x;
};
exports.coordsToIndex = coordsToIndex;
exports.default = exports.coordsToIndex;
//# sourceMappingURL=coordsToIndex.js.map