import Civilization from '@civ-clone/core-civilization/Civilization';
import EarthStartPlace from './EarthStartPlace';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
/**
 * The Earth start places plugins give (`EarthStartPlace`), which the Earth generators read for a civilization that has
 *  no start square of their own on a map. A civilization with a start square on a map keeps it.
 */
export declare class EarthStartPlaceRegistry extends EntityRegistry<EarthStartPlace> {
  constructor();
  /** The place registered for `CivilizationType` (the first, when there are several), or `null`. */
  getByCivilization(
    CivilizationType: typeof Civilization
  ): EarthStartPlace | null;
}
export declare const instance: EarthStartPlaceRegistry;
export default EarthStartPlaceRegistry;
