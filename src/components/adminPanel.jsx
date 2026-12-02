import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Alert } from "react-bootstrap";
import LoginForm from "./loginForm";
import ManageCategories from "./manageCategories";
import ManageReaders from "./manageReaders";
import ManagePlaces from "./managePlaces";
import AdminBorrowings from "./adminBorrowings";
import ManageUsers from "./manageUsers";
import MyAccount from "./myAccount";
import useAuth from "../hooks/useAuth";
import { getMe } from "../services/userService";

// One tab per section. Borrowings is the default (/admin) for admins since
// it's the day-to-day screen; the others are occasional setup. Users who
// aren't admins only get their own account.
const SECTIONS = [
  {
    key: "borrowings",
    path: "/admin",
    label: "Wypożyczenia",
    Component: AdminBorrowings,
    admin: true,
  },
  {
    key: "readers",
    path: "/admin/readers",
    label: "Czytelnicy",
    Component: ManageReaders,
    admin: true,
  },
  {
    key: "categories",
    path: "/admin/categories",
    label: "Kategorie",
    Component: ManageCategories,
    admin: true,
  },
  {
    key: "places",
    path: "/admin/places",
    label: "Lokalizacje",
    Component: ManagePlaces,
    admin: true,
  },
  { key: "users", path: "/admin/users", label: "Użytkownicy", Component: ManageUsers, admin: true },
  {
    key: "account",
    path: "/admin/account",
    label: "Moje konto",
    Component: MyAccount,
    admin: false,
  },
];

const ADMIN_ROLES = ["admin", "superadmin"];

const tabClass = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;

const AdminPanel = ({ section = "borrowings" }) => {
  const { token, isLoggedIn, login, logout } = useAuth();
  const [me, setMe] = useState(null);

  // The current user and role straight from the API, so the panel matches
  // what the API will actually allow. A rejected token means the session
  // ended (expired, password changed elsewhere, account removed).
  useEffect(() => {
    if (!token) {
      setMe(null);
      return undefined;
    }
    let cancelled = false;
    getMe()
      .then(({ data }) => !cancelled && setMe(data))
      .catch((err) => {
        // 401 is also handled globally (services/sessionExpiry.js); 403 is
        // what an API deployed before the 401/403 split still sends.
        const status = err.response?.status;
        if (!cancelled && (status === 401 || status === 403)) logout();
      });
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  if (!isLoggedIn) {
    return <LoginForm onLogin={login} />;
  }
  if (!me) {
    return <div className="admin-panel text-muted">Ładowanie…</div>;
  }

  const isAdmin = ADMIN_ROLES.includes(me.role);
  const sections = SECTIONS.filter((s) => isAdmin || !s.admin);
  const { Component } = sections.find((s) => s.key === section) || sections[0];

  return (
    <div className="admin-panel">
      <div className="admin-panel__header">
        <div>
          <div className="admin-panel__eyebrow">{isAdmin ? "Panel adminki" : "Moje konto"}</div>
          <h1>Witaj, {me.name}!</h1>
        </div>
        <button onClick={logout} className="btn btn-outline-primary btn-sm">
          Wyloguj się
        </button>
      </div>

      {!isAdmin && (
        <Alert variant="info">
          Twoje konto nie ma uprawnień do zarządzania biblioteką. Możesz tu zmienić swoje hasło.
        </Alert>
      )}

      {sections.length > 1 && (
        <ul className="nav nav-tabs admin-panel__tabs mb-3">
          {sections.map(({ key, path, label }) => (
            <li className="nav-item" key={key}>
              <NavLink end to={path} className={tabClass}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}

      <div className="admin-panel__content">
        <Component me={me} onTokenChange={login} onMeChange={setMe} />
      </div>
    </div>
  );
};

export default AdminPanel;
