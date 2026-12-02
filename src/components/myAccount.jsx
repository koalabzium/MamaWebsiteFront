import { useState } from "react";
import { Alert } from "react-bootstrap";
import ChangePasswordModal from "./changePasswordModal";
import ChangeEmailModal from "./changeEmailModal";

const MyAccount = ({ me, onTokenChange, onMeChange }) => {
  const [openModal, setOpenModal] = useState(null); // "password" | "email" | null
  const [notice, setNotice] = useState(null);

  const handlePasswordChanged = (token) => {
    onTokenChange(token);
    setNotice("Hasło zostało zmienione. Inne zalogowane urządzenia zostały wylogowane.");
  };

  const handleEmailChanged = (user) => {
    onMeChange(user);
    setNotice(`Adres e-mail został zmieniony na ${user.email}.`);
  };

  return (
    <div className="admin-section">
      <div className="card admin-section__card">
        <div className="card-body">
          <h5 className="mb-3">Moje konto</h5>
          {notice && (
            <Alert variant="success" dismissible onClose={() => setNotice(null)}>
              {notice}
            </Alert>
          )}
          <table className="table">
            <tbody>
              <tr>
                <td className="text-muted">Nazwa użytkownika</td>
                <td>{me.name}</td>
                <td />
              </tr>
              <tr>
                <td className="text-muted">E-mail</td>
                <td>
                  {me.email || <span className="text-muted">brak (nie zadziała reset hasła)</span>}
                </td>
                <td>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setOpenModal("email")}
                  >
                    {me.email ? "Zmień" : "Dodaj"}
                  </button>
                </td>
              </tr>
              <tr>
                <td className="text-muted">Hasło</td>
                <td>••••••••</td>
                <td>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setOpenModal("password")}
                  >
                    Zmień
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <ChangePasswordModal
        show={openModal === "password"}
        onHide={() => setOpenModal(null)}
        onChanged={handlePasswordChanged}
      />
      <ChangeEmailModal
        show={openModal === "email"}
        onHide={() => setOpenModal(null)}
        onChanged={handleEmailChanged}
        currentEmail={me.email}
      />
    </div>
  );
};

export default MyAccount;
