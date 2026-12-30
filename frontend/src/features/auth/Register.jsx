
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from './authService'
import './Register.css'

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    renter: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await registerUser(formData)
      navigate('/login')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="register-page">
      <section className="register-welcome">
        <Link to="/" className="register-brand">
          Nestly<span>.</span>
        </Link>

        <div className="register-welcome-content">
          <span className="register-eyebrow">
            A PLACE TO BELONG
          </span>

          <h1>
            Every home
            <br />
            has a <span>story.</span>
          </h1>

          <p>
            Start yours with Nestly. Discover spaces,
            meet like-minded people, and find somewhere
            that feels like home.
          </p>

          <div className="register-decoration">
            <div className="register-circle circle-one"></div>
            <div className="register-circle circle-two"></div>

            <div className="register-house">
              <div className="register-house-roof"></div>
              <div className="register-house-body">
                <div className="register-house-window"></div>
                <div className="register-house-door"></div>
              </div>
            </div>

            <span className="register-sparkle sparkle-one">✦</span>
            <span className="register-sparkle sparkle-two">✧</span>
          </div>
        </div>

        <p className="register-welcome-footer">
          A place to belong. A space to grow.
        </p>
      </section>

      <section className="register-form-section">
        <div className="register-card">
          <div className="register-card-heading">
            <span className="register-card-label">
              YOUR JOURNEY STARTS HERE
            </span>

            <h2>Create your account.</h2>

            <p>
              Join Nestly and find your place in the world.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="register-field">
              <label htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                type="text"
                name="name"
                placeholder="Your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <fieldset className="register-roles">
              <legend>I want to</legend>
              {[
                ['renter', 'Find a home or roommate'],
                ['owner', 'List my property'],
              ].map(([value, label]) => (
                <label key={value}>
                  <input type="radio" name="role" value={value}
                    checked={formData.role === value} onChange={handleChange} />
                  {label}
                </label>
              ))}
            </fieldset>

            {error && (
              <p className="register-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="register-login">
            <p>
              Already part of Nestly?{' '}
              <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Register
