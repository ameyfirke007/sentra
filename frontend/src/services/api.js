import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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

