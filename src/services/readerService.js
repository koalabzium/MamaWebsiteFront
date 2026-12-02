import axios from "axios";

const apiEndpoint = process.env.REACT_APP_API_URL + "readers/";

// Reader data is admin-only on the API, so even reads send the token.
export function getReaders() {
  return axios.get(apiEndpoint, { headers: { authorization: `Bearer ${localStorage.getItem("token")}` } });
}

export function getReader(id) {
  return axios.get(apiEndpoint + id, { headers: { authorization: `Bearer ${localStorage.getItem("token")}` } });
}

export function getReadersBorrowings(id) {
  return axios.get(apiEndpoint + id + "/borrowings", { headers: { authorization: `Bearer ${localStorage.getItem("token")}` } });
}

export function addReader(name) {
  return axios({
    method: "post",
    url: apiEndpoint,
    headers: {
      authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    data: {
      name,
    },
  });
}

export function deleteReader(id) {
  return axios({
    method: "delete",
    url: apiEndpoint + id,
    headers: { authorization: `Bearer ${localStorage.getItem("token")}` },
  });
}

export function updateReader(id, name) {
  return axios({
    method: "put",
    url: apiEndpoint + id,
    headers: { authorization: `Bearer ${localStorage.getItem("token")}` },
    data: {
      id,
      name,
    },
  });
}
