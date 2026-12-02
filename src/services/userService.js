import axios from "axios";

const apiEndpoint = process.env.REACT_APP_API_URL + "users/";

const authHeaders = () => ({ authorization: `Bearer ${localStorage.getItem("token")}` });

export function getMe() {
  return axios.get(apiEndpoint + "me", { headers: authHeaders() });
}

export function changeMyPassword(currentPassword, newPassword) {
  return axios.put(
    apiEndpoint + "me/password",
    { currentPassword, newPassword },
    { headers: authHeaders() }
  );
}

export function getUsers() {
  return axios.get(apiEndpoint, { headers: authHeaders() });
}

// sendEmail: email the login details (including the password) to the user.
export function createUser({ name, email, password, sendEmail }) {
  return axios.post(apiEndpoint, { name, email, password, sendEmail }, { headers: authHeaders() });
}

export function setUserRole(id, role) {
  return axios.post(apiEndpoint + id + "/role", { role }, { headers: authHeaders() });
}

export function changeMyEmail(currentPassword, email) {
  return axios.put(apiEndpoint + "me/email", { currentPassword, email }, { headers: authHeaders() });
}
