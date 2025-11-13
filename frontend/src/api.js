import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["Authorization"] = `Bearer ${token}`;
  return config;
});

// When the backend indicates the token is missing/invalid, clear it and reload to send user to login.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      try {
        localStorage.removeItem("token");
      } catch (e) {}
      // Reloading the page will make the app show the login form again
      if (typeof window !== "undefined") window.location.reload();
    }
    return Promise.reject(error);
  }
);

export async function register(data) {
  return api.post("/api/auth/register", data);
}
export async function login(data) {
  return api.post("/api/auth/login", data);
}

export async function getTasks() {
  return api.get("/api/tasks");
}
export async function createTask(payload) {
  return api.post("/api/tasks", payload);
}
export async function updateTask(id, payload) {
  return api.put(`/api/tasks/${id}`, payload);
}
export async function deleteTask(id) {
  return api.delete(`/api/tasks/${id}`);
}

export default api;
