import { motion } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext'
import { translate } from '../utils/translations'
import '../styles/UserInfo.css'

function UserInfo({ userData, chartData }) {
  const { language } = useLanguage()
  
  if (!userData) {
    return (
      <div className="user-info-container">
        <p>No user information available. Please log in and generate a chart.</p>
      </div>
    )
  }

  const dobString = `${userData.date} ${userData.time}`
  const nakshatraData = chartData?.nakshatra_of_moon || null
  const nakshatraName = nakshatraData?.nakshatra || 'N/A'
  const nakshatraPada = nakshatraData?.pada || 'N/A'
  const karanaData = chartData?.karana || null
  const karanaName = karanaData?.karana || 'N/A'
  const moonSign = chartData?.moon_sign || 'N/A'
  
  // Translate values
  const translatedNakshatra = translate(nakshatraName, language)
  const translatedKarana = translate(karanaName, language)
  const translatedMoonSign = translate(moonSign, language)

  return (
    <motion.div 
      className="user-info-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="user-info-header">
        <h1>Your Information</h1>
        <p className="subtitle">Personal Chart Details</p>
      </div>

      <motion.div 
        className="info-panel"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <h2>Chart Information</h2>
        <div className="chart-info">
          <div className="info-row">
            <span className="info-label">Name:</span>
            <span className="info-value">{userData.name}</span>
          </div>
          <div className="info-row">
            <span className="info-label">DOB:</span>
            <span className="info-value">{dobString}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Birth Place:</span>
            <span className="info-value">{userData.location || 'N/A'}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Longitude:</span>
            <span className="info-value">{userData.longitude}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Latitude:</span>
            <span className="info-value">{userData.latitude}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Nakshatra:</span>
            <span className="info-value">{translatedNakshatra}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Pada:</span>
            <span className="info-value">{nakshatraPada}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Karana:</span>
            <span className="info-value">{translatedKarana}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Moon Sign:</span>
            <span className="info-value">{translatedMoonSign}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default UserInfo

