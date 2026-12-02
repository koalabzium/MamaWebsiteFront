import { useCallback, useEffect, useState } from "react";
import { Alert, Badge } from "react-bootstrap";
import { getUsers, setUserRole } from "../services/userService";
import { apiErrorMessage } from "../utils/passwords";
import confirmAction from "./common/confirmAction";
import CreateUserModal from "./createUserModal";

const ROLE_LABELS = {
  reader: { label: "Czytelnik", variant: "secondary" },
  admin: { label: "Admin", variant: "primary" },
  superadmin: { label: "Superadmin", variant: "dark" },
};

const ManageUsers = ({ me }) => {
  const [users, setUsers] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [roleError, setRoleError] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await getUsers();
      setUsers(data);
      setLoadError(null);
    } catch (err) {
      setLoadError(apiErrorMessage(err, "Nie udało się wczytać użytkowników."));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changeRole = (user, role) => {
    const promote = role === "admin";
    confirmAction({
      title: promote ? "Nadać uprawnienia admina?" : "Odebrać uprawnienia admina?",
      message: promote
        ? `${user.name} będzie mieć dostęp do panelu adminki i może nadawać uprawnienia innym.`
        : `${user.name} straci dostęp do panelu adminki.`,
      confirmLabel: promote ? "Tak, nadaj" : "Tak, odbierz",
      onConfirm: async () => {
        try {
          await setUserRole(user.id, role);
          setRoleError(null);
          load();
        } catch (err) {
          setRoleError(apiErrorMessage(err));
        }
      },
    });
  };

  const isSuperadmin = me.role === "superadmin";

  return (
    <div className="admin-section">
      <div className="card admin-section__card admin-users">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-1">
            <h5 className="mb-0">Użytkownicy</h5>
            <button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
              Dodaj użytkownika
            </button>
          </div>
          <p className="text-muted small mb-3">
            Nowe konta mają rolę czytelnika. Admin może nadać uprawnienia admina; odebrać je może
            tylko superadmin.
          </p>

          {loadError && <Alert variant="danger">{loadError}</Alert>}
          {roleError && (
            <Alert variant="danger" dismissible onClose={() => setRoleError(null)}>
              {roleError}
            </Alert>
          )}

          <table className="table table-hover">
            <tbody>
              {users.map((user) => {
                const roleInfo = ROLE_LABELS[user.role] || ROLE_LABELS.reader;
                return (
                  <tr key={user.id}>
                    <td>
                      <div>{user.name}</div>
                      <div className="text-muted small">{user.email || "brak e-maila"}</div>
                    </td>
                    <td>
                      <Badge bg={roleInfo.variant}>{roleInfo.label}</Badge>
                    </td>
                    <td>
                      {user.role === "reader" && (
                        <button
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => changeRole(user, "admin")}
                        >
                          Nadaj admina
                        </button>
                      )}
                      {user.role === "admin" && isSuperadmin && (
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => changeRole(user, "reader")}
                        >
                          Odbierz admina
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <CreateUserModal show={creating} onHide={() => setCreating(false)} onCreated={load} />
    </div>
  );
};

export default ManageUsers;
