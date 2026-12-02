import { useState, useEffect, useCallback } from "react";

// Shared behavior behind the near-identical admin CRUD screens
// (manageCategories.jsx, managePlaces.jsx, manageReaders.jsx): load a
// {id, name} list, add-on-Enter, click-to-edit-then-Enter-to-save, delete.
// Each screen keeps its own ~40-line render and just wires this hook to its
// own service functions.
const byName = (a, b) => (a.name > b.name ? 1 : b.name > a.name ? -1 : 0);

const useManagedList = ({ getAll, add, update, remove }) => {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editedName, setEditedName] = useState("");
  const [newName, setNewName] = useState("");
  // Shown by the screen when a request fails. Edits and deletes update the
  // list before the request finishes, so on failure they're rolled back
  // too; otherwise a failed save looked exactly like a successful one.
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getAll()
      .then(({ data }) => !cancelled && setItems([...data].sort(byName)))
      .catch(() => !cancelled && setError("Nie można pobrać listy :("));
    return () => {
      cancelled = true;
    };
  }, [getAll]);

  const handleAdd = useCallback(
    async (e) => {
      if (e.key !== "Enter" || !newName.trim()) return;
      const name = newName;
      setNewName("");
      setError(null);
      // Use the server-assigned item (with its real id) rather than
      // optimistically inserting a placeholder — the original code pushed
      // {id: null, ...}, which broke editing/deleting a just-added item
      // until the next full page load.
      try {
        const { data: created } = await add(name);
        setItems((prev) => [...prev, created]);
      } catch {
        setNewName(name);
        setError(`Nie udało się dodać „${name}”.`);
      }
    },
    [add, newName]
  );

  const startEdit = useCallback((item) => {
    setEditingId(item.id);
    setEditedName(item.name);
  }, []);

  const handleEdit = useCallback(
    async (e, item) => {
      if (e.key === "Escape") return setEditingId(null);
      if (e.key !== "Enter") return;
      const name = editedName;
      setEditingId(null);
      if (!name.trim() || name === item.name) return;
      setError(null);
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, name } : i))
      );
      try {
        await update(item.id, name);
      } catch {
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, name: item.name } : i))
        );
        setError(`Nie udało się zmienić nazwy „${item.name}”.`);
      }
    },
    [editedName, update]
  );

  const handleDelete = useCallback(
    async (item) => {
      setError(null);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      try {
        await remove(item.id);
      } catch {
        setItems((prev) => [...prev, item].sort(byName));
        setError(`Nie udało się usunąć „${item.name}”.`);
      }
    },
    [remove]
  );

  return {
    items,
    error,
    editingId,
    editedName,
    setEditedName,
    newName,
    setNewName,
    startEdit,
    handleAdd,
    handleEdit,
    handleDelete,
  };
};

export default useManagedList;
