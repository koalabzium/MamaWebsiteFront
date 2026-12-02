import React, { useCallback, useEffect, useState } from "react";
import { Alert, Badge } from "react-bootstrap";
import { getUsers, createUser, setUserRole } from "../services/userService";
import { generatePassword, passwordProblem, apiErrorMessage } from "../utils/passwords";
import confirmAction from "./common/confirmAction";

const ROLE_LABELS = {
  reader: { label: "Czytelnik", variant: "secondary" },
  admin: { label: "Admin", variant: "primary" },
  superadmin: { label: "Superadmin", variant: "dark" },
};

const EMPTY_FORM = { name: "", email: "", password: "", delivery: "show" };

// Shown after creating an account: either the login details for the admin
// to pass on, or confirmation that they were emailed.
const CreatedNotice = ({ created, onClose }) => {
  const { user, password, delivery, emailSent } = created;
  if (delivery === "email" && emailSent) {
    return (
      <Alert variant="success" dismissible onClose={onClose}>
        Konto <strong>{user.name}</strong> zostało utworzone. Dane logowania wysłaliśmy na {user.email}.
      </Alert>
    );
  }
  return (
    <Alert variant={emailSent === false && delivery === "email" ? "warning" : "success"} dismissible onClose={onClose}>
      {delivery === "email" ? (
        <p className="mb-2">
          Konto <strong>{user.name}</strong> zostało utworzone, ale nie udało się wysłać e-maila. Przekaż dane
          logowania samodzielnie:
        </p>
      ) : (
        <p className="mb-2">
          Konto <strong>{user.name}</strong> zostało utworzone. Przekaż te dane logowania:
        </p>
      )}
      <div>
        Nazwa użytkownika: <code>{user.name}</code>
      </div>
      <div>
        Hasło: <code>{password}</code>
      </div>
      <div className="small mt-2">Hasło nie będzie już nigdzie widoczne. Użytkownik może je zmienić w „Moje konto”.</div>
    </Alert>
  );
};

const ManageUsers = ({ me }) => {
  const [users, setUsers] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);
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

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleGenerate = () => {
    setForm({ ...form, password: generatePassword() });
    setShowPassword(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const problem =
      (!form.name.trim() && "Podaj nazwę użytkownika.") ||
      (form.name.includes("@") && "Nazwa użytkownika nie może zawierać znaku @.") ||
      (!form.email.trim() && "Podaj adres e-mail.") ||
      passwordProblem(form.password);
    if (problem) {
      setFormError(problem);
      return;
    }
    setSaving(true);
    try {
      const { data } = await createUser({
        name: form.name,
        email: form.email,
        password: form.password,
        sendEmail: form.delivery === "email",
      });
      setCreated({ user: data.user, password: form.password, delivery: form.delivery, emailSent: data.emailSent });
      setForm({ ...EMPTY_FORM, delivery: form.delivery });
      setShowPassword(false);
      setFormError(null);
      load();
    } catch (err) {
      setFormError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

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
          <h5 className="mb-1">Użytkownicy</h5>
          <p className="text-muted small mb-3">
            Nowe konta mają rolę czytelnika. Admin może nadać uprawnienia admina; odebrać je może tylko
            superadmin.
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
                        <button className="btn btn-outline-primary btn-sm" onClick={() => changeRole(user, "admin")}>
                          Nadaj admina
                        </button>
                      )}
                      {user.role === "admin" && isSuperadmin && (
                        <button className="btn btn-outline-danger btn-sm" onClick={() => changeRole(user, "reader")}>
                          Odbierz admina
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h6 className="mt-4">Nowe konto</h6>
          {created && <CreatedNotice created={created} onClose={() => setCreated(null)} />}
          {formError && <Alert variant="danger">{formError}</Alert>}
          <form onSubmit={handleCreate} noValidate>
            <div className="form-group mb-2">
              <label htmlFor="newUserName">Nazwa użytkownika</label>
              <input id="newUserName" name="name" className="form-control" autoComplete="off"
                value={form.name} onChange={handleChange} />
            </div>
            <div className="form-group mb-2">
              <label htmlFor="newUserEmail">E-mail</label>
              <input id="newUserEmail" name="email" type="email" className="form-control" autoComplete="off"
                value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group mb-2">
              <label htmlFor="newUserPassword">Hasło</label>
              <div className="input-group">
                <input id="newUserPassword" name="password" type={showPassword ? "text" : "password"}
                  className="form-control" autoComplete="new-password" value={form.password} onChange={handleChange} />
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? "Ukryj" : "Pokaż"}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={handleGenerate}>
                  Generuj
                </button>
              </div>
            </div>
            <fieldset className="mb-3">
              <legend className="form-label fs-6 mb-1">Jak przekazać dane logowania?</legend>
              <div className="form-check">
                <input className="form-check-input" type="radio" name="delivery" id="deliveryShow" value="show"
                  checked={form.delivery === "show"} onChange={handleChange} />
                <label className="form-check-label" htmlFor="deliveryShow">
                  Pokaż mi hasło, przekażę je sam(a)
                </label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="radio" name="delivery" id="deliveryEmail" value="email"
                  checked={form.delivery === "email"} onChange={handleChange} />
                <label className="form-check-label" htmlFor="deliveryEmail">
                  Wyślij nazwę użytkownika i hasło na podany e-mail
                </label>
              </div>
            </fieldset>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Tworzenie…" : "Utwórz konto"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
