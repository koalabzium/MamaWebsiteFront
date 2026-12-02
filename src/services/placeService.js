import axios from "axios";
import { authHeaders } from "./authHeaders";

const apiEndpoint = process.env.REACT_APP_API_URL + "places/";

export const getPlaces = () => axios.get(apiEndpoint);

export const addPlace = (name) => axios.post(apiEndpoint, { name }, { headers: authHeaders() });

export const deletePlace = (id) => axios.delete(apiEndpoint + id, { headers: authHeaders() });

export const updatePlace = (id, name) =>
  axios.put(apiEndpoint + id, { id, name }, { headers: authHeaders() });
