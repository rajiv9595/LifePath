import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import '../styles/AuthForms.css'

function SignUpForm({ isOpen, onClose }) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    time: '',
    location: '',
    latitude: '',
    longitude: '',
    email: '',
    password: '',
    confirmPassword: '',
    mobileNumber: ''
  })

  const [errors, setErrors] = useState({})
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
      dob: `${year}-${month}-${day}`
    }))
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    
    // For number fields, keep as string for input fields, parse when submitting
    let processedValue = value
    if (name === 'latitude' || name === 'longitude') {
      if (value === '' || value === null || value === undefined) {
        processedValue = ''
      } else {
        const numValue = parseFloat(value)
        processedValue = isNaN(numValue) ? '' : numValue
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }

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

      console.log('SignUp: Searching for location:', locationQuery) // Debug log

      const response = await fetch(
        `http://localhost:8001/geocode/search?query=${encodeURIComponent(locationQuery.trim())}`
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('SignUp: Geocoding API error:', response.status, errorData)
        throw new Error(errorData.message || `Location search failed (${response.status})`)
      }

      const data = await response.json()
      console.log('SignUp: Geocoding response:', data) // Debug log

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
          // Clear location error in errors object
          setErrors(prev => ({
            ...prev,
            location: ''
          }))
          console.log('SignUp: Coordinates updated:', data.latitude, data.longitude) // Debug log
        }
      } else {
        setLocationError('Location not found. Please try a different name or enter coordinates manually.')
      }
    } catch (error) {
      console.error('SignUp: Geocoding error:', error)
      setLocationError(`Error: ${error.message}. Please enter coordinates manually.`)
    } finally {
      setLocationSearching(false)
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.dob) {
      newErrors.dob = 'Date of birth is required'
    }

    if (!formData.time) {
      newErrors.time = 'Time of birth is required'
    }

    if (!formData.location) {
      newErrors.location = 'Location is required'
    } else {
      // Validate coordinates are provided (only if location is filled)
      if (!formData.latitude || !formData.longitude || formData.latitude === '' || formData.longitude === '') {
        newErrors.location = 'Please wait for coordinates to be fetched or enter them manually'
      } else {
        const lat = parseFloat(formData.latitude)
        const lon = parseFloat(formData.longitude)
        if (isNaN(lat) || isNaN(lon)) {
          newErrors.location = 'Invalid coordinates. Please enter valid latitude and longitude.'
        } else if (lat < -90 || lat > 90) {
          newErrors.location = 'Latitude must be between -90 and 90'
        } else if (lon < -180 || lon > 180) {
          newErrors.location = 'Longitude must be between -180 and 180'
        }
      }
    }

    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    if (!formData.mobileNumber) {
      newErrors.mobileNumber = 'Mobile number is required'
    } else if (!/^[0-9]{10}$/.test(formData.mobileNumber.replace(/\D/g, ''))) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    try {
      const response = await fetch('http://localhost:8001/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          mobile_number: formData.mobileNumber,
          date_of_birth: formData.dob,
          time_of_birth: formData.time,
          location: formData.location,
          latitude: formData.latitude || null,
          longitude: formData.longitude || null,
          timezone: 'Asia/Kolkata' // Default, can be made configurable
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Signup failed')
      }

      const data = await response.json()
      
      // Store token and user data
      localStorage.setItem('auth_token', data.access_token)
      localStorage.setItem('user_data', JSON.stringify(data.user))
      
      // Dispatch event to notify components
      window.dispatchEvent(new CustomEvent('userLoggedIn', { detail: data.user }))
      
      // Call callback to handle successful signup
      if (window.onSignUpSuccess) {
        window.onSignUpSuccess(data.user, data.access_token)
      }
      
      alert('Account created successfully!')
      onClose()
    } catch (error) {
      console.error('Signup error:', error)
      alert('Signup failed: ' + error.message)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="auth-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            className="auth-modal signup-modal"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            style={{ 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)' 
            }}
          >
            <div className="auth-modal-header">
              <h2 className="auth-modal-title">Sign Up</h2>
              <button className="auth-close-btn" onClick={onClose}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-form-group">
                <label htmlFor="signup-name" className="auth-label">
                  Name *
                </label>
                <input
                  type="text"
                  id="signup-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Enter your full name"
                  required
                />
                {errors.name && <span className="auth-error">{errors.name}</span>}
              </div>

              <div className="auth-form-row">
                <div className="auth-form-group">
                  <label htmlFor="dob" className="auth-label">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    id="dob"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    className="auth-input"
                    required
                  />
                  {errors.dob && <span className="auth-error">{errors.dob}</span>}
                </div>

                <div className="auth-form-group">
                  <label htmlFor="signup-time" className="auth-label">
                    Time of Birth *
                  </label>
                  <input
                    type="time"
                    id="signup-time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    className="auth-input"
                    required
                  />
                  {errors.time && <span className="auth-error">{errors.time}</span>}
                </div>
              </div>

              <div className="auth-form-group">
                <label htmlFor="location" className="auth-label">
                  Location (City/Village/Town) *
                  {locationSearching && <span className="searching-indicator" style={{ marginLeft: '10px', fontSize: '0.85em', opacity: 0.8 }}>🔍 Searching...</span>}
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
                  className="auth-input"
                  placeholder="Enter city, village, or town name (e.g., Mumbai, New Delhi)"
                  required
                />
                {errors.location && <span className="auth-error">{errors.location}</span>}
                {locationError && <span className="auth-error">{locationError}</span>}
                {formData.latitude && formData.longitude && !locationError && !locationSearching && (
                  <span style={{ color: '#4ade80', fontSize: '0.85em', marginTop: '4px', display: 'block' }}>
                    ✓ Coordinates found: {formData.latitude}, {formData.longitude}
                  </span>
                )}
              </div>

              <div className="auth-form-row">
                <div className="auth-form-group">
                  <label htmlFor="signup-latitude" className="auth-label">
                    Latitude {formData.location ? '(Auto-filled)' : ''}
                  </label>
                  <input
                    type="number"
                    id="signup-latitude"
                    name="latitude"
                    value={formData.latitude || ''}
                    onChange={handleChange}
                    className="auth-input"
                    placeholder={formData.location ? "Auto-filled from location" : "e.g., 28.7041"}
                    step="0.0001"
                    readOnly={!!formData.location && !!formData.latitude}
                    required
                  />
                </div>

                <div className="auth-form-group">
                  <label htmlFor="signup-longitude" className="auth-label">
                    Longitude {formData.location ? '(Auto-filled)' : ''}
                  </label>
                  <input
                    type="number"
                    id="signup-longitude"
                    name="longitude"
                    value={formData.longitude || ''}
                    onChange={handleChange}
                    className="auth-input"
                    placeholder={formData.location ? "Auto-filled from location" : "e.g., 77.1025"}
                    step="0.0001"
                    readOnly={!!formData.location && !!formData.longitude}
                    required
                  />
                </div>
              </div>

              <div className="auth-form-group">
                <label htmlFor="email" className="auth-label">
                  Email ID *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Enter your email"
                  required
                />
                {errors.email && <span className="auth-error">{errors.email}</span>}
              </div>

              <div className="auth-form-group">
                <label htmlFor="mobileNumber" className="auth-label">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  id="mobileNumber"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Enter your 10-digit mobile number"
                  required
                />
                {errors.mobileNumber && <span className="auth-error">{errors.mobileNumber}</span>}
              </div>

              <div className="auth-form-group">
                <label htmlFor="password" className="auth-label">
                  Password *
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Create a password (min 6 characters)"
                  required
                />
                {errors.password && <span className="auth-error">{errors.password}</span>}
              </div>

              <div className="auth-form-group">
                <label htmlFor="confirmPassword" className="auth-label">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Confirm your password"
                  required
                />
                {errors.confirmPassword && <span className="auth-error">{errors.confirmPassword}</span>}
              </div>

              <motion.button
                type="submit"
                className="auth-submit-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Sign Up
              </motion.button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default SignUpForm

