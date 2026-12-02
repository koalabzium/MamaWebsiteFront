import axios from "axios";
import { authHeaders } from "./authHeaders";

const apiEndpoint = process.env.REACT_APP_API_URL + "categories/";

export const getCategories = () => axios.get(apiEndpoint);

export const addCategory = (name) => axios.post(apiEndpoint, { name }, { headers: authHeaders() });

export const deleteCategory = (id) => axios.delete(apiEndpoint + id, { headers: authHeaders() });

export const updateCategory = (id, name) =>
  axios.put(apiEndpoint + id, { id, name }, { headers: authHeaders() });
