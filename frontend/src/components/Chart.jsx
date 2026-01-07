import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext'
import { translate } from '../utils/translations'
import '../styles/Chart.css'

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
]

const PLANETS = {
  "Sun": "Sun",
  "Moon": "Moon",
  "Mercury": "Mercury",
  "Venus": "Venus",
  "Mars": "Mars",
  "Jupiter": "Jupiter",
  "Saturn": "Saturn",
  "Rahu": "Rahu",
  "Ketu": "Ketu"
}

const SOUTH_INDIAN_LAYOUT = [
  { house: 12, signIndex: 11 }, // Pisces - Top Left
  { house: 1, signIndex: 0 },   // Aries - Top Middle Left
  { house: 2, signIndex: 1 },   // Taurus - Top Middle Right
  { house: 3, signIndex: 2 },   // Gemini - Top Right
  { house: 4, signIndex: 3 },   // Cancer - Right Middle Upper
  { house: 5, signIndex: 4 },   // Leo - Right Middle Lower
  { house: 6, signIndex: 5 },   // Virgo - Bottom Right
  { house: 7, signIndex: 6 },   // Libra - Bottom Middle Right
  { house: 8, signIndex: 7 },   // Scorpio - Bottom Middle Left
  { house: 9, signIndex: 8 },   // Sagittarius - Bottom Left
  { house: 10, signIndex: 9 },  // Capricorn - Left Middle Lower
  { house: 11, signIndex: 10 }  // Aquarius - Left Middle Upper
]

function Chart({ chartData, userData, chartType = 'D1', isDummy = false, originalChartData = null }) {
  const chartRef = useRef(null)
  const housesRef = useRef({})
  const ascendantHouseRef = useRef(null)
  const tooltipRef = useRef(null)
  const planetMetadataRef = useRef({})
  const { language } = useLanguage()

  useEffect(() => {
    if (!chartRef.current) return
    
    // For dummy charts, we still need chartData to be truthy, but we won't use planet data
    if (!isDummy && !chartData) return

    // Clear previous state
    chartRef.current.innerHTML = ''
    housesRef.current = {}
    ascendantHouseRef.current = null

    // Determine chart title
    const chartTitle = chartType === 'D9' ? 'D9 Navamsa' : chartType === 'D10' ? 'D10 Dashamsha' : 'Rasi D1'

    // Create center panel
    const centerPanel = document.createElement('div')
    centerPanel.className = 'center-panel'
    
    if (isDummy) {
      // Dummy chart - minimal info
      centerPanel.innerHTML = `
        <h3>${chartTitle}</h3>
        <div class="info-item">
          <span class="info-label">Status:</span>
          <span>Coming Soon</span>
        </div>
      `
    } else {
      // Full chart with user data
      centerPanel.innerHTML = `
        <h3>${chartTitle}</h3>
        <div class="info-item">
          <span class="info-label">Name:</span>
          <span id="centerName">${userData?.name || '-'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">DOB:</span>
          <span id="centerDOB">${userData?.date || ''} ${userData?.time || ''}</span>
        </div>
        <div class="info-item">
          <span class="info-label">LONG:</span>
          <span id="centerLONG">${userData?.longitude || '-'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">LAT:</span>
          <span id="centerLAT">${userData?.latitude || '-'}</span>
        </div>
      `
    }
    chartRef.current.appendChild(centerPanel)

    // ALWAYS use fixed South Indian layout: Pisces (12th) at top-left, Aries (1st) next clockwise
    // For both D1 and D9, the layout positions are fixed, only the ascendant and planets change
    let houseSigns = {}
    SOUTH_INDIAN_LAYOUT.forEach(({ house, signIndex }) => {
      // Always show fixed signs in fixed positions regardless of chart type
      houseSigns[house] = SIGNS[signIndex]
    })

    // Create all 12 houses - ALWAYS in fixed South Indian layout order
    SOUTH_INDIAN_LAYOUT.forEach(({ house, signIndex }) => {
      const houseDiv = document.createElement('div')
      houseDiv.className = 'house'
      houseDiv.setAttribute('data-house', house)
      houseDiv.id = `house-${house}`

      const ascLabel = document.createElement('div')
      ascLabel.className = 'asc-label'
      ascLabel.textContent = 'Asc'
      ascLabel.style.display = 'none'
      ascLabel.id = `asc-label-${house}`

      const houseNumber = document.createElement('div')
      houseNumber.className = 'house-number'
      houseNumber.textContent = house

      const signName = document.createElement('div')
      signName.className = 'sign-name'
      // Use sign from houseSigns (which may be D9 houses or fixed D1 layout)
      const signForHouse = houseSigns[house] || SIGNS[signIndex]
      signName.textContent = translate(signForHouse, language)

      const planetsDiv = document.createElement('div')
      planetsDiv.className = 'planets'
      planetsDiv.id = `planets-house-${house}`

      houseDiv.appendChild(ascLabel)
      houseDiv.appendChild(houseNumber)
      houseDiv.appendChild(signName)
      houseDiv.appendChild(planetsDiv)

      chartRef.current.appendChild(houseDiv)
      // Store original sign name (for planet placement matching), but display translated version
      housesRef.current[house] = {
        sign: houseSigns[house] || SIGNS[signIndex], // Store original sign name
        element: houseDiv,
        planetsContainer: planetsDiv
      }
    })

    // Only process planets and ascendant if not dummy
    if (!isDummy && chartData) {
      // Find and highlight ascendant house
      const ascendantSign = chartData.ascendant?.sign
      if (ascendantSign) {
        const ascendantHouse = findHouseBySign(ascendantSign)
        if (ascendantHouse) {
          setAscendant(ascendantHouse)
        } else {
          console.warn(`Ascendant sign "${ascendantSign}" not found in houses for ${chartType} chart`)
        }
      } else {
        console.warn(`No ascendant sign found in chartData for ${chartType} chart`)
      }

      // Store planet metadata for tooltips
      planetMetadataRef.current = {}
      
      // Place planets and store metadata
      const planets = chartData.planets || {}
      Object.keys(planets).forEach(planetName => {
        const planetData = planets[planetName]
        const sign = planetData.sign_manual || planetData.sign_flag

        if (sign) {
          const houseNumber = findHouseBySign(sign)
          if (houseNumber) {
            const translatedPlanet = translate(planetName, language)
            let displayName = translatedPlanet
            if (planetData.retrograde) {
              displayName = translatedPlanet + ' (R)'
            }
            
            // Store metadata for tooltip
            let degrees = null
            let debilitated = false
            let exalted = false
            
            if (originalChartData) {
              if (chartType === 'D1') {
                // D1: use original planet data
                const originalPlanet = originalChartData.planets?.[planetName]
                if (originalPlanet) {
                  degrees = originalPlanet.degree_in_sign_manual || originalPlanet.degree_in_sign_flag || 0
                  debilitated = originalPlanet.debilitated || false
                  exalted = originalPlanet.exalted || false
                }
              } else if (chartType === 'D9' && originalChartData.d9) {
                // D9: use D9 data
                const d9Planet = originalChartData.d9[planetName]
                if (d9Planet) {
                  const longitude = d9Planet.d9_longitude || 0
                  degrees = (longitude % 30).toFixed(2)
                  debilitated = d9Planet.debilitated || false
                  exalted = d9Planet.exalted || false
                }
              } else if (chartType === 'D10' && originalChartData.d10) {
                // D10: use D10 data
                const d10Planet = originalChartData.d10[planetName]
                if (d10Planet) {
                  const longitude = d10Planet.d10_longitude || 0
                  degrees = (longitude % 30).toFixed(2)
                  debilitated = d10Planet.debilitated || false
                  exalted = d10Planet.exalted || false
                }
              }
            }
            
            planetMetadataRef.current[planetName] = {
              displayName,
              degrees,
              debilitated,
              exalted,
              retrograde: planetData.retrograde || false
            }
            
            placePlanet(houseNumber, displayName, planetName)
          }
        }
      })
      
      // Create tooltip element
      if (!tooltipRef.current) {
        const tooltip = document.createElement('div')
        tooltip.className = 'planet-tooltip'
        tooltip.style.display = 'none'
        document.body.appendChild(tooltip)
        tooltipRef.current = tooltip
      }
      
      // Add hover event listeners to all planets
      const planetElements = chartRef.current.querySelectorAll('.planet')
      planetElements.forEach(planetEl => {
        const planetName = planetEl.getAttribute('data-planet-original')
        if (planetName && planetMetadataRef.current[planetName]) {
          // Remove existing listeners to avoid duplicates
          planetEl.removeEventListener('mouseenter', planetEl._tooltipEnterHandler)
          planetEl.removeEventListener('mouseleave', planetEl._tooltipLeaveHandler)
          planetEl.removeEventListener('mousemove', planetEl._tooltipMoveHandler)
          
          // Create handlers
          const enterHandler = (e) => showTooltip(e, planetName)
          const leaveHandler = () => hideTooltip()
          const moveHandler = (e) => updateTooltipPosition(e)
          
          // Store handlers for cleanup
          planetEl._tooltipEnterHandler = enterHandler
          planetEl._tooltipLeaveHandler = leaveHandler
          planetEl._tooltipMoveHandler = moveHandler
          
          planetEl.addEventListener('mouseenter', enterHandler)
          planetEl.addEventListener('mouseleave', leaveHandler)
          planetEl.addEventListener('mousemove', moveHandler)
        }
      })
    }
    
    // Cleanup function
    return () => {
      if (tooltipRef.current) {
        document.body.removeChild(tooltipRef.current)
        tooltipRef.current = null
      }
      // Remove event listeners
      const planetElements = chartRef.current?.querySelectorAll('.planet')
      planetElements?.forEach(planetEl => {
        planetEl.removeEventListener('mouseenter', planetEl._tooltipEnterHandler)
        planetEl.removeEventListener('mouseleave', planetEl._tooltipLeaveHandler)
        planetEl.removeEventListener('mousemove', planetEl._tooltipMoveHandler)
      })
    }
  }, [chartData, userData, chartType, isDummy, language, originalChartData])

  const findHouseBySign = (signName) => {
    for (const [houseNumber, houseData] of Object.entries(housesRef.current)) {
      if (houseData.sign === signName) {
        return parseInt(houseNumber)
      }
    }
    return null
  }

  const placePlanet = (houseNumber, planetName, originalPlanetName) => {
    const house = housesRef.current[houseNumber]
    if (!house) return

    const planetBadge = document.createElement('div')
    planetBadge.className = 'planet'
    planetBadge.textContent = planetName
    planetBadge.setAttribute('data-planet', planetName)
    planetBadge.setAttribute('data-planet-original', originalPlanetName) // Store original name for tooltip lookup
    house.planetsContainer.appendChild(planetBadge)
  }
  
  const showTooltip = (event, planetName) => {
    const metadata = planetMetadataRef.current[planetName]
    if (!metadata || !tooltipRef.current) return
    
    const tooltip = tooltipRef.current
    tooltip.innerHTML = ''
    
    // Create tooltip content
    const title = document.createElement('div')
    title.className = 'tooltip-title'
    title.textContent = metadata.displayName
    tooltip.appendChild(title)
    
    if (metadata.degrees !== null) {
      const degreesDiv = document.createElement('div')
      degreesDiv.className = 'tooltip-item'
      const degreesLabel = translate('Degrees', language)
      degreesDiv.innerHTML = `<span class="tooltip-label">${degreesLabel}:</span> <span class="tooltip-value">${metadata.degrees}°</span>`
      tooltip.appendChild(degreesDiv)
    }
    
    if (metadata.exalted) {
      const exaltedDiv = document.createElement('div')
      exaltedDiv.className = 'tooltip-item tooltip-exalted'
      const exaltedText = translate('Exalted', language)
      exaltedDiv.innerHTML = `<span class="tooltip-badge exalted">${exaltedText}</span>`
      tooltip.appendChild(exaltedDiv)
    }
    
    if (metadata.debilitated) {
      const debilitatedDiv = document.createElement('div')
      debilitatedDiv.className = 'tooltip-item tooltip-debilitated'
      const debilitatedText = translate('Debilitated', language)
      debilitatedDiv.innerHTML = `<span class="tooltip-badge debilitated">${debilitatedText}</span>`
      tooltip.appendChild(debilitatedDiv)
    }
    
    if (metadata.retrograde) {
      const retrogradeDiv = document.createElement('div')
      retrogradeDiv.className = 'tooltip-item'
      const retrogradeText = translate('Retrograde', language)
      retrogradeDiv.innerHTML = `<span class="tooltip-badge retrograde">${retrogradeText}</span>`
      tooltip.appendChild(retrogradeDiv)
    }
    
    tooltip.style.display = 'block'
    updateTooltipPosition(event)
  }
  
  const hideTooltip = () => {
    if (tooltipRef.current) {
      tooltipRef.current.style.display = 'none'
    }
  }
  
  const updateTooltipPosition = (event) => {
    if (!tooltipRef.current) return
    
    const tooltip = tooltipRef.current
    const x = event.clientX + 10
    const y = event.clientY + 10
    
    tooltip.style.left = `${x}px`
    tooltip.style.top = `${y}px`
    
    // Adjust if tooltip goes off screen
    const rect = tooltip.getBoundingClientRect()
    if (rect.right > window.innerWidth) {
      tooltip.style.left = `${event.clientX - rect.width - 10}px`
    }
    if (rect.bottom > window.innerHeight) {
      tooltip.style.top = `${event.clientY - rect.height - 10}px`
    }
  }

  const setAscendant = (houseNumber) => {
    // Clear previous ascendant
    document.querySelectorAll('.house').forEach(house => {
      house.classList.remove('ascendant-house')
    })
    document.querySelectorAll('.asc-label').forEach(label => {
      label.style.display = 'none'
    })

    const house = housesRef.current[houseNumber]
    if (house && house.element) {
      house.element.classList.add('ascendant-house')
      const ascLabel = document.getElementById(`asc-label-${houseNumber}`)
      if (ascLabel) {
        ascLabel.style.display = 'block'
      }
      ascendantHouseRef.current = houseNumber
    }
  }

  return (
    <div className="chart-container" ref={chartRef}>
      {/* Houses will be rendered here by useEffect */}
    </div>
  )
}

export default Chart

