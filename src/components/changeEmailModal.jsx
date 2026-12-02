import { useState } from "react";
import { Alert, Modal } from "react-bootstrap";
import { changeMyEmail } from "../services/userService";
import { apiErrorMessage } from "../utils/passwords";

// The email is where password reset links go, so changing it needs the
// current password. onChanged(user) gets the updated user.
const ChangeEmailModal = ({ show, onHide, onChanged, currentEmail }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const close = () => {
    setEmail("");
    setPassword("");
    setError(null);
    onHide();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem =
      (!email.trim() && "Podaj nowy adres e-mail.") || (!password && "Podaj obecne hasło.");
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      const { data } = await changeMyEmail(password, email.trim());
      onChanged(data);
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
          <Modal.Title>{currentEmail ? "Zmiana adresu e-mail" : "Dodaj adres e-mail"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentEmail && (
            <p className="text-muted small">
              Obecny adres: {currentEmail}. Wyślemy na niego powiadomienie o zmianie.
            </p>
          )}
          {error && <Alert variant="danger">{error}</Alert>}
          <div className="form-group mb-2">
            <label htmlFor="changeEmailNew">Nowy adres e-mail</label>
            <input
              id="changeEmailNew"
              type="email"
              autoComplete="email"
              autoFocus
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="changeEmailPassword">Obecne hasło (dla potwierdzenia)</label>
            <input
              id="changeEmailPassword"
              type="password"
              autoComplete="current-password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" onClick={close}>
            Anuluj
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Zapisywanie…" : "Zapisz"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default ChangeEmailModal;
