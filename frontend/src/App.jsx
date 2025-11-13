import React, { useEffect, useState } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "./api";
import AuthForm from "./components/AuthForm";
import Tasks from "./components/Tasks";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  if (!token) {
    return <AuthForm onAuth={(t) => setToken(t)} />;
  }

  return <Tasks onLogout={() => setToken(null)} />;
}
