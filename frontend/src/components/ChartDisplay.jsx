import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Chart from './Chart'
import OtherPersonForm from './OtherPersonForm'
import '../styles/ChartDisplay.css'

function ChartDisplay({ chartData, userData, onBack, onOtherPersonSubmit, onResetToUserData, viewingOtherPerson, loading }) {
  const [mounted, setMounted] = useState(false)
  const [showYogas, setShowYogas] = useState(false)
  const [activeChartType, setActiveChartType] = useState('D1') // 'D1', 'D9', or 'D10'

  if (!chartData || !userData) {
    return null
  }

  const yogas = chartData.yogas || []
  const hasYogas = yogas.length > 0

  // Separate strong and active yogas
  const strongYogas = yogas.filter(y => y.is_strong)
  const activeYogas = yogas.filter(y => y.is_active && !y.is_strong)

  // Transform chart data based on active chart type
  const getTransformedChartData = () => {
    if (activeChartType === 'D9' && chartData.d9) {
      // Transform D9 data to match D1 structure for Chart component
      const d9Planets = {}
      const d9Data = chartData.d9
      
      // Convert D9 planets to D1 format
      Object.keys(chartData.planets || {}).forEach(planetName => {
        if (d9Data[planetName]) {
          d9Planets[planetName] = {
            sign_manual: d9Data[planetName].d9_sign,
            sign_flag: d9Data[planetName].d9_sign,
            retrograde: d9Data[planetName].retrograde || false,
            combust: d9Data[planetName].combust || false,
            debilitated: d9Data[planetName].debilitated || false,
            exalted: d9Data[planetName].exalted || false
          }
        }
      })

      // Ensure we use D9 ascendant from backend
      const d9Ascendant = d9Data._ascendant
      if (!d9Ascendant || !d9Ascendant.sign) {
        console.warn('D9 ascendant not found in backend data', d9Data)
      }

      return {
        ...chartData,
        ascendant: {
          sign: d9Ascendant?.sign || chartData.ascendant?.sign,
          sign_num: d9Ascendant?.sign_num || chartData.ascendant?.sign_num
        },
        planets: d9Planets,
        // Keep d9 object for reference
        d9: chartData.d9
      }
    }
    
    if (activeChartType === 'D10' && chartData.d10) {
      // Transform D10 data to match D1 structure for Chart component
      const d10Planets = {}
      const d10Data = chartData.d10
      
      // Convert D10 planets to D1 format
      Object.keys(chartData.planets || {}).forEach(planetName => {
        if (d10Data[planetName]) {
          d10Planets[planetName] = {
            sign_manual: d10Data[planetName].d10_sign,
            sign_flag: d10Data[planetName].d10_sign,
            retrograde: d10Data[planetName].retrograde || false,
            combust: d10Data[planetName].combust || false,
            debilitated: d10Data[planetName].debilitated || false,
            exalted: d10Data[planetName].exalted || false
          }
        }
      })

      // Ensure we use D10 ascendant from backend
      const d10Ascendant = d10Data._ascendant
      if (!d10Ascendant || !d10Ascendant.sign) {
        console.warn('D10 ascendant not found in backend data', d10Data)
      }

      return {
        ...chartData,
        ascendant: {
          sign: d10Ascendant?.sign || chartData.ascendant?.sign,
          sign_num: d10Ascendant?.sign_num || chartData.ascendant?.sign_num
        },
        planets: d10Planets,
        // Keep d10 object for reference
        d10: chartData.d10
      }
    }
    
    // Return D1 data as is
    return chartData
  }

  useEffect(() => {
    setMounted(true)
    
    // Listen for event to show yogas
    const handleShowYogas = () => {
      if (hasYogas) {
        setShowYogas(true)
      }
    }
    
    window.addEventListener('showYogas', handleShowYogas)
    
    return () => {
      window.removeEventListener('showYogas', handleShowYogas)
    }
  }, [hasYogas])

  if (!mounted) {
    return null
  }

  // Recalculate transformed chart data whenever activeChartType changes
  const transformedChartData = getTransformedChartData()

  return (
    <motion.div 
      className="chart-section"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Indicator when viewing other person's data */}
      {viewingOtherPerson && (
        <motion.div 
          className="viewing-other-person-banner"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="banner-icon">👤</span>
          <span className="banner-text">Viewing: {userData?.name || 'Other Person'}</span>
          <button 
            className="banner-close-btn"
            onClick={onResetToUserData}
            title="Back to My Chart"
          >
            ×
          </button>
        </motion.div>
      )}

      <div className={`chart-yogas-container ${showYogas ? 'yogas-open' : ''}`}>
        <motion.div 
          className="chart-left-section"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Chart Type Toggle Buttons */}
          <div className="chart-type-buttons">
            <motion.button
              className={`chart-type-btn ${activeChartType === 'D1' ? 'active' : ''}`}
              onClick={() => setActiveChartType('D1')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              D1
            </motion.button>
            <motion.button
              className={`chart-type-btn ${activeChartType === 'D9' ? 'active' : ''}`}
              onClick={() => setActiveChartType('D9')}
              disabled={!chartData.d9}
              whileHover={{ scale: activeChartType !== 'D9' && chartData.d9 ? 1.05 : 1 }}
              whileTap={{ scale: activeChartType !== 'D9' && chartData.d9 ? 0.95 : 1 }}
            >
              D9
            </motion.button>
            <motion.button
              className={`chart-type-btn ${activeChartType === 'D10' ? 'active' : ''}`}
              onClick={() => setActiveChartType('D10')}
              disabled={!chartData.d10}
              whileHover={{ scale: activeChartType !== 'D10' && chartData.d10 ? 1.05 : 1 }}
              whileTap={{ scale: activeChartType !== 'D10' && chartData.d10 ? 0.95 : 1 }}
            >
              D10
            </motion.button>
          </div>

          <div className="charts-container">
            <motion.div 
              className="chart-wrapper d1-chart"
              animate={{
                scale: showYogas ? 0.85 : 1,
                x: showYogas ? -50 : 0
              }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            >
              <Chart 
                key={activeChartType} // Force re-render when chart type changes
                chartData={transformedChartData}
                originalChartData={chartData} // Pass original chart data for tooltip info
                userData={userData}
                chartType={activeChartType}
                isDummy={false}
              />
            </motion.div>
          </div>
        </motion.div>

        {/* Other Person Form - shown on right side of chart */}
        {onOtherPersonSubmit && (
          <motion.div 
            className="other-person-form-right"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <OtherPersonForm 
              onSubmit={onOtherPersonSubmit}
              onReset={onResetToUserData}
              loading={loading}
            />
          </motion.div>
        )}

        <AnimatePresence>
          {showYogas && hasYogas && (
            <motion.div
              className="yogas-right-section"
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            >
              <div className="yogas-section">
                {strongYogas.length > 0 && (
                  <div className="yoga-category">
                    <h3 className="yoga-category-title">
                      <span className="yoga-icon">⚡</span> Strong Yogas
                    </h3>
                    <div className="yoga-list">
                      {strongYogas.map((yoga, idx) => (
                        <motion.div
                          key={yoga.id || idx}
                          className="yoga-card strong-yoga"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3, delay: idx * 0.1 }}
                        >
                          <div className="yoga-header">
                            <span className="yoga-name">{yoga.id || 'Yoga'}</span>
                            <span className="yoga-badge strong-badge">STRONG</span>
                          </div>
                          <div className="yoga-score">{yoga.score}%</div>
                          <p className="yoga-description">{yoga.description}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {activeYogas.length > 0 && (
                  <div className="yoga-category">
                    <h3 className="yoga-category-title">
                      <span className="yoga-icon">🌊</span> Active Yogas
                    </h3>
                    <div className="yoga-list">
                      {activeYogas.map((yoga, idx) => (
                        <motion.div
                          key={yoga.id || idx}
                          className="yoga-card active-yoga"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3, delay: idx * 0.1 }}
                        >
                          <div className="yoga-header">
                            <span className="yoga-name">{yoga.id || 'Yoga'}</span>
                            <span className="yoga-badge active-badge">ACTIVE</span>
                          </div>
                          <div className="yoga-score">{yoga.score}%</div>
                          <p className="yoga-description">{yoga.description}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {!strongYogas.length && !activeYogas.length && (
                  <div className="no-yogas">
                    <p>No yogas found in this chart.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

export default ChartDisplay

