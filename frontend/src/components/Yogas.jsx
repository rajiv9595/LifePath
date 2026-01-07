import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import '../styles/Yogas.css'

function Yogas({ chartData, userData }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || !chartData) {
    return (
      <div className="yogas-page-container">
        <div className="yogas-loading">
          <p>Loading yogas...</p>
        </div>
      </div>
    )
  }

  const yogas = chartData.yogas || []
  const hasYogas = yogas.length > 0

  // Separate strong and active yogas
  const strongYogas = yogas.filter(y => y.is_strong)
  const activeYogas = yogas.filter(y => y.is_active && !y.is_strong)

  if (!hasYogas) {
    return (
      <motion.div
        className="yogas-page-container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="yogas-page-header">
          <h1>Your Yogas</h1>
          <p className="yogas-subtitle">Astrological Yoga Analysis</p>
        </div>
        <div className="no-yogas-message">
          <div className="no-yogas-icon">🔮</div>
          <h2>No Yogas Found</h2>
          <p>No yogas were detected in your chart at this time.</p>
          <p className="yogas-info-text">
            Yogas are special planetary combinations that influence your life.
            Make sure you have generated your chart to see yoga predictions.
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="yogas-page-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="yogas-page-header">
        <h1>Your Yogas</h1>
        <p className="yogas-subtitle">Astrological Yoga Analysis</p>
        {userData && (
          <div className="yogas-user-info">
            <span className="info-label">Name:</span>
            <span className="info-value">{userData.name}</span>
          </div>
        )}
      </div>

      <div className="yogas-content">
        {strongYogas.length > 0 && (
          <motion.div
            className="yoga-category-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="yoga-category-header">
              <h2 className="yoga-category-title">
                <span className="yoga-icon">⚡</span> Strong Yogas
              </h2>
              <span className="yoga-count">{strongYogas.length}</span>
            </div>
            <div className="yoga-grid">
              {strongYogas.map((yoga, idx) => (
                <motion.div
                  key={yoga.id || idx}
                  className="yoga-card strong-yoga"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.1 }}
                >
                  <div className="yoga-card-header">
                    <div className="yoga-name-section">
                      <span className="yoga-name">{yoga.name || yoga.id || 'Yoga'}</span>
                      <span className="yoga-badge strong-badge">STRONG</span>
                    </div>
                  </div>
                  <div className="yoga-score-section">
                    <span className="yoga-score-label">Score</span>
                    <span className="yoga-score-value">{yoga.score}%</span>
                  </div>
                  {yoga.description && (
                    <p className="yoga-description">{yoga.description}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeYogas.length > 0 && (
          <motion.div
            className="yoga-category-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <div className="yoga-category-header">
              <h2 className="yoga-category-title">
                <span className="yoga-icon">🌊</span> Active Yogas
              </h2>
              <span className="yoga-count">{activeYogas.length}</span>
            </div>
            <div className="yoga-grid">
              {activeYogas.map((yoga, idx) => (
                <motion.div
                  key={yoga.id || idx}
                  className="yoga-card active-yoga"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.1 }}
                >
                  <div className="yoga-card-header">
                    <div className="yoga-name-section">
                      <span className="yoga-name">{yoga.name || yoga.id || 'Yoga'}</span>
                      <span className="yoga-badge active-badge">ACTIVE</span>
                    </div>
                  </div>
                  <div className="yoga-score-section">
                    <span className="yoga-score-label">Score</span>
                    <span className="yoga-score-value">{yoga.score}%</span>
                  </div>
                  {yoga.description && (
                    <p className="yoga-description">{yoga.description}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export default Yogas


