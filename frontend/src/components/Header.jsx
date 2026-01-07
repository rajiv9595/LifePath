import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import { useLanguage } from '../contexts/LanguageContext'
import '../styles/Header.css'

function Header() {
  const [showSignIn, setShowSignIn] = useState(false)
  const [showSignUp, setShowSignUp] = useState(false)
  const [user, setUser] = useState(null)
  const { language, toggleLanguage } = useLanguage()

  // Check if user is logged in
  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('user_data')
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser))
        } catch (e) {
          console.error('Error parsing user data:', e)
        }
      }
    }

    checkAuth()
    
    // Listen for auth events
    const handleAuthSuccess = () => {
      checkAuth()
    }

    window.addEventListener('userLoggedIn', handleAuthSuccess)
    window.addEventListener('userLoggedOut', checkAuth)

    return () => {
      window.removeEventListener('userLoggedIn', handleAuthSuccess)
      window.removeEventListener('userLoggedOut', checkAuth)
    }
  }, [])

  const handleSignInClick = () => {
    setShowSignIn(true)
    setShowSignUp(false)
  }

  const handleSignUpClick = () => {
    setShowSignUp(true)
    setShowSignIn(false)
  }

  const handleCloseSignIn = () => {
    setShowSignIn(false)
  }

  const handleCloseSignUp = () => {
    setShowSignUp(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
    setUser(null)
    // Dispatch event to notify App component
    window.dispatchEvent(new Event('userLoggedOut'))
    // Reload page to reset state
    window.location.reload()
  }

  return (
    <>
      <motion.header 
        className="header"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
      <div className="header-logo-section">
        <motion.div
          className="star-icon"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 10 L60 40 L90 40 L70 60 L80 90 L50 70 L20 90 L30 60 L10 40 L40 40 Z" 
                  fill="#FF8C00" 
                  stroke="white" 
                  strokeWidth="3"/>
          </svg>
        </motion.div>
        <div>
          <motion.h1 
            className="header-title"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            LifePath
          </motion.h1>
          <motion.p 
            className="header-subtitle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Vedic Astrology Chart Generator
          </motion.p>
        </div>
      </div>
      
      <div className="header-right-section">
        <motion.div 
          className="header-info"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 2 L12 22 M2 12 L22 12" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <span>Lahiri Ayanamsha</span>
        </motion.div>
        
        {user ? (
          <motion.div
            className="user-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="user-greeting">Hello, {user.name}</span>
            <button 
              className="auth-btn language-toggle-btn" 
              onClick={toggleLanguage}
              title={language === 'en' ? 'Switch to Telugu' : 'Switch to English'}
            >
              {language === 'en' ? 'ENG' : 'తెలు'}
            </button>
            <button className="auth-btn logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </motion.div>
        ) : (
          <motion.div
            className="auth-buttons"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <button className="auth-btn sign-in-btn" onClick={handleSignInClick}>Sign In</button>
            <button className="auth-btn sign-up-btn" onClick={handleSignUpClick}>Sign Up</button>
          </motion.div>
        )}
      </div>
    </motion.header>

    <SignInForm isOpen={showSignIn} onClose={handleCloseSignIn} />
    <SignUpForm isOpen={showSignUp} onClose={handleCloseSignUp} />
    </>
  )
}

export default Header
