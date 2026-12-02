import { getPlaces, deletePlace, updatePlace, addPlace } from "../services/placeService";
import ManagedListCard from "./common/managedListCard";

// Module-level so it's the same object every render (useManagedList's
// effects and callbacks depend on these functions).
const service = {
  getAll: getPlaces,
  add: addPlace,
  update: updatePlace,
  remove: deletePlace,
};

const ManagePlaces = () => (
  <ManagedListCard
    title="Lokalizacje"
    hint="Kliknij nazwę, żeby ją zmienić (Enter zapisuje). Nową lokalizację dodasz w ostatnim wierszu."
    placeholder="Nowa kategoria..."
    cardClassName="place"
    service={service}
  />
);

export default ManagePlaces;
