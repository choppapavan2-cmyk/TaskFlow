
import Auth from './Auth'
import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

const API = `${import.meta.env.VITE_API_URL}/api/tasks`

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
})

function App() {
  const [user, setUser] = useState(
    localStorage.getItem('token') ? true : null
  )

  const [tasks, setTasks] = useState([])
  const [task, setTask] = useState('')
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)

  const tasksPerPage = 5

  // Fetch tasks belonging to logged-in user
  const fetchTasks = async () => {
    try {
      const response = await axios.get(API, getAuthConfig())
      setTasks(response.data)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
  }

  // Fetch tasks after login
  useEffect(() => {
    if (user) {
      fetchTasks()
    }
  }, [user])

  // Add task
  const addTask = async () => {
    if (!task.trim()) {
      alert('Please enter a task')
      return
    }

    try {
      await axios.post(
        API,
        { title: task },
        getAuthConfig()
      )

      setTask('')
      setCurrentPage(1)
      fetchTasks()
    } catch (error) {
      console.error('Error adding task:', error)
    }
  }

  // Delete task
  const deleteTask = async (id) => {
    try {
      await axios.delete(
        `${API}/${id}`,
        getAuthConfig()
      )

      fetchTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  // Update task status
  const updateStatus = async (id, status) => {
    try {
      await axios.patch(
        `${API}/${id}`,
        { status },
        getAuthConfig()
      )

      fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  // Filter tasks
  const filteredTasks = tasks.filter((item) => {
    const matchesFilter =
      filter === 'All' || item.status === filter

    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase())

    return matchesFilter && matchesSearch
  })

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortOrder === 'newest') {
      return new Date(b.createdAt) - new Date(a.createdAt)
    }

    return new Date(a.createdAt) - new Date(b.createdAt)
  })

  // Dashboard statistics
  const totalTasks = tasks.length

  const pendingTasks = tasks.filter(
    item => item.status === 'Pending'
  ).length

  const completedTasks = tasks.filter(
    item => item.status === 'Completed'
  ).length

  const inProgressTasks = tasks.filter(
    item => item.status === 'In Progress'
  ).length

  // Pagination
  const totalPages = Math.ceil(
    sortedTasks.length / tasksPerPage
  )

  const indexOfLastTask = currentPage * tasksPerPage
  const indexOfFirstTask = indexOfLastTask - tasksPerPage

  const currentTasks = sortedTasks.slice(
    indexOfFirstTask,
    indexOfLastTask
  )

  // Reset page when filters or search change
  useEffect(() => {
    setCurrentPage(1)
  }, [filter, search, sortOrder])

  // Keep current page valid after deleting tasks
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [totalPages, currentPage])

  // Show login page when logged out
  if (!user) {
    return <Auth onLogin={() => setUser(true)} />
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>TaskFlow</h2>
        <p>My Workspace</p>

        <button
          className="logout-btn"
          onClick={() => {
            localStorage.removeItem('token')
            setUser(null)
          }}
        >
          Logout
        </button>

        <p
          className={filter === 'All' ? 'active' : ''}
          onClick={() => setFilter('All')}
        >
          📋 All Tasks
        </p>

        <p
          className={filter === 'Pending' ? 'active' : ''}
          onClick={() => setFilter('Pending')}
        >
          ⏳ Pending
        </p>

        <p
          className={filter === 'In Progress' ? 'active' : ''}
          onClick={() => setFilter('In Progress')}
        >
          ⚡ In Progress
        </p>

        <p
          className={filter === 'Completed' ? 'active' : ''}
          onClick={() => setFilter('Completed')}
        >
          ✅ Completed
        </p>
      </aside>

      <main className="main">

        <h1>My Tasks</h1>

        <div className="stats-container">

          <div className="stat-card">
            <h3>Total Tasks</h3>
            <h2>{totalTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>Pending Tasks</h3>
            <h2>{pendingTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>Completed Tasks</h3>
            <h2>{completedTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>In Progress Tasks</h3>
            <h2>{inProgressTasks}</h2>
          </div>

        </div>

        <p>Manage your daily activities efficiently.</p>

        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="sort-box">
          <label>Sort by: </label>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        <div className="task-input">
          <input
            type="text"
            placeholder="Enter a new task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />

          <button onClick={addTask}>
            + Add Task
          </button>
        </div>

        <div className="task-list">

          {currentTasks.map(item => (
            <div className="task-card" key={item._id}>

              <h3>{item.title}</h3>

              <select
                value={item.status}
                onChange={(e) =>
                  updateStatus(item._id, e.target.value)
                }
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>

              <button
                className="delete"
                onClick={() => deleteTask(item._id)}
              >
                Delete
              </button>

            </div>
          ))}

        </div>

        {filteredTasks.length === 0 && (
          <p className="empty">
            No tasks yet. Add your first task!
          </p>
        )}

        {filteredTasks.length > 0 && (
          <div className="pagination">

            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>

          </div>
        )}

      </main>
    </div>
  )
}

export default App
