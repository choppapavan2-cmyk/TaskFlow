
import { useState } from 'react'
import axios from 'axios'

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      const endpoint = isLogin ? 'login' : 'register'

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/${endpoint}`,
        isLogin ? { email, password } : { name, email, password }
      )

      if (isLogin) {
        localStorage.setItem('token', response.data.token)
        onLogin(response.data.user)
      } else {
        setMessage('Registration successful! Please log in.')
        setIsLogin(true)
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong.')
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>TaskFlow</h1>
        <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>

        {!isLogin && (
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (at least 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <button type="submit">
          {isLogin ? 'Login' : 'Register'}
        </button>

        {message && <p>{message}</p>}

        <p>
          {isLogin ? "Don't have an account?" : 'Already registered?'}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setMessage('')
            }}
          >
            {isLogin ? ' Register' : ' Login'}
          </button>
        </p>
      </form>
    </div>
  )
}

export default Auth
