import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import '../styles/AuthForms.css'

function SignInForm({ isOpen, onClose }) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const [formData, setFormData] = useState({
    emailOrUsername: '',
    password: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const response = await fetch('http://localhost:8001/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.emailOrUsername.includes('@') 
            ? formData.emailOrUsername 
            : formData.emailOrUsername + '@example.com', // If username provided
          password: formData.password
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Login failed')
      }

      const data = await response.json()
      
      // Store token and user data
      localStorage.setItem('auth_token', data.access_token)
      localStorage.setItem('user_data', JSON.stringify(data.user))
      
      // Dispatch event to notify components
      window.dispatchEvent(new CustomEvent('userLoggedIn', { detail: data.user }))
      
      // Call callback to handle successful login
      if (window.onSignInSuccess) {
        window.onSignInSuccess(data.user, data.access_token)
      }
      
      alert('Login successful!')
      onClose()
    } catch (error) {
      console.error('Login error:', error)
      alert('Login failed: ' + error.message)
    }
  }

  const handleForgotPassword = (e) => {
    e.preventDefault()
    console.log('Forgot password clicked')
    // TODO: Implement forgot password logic
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="auth-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            className="auth-modal"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            style={{ 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)' 
            }}
          >
            <div className="auth-modal-header">
              <h2 className="auth-modal-title">Sign In</h2>
              <button className="auth-close-btn" onClick={onClose}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-form-group">
                <label htmlFor="emailOrUsername" className="auth-label">
                  Email or Username
                </label>
                <input
                  type="text"
                  id="emailOrUsername"
                  name="emailOrUsername"
                  value={formData.emailOrUsername}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Enter your email or username"
                  required
                />
              </div>

              <div className="auth-form-group">
                <label htmlFor="password" className="auth-label">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div className="auth-form-group">
                <a href="#" className="forgot-password-link" onClick={handleForgotPassword}>
                  Forgot password?
                </a>
              </div>

              <motion.button
                type="submit"
                className="auth-submit-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Sign In
              </motion.button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default SignInForm

