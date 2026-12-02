import axios from "axios";
import { authHeaders } from "./authHeaders";

const apiEndpoint = process.env.REACT_APP_API_URL + "borrowings/";

export const addBorrowing = (data) => axios.post(apiEndpoint, data, { headers: authHeaders() });

export const handleCancelBorrowing = (borrowing) =>
  axios.post(`${apiEndpoint}${borrowing.id}/cancel`, {}, { headers: authHeaders() });

export const getBorrowings = ({ active } = {}) =>
  axios.get(apiEndpoint, {
    params: active ? { active: "true" } : {},
    headers: authHeaders(),
  });
