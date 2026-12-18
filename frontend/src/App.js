
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = `${window.location.protocol}//${window.location.hostname}:5001/api/tasks`;
function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      setError('');
      const res = await axios.get(API_URL);
      setTasks(res.data);
    } catch (err) {
      setError('Unable to load tasks. Check your backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      const res = await axios.post(API_URL, {
        title: title.trim()
      });

      setTasks(prev => [...prev, res.data]);
      setTitle('');
      setError('');
    } catch (err) {
      setError('Failed to add task.');
    }
  };

  // Toggle task completion
  const toggleTask = async (task) => {
    try {
      const res = await axios.put(`${API_URL}/${task._id}`, {
        completed: !task.completed
      });

      setTasks(prev =>
        prev.map(item =>
          item._id === task._id ? res.data : item
        )
      );
    } catch (err) {
      setError('Failed to update task.');
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);

      setTasks(prev =>
        prev.filter(task => task._id !== id)
      );
    } catch (err) {
      setError('Failed to delete task.');
    }
  };

  const completedCount = tasks.filter(task => task.completed).length;

  return (
    <div className="app">
      <div className="task-container">

        <header className="header">
          <span className="subtitle">STAY ORGANIZED</span>
          <h1>My Task Manager</h1>
          <p>Plan your day. Complete your goals.</p>
        </header>

        <div className="task-stats">
          <div>
            <h2>{tasks.length}</h2>
            <span>Total Tasks</span>
          </div>

          <div>
            <h2>{completedCount}</h2>
            <span>Completed</span>
          </div>

          <div>
            <h2>{tasks.length - completedCount}</h2>
            <span>Remaining</span>
          </div>
        </div>

        <form className="task-form" onSubmit={addTask}>
          <input
            type="text"
            placeholder="What do you need to do?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <button type="submit" disabled={!title.trim()}>
            + Add Task
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        <div className="task-list">
          <h3>Your Tasks</h3>

          {loading ? (
            <p className="empty">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="empty">No tasks yet. Add your first task!</p>
          ) : (
            tasks.map(task => (
              <div
                className={`task-item ${task.completed ? 'completed' : ''}`}
                key={task._id}
              >
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                  />

                  <span>{task.title}</span>
                </label>

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task._id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>

        {tasks.length > 0 && (
          <p className="progress-text">
            {completedCount === tasks.length
              ? '🎉 All tasks completed!'
              : `${completedCount} of ${tasks.length} tasks completed`}
          </p>
        )}

      </div>
    </div>
  );
}

export default App;
