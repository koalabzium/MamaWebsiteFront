import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert } from "react-bootstrap";
import { requestPasswordReset } from "../services/passwordResetService";
import { apiErrorMessage } from "../utils/passwords";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [sentMessage, setSentMessage] = useState(null);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Podaj adres e-mail.");
      return;
    }
    setSending(true);
    try {
      const { data } = await requestPasswordReset(email.trim());
      setSentMessage(data.message);
      setError(null);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="card admin-login__card">
        <div className="card-body">
          <h1 className="admin-login__title">Nie pamiętasz hasła?</h1>
          {sentMessage ? (
            <Alert variant="success" className="mt-3">
              {sentMessage} Link jest ważny przez godzinę.
            </Alert>
          ) : (
            <>
              <p className="text-muted mb-4">
                Podaj adres e-mail przypisany do konta. Wyślemy na niego link do ustawienia nowego
                hasła.
              </p>
              {error && <Alert variant="danger">{error}</Alert>}
              <form onSubmit={handleSubmit}>
                <div className="form-group mb-3">
                  <label htmlFor="resetEmail">E-mail</label>
                  <input
                    id="resetEmail"
                    type="email"
                    className="form-control"
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
                  {sending ? "Wysyłanie…" : "Wyślij link"}
                </button>
              </form>
            </>
          )}
          <div className="mt-3 small">
            <Link to="/admin">Wróć do logowania</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
