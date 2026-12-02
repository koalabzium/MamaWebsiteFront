import { Alert } from "react-bootstrap";
import useManagedList from "../../hooks/useManagedList";

// The admin screens for categories, places and readers: an editable {id, name}
// list (click a name to rename it, Enter saves, Escape cancels), a delete
// button per row, and an input in the last row that adds a new item on Enter.
// `renderActions(item)` adds one more cell per row (readers' borrowings).
const ManagedListCard = ({
  title,
  hint,
  placeholder,
  cardClassName = "admin-section__card",
  service,
  renderActions,
}) => {
  const {
    error,
    items,
    editingId,
    editedName,
    setEditedName,
    newName,
    setNewName,
    startEdit,
    handleAdd,
    handleEdit,
    handleDelete,
  } = useManagedList(service);

  return (
    <div className="admin-section">
      <div className={`card ${cardClassName}`}>
        <div className="card-body">
          <h5 className="mb-1">{title}</h5>
          <p className="text-muted small mb-3">{hint}</p>
          {error && <Alert variant="danger">{error}</Alert>}
          <table className="table table-hover">
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  {editingId === item.id ? (
                    <td>
                      <input
                        className="form-control"
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        onKeyDown={(e) => handleEdit(e, item)}
                        noValidate
                      />
                    </td>
                  ) : (
                    <td onClick={() => startEdit(item)}>{item.name}</td>
                  )}

                  <td>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(item)}
                    >
                      X
                    </button>
                  </td>
                  {renderActions && <td>{renderActions(item)}</td>}
                </tr>
              ))}
              <tr>
                <td colSpan={renderActions ? 3 : 2}>
                  <input
                    className="form-control"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={handleAdd}
                    placeholder={placeholder}
                    noValidate
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagedListCard;
