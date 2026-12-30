
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import './Login.css'

function Login() {
  const { login, reactivate } = useAuth()
  const [canReactivate, setCanReactivate] = useState(false)
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState(() =>
    sessionStorage.getItem('nestly_login_notice') ||
    (sessionStorage.getItem('nestly_session_expired')
      ? 'Your session has expired. Please sign in again.'
      : '')
  )
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    }, setCanReactivate(false))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await login(formData)



      if (data.user.role === 'owner') {
        navigate('/dashboard')
      } else if (data.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please try again.'
      ), setCanReactivate(Boolean(err.response?.data?.message?.includes('deactivated')))
    } finally {
      setLoading(false)
    }
  }

  const handleReactivate = async () => {
    setError('')
    setLoading(true)

    try {
      const data = await reactivate(formData)
      navigate(data.user.role === 'owner' ? '/dashboard' : '/')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reactivate your account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-welcome">
        <Link to="/" className="login-brand">
          Nestly<span>.</span>
        </Link>

        <div className="login-welcome-content">
          <span className="login-eyebrow">WELCOME BACK</span>

          <h1>
            Your next chapter
            <br />
            starts <span>at home.</span>
          </h1>

          <p>
            Find a place to call yours, connect with the right people,
            and make yourself at home.
          </p>

          <div className="login-decoration">
            <div className="decoration-circle circle-one"></div>
            <div className="decoration-circle circle-two"></div>

            <div className="decoration-house">
              <div className="house-roof"></div>
              <div className="house-body">
                <div className="house-window"></div>
                <div className="house-door"></div>
              </div>
            </div>

            <span className="decoration-sparkle sparkle-one">✦</span>
            <span className="decoration-sparkle sparkle-two">✧</span>
          </div>
        </div>

        <p className="login-welcome-footer">
          A place to belong. A space to grow.
        </p>
      </section>

      <section className="login-form-section">
        <div className="login-card">
          <div className="login-card-heading">
            <span className="login-card-label">YOUR SPACE AWAITS</span>
            <h2>Welcome back!</h2>
            <p>Sign in to continue your Nestly journey.</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            {canReactivate && (
              <button type="button" className="login-reactivate" onClick={handleReactivate} disabled={loading}>
                Reactivate my account
              </button>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Sign in'}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-register">
            <p>
              New to Nestly?{' '}
              <Link to="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Login
