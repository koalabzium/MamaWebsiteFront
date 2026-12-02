import axios from "axios";

const apiEndpoint = process.env.REACT_APP_API_URL + "login";

export const login = (name, password) => axios.post(apiEndpoint, { name, password });
