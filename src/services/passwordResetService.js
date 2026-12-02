import axios from "axios";

const apiEndpoint = process.env.REACT_APP_API_URL + "password-reset/";

export const requestPasswordReset = (email) => axios.post(apiEndpoint + "request", { email });

export const confirmPasswordReset = (token, password) =>
  axios.post(apiEndpoint + "confirm", { token, password });
