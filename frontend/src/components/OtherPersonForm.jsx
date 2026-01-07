import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import '../styles/OtherPersonForm.css'

function OtherPersonForm({ onSubmit, loading, onReset }) {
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
  const [isExpanded, setIsExpanded] = useState(false)
  const [locationSearchTimeout, setLocationSearchTimeout] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'latitude' || name === 'longitude' ? (value === '' ? '' : parseFloat(value) || '') : value
    }))

    // Auto-geocode when location field changes with debouncing
    if (name === 'location') {
      // Clear existing timeout
      if (locationSearchTimeout) {
        clearTimeout(locationSearchTimeout)
      }

      // Set new timeout for debouncing (wait 800ms after user stops typing)
      const timeout = setTimeout(() => {
        if (value.trim().length > 2) {
          handleLocationSearch(value)
        } else if (value.trim().length === 0) {
          // Clear coordinates if location is cleared
          setFormData(prev => ({
            ...prev,
            latitude: '',
            longitude: ''
          }))
          setLocationError('')
        }
      }, 800)

      setLocationSearchTimeout(timeout)
    }
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (locationSearchTimeout) {
        clearTimeout(locationSearchTimeout)
      }
    }
  }, [locationSearchTimeout])

  const handleLocationSearch = async (locationQuery) => {
    if (!locationQuery || locationQuery.trim().length < 2) {
      return
    }

    setLocationSearching(true)
    setLocationError('')

    try {
      // Double-check the location hasn't changed during debounce
      const locationInput = document.getElementById('other-person-location')
      if (locationInput && locationInput.value !== locationQuery) {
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

      // Check again if location changed during fetch
      const locationInputAfter = document.getElementById('other-person-location')
      if (locationInputAfter && locationInputAfter.value !== locationQuery) {
        setLocationSearching(false)
        return
      }

      if (data.success && data.latitude != null && data.longitude != null) {
        setFormData(prev => ({
          ...prev,
          latitude: String(data.latitude), // Convert to string for input field
          longitude: String(data.longitude), // Convert to string for input field
          location: data.display_name || locationQuery // Update with full address
        }))
        setLocationError('')
        console.log('Coordinates updated:', data.latitude, data.longitude) // Debug log
      } else {
        setLocationError('Location not found. Please try a different name or enter coordinates manually.')
      }
    } catch (error) {
      console.error('Error searching location:', error)
      setLocationError(error.message || 'Failed to search location. Please try again or enter coordinates manually.')
    } finally {
      setLocationSearching(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.date || !formData.time) {
      alert('Please fill in name, date, and time')
      return
    }

    // Validate coordinates
    const lat = parseFloat(formData.latitude)
    const lon = parseFloat(formData.longitude)
    
    if (isNaN(lat) || isNaN(lon)) {
      alert('Please enter valid latitude and longitude coordinates. Use the location search to auto-fill them, or enter them manually.')
      return
    }

    if (lat < -90 || lat > 90) {
      alert('Latitude must be between -90 and 90')
      return
    }

    if (lon < -180 || lon > 180) {
      alert('Longitude must be between -180 and 180')
      return
    }

    // Prepare form data with validated coordinates
    const submitData = {
      ...formData,
      latitude: lat,
      longitude: lon
    }

    await onSubmit(submitData)
    setIsExpanded(false) // Collapse form after submission
  }

  const handleReset = () => {
    setFormData({
      name: '',
      date: '',
      time: '',
      timezone: 'Asia/Kolkata',
      location: '',
      latitude: '',
      longitude: ''
    })
    setLocationError('')
    if (onReset) {
      onReset()
    }
  }

  return (
    <motion.div 
      className="other-person-form-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="form-header" onClick={() => setIsExpanded(!isExpanded)}>
        <h3>View Other Person's Chart</h3>
        <span className="toggle-icon">{isExpanded ? '▼' : '▶'}</span>
      </div>

      {isExpanded && (
        <motion.form
          className="other-person-form"
          onSubmit={handleSubmit}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter person's name"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="date">Date of Birth</label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="time">Time of Birth</label>
              <input
                type="time"
                id="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="timezone">Timezone</label>
              <select
                id="timezone"
                name="timezone"
                value={formData.timezone}
                onChange={handleChange}
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
                <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="location">Location (City, State, Country)</label>
              <input
                type="text"
                id="other-person-location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Search for location..."
                required
              />
              {locationSearching && <span className="searching-indicator">Searching...</span>}
              {locationError && <span className="error-text">{locationError}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="latitude">Latitude</label>
              <input
                type="number"
                id="latitude"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                step="any"
                placeholder="Auto-filled from location"
              />
            </div>
            <div className="form-group">
              <label htmlFor="longitude">Longitude</label>
              <input
                type="number"
                id="longitude"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                step="any"
                placeholder="Auto-filled from location"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Computing...' : 'View Chart'}
            </button>
            <button type="button" className="reset-btn" onClick={handleReset} disabled={loading}>
              Reset to My Chart
            </button>
          </div>
        </motion.form>
      )}
    </motion.div>
  )
}

export default OtherPersonForm

