import axios from "axios";
import { authHeaders } from "./authHeaders";

const apiEndpoint = process.env.REACT_APP_API_URL + "users/";

export const getMe = () => axios.get(apiEndpoint + "me", { headers: authHeaders() });

export const changeMyPassword = (currentPassword, newPassword) =>
  axios.put(
    apiEndpoint + "me/password",
    { currentPassword, newPassword },
    { headers: authHeaders() },
  );

export const getUsers = () => axios.get(apiEndpoint, { headers: authHeaders() });

// sendEmail: email the login details (including the password) to the user.
export const createUser = ({ name, email, password, sendEmail }) =>
  axios.post(apiEndpoint, { name, email, password, sendEmail }, { headers: authHeaders() });

export const setUserRole = (id, role) =>
  axios.post(`${apiEndpoint}${id}/role`, { role }, { headers: authHeaders() });

export const changeMyEmail = (currentPassword, email) =>
  axios.put(apiEndpoint + "me/email", { currentPassword, email }, { headers: authHeaders() });
