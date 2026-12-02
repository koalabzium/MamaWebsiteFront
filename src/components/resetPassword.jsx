import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert } from "react-bootstrap";
import { confirmPasswordReset } from "../services/passwordResetService";
import { passwordProblem, apiErrorMessage } from "../utils/passwords";

// Opened from the link in the password reset email.
const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(password) || (password !== repeat ? "Hasła się różnią." : null);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      await confirmPasswordReset(token, password);
      setDone(true);
      setError(null);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="card admin-login__card">
        <div className="card-body">
          <h1 className="admin-login__title">Nowe hasło</h1>
          {done ? (
            <Alert variant="success" className="mt-3">
              Hasło zostało zmienione. <Link to="/admin">Zaloguj się</Link>
            </Alert>
          ) : (
            <>
              {error && (
                <Alert variant="danger" className="mt-3">
                  {error}
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="mt-3">
                <div className="form-group mb-2">
                  <label htmlFor="resetNewPassword">Nowe hasło</label>
                  <input
                    id="resetNewPassword"
                    type="password"
                    autoComplete="new-password"
                    className="form-control"
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="form-group mb-3">
                  <label htmlFor="resetRepeatPassword">Powtórz nowe hasło</label>
                  <input
                    id="resetRepeatPassword"
                    type="password"
                    autoComplete="new-password"
                    className="form-control"
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
                  {saving ? "Zapisywanie…" : "Ustaw nowe hasło"}
                </button>
              </form>
              <div className="mt-3 small">
                Link nie działa? <Link to="/forgot-password">Wyślij nowy</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
