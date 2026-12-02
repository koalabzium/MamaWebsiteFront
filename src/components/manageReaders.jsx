import { useState } from "react";
import { MenuBook } from "@material-ui/icons/";
import {
  getReaders,
  deleteReader,
  updateReader,
  addReader,
  getReadersBorrowings,
} from "../services/readerService";
import { handleCancelBorrowing } from "../services/borrowingService";
import BorrowingsModal from "./borrowingsModal";
import ManagedListCard from "./common/managedListCard";

// Module-level so it's the same object every render (useManagedList's
// effects and callbacks depend on these functions).
const service = {
  getAll: getReaders,
  // readers' POST response is shaped { message: reader } rather than the
  // created reader directly (unlike categories/places) — normalize it here
  // so useManagedList can stay shape-agnostic.
  add: async (name) => {
    const { data } = await addReader(name);
    return { data: data.message };
  },
  update: updateReader,
  remove: deleteReader,
};

const ManageReaders = () => {
  const [borrowings, setBorrowings] = useState(null);
  const [borrowingsReader, setBorrowingsReader] = useState(null);

  const handleOpenBorrowingDetails = async (reader) => {
    const { data } = await getReadersBorrowings(reader.id);
    setBorrowingsReader(reader.name);
    setBorrowings(data);
  };

  // Returns the request promise so the modal can show success/failure.
  const onCancelBorrowing = async (toDelete) => {
    await handleCancelBorrowing(toDelete);
    setBorrowings((prev) => prev.filter((b) => b.id !== toDelete.id));
  };

  return (
    <>
      <ManagedListCard
        title="Czytelniczki i czytelnicy"
        hint="Kliknij nazwę, żeby ją zmienić (Enter zapisuje). Nową osobę dodasz w ostatnim wierszu."
        placeholder="Nowa czytelniczka..."
        service={service}
        renderActions={(reader) => (
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => handleOpenBorrowingDetails(reader)}
          >
            <MenuBook />
          </button>
        )}
      />
      <BorrowingsModal
        borrowings={borrowings}
        onCancelBorrowing={onCancelBorrowing}
        title={borrowingsReader ? `Wypożyczenia — ${borrowingsReader}` : "Wypożyczenia"}
        onHide={() => setBorrowings(null)}
      />
    </>
  );
};

export default ManageReaders;
