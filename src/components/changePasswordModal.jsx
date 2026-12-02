import { useState } from "react";
import { Alert, Modal } from "react-bootstrap";
import { changeMyPassword } from "../services/userService";
import { passwordProblem, apiErrorMessage } from "../utils/passwords";

const EMPTY = { currentPassword: "", newPassword: "", repeatPassword: "" };

// onChanged(newToken): changing the password ends every other session, and
// this one continues with the fresh token.
const ChangePasswordModal = ({ show, onHide, onChanged }) => {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const close = () => {
    setForm(EMPTY);
    setError(null);
    onHide();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem =
      (!form.currentPassword && "Podaj obecne hasło.") ||
      passwordProblem(form.newPassword) ||
      (form.newPassword !== form.repeatPassword ? "Nowe hasła się różnią." : null);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      const { data } = await changeMyPassword(form.currentPassword, form.newPassword);
      onChanged(data.signedToken);
      close();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={close} centered>
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>Zmiana hasła</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <div className="form-group mb-2">
            <label htmlFor="currentPassword">Obecne hasło</label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              autoFocus
              className="form-control"
              value={form.currentPassword}
              onChange={handleChange}
            />
          </div>
          <div className="form-group mb-2">
            <label htmlFor="newPassword">Nowe hasło</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              className="form-control"
              value={form.newPassword}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="repeatPassword">Powtórz nowe hasło</label>
            <input
              id="repeatPassword"
              name="repeatPassword"
              type="password"
              autoComplete="new-password"
              className="form-control"
              value={form.repeatPassword}
              onChange={handleChange}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" onClick={close}>
            Anuluj
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Zapisywanie…" : "Zmień hasło"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default ChangePasswordModal;
