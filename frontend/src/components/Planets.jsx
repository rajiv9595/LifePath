import { motion } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext'
import { translate } from '../utils/translations'
import '../styles/Planets.css'

function Planets({ chartData, userData }) {
  const { language } = useLanguage()

  if (!chartData || !chartData.planets) {
    return (
      <div className="planets-page-container">
        <div className="planets-loading">
          <p>Loading planetary positions...</p>
        </div>
      </div>
    )
  }

  // Translations for table headers
  const translations = {
    en: {
      title: 'Planetary Positions',
      title2: 'Planetary Positions Table 2',
      planet: 'Planet',
      status: 'Status',
      sign: 'Sign',
      degrees: 'Degrees',
      house: 'House',
      retrograde: 'Retrograde',
      combust: 'Combust',
      ascendant: 'Ascendant',
      nakshatra: 'Nakshatra / Pada',
      nakshatra_lord: 'Nakshatra Lord',
      navamsha: 'Navamsha',
      sign_lord: 'Lord',
      none: '-'
    },
    te: {
      title: 'గ్రహ స్థితి',
      title2: 'గ్రహస్థితి పట్టిక',
      planet: 'గ్రహము',
      status: 'వక్రి/అస్త్రం.',
      sign: 'రాశి',
      degrees: 'అంశలు',
      house: 'భావం',
      retrograde: 'వక్రి',
      combust: 'అస్తంగత్వం',
      ascendant: 'లగ్నం',
      nakshatra: 'నక్షత్రము / పాదం',
      nakshatra_lord: 'న. అధిపతి',
      navamsha: 'నవాంశ',
      sign_lord: 'అధిపతి',
      none: '-'
    }
  }

  const t = translations[language] || translations.en

  // Helper function to translate compound strings (with commas) like deity names
  const translateCompound = (text, lang) => {
    if (!text) return text
    if (lang === 'en') return text
    
    // Try exact match first (for complete phrases)
    const exactTranslation = translate(text, lang)
    if (exactTranslation !== text) {
      return exactTranslation
    }
    
    // Split by comma and translate each part
    const parts = text.split(',').map(part => {
      const trimmed = part.trim()
      // Check if it's a phrase like "Lord X" or "Goddess X"
      const words = trimmed.split(' ')
      if (words.length >= 2) {
        // Try translating the whole phrase first
        const phraseTranslation = translate(trimmed, lang)
        if (phraseTranslation !== trimmed) {
          return phraseTranslation
        }
        // Otherwise, translate word by word
        return words.map(word => translate(word, lang)).join(' ')
      }
      // Single word
      return translate(trimmed, lang)
    })
    
    return parts.join(', ')
  }

  // Helper function to format degrees as DD:MM:SS
  const formatDegrees = (degrees) => {
    if (degrees === null || degrees === undefined) return '-'
    const deg = parseFloat(degrees)
    const wholeDegrees = Math.floor(deg)
    const minutes = Math.floor((deg - wholeDegrees) * 60)
    const seconds = Math.floor(((deg - wholeDegrees) * 60 - minutes) * 60)
    return `${String(wholeDegrees).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }

  // Helper function to find house number from sign using whole-sign houses
  const findHouseFromSign = (signName) => {
    if (!signName || signName === '-') return '-'
    
    const wholeSignHouses = chartData.whole_sign_houses || {}
    // Check each house to see which one contains this sign
    for (let i = 1; i <= 12; i++) {
      const houseKey = `house_${i}`
      const houseData = wholeSignHouses[houseKey]
      if (houseData && houseData.sign === signName) {
        return i
      }
    }
    return '-'
  }

  // Prepare planets data
  const planetsList = []
  const planets = chartData.planets || {}
  
  // Add all planets in the correct order
  const planetOrder = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
  
  planetOrder.forEach(planetName => {
    const planetData = planets[planetName]
    if (planetData) {
      const sign = planetData.sign_manual || planetData.sign_flag || '-'
      const degrees = planetData.degree_in_sign_manual || planetData.degree_in_sign_flag || 0
      
      // Calculate house from sign using whole-sign houses
      const house = findHouseFromSign(sign)
      
      let status = t.none
      if (planetData.retrograde && planetData.combust) {
        status = `(${language === 'te' ? 'వ,అ' : 'R,C'})`
      } else if (planetData.retrograde) {
        status = `(${language === 'te' ? 'వ' : 'R'})`
      } else if (planetData.combust) {
        status = `(${language === 'te' ? 'అ' : 'C'})`
      }

      planetsList.push({
        name: planetName,
        translatedName: translate(planetName, language),
        status: status,
        sign: sign,
        translatedSign: translate(sign, language),
        degrees: formatDegrees(degrees),
        house: house
      })
    }
  })

  // Add Ascendant
  const ascendant = chartData.ascendant || {}
  if (ascendant.sign) {
    const ascDegrees = ascendant.deg_in_sign || 0
    planetsList.push({
      name: 'Ascendant',
      translatedName: t.ascendant,
      status: t.none,
      sign: ascendant.sign,
      translatedSign: translate(ascendant.sign, language),
      degrees: formatDegrees(ascDegrees),
      house: '-'
    })
  }

  // Prepare data for second table (Nakshatra, D9, Sign Lords)
  const planetsTable2 = []
  
  // Add planets in order
  planetOrder.forEach(planetName => {
    const planetData = planets[planetName]
    if (planetData) {
      const nakshatraData = planetData.nakshatra
      const nakshatraTranslated = nakshatraData ? translate(nakshatraData.nakshatra, language) : '-'
      const nakshatraName = nakshatraData ? `${nakshatraTranslated}-${nakshatraData.pada}` : '-'
      const nakshatraLord = nakshatraData ? translate(nakshatraData.lord, language) : '-'
      const navamshaSign = planetData.d9_sign ? translate(planetData.d9_sign, language) : '-'
      // Sign Lord is the lord of the Navamsha (D9) sign, not D1 sign
      const signLord = planetData.d9_sign_lord ? translate(planetData.d9_sign_lord, language) : '-'

      planetsTable2.push({
        name: planetName,
        translatedName: translate(planetName, language),
        nakshatra: nakshatraName,
        nakshatraLord: nakshatraLord,
        navamsha: navamshaSign,
        signLord: signLord
      })
    }
  })

  // Add Ascendant to second table
  if (ascendant.sign) {
    const ascNakshatra = ascendant.nakshatra
    const ascNakshatraTranslated = ascNakshatra ? translate(ascNakshatra.nakshatra, language) : '-'
    const ascNakshatraName = ascNakshatra ? `${ascNakshatraTranslated}-${ascNakshatra.pada}` : '-'
    const ascNakshatraLord = ascNakshatra ? translate(ascNakshatra.lord, language) : '-'
    const ascNavamsha = ascendant.d9_sign ? translate(ascendant.d9_sign, language) : '-'
    const ascSignLord = ascendant.sign_lord ? translate(ascendant.sign_lord, language) : '-'

    planetsTable2.push({
      name: 'Ascendant',
      translatedName: t.ascendant,
      nakshatra: ascNakshatraName,
      nakshatraLord: ascNakshatraLord,
      navamsha: ascNavamsha,
      signLord: ascSignLord
    })
  }

  return (
    <motion.div 
      className="planets-page-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="planets-page-header">
        <h1>{t.title}</h1>
        {userData && (
          <div className="planets-user-info">
            <span className="info-label">{language === 'te' ? 'పేరు:' : 'Name:'}</span>
            <span className="info-value">{userData.name}</span>
          </div>
        )}
      </div>

      <motion.div 
        className="planets-table-container"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <table className="planets-table">
          <thead>
            <tr>
              <th>{t.planet}</th>
              <th>{t.status}</th>
              <th>{t.sign}</th>
              <th>{t.degrees}</th>
              <th>{t.house}</th>
            </tr>
          </thead>
          <tbody>
            {planetsList.map((planet, idx) => (
              <motion.tr
                key={planet.name}
                className="planet-row"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.05, duration: 0.3 }}
              >
                <td className="planet-name">{planet.translatedName}</td>
                <td className="planet-status">{planet.status}</td>
                <td className="planet-sign">{planet.translatedSign}</td>
                <td className="planet-degrees">{planet.degrees}</td>
                <td className="planet-house">{planet.house}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Legend */}
        <div className="planets-legend">
          <div className="legend-item">
            <span className="legend-symbol">(R)</span>
            <span className="legend-text">= {t.retrograde}</span>
          </div>
          <div className="legend-item">
            <span className="legend-symbol">(C)</span>
            <span className="legend-text">= {t.combust}</span>
          </div>
        </div>
      </motion.div>

      {/* Second Planetary Positions Table */}
      <motion.div 
        className="planets-table-container"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        style={{ marginTop: '40px' }}
      >
        <h2 className="planets-table-title" style={{ marginBottom: '20px', textAlign: 'center', color: 'white' }}>
          {t.title2}
        </h2>
        
        <table className="planets-table">
          <thead>
            <tr>
              <th>{t.planet}</th>
              <th>{t.nakshatra}</th>
              <th>{t.nakshatra_lord}</th>
              <th>{t.navamsha}</th>
              <th>{t.sign_lord}</th>
            </tr>
          </thead>
          <tbody>
            {planetsTable2.map((planet, idx) => (
              <motion.tr
                key={planet.name}
                className="planet-row"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.05, duration: 0.3 }}
              >
                <td className="planet-name">{planet.translatedName}</td>
                <td className="planet-sign">{planet.nakshatra}</td>
                <td className="planet-sign">{planet.nakshatraLord}</td>
                <td className="planet-sign">{planet.navamsha}</td>
                <td className="planet-sign">{planet.signLord}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Lucky Factors Section */}
      {chartData.lucky_factors && (
        <motion.div 
          className="planets-table-container lucky-factors-section"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <h2 className="lucky-factors-title">
            {language === 'te' 
              ? (chartData.lucky_factors.telugu?.title || 'అదృష్ట విషయములు')
              : 'Lucky Factors'
            }
          </h2>
          
          <table className="planets-table lucky-factors-table">
            <tbody>
              {chartData.lucky_factors.lucky_days && chartData.lucky_factors.lucky_days.length > 0 && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.lucky_days || 'అదృష్ట దినములు')
                      : 'Lucky Days'
                    }
                  </td>
                  <td className="lucky-factor-value">
                    {chartData.lucky_factors.lucky_days.map(day => translate(day, language)).join(', ')}
                  </td>
                </tr>
              )}
              
              {chartData.lucky_factors.lucky_planets && chartData.lucky_factors.lucky_planets.length > 0 && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.lucky_planets || 'అదృష్ట గ్రహములు')
                      : 'Lucky Planets'
                    }
                  </td>
                  <td className="lucky-factor-value">
                    {chartData.lucky_factors.lucky_planets.map(planet => translate(planet, language)).join(', ')}
                  </td>
                </tr>
              )}
              
              {chartData.lucky_factors.friendly_signs && chartData.lucky_factors.friendly_signs.length > 0 && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.friendly_signs || 'మిత్రరాశులు')
                      : 'Friendly Signs'
                    }
                  </td>
                  <td className="lucky-factor-value">
                    {chartData.lucky_factors.friendly_signs.map(sign => translate(sign, language)).join(', ')}
                  </td>
                </tr>
              )}
              
              {chartData.lucky_factors.friendly_ascendants && chartData.lucky_factors.friendly_ascendants.length > 0 && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.friendly_ascendants || 'మిత్రలగ్నములు')
                      : 'Friendly Ascendants'
                    }
                  </td>
                  <td className="lucky-factor-value">
                    {chartData.lucky_factors.friendly_ascendants.map(sign => translate(sign, language)).join(', ')}
                  </td>
                </tr>
              )}
              
              {chartData.lucky_factors.life_gemstone && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.life_gemstone || 'జీవన రత్నం')
                      : 'Life Gemstone'
                    }
                  </td>
                  <td className="lucky-factor-value">{translate(chartData.lucky_factors.life_gemstone, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.lucky_gemstone && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.lucky_gemstone || 'అదృష్ట రత్నం')
                      : 'Lucky Gemstone'
                    }
                  </td>
                  <td className="lucky-factor-value">{translate(chartData.lucky_factors.lucky_gemstone, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.meritorious_gemstone && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.meritorious_gemstone || 'పుణ్యరత్నం')
                      : 'Meritorious Gemstone'
                    }
                  </td>
                  <td className="lucky-factor-value">{translate(chartData.lucky_factors.meritorious_gemstone, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.favorable_deity && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.favorable_deity || 'అనుకూలదైవం')
                      : 'Favorable Deity'
                    }
                  </td>
                  <td className="lucky-factor-value">{translateCompound(chartData.lucky_factors.favorable_deity, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.favorable_metal && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.favorable_metal || 'అనుకూల లోహం')
                      : 'Favorable Metal'
                    }
                  </td>
                  <td className="lucky-factor-value">{translate(chartData.lucky_factors.favorable_metal, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.lucky_color && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.lucky_color || 'అదృష్ట వర్ణం')
                      : 'Lucky Color'
                    }
                  </td>
                  <td className="lucky-factor-value">{translate(chartData.lucky_factors.lucky_color, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.lucky_direction && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.lucky_direction || 'అదృష్ట దిశ')
                      : 'Lucky Direction'
                    }
                  </td>
                  <td className="lucky-factor-value">{translate(chartData.lucky_factors.lucky_direction, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.lucky_time && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.lucky_time || 'అదృష్ట సమయం')
                      : 'Lucky Time'
                    }
                  </td>
                  <td className="lucky-factor-value">{translate(chartData.lucky_factors.lucky_time, language)}</td>
                </tr>
              )}
              
              {chartData.lucky_factors.favorable_numbers && chartData.lucky_factors.favorable_numbers.length > 0 && (
                <tr>
                  <td className="lucky-factor-label">
                    {language === 'te' 
                      ? (chartData.lucky_factors.telugu?.categories?.favorable_numbers || 'అనుకూల సంఖ్యలు')
                      : 'Favorable Numbers'
                    }
                  </td>
                  <td className="lucky-factor-value">
                    {chartData.lucky_factors.favorable_numbers.join(', ')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {language === 'te' && chartData.lucky_factors.telugu?.disclaimer && (
            <p className="lucky-factors-disclaimer">
              {chartData.lucky_factors.telugu.disclaimer}
            </p>
          )}
          {language === 'en' && (
            <p className="lucky-factors-disclaimer">
              The gemstones given above are for reference only, it is advisable to consult an astrologer for gemstone selection.
            </p>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}

export default Planets

