import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext'
import { translate } from '../utils/translations'
import '../styles/Sidebar.css'

function Sidebar({ onMenuItemClick, isAuthenticated }) {
  const [isOpen, setIsOpen] = useState(false) // Start closed (slightly closed)
  const [activeItem, setActiveItem] = useState('home')
  const { language } = useLanguage()

  // Menu items configuration
  const menuItems = [
    { id: 'home', icon: '🏠', label: 'Home', requiresAuth: false },
    { id: 'charts', icon: '📊', label: 'Charts', requiresAuth: true },
    { id: 'planets', icon: '🪐', label: 'Planets', requiresAuth: true },
    { id: 'dasha-timeline', icon: '📅', label: 'Dasha Timeline', requiresAuth: true },
    { id: 'yogas', icon: '🔮', label: 'Yogas', requiresAuth: true },
    { id: 'your-info', icon: 'ℹ️', label: 'Your Info', requiresAuth: true },
    { id: 'match-checker', icon: '💘', label: 'Match Checker', requiresAuth: true },
    { id: 'ai-astrologer', icon: '🤖', label: 'AI Astrologer', requiresAuth: true },
    { id: 'ai-guru', icon: '👨‍🏫', label: 'AI Guru Teacher', requiresAuth: true },
    { id: 'horary-prasna', icon: '⭐', label: 'AI Horary Prasna', requiresAuth: true },
    { id: 'life-predictor', icon: '📜', label: 'Life Predictor', requiresAuth: true },
    { id: 'horoscope', icon: '⭐', label: 'Horoscope', requiresAuth: true },
    { id: 'good-time', icon: '🕐', label: 'Good Time Finder', requiresAuth: true },
    { id: 'numerology', icon: '🔢', label: 'Numerology', requiresAuth: true },
    { id: 'birth-time', icon: '🎂', label: 'Birth Time Finder', requiresAuth: true },
    { id: 'api-builder', icon: '☁️', label: 'API Builder', requiresAuth: true },
    { id: 'famous-people', icon: '👥', label: 'Famous People', requiresAuth: true },
    { id: 'sports', icon: '🏃', label: 'Sports Prediction', requiresAuth: true },
    { id: 'articles', icon: '📄', label: 'Articles', requiresAuth: false }
  ]

  const handleItemClick = (itemId) => {
    // Only allow clicking items that don't require auth or if user is authenticated
    const item = menuItems.find(i => i.id === itemId)
    if (!item.requiresAuth || isAuthenticated) {
      setActiveItem(itemId)
      onMenuItemClick(itemId)
    }
  }

  // Notify parent about sidebar state for content adjustment
  useEffect(() => {
    const appElement = document.querySelector('.app')
    if (appElement) {
      if (isOpen) {
        appElement.classList.add('sidebar-open')
      } else {
        appElement.classList.remove('sidebar-open')
      }
    }
  }, [isOpen])

  return (
    <>
      {/* Always-visible hamburger button */}
      <button 
        className="hamburger-menu-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle sidebar"
      >
        <div className="hamburger-icon">
          <span className={isOpen ? 'line line-1 open' : 'line line-1'}></span>
          <span className={isOpen ? 'line line-2 open' : 'line line-2'}></span>
          <span className={isOpen ? 'line line-3 open' : 'line line-3'}></span>
        </div>
      </button>

      <motion.div 
        className={`sidebar ${isOpen ? 'open' : 'closed'}`}
        initial={{ x: 0 }}
        animate={{ x: isOpen ? 0 : -250 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {/* Menu items */}
      <div className="sidebar-menu">
        {menuItems.map((item) => {
          const isActive = activeItem === item.id
          const isDisabled = item.requiresAuth && !isAuthenticated
          
          return (
            <motion.button
              key={item.id}
              className={`menu-item ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
              onClick={() => handleItemClick(item.id)}
              disabled={isDisabled}
              whileHover={!isDisabled ? { scale: 1.02 } : {}}
              whileTap={!isDisabled ? { scale: 0.98 } : {}}
              title={isDisabled ? 'Login required' : translate(item.label, language)}
            >
              <span className="menu-icon">{item.icon}</span>
              {isOpen && <span className="menu-label">{translate(item.label, language)}</span>}
            </motion.button>
          )
        })}
      </div>
    </motion.div>
    </>
  )
}

export default Sidebar

