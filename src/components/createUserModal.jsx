import { useState } from "react";
import { Alert, Modal } from "react-bootstrap";
import { createUser } from "../services/userService";
import { generatePassword, passwordProblem, apiErrorMessage } from "../utils/passwords";

const EMPTY_FORM = { name: "", email: "", password: "", delivery: "show" };

// What the admin sees once the account exists: the login details to pass
// on, or confirmation that they were emailed. If the email failed, fall
// back to showing them so the admin isn't stuck.
const CreatedResult = ({ result }) => {
  const { user, password, delivery, emailSent } = result;
  if (delivery === "email" && emailSent) {
    return (
      <Alert variant="success" className="mb-0">
        Konto <strong>{user.name}</strong> zostało utworzone. Dane logowania wysłaliśmy na{" "}
        {user.email}.
      </Alert>
    );
  }
  return (
    <Alert variant={delivery === "email" ? "warning" : "success"} className="mb-0">
      <p className="mb-2">
        Konto <strong>{user.name}</strong> zostało utworzone.{" "}
        {delivery === "email"
          ? "Nie udało się wysłać e-maila, więc przekaż dane logowania samodzielnie:"
          : "Przekaż te dane logowania:"}
      </p>
      <div>
        Nazwa użytkownika: <code>{user.name}</code>
      </div>
      <div>
        Hasło: <code>{password}</code>
      </div>
      <div className="small mt-2">
        Po zamknięciu tego okna hasło nie będzie już nigdzie widoczne. Użytkownik może je zmienić w
        „Moje konto”.
      </div>
    </Alert>
  );
};

const CreateUserModal = ({ show, onHide, onCreated }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const close = () => {
    setForm(EMPTY_FORM);
    setShowPassword(false);
    setError(null);
    setResult(null);
    onHide();
  };

  const handleGenerate = () => {
    setForm({ ...form, password: generatePassword() });
    setShowPassword(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem =
      (!form.name.trim() && "Podaj nazwę użytkownika.") ||
      (form.name.includes("@") && "Nazwa użytkownika nie może zawierać znaku @.") ||
      (!form.email.trim() && "Podaj adres e-mail.") ||
      passwordProblem(form.password);
    if (problem) {
      setError(problem);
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
      setResult({
        user: data.user,
        password: form.password,
        delivery: form.delivery,
        emailSent: data.emailSent,
      });
      setError(null);
      onCreated();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    // Once created, only the explicit button closes it, so the password
    // isn't lost to a stray click outside the dialog.
    <Modal show={show} onHide={close} centered backdrop={result ? "static" : true}>
      <Modal.Header closeButton>
        <Modal.Title>Nowe konto</Modal.Title>
      </Modal.Header>
      {result ? (
        <>
          <Modal.Body>
            <CreatedResult result={result} />
          </Modal.Body>
          <Modal.Footer>
            <button type="button" className="btn btn-primary" onClick={close}>
              Gotowe
            </button>
          </Modal.Footer>
        </>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <Modal.Body>
            <p className="text-muted small">
              Nowe konto ma rolę czytelnika. Uprawnienia admina nadasz na liście.
            </p>
            {error && <Alert variant="danger">{error}</Alert>}
            <div className="form-group mb-2">
              <label htmlFor="newUserName">Nazwa użytkownika</label>
              <input
                id="newUserName"
                name="name"
                className="form-control"
                autoComplete="off"
                autoFocus
                value={form.name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group mb-2">
              <label htmlFor="newUserEmail">E-mail</label>
              <input
                id="newUserEmail"
                name="email"
                type="email"
                className="form-control"
                autoComplete="off"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div className="form-group mb-3">
              <label htmlFor="newUserPassword">Hasło</label>
              <div className="input-group">
                <input
                  id="newUserPassword"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Ukryj" : "Pokaż"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleGenerate}
                >
                  Generuj
                </button>
              </div>
            </div>
            <fieldset>
              <legend className="form-label fs-6 mb-1">Jak przekazać dane logowania?</legend>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="delivery"
                  id="deliveryShow"
                  value="show"
                  checked={form.delivery === "show"}
                  onChange={handleChange}
                />
                <label className="form-check-label" htmlFor="deliveryShow">
                  Pokaż mi hasło, przekażę je sam(a)
                </label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="delivery"
                  id="deliveryEmail"
                  value="email"
                  checked={form.delivery === "email"}
                  onChange={handleChange}
                />
                <label className="form-check-label" htmlFor="deliveryEmail">
                  Wyślij nazwę użytkownika i hasło na podany e-mail
                </label>
              </div>
            </fieldset>
          </Modal.Body>
          <Modal.Footer>
            <button type="button" className="btn btn-outline-secondary" onClick={close}>
              Anuluj
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Tworzenie…" : "Utwórz konto"}
            </button>
          </Modal.Footer>
        </form>
      )}
    </Modal>
  );
};

export default CreateUserModal;
