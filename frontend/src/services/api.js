import axios from "axios";

const DEFAULT_API_URL = import.meta.env.PROD
  ? "https://sentra-ameyfirke007s-projects.vercel.app/api"
  : "http://localhost:5000/api";

const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, "");

export const API_ORIGIN = API_URL.replace(/\/api$/, "");

const API = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Response Interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default API;

