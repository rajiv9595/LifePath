import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import '../styles/BirthForm.css'

function BirthForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    time: '',
    timezone: 'Asia/Kolkata',
    location: '',
    latitude: '',
    longitude: ''
  })
  const [locationSearching, setLocationSearching] = useState(false)
  const [locationError, setLocationError] = useState('')

  useEffect(() => {
    // Set default date to today
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    setFormData(prev => ({
      ...prev,
      date: `${year}-${month}-${day}`
    }))
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'latitude' || name === 'longitude' ? parseFloat(value) || '' : value
    }))

    // Auto-geocode when location field changes
    if (name === 'location' && value.length > 2) {
      handleLocationSearch(value)
    }
  }

  const handleLocationSearch = async (locationQuery) => {
    if (!locationQuery || locationQuery.trim().length < 2) {
      return
    }

    setLocationSearching(true)
    setLocationError('')

    try {
      // Debounce: wait 800ms after user stops typing
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // Use a ref-like approach to get the latest location value
      // Check if user changed the location during debounce
      const checkLocation = () => {
        // Get the input element directly to check current value
        const locationInput = document.getElementById('location')
        if (locationInput && locationInput.value !== locationQuery) {
          return false
        }
        return true
      }

      if (!checkLocation()) {
        setLocationSearching(false)
        return
      }

      console.log('Searching for location:', locationQuery) // Debug log

      const response = await fetch(
        `http://localhost:8001/geocode/search?query=${encodeURIComponent(locationQuery.trim())}`
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('Geocoding API error:', response.status, errorData)
        throw new Error(errorData.message || `Location search failed (${response.status})`)
      }

      const data = await response.json()
      console.log('Geocoding response:', data) // Debug log

      if (data.success && data.latitude != null && data.longitude != null) {
        // Double-check location hasn't changed
        if (checkLocation()) {
          setFormData(prev => ({
            ...prev,
            latitude: String(data.latitude), // Convert to string for input field
            longitude: String(data.longitude), // Convert to string for input field
            location: data.display_name || locationQuery // Update with full address
          }))
          setLocationError('')
          console.log('Coordinates updated:', data.latitude, data.longitude) // Debug log
        }
      } else {
        setLocationError('Location not found. Please try a different name or enter coordinates manually.')
      }
    } catch (error) {
      console.error('Geocoding error:', error)
      setLocationError(`Error: ${error.message}. Please enter coordinates manually.`)
    } finally {
      setLocationSearching(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate coordinates are provided and valid
    if (!formData.latitude || !formData.longitude || formData.latitude === '' || formData.longitude === '') {
      if (locationSearching) {
        alert('Please wait for location coordinates to be fetched...')
      } else if (formData.location && formData.location.trim().length > 2) {
        alert('Location search may still be in progress or failed. Please:\n1. Wait a moment and check if coordinates appear\n2. Try clicking the location field again\n3. Enter coordinates manually')
      } else {
        alert('Please enter a location to auto-fill coordinates, or provide latitude and longitude manually.')
      }
      return
    }

    const lat = parseFloat(formData.latitude)
    const lon = parseFloat(formData.longitude)

    if (isNaN(lat) || isNaN(lon)) {
      alert('Please enter valid numeric values for latitude and longitude coordinates.')
      return
    }

    // Validate coordinate ranges
    if (lat < -90 || lat > 90) {
      alert('Latitude must be between -90 and 90')
      return
    }
    if (lon < -180 || lon > 180) {
      alert('Longitude must be between -180 and 180')
      return
    }

    onSubmit(formData)
  }

  return (
    <motion.div 
      className="form-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="form-container">
        <motion.h2 
          className="form-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Enter Your Birth Details
        </motion.h2>
        
        <form className="birth-form" onSubmit={handleSubmit}>
          <motion.div 
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </motion.div>

          <div className="form-row">
            <motion.div 
              className="form-group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <label htmlFor="date">Date of Birth</label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </motion.div>
            <motion.div 
              className="form-group"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <label htmlFor="time">Time of Birth</label>
              <input
                type="time"
                id="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
              />
            </motion.div>
          </div>

          <motion.div 
            className="form-group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label htmlFor="location">
              Location (City/Village/Town)
              {locationSearching && <span className="searching-indicator"> 🔍 Searching...</span>}
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              onBlur={(e) => {
                // Also search when user leaves the field if coordinates aren't set
                if (e.target.value && e.target.value.trim().length > 2 && !locationSearching && (!formData.latitude || !formData.longitude)) {
                  handleLocationSearch(e.target.value.trim())
                }
              }}
              placeholder="Enter city, village, or town name (e.g., Mumbai, New Delhi)"
              required
            />
            {locationError && <span className="error-message">{locationError}</span>}
            {formData.latitude && formData.longitude && !locationError && !locationSearching && (
              <span className="success-message" style={{ color: '#4ade80', fontSize: '0.85em', marginTop: '4px', display: 'block' }}>
                ✓ Coordinates found: {formData.latitude}, {formData.longitude}
              </span>
            )}
          </motion.div>

          <motion.div 
            className="form-group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label htmlFor="timezone">Timezone</label>
            <select
              id="timezone"
              name="timezone"
              value={formData.timezone}
              onChange={handleChange}
              required
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
              <option value="Australia/Sydney">Australia/Sydney (AEDT)</option>
            </select>
          </motion.div>

          <div className="form-row">
            <motion.div 
              className="form-group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
            <label htmlFor="latitude">
              Latitude {formData.location ? '(Auto-filled)' : ''}
            </label>
            <input
              type="number"
              id="latitude"
              name="latitude"
              step="0.0001"
              placeholder={formData.location ? "Auto-filled from location" : "e.g., 28.7041"}
              value={formData.latitude || ''}
              onChange={handleChange}
              required
              readOnly={!!formData.location && !!formData.latitude}
            />
            </motion.div>
            <motion.div 
              className="form-group"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
            <label htmlFor="longitude">
              Longitude {formData.location ? '(Auto-filled)' : ''}
            </label>
            <input
              type="number"
              id="longitude"
              name="longitude"
              step="0.0001"
              placeholder={formData.location ? "Auto-filled from location" : "e.g., 77.1025"}
              value={formData.longitude || ''}
              onChange={handleChange}
              required
              readOnly={!!formData.location && !!formData.longitude}
            />
            </motion.div>
          </div>

          <motion.button
            type="submit"
            className="submit-btn"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            {loading ? (
              <span className="btn-loader">⏳ Calculating...</span>
            ) : (
              <span className="btn-text">Generate Chart</span>
            )}
          </motion.button>
        </form>
      </div>
    </motion.div>
  )
}

export default BirthForm

