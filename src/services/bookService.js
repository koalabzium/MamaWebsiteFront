import axios from "axios";
import { authHeaders } from "./authHeaders";

const apiEndpoint = process.env.REACT_APP_API_URL + "books/";

export const getBooks = (params) => axios.get(apiEndpoint, { params });

export const getBook = (id) => axios.get(apiEndpoint + id);

// Exposes reader names, so the API requires an admin token.
export const getBooksBorrowings = (id) =>
  axios.get(`${apiEndpoint}${id}/borrowings`, { headers: authHeaders() });

export const deleteBook = (id) => axios.delete(apiEndpoint + id, { headers: authHeaders() });

export const editBook = (data) =>
  axios.put(apiEndpoint + data.id, data, { headers: authHeaders() });

export const addBook = (data) => axios.post(apiEndpoint, data, { headers: authHeaders() });
