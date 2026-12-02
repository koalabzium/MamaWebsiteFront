import React, { useState } from "react";
import { Link } from "react-router-dom";
import { login } from "../services/loginService";

const validate = (account) => {
  const errors = [];
  if (account.username === "") {
    errors.push("Podaj nazwę użytkownika lub e-mail.");
  }
  if (account.password === "") {
    errors.push("Hasło jest wymagane.");
  }
  return errors.length === 0 ? null : errors;
};

const LoginForm = ({ onLogin }) => {
  const [account, setAccount] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState(null);

  const handleChange = (e) => {
    setAccount({ ...account, [e.currentTarget.name]: e.currentTarget.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(account);
    if (validationErrors != null) {
      setErrors(validationErrors);
      return;
    }
    try {
      const {
        data: { signedToken },
      } = await login(account.username, account.password);
      setErrors(null);
      onLogin(signedToken);
    } catch (e) {
      setErrors(["Zły login lub hasło :("]);
    }
  };

  return (
    <div className="admin-login">
      <div className="card admin-login__card">
        <div className="card-body">
          <h1 className="admin-login__title">Logowanie</h1>
          <p className="text-muted mb-4">Zaloguj się do Biblioteki Zosi.</p>
          <form className="justify-content-center" onSubmit={handleSubmit}>
            {errors && (
              <div className="alert alert-danger">
                {errors.map((error) => (
                  <h6 key={error}>{error}</h6>
                ))}
              </div>
            )}
            <div className="form-group">
              <label htmlFor="loginName">Nazwa użytkownika lub e-mail</label>
              <input
                onChange={handleChange}
                value={account.username}
                autoFocus
                name="username"
                id="loginName"
                autoComplete="username"
                className="form-control"
              ></input>
            </div>
            <div className="form-group">
              <label htmlFor="loginPassword">Hasło</label>
              <input
                onChange={handleChange}
                value={account.password}
                type="password"
                name="password"
                className="form-control"
                id="loginPassword"
                autoComplete="current-password"
              ></input>
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Zaloguj
            </button>
          </form>
          <div className="mt-3 small">
            <Link to="/forgot-password">Nie pamiętasz hasła?</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
