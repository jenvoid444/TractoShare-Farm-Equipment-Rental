
import { useState } from 'react'
import { api } from './api.js'

export default function Login({ onBack, onLogin }) {
  const [isSignup, setIsSignup] = useState(false)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (isSignup && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (isSignup && password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      if (isSignup) {
        const result = await api.post('register.php', {
          full_name: fullName,
          email,
          password
        })

        onLogin(result.user)
      } else {
        const result = await api.post('auth.php', {
          email,
          password
        })

        onLogin(result.user)
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setIsSignup(!isSignup)
    setError('')
    setPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  return (
    <div className="login-page">
      <div className="login-image">
        <div className="login-image-content">
          <span>🌱 TRACTOSHARE</span>

          <h1>Growing Together, Farming Better.</h1>

          <p>
            Your cooperative's farm equipment
            rental system.
          </p>
        </div>
      </div>

      <div className="login-form-side">
        <button className="back-btn" onClick={onBack} type="button">
          ← Back to Home
        </button>

        <div className="login-form-container">
          <div className="login-logo">🌱</div>

          <span className="section-label">
            WELCOME TO TRACTOSHARE
          </span>

          <h2>{isSignup ? 'Create an Account' : 'Welcome Back!'}</h2>

          <p className="login-description">
            {isSignup
              ? 'Join your cooperative and start requesting farm equipment.'
              : 'Sign in to access your cooperative account.'}
          </p>

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={100}
                  required
                />
              </>
            )}

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={
                  isSignup
                    ? 'Create a password (at least 8 characters)'
                    : 'Enter your password'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isSignup ? 8 : undefined}
                required
              />

              <button
                type="button"
                className="show-password-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {isSignup && (
              <>
                <label>Confirm Password</label>

                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="show-password-btn"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </>
            )}

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading
                ? (isSignup ? 'Creating Account...' : 'Signing in...')
                : (isSignup ? 'Create Account →' : 'Login to Account →')}
            </button>
          </form>

          {!isSignup && (
            <div className="demo-accounts">
              <h4>Demo Accounts</h4>

              <div className="demo-account-item">
                <p><strong>Manager Account</strong></p>
                <p>Email: manager@tractoshare.com</p>
                <p>Password: manager123</p>
              </div>

              <div className="demo-account-item">
                <p><strong>Member Account</strong></p>
                <p>Email: member@tractoshare.com</p>
                <p>Password: member123</p>
              </div>
            </div>
          )}

          <div className="login-switch">
            <span>
              {isSignup
                ? 'Already have an account?'
                : "Don't have an account?"}
            </span>

            <button type="button" onClick={switchMode}>
              {isSignup ? 'Login' : 'Sign Up'}
            </button>
          </div>

          <p className="login-footer">
            Sta. Lumina Farmers' Cooperative
          </p>
        </div>
      </div>
    </div>
  )
}
