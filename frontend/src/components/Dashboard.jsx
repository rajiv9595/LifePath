import { motion } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext'
import { translate } from '../utils/translations'
import '../styles/Dashboard.css'

function Dashboard({ userData, onCardClick }) {
  const { language } = useLanguage()
  
  const handleCardClick = (action) => {
    if (onCardClick) {
      onCardClick(action)
    }
  }

  return (
    <motion.div 
      className="dashboard"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="dashboard-header">
        <h1>{translate('Welcome to LifePath', language)}</h1>
        <p className="dashboard-subtitle">{translate('Your Vedic Astrology Companion', language)}</p>
      </div>

      <div className="dashboard-grid">
        <motion.div 
          className="dashboard-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          onClick={() => handleCardClick('charts')}
          style={{ cursor: 'pointer' }}
        >
          <div className="card-icon">📊</div>
          <h3>{translate('Your Charts', language)}</h3>
          <p>{translate('View your D1 and D9 charts with detailed planetary positions and yogas.', language)}</p>
        </motion.div>

        <motion.div 
          className="dashboard-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          onClick={() => handleCardClick('match-checker')}
          style={{ cursor: 'pointer' }}
        >
          <div className="card-icon">💘</div>
          <h3>{translate('Match Checker', language)}</h3>
          <p>{translate('Check compatibility with your partner using astrological matching.', language)}</p>
        </motion.div>

        <motion.div 
          className="dashboard-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          onClick={() => handleCardClick('ai-astrologer')}
          style={{ cursor: 'pointer' }}
        >
          <div className="card-icon">🤖</div>
          <h3>{translate('AI Astrologer', language)}</h3>
          <p>{translate('Get personalized astrological insights powered by AI.', language)}</p>
        </motion.div>

        <motion.div 
          className="dashboard-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          onClick={() => handleCardClick('life-predictor')}
          style={{ cursor: 'pointer' }}
        >
          <div className="card-icon">📜</div>
          <h3>{translate('Life Predictor', language)}</h3>
          <p>{translate('Discover predictions about various aspects of your life.', language)}</p>
        </motion.div>

        {userData && (
          <motion.div 
            className="dashboard-card user-info-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="card-icon">👤</div>
            <h3>{translate('Your Profile', language)}</h3>
            <div className="user-details">
              <p><strong>{translate('Name', language)}:</strong> {userData.name}</p>
              <p><strong>{translate('DOB:', language)}</strong> {userData.date} {userData.time}</p>
              <p><strong>{translate('Location', language)}:</strong> {userData.latitude}, {userData.longitude}</p>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export default Dashboard

