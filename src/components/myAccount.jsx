import React, { useState } from "react";
import { Alert } from "react-bootstrap";
import { changeMyPassword } from "../services/userService";
import { passwordProblem, apiErrorMessage } from "../utils/passwords";

const EMPTY = { currentPassword: "", newPassword: "", repeatPassword: "" };

const MyAccount = ({ me, onTokenChange }) => {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDone(false);
    const problem =
      passwordProblem(form.newPassword) ||
      (form.newPassword !== form.repeatPassword ? "Nowe hasła się różnią." : null);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      const { data } = await changeMyPassword(form.currentPassword, form.newPassword);
      // Changing the password ends every other session; this one continues
      // with the fresh token.
      onTokenChange(data.signedToken);
      setForm(EMPTY);
      setError(null);
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-section">
      <div className="card admin-section__card">
        <div className="card-body">
          <h5 className="mb-1">Moje konto</h5>
          <p className="text-muted small mb-3">
            {me.name}
            {me.email ? ` · ${me.email}` : ""}
          </p>

          <h6>Zmiana hasła</h6>
          {error && <Alert variant="danger">{error}</Alert>}
          {done && (
            <Alert variant="success">
              Hasło zostało zmienione. Inne zalogowane urządzenia zostały wylogowane.
            </Alert>
          )}
          <form onSubmit={handleSubmit}>
            <div className="form-group mb-2">
              <label htmlFor="currentPassword">Obecne hasło</label>
              <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password"
                className="form-control" value={form.currentPassword} onChange={handleChange} />
            </div>
            <div className="form-group mb-2">
              <label htmlFor="newPassword">Nowe hasło</label>
              <input id="newPassword" name="newPassword" type="password" autoComplete="new-password"
                className="form-control" value={form.newPassword} onChange={handleChange} />
            </div>
            <div className="form-group mb-3">
              <label htmlFor="repeatPassword">Powtórz nowe hasło</label>
              <input id="repeatPassword" name="repeatPassword" type="password" autoComplete="new-password"
                className="form-control" value={form.repeatPassword} onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Zapisywanie…" : "Zmień hasło"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MyAccount;
