import Civilization from '@civ-clone/core-civilization/Civilization';
export type Coordinates = {
  x: number;
  y: number;
};
/** Start squares on particular Earth maps, keyed by `earthMapKey`. */
export type StartSquaresByMap = {
  [mapKey: string]: Coordinates;
};
/**
 * The key one of the Earth maps is known by here: its grid (`World#topologyId()`), which Earth (`World#generatorId()`)
 *  and its size, as `'square/earth/80x50'`, `'hex-odd-r/earth-civ5/80x52'` or `'staggered-iso/earth/50x80'`.
 */
export declare const earthMapKey: (
  topologyId: string,
  generatorId: string | null,
  width: number,
  height: number
) => string;
/**
 * Where a civilization starts on the Earth, as a real place (its capital, say): latitude in degrees north and longitude
 *  in degrees east. Each Earth generator turns it into a square on each of its maps, as near the place as there is land
 *  that no other civilization starts on, so a plugin that adds a civilization doesn't need to know every map.
 *
 *  `overrides` gives the square on particular maps (`earthMapKey`), where the one found isn't wanted.
 */
export declare class EarthStartPlace {
  private _civilizationType;
  private _latitude;
  private _longitude;
  private _overrides;
  constructor(
    CivilizationType: typeof Civilization,
    latitude: number,
    longitude: number,
    overrides?: StartSquaresByMap
  );
  civilizationType(): typeof Civilization;
  latitude(): number;
  longitude(): number;
  /** The square given for the map `mapKey` (`earthMapKey`), or `null` when the place decides. */
  override(mapKey: string): Coordinates | null;
  overrides(): StartSquaresByMap;
}
export default EarthStartPlace;
