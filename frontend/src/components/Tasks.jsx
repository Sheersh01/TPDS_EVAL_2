import React, { useEffect, useState } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "../api";

export default function Tasks({ onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await getTasks();
      setTasks(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await createTask({ title, description });
      setTasks((prev) => [res.data, ...prev]);
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create task");
    }
  }

  async function handleToggleComplete(task) {
    try {
      const res = await updateTask(task.id, {
        is_completed: !task.is_completed,
        title: task.title,
        description: task.description,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.data : t)));
    } catch (err) {
      setError("Failed to update task");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError("Failed to delete task");
    }
  }

  async function startEdit(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    try {
      const res = await updateTask(editingId, { title, description });
      setTasks((prev) => prev.map((t) => (t.id === editingId ? res.data : t)));
      setEditingId(null);
      setTitle("");
      setDescription("");
    } catch (err) {
      setError("Failed to save task");
    }
  }

  return (
    <div className="tasks">
      <div className="header">
        <h2>Your Tasks</h2>
        <button
          onClick={() => {
            localStorage.removeItem("token");
            onLogout();
          }}
        >
          Logout
        </button>
      </div>

      <section className="create">
        <form onSubmit={editingId ? handleSaveEdit : handleAdd}>
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit">{editingId ? "Save" : "Add"}</button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle("");
                setDescription("");
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      {loading && <div className="state">Loading tasks...</div>}
      {error && <div className="state error">{error}</div>}
      {!loading && tasks.length === 0 && (
        <div className="state">No tasks yet — add one above.</div>
      )}

      <ul className="task-list">
        {tasks.map((t) => (
          <li key={t.id} className={t.is_completed ? "completed" : ""}>
            <div className="main">
              <input
                type="checkbox"
                checked={!!t.is_completed}
                onChange={() => handleToggleComplete(t)}
              />
              <div className="content">
                <div className="title">{t.title}</div>
                {t.description && <div className="desc">{t.description}</div>}
                <div className="meta">
                  Created by {t.username} •{" "}
                  {new Date(t.created_at).toLocaleString()}
                </div>
              </div>
            </div>
            <div className="actions">
              <button onClick={() => startEdit(t)}>Edit</button>
              <button onClick={() => handleDelete(t.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
