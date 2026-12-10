import Civilization from '@civ-clone/core-civilization/Civilization';
import EarthStartPlace from './EarthStartPlace';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';

/**
 * The Earth start places plugins give (`EarthStartPlace`), which the Earth generators read for a civilization that has
 *  no start square of their own on a map. A civilization with a start square on a map keeps it.
 */
export class EarthStartPlaceRegistry extends EntityRegistry<EarthStartPlace> {
  constructor() {
    super(EarthStartPlace);
  }

  /**
   * The place registered for `CivilizationType`, or `null`. When there are several, the last registered, so a plugin
   *  loaded later can move a civilization another placed.
   */
  getByCivilization(
    CivilizationType: typeof Civilization
  ): EarthStartPlace | null {
    return (
      this.entries()
        .reverse()
        .find((place) => place.civilizationType() === CivilizationType) ?? null
    );
  }
}

export const instance: EarthStartPlaceRegistry = new EarthStartPlaceRegistry();

export default EarthStartPlaceRegistry;
