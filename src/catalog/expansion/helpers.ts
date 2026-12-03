/**
 * Catalog helpers shared by the expansion lanes: the same ones the extended library uses (read only for the lanes;
 * lane A owns them). `spec` makes a PartSpec, `modulePins` makes the pins of a module from its geometry and a table of
 * roles and ratings, `P` and `GND` are short pin definitions, `lead` a soldered pin.
 */
export { GND, P, boardSize, lead, modulePins, spec, type Common, type PinDef } from '../partsCatalogExtra';
