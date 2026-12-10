# core-world-generator

The base `Generator` class (and `GeneratorRegistry`) which provide a schema to allow world generation in any way so long
as it meets the requirements set out in the interface.

`WorldSize` and `WorldSizeRegistry` hold the world sizes a ruleset offers a new game, each with its grid, its width and
height on that grid, the numbers of civilizations it's offered with and whether there's an Earth map that size. The
registry also says what a size typed in instead may be (`customLimits()`: its grid, its bounds and its numbers of
civilizations). Each key is registered once, and sizes are listed in the order they're registered. A ruleset that
registers none leaves the sizes to whatever starts the game.

## Rules

- `PickStartTile` (`[world, player, usedStartSquares]` → a `Tile`) picks where each player starts.
- `StartTileAllowed` (`[tile]` → `boolean`) rules squares out as start squares whatever the ruleset's picker says, for
  an add-on that puts something on the map no player should start on (a natural wonder, say). Every matching rule must
  answer `true`; one `false` rules the square out, and with none registered every square will do.
  `startTileAllowed(tile, ruleRegistry)` asks them: a picker asks it of each square it would choose from (as
  base-world-start's `StartTilePicker` does), when it chooses. A ruleset's fixed start squares (an Earth map's) aren't
  chosen, so they aren't asked about. Register `StartTileAllowed` itself,
  not a subclass: registering a subclass's rule doesn't clear the registry's cached list of them.
