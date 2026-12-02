import axios from "axios";
import { authHeaders } from "./authHeaders";

const apiEndpoint = process.env.REACT_APP_API_URL + "readers/";

// Reader data is admin-only on the API, so even reads send the token.
export const getReaders = () => axios.get(apiEndpoint, { headers: authHeaders() });

export const getReadersBorrowings = (id) =>
  axios.get(`${apiEndpoint}${id}/borrowings`, { headers: authHeaders() });

export const addReader = (name) => axios.post(apiEndpoint, { name }, { headers: authHeaders() });

export const deleteReader = (id) => axios.delete(apiEndpoint + id, { headers: authHeaders() });

export const updateReader = (id, name) =>
  axios.put(apiEndpoint + id, { id, name }, { headers: authHeaders() });
