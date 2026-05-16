import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext'
import { translate } from '../utils/translations'
import '../styles/DashaTimeline.css'

function DashaTimeline({ chartData, userData }) {
  const { language } = useLanguage()
  const currentMahadashaRef = useRef(null)

  if (!chartData || !chartData.vimshottari) {
    return (
      <div className="dasha-timeline-container">
        <div className="dasha-loading">
          <p>Loading dasha timeline...</p>
        </div>
      </div>
    )
  }

  const vimshottari = chartData.vimshottari
  const timeline = vimshottari.timeline || []

  // Translations
  const translations = {
    en: {
      title: 'Vimshottari Dasha Timeline',
      mahadasha: 'Mahadasha',
      antarDasha: 'Antar Dasha',
      pratyantarDasha: 'Pratyantar Dasha',
      lord: 'Lord',
      startDate: 'Start Date',
      endDate: 'End Date',
      duration: 'Duration',
      agePeriod: 'Age Period',
      years: 'Years',
      current: 'Current',
      partial: 'Partial',
      nakshatraOfMoon: 'Nakshatra of Moon',
      totalYearsCalculated: 'Total Years Calculated',
      dashaCycle: 'Dasha Cycle',
      expand: 'Expand',
      collapse: 'Collapse',
      showDetails: 'Show Details',
      hideDetails: 'Hide Details'
    },
    te: {
      title: 'వింశోత్తరి దశ తరాల',
      mahadasha: 'మహాదశ',
      antarDasha: 'అంతర దశ',
      pratyantarDasha: 'ప్రత్యంతర దశ',
      lord: 'అధిపతి',
      startDate: 'ప్రారంభ తేదీ',
      endDate: 'ముగింపు తేదీ',
      duration: 'కాల వ్యవధి',
      agePeriod: 'వయస్సు వ్యవధి',
      years: 'సంవత్సరాలు',
      current: 'ప్రస్తుత',
      partial: 'భాగిక',
      nakshatraOfMoon: 'చంద్ర నక్షత్రం',
      totalYearsCalculated: 'మొత్తం సంవత్సరాలు',
      dashaCycle: 'దశ చక్రం',
      expand: 'విస్తరించు',
      collapse: 'కుదించు',
      showDetails: 'వివరాలు చూపించు',
      hideDetails: 'వివరాలు దాచు'
    }
  }

  const t = translations[language] || translations.en

  // Auto-scroll to current Mahadasha on component mount
  useEffect(() => {
    if (currentMahadashaRef.current) {
      // Use setTimeout to ensure the DOM is fully rendered after animations
      setTimeout(() => {
        const element = currentMahadashaRef.current
        if (element) {
          // Calculate position with offset for fixed header
          const headerOffset = 120; // Height of header + padding
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }
      }, 800) // Slightly longer delay to ensure full render
    }
  }, [chartData]) // Re-run if chartData changes

  // Helper to format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '-'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString(language === 'te' ? 'te-IN' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch {
      return dateString
    }
  }

  // Helper to format years
  const formatYears = (years) => {
    if (!years && years !== 0) return '-'
    const y = parseFloat(years)
    if (y >= 1) {
      return `${y.toFixed(2)} ${t.years}`
    } else {
      const months = Math.round(y * 12)
      const days = Math.round(y * 365.25)
      if (months >= 1) {
        return `${months} ${language === 'te' ? 'నెలలు' : 'months'}`
      } else {
        return `${days} ${language === 'te' ? 'రోజులు' : 'days'}`
      }
    }
  }

  return (
    <motion.div
      className="dasha-timeline-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="dasha-page-header">
        <h1>{t.title}</h1>
        {userData && (
          <div className="dasha-user-info">
            <span className="info-label">{language === 'te' ? 'పేరు:' : 'Name:'}</span>
            <span className="info-value">{userData.name}</span>
          </div>
        )}
      </div>

      {/* Summary Information */}
      {vimshottari.nakshatra_of_moon && (
        <motion.div
          className="dasha-summary"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <div className="summary-item">
            <span className="summary-label">{t.nakshatraOfMoon}:</span>
            <span className="summary-value">
              {translate(vimshottari.nakshatra_of_moon.nakshatra, language)} - {vimshottari.nakshatra_of_moon.pada} {language === 'te' ? 'పాదం' : 'Pada'}
              ({translate(vimshottari.nakshatra_of_moon.lord, language)})
            </span>
          </div>
          {vimshottari.total_years_calculated && (
            <div className="summary-item">
              <span className="summary-label">{t.totalYearsCalculated}:</span>
              <span className="summary-value">{vimshottari.total_years_calculated} {t.years}</span>
            </div>
          )}
          {vimshottari.dasha_cycle_years && (
            <div className="summary-item">
              <span className="summary-label">{t.dashaCycle}:</span>
              <span className="summary-value">{vimshottari.dasha_cycle_years} {t.years}</span>
            </div>
          )}
        </motion.div>
      )}

      {/* Timeline */}
      <div className="dasha-timeline">
        {timeline.map((mahadasha, mIndex) => (
          <motion.div
            key={mIndex}
            ref={mahadasha.is_current ? currentMahadashaRef : null}
            className={`mahadasha-item ${mahadasha.is_current ? 'current' : ''}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + mIndex * 0.05, duration: 0.3 }}
          >
            <div className="mahadasha-header">
              <div className="mahadasha-lord">
                <span className="lord-icon">🔮</span>
                <span className="lord-name">{translate(mahadasha.lord, language)}</span>
                {mahadasha.is_current && (
                  <span className="current-badge">{t.current}</span>
                )}
                {mahadasha.is_partial && (
                  <span className="partial-badge">{t.partial}</span>
                )}
              </div>
              <div className="mahadasha-dates">
                <span className="date-label">{t.startDate}:</span>
                <span className="date-value">{formatDate(mahadasha.start_date)}</span>
                <span className="date-separator">→</span>
                <span className="date-label">{t.endDate}:</span>
                <span className="date-value">{formatDate(mahadasha.end_date)}</span>
              </div>
              <div className="mahadasha-duration">
                <span className="duration-label">{t.duration}:</span>
                <span className="duration-value">{formatYears(mahadasha.years)}</span>
              </div>
              {mahadasha.start_age !== undefined && mahadasha.end_age !== undefined && (
                <div className="mahadasha-age-period">
                  <span className="age-period-label">{t.agePeriod}:</span>
                  <span className="age-period-value">
                    {mahadasha.start_age.toFixed(2)} - {mahadasha.end_age.toFixed(2)} {t.years}
                  </span>
                </div>
              )}
            </div>

            {/* Antar Dashas */}
            {mahadasha.antar_dashas && mahadasha.antar_dashas.length > 0 && (
              <div className="antar-dashas">
                {mahadasha.antar_dashas.map((antar, aIndex) => (
                  <motion.div
                    key={aIndex}
                    className={`antar-dasha-item ${antar.is_current ? 'current' : ''}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + mIndex * 0.05 + aIndex * 0.02, duration: 0.3 }}
                  >
                    <div className="antar-dasha-header">
                      <div className="antar-dasha-lord">
                        <span className="lord-icon-small">→</span>
                        <span className="lord-name-small">{translate(antar.lord, language)}</span>
                        {antar.is_current && (
                          <span className="current-badge-small">{t.current}</span>
                        )}
                      </div>
                      <div className="antar-dasha-dates">
                        <span className="date-value-small">{formatDate(antar.start_date)}</span>
                        <span className="date-separator-small">→</span>
                        <span className="date-value-small">{formatDate(antar.end_date)}</span>
                      </div>
                      <div className="antar-dasha-duration">
                        <span className="duration-value-small">{formatYears(antar.years)}</span>
                      </div>
                    </div>

                    {/* Pratyantar Dashas */}
                    {antar.pratyantar_dashas && antar.pratyantar_dashas.length > 0 && (
                      <div className="pratyantar-dashas">
                        {antar.pratyantar_dashas.map((pratyantar, pIndex) => (
                          <div
                            key={pIndex}
                            className={`pratyantar-dasha-item ${pratyantar.is_current ? 'current' : ''}`}
                          >
                            <div className="pratyantar-dasha-header">
                              <span className="lord-icon-smallest">·</span>
                              <span className="lord-name-smallest">{translate(pratyantar.lord, language)}</span>
                              {pratyantar.is_current && (
                                <span className="current-badge-smallest">{t.current}</span>
                              )}
                              <span className="date-value-smallest">
                                {formatDate(pratyantar.start_date)} → {formatDate(pratyantar.end_date)}
                              </span>
                              <span className="duration-value-smallest">{formatYears(pratyantar.years)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

export default DashaTimeline

