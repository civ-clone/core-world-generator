# core-world-generator

The base `Generator` class (and `GeneratorRegistry`) which provide a schema to allow world generation in any way so long
as it meets the requirements set out in the interface.

`WorldSize` and `WorldSizeRegistry` hold the world sizes a ruleset offers a new game, each with its grid, its width and
height on that grid, the numbers of civilizations it's offered with and whether there's an Earth map that size. The
registry also says what a size typed in instead may be (`customLimits()`: its grid, its bounds and its numbers of
civilizations). Each key is registered once, and sizes are listed in the order they're registered. A ruleset that
registers none leaves the sizes to whatever starts the game.

## A world with edges

A world wraps both ways unless its generator says otherwise. A generator given `wrapX: false` among its options makes a
world with edges east and west, `wrapY: false` one with edges north and south, and both a flat map with edges on every
side. A generator whose worlds always have edges (a scenario's map, say) overrides `wrap()`, which answers `{ x, y }`,
instead.

The generator's `topology()` is built to match, and it is the one place that says which axes wrap: `wrapsX()`,
`wrapsY()`, `coordsToIndex`, `getNeighbours` and `distanceFrom` all ask it, and the `World` takes its edges from it and
keeps them in a save. A generator given a `topology` uses it as it is, whatever its other options say. Off an
edge there is no tile: `getNeighbours` leaves it out, `distanceFrom` doesn't go the short way round, and
`coordsToIndex` answers `-1`, so a generator that works a position out for itself checks for that.

## Rules

- `PickStartTile` (`[world, player, usedStartSquares]` → a `Tile`) picks where each player starts.
- `StartTileAllowed` (`[tile]` → `boolean`) rules squares out as start squares whatever the ruleset's picker says, for
  an add-on that puts something on the map no player should start on (a natural wonder, say). Every matching rule must
  answer `true`; one `false` rules the square out, and with none registered every square will do.
  `startTileAllowed(tile, ruleRegistry)` asks them: a picker asks it of each square it would choose from (as
  base-world-start's `StartTilePicker` does), when it chooses. A ruleset's fixed start squares (an Earth map's) aren't
  chosen, so they aren't asked about. Register `StartTileAllowed` itself,
  not a subclass: registering a subclass's rule doesn't clear the registry's cached list of them.
- `WorldChoices` (`[]` → `WorldChoice[]`) says what the ruleset's own world generator lets a new game choose about its
  world: each choice is the engine option that holds it, with the named values it can have. An option left unset is the
  generator's to decide. `worldChoices(ruleRegistry)` gives the first answer, or none. A package that gives a
  `PickGenerator` rule at a higher priority gives this one too.

## Real places on an Earth map

The Earth maps (civ1-earth-generator's and civ2-earth-generator's, on every grid and in every size) are drawn by hand,
so a plugin that wants "the square at Mount Fuji" can't work it out from the map's size. Each Earth generator answers an
`EarthLocation` rule for its own maps instead, and a plugin asks without knowing which rule set or map a game uses:

```ts
import { locateOnEarth, nearestOnEarth } from '@civ-clone/core-world-generator/lib/earthLocation';

// The square where the map has Mount Fuji, or `null` when the world isn't one of the Earth maps.
locateOnEarth(world, 35.36, 138.73);

// The nearest land to Uluru, within 3 steps: the map may have the place a square or two off.
nearestOnEarth(world, -25.34, 131.04, { matches: (tile) => tile.isLand() });

// The Great Barrier Reef: the nearest sea by the coast off Queensland.
nearestOnEarth(world, -18.3, 147.7, {
  matches: (tile) => tile.isWater() && tile.isCoast(),
});
```

Latitude is in degrees north, longitude in degrees east (any value: 190 is -170). `locateOnEarth` takes the first
`EarthLocation` answer that isn't `null`, so a package with Earth maps of its own adds a rule that answers for them and
`null` for any other world. `nearestOnEarth` looks outwards from that square, fewest steps first on the world's own grid,
then the shortest distance, then the grid's order, so a world always gives the same square. Its `radius` is 3 unless
given. On the square grid the world wraps north to south too, so near a pole the nearest square can be at the other.

The rules and the start places are found by class and by the registry's `instance`, so a plugin and the Earth
generators must share one copy of this package, and of core-civilization, whose classes the places are found by. With
two copies, each sees only its own, and `locateOnEarth` is `null` everywhere with no error. Register `EarthLocation`
itself, not a subclass of it: the registry caches the rules of each type, and registering a subclass after the first
`locateOnEarth` call doesn't clear the cache for `EarthLocation`, so the subclass's answers would be missed.

### Start squares by place

A plugin that adds a civilization can give it a start on every Earth map by registering where it is on the real Earth,
rather than a square on each map:

```ts
import EarthStartPlace from '@civ-clone/core-world-generator/EarthStartPlace';
import { instance as earthStartPlaceRegistryInstance } from '@civ-clone/core-world-generator/EarthStartPlaceRegistry';

earthStartPlaceRegistryInstance.register(
  new EarthStartPlace(Khmer, 13.4, 103.9, {
    // Optional: the square to use on particular maps instead (`earthMapKey(topologyId, generatorId, width, height)`).
    'square/earth/80x50': { x: 65, y: 27 },
  })
);
```

Each Earth generator turns the place into a square on its maps, for a civilization that has no start square of its
own there: as near the place as there's land that no other civilization starts on. A civilization with a start square
of its own keeps it. A civilization registered twice starts at the place registered last.
