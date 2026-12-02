import {
  getCategories,
  deleteCategory,
  updateCategory,
  addCategory,
} from "../services/categoryService";
import ManagedListCard from "./common/managedListCard";

// Module-level so it's the same object every render (useManagedList's
// effects and callbacks depend on these functions).
const service = {
  getAll: getCategories,
  add: addCategory,
  update: updateCategory,
  remove: deleteCategory,
};

const ManageCategories = () => (
  <ManagedListCard
    title="Kategorie"
    hint="Kliknij nazwę, żeby ją zmienić (Enter zapisuje). Nową kategorię dodasz w ostatnim wierszu."
    placeholder="Nowa kategoria..."
    service={service}
  />
);

export default ManageCategories;
