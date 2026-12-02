import axios from "axios";

const apiEndpoint = process.env.REACT_APP_API_URL + "password-reset/";

export function requestPasswordReset(email) {
  return axios.post(apiEndpoint + "request", { email });
}

export function confirmPasswordReset(token, password) {
  return axios.post(apiEndpoint + "confirm", { token, password });
}
