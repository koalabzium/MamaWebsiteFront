// The stored login token as a request header. Sent by hand on every request
// the API protects (there's no axios request interceptor).
export const authHeaders = () => ({ authorization: `Bearer ${localStorage.getItem("token")}` });
