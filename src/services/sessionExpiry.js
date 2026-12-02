import axios from "axios";

// The API answers 401 when a token is missing, invalid, expired or revoked
// (403 means a valid login without the needed role). Any 401 on a request
// that carried a token therefore means the session is over: drop the token
// and tell every mounted useAuth() so the UI shows the login form instead of
// pretending to be logged in while every save silently fails.
export const SESSION_EXPIRED_EVENT = "auth:session-expired";

export const installSessionExpiryHandler = () =>
  axios.interceptors.response.use(undefined, (error) => {
    const sentToken =
      error.config &&
      error.config.headers &&
      (error.config.headers.authorization || error.config.headers.Authorization);
    if (sentToken && error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  });
