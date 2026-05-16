import { useState, useEffect } from 'react'
// Trigger redeploy: 2026-05-16
import { LanguageProvider } from './contexts/LanguageContext'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import BirthForm from './components/BirthForm'
import ChartDisplay from './components/ChartDisplay'
import Dashboard from './components/Dashboard'
import UserInfo from './components/UserInfo'
import Yogas from './components/Yogas'
import Planets from './components/Planets'
import DashaTimeline from './components/DashaTimeline'
import OtherPersonForm from './components/OtherPersonForm'
import MatchChecker from './components/MatchChecker'
import AIAstrologer from './components/AIAstrologer'
import DeveloperAPI from './components/DeveloperAPI'
import './styles/App.css'

function App() {
  const [showChart, setShowChart] = useState(false)
  const [chartData, setChartData] = useState(null)
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentView, setCurrentView] = useState('home') // 'home', 'charts', 'birth-form', etc.
  const [savedChartData, setSavedChartData] = useState(null) // Store chart data for menu access
  const [viewingOtherPerson, setViewingOtherPerson] = useState(false) // Track if viewing other person's data
  const [otherPersonChartData, setOtherPersonChartData] = useState(null) // Store other person's chart data
  const [otherPersonUserData, setOtherPersonUserData] = useState(null) // Store other person's user data

  // Check if user is logged in on app load
  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const storedUserData = localStorage.getItem('user_data')

    if (token && storedUserData) {
      setIsAuthenticated(true)
      const user = JSON.parse(storedUserData)

      // Auto-load user's chart data but don't show it yet - show dashboard instead
      loadUserChart(user, token, false) // false = don't auto-show chart
      setCurrentView('home') // Show dashboard/home view
    } else {
      setCurrentView('birth-form') // Show birth form for non-authenticated users
    }

    // Set up global callbacks for auth success
    window.onSignInSuccess = (user, token) => {
      setIsAuthenticated(true)
      loadUserChart(user, token, false) // Don't auto-show chart
      setCurrentView('home') // Show dashboard after login
    }

    window.onSignUpSuccess = (user, token) => {
      setIsAuthenticated(true)
      loadUserChart(user, token, false) // Don't auto-show chart
      setCurrentView('home') // Show dashboard after signup
    }

    return () => {
      delete window.onSignInSuccess
      delete window.onSignUpSuccess
    }
  }, [])

  // Load user's chart from their saved birth data
  const loadUserChart = async (user, token, autoShow = true) => {
    try {
      setLoading(true)

      // Fetch user's birth data
      const chartDataResponse = await fetch('http://localhost:8001/auth/chart-data', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!chartDataResponse.ok) {
        throw new Error('Failed to fetch chart data')
      }

      const birthData = await chartDataResponse.json()

      // Compute chart using the birth data (include auth token for yoga results)
      const computeResponse = await fetch('http://localhost:8001/compute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Include auth token for yoga results
        },
        body: JSON.stringify({
          year: birthData.year,
          month: birthData.month,
          day: birthData.day,
          hour: birthData.hour,
          minute: birthData.minute,
          second: birthData.second || 0,
          tz: birthData.tz,
          lat: birthData.lat,
          lon: birthData.lon
        }),
      })

      if (!computeResponse.ok) {
        throw new Error('Failed to compute chart')
      }

      const computedChart = await computeResponse.json()
      setChartData(computedChart)
      // Fetch full user data including location
      const userResponse = await fetch('http://localhost:8001/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      let userLocation = null
      if (userResponse.ok) {
        const userInfo = await userResponse.json()
        userLocation = userInfo.location || null
      }

      const formattedUserData = {
        name: user.name,
        date: `${birthData.year}-${String(birthData.month).padStart(2, '0')}-${String(birthData.day).padStart(2, '0')}`,
        time: `${String(birthData.hour).padStart(2, '0')}:${String(birthData.minute).padStart(2, '0')}`,
        timezone: birthData.tz,
        latitude: birthData.lat,
        longitude: birthData.lon,
        location: userLocation
      }
      setUserData(formattedUserData)
      setSavedChartData(computedChart) // Save chart data for menu access
      if (autoShow) {
        setShowChart(true)
      }
    } catch (error) {
      console.error('Error loading user chart:', error)
      alert('Failed to load your chart: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFormSubmit = async (formData) => {
    setLoading(true)
    try {
      // Parse date and time with validation
      if (!formData.date || !formData.time) {
        throw new Error('Please fill in date and time of birth')
      }

      const dateParts = formData.date.split('-')
      if (dateParts.length !== 3) {
        throw new Error('Invalid date format. Please use YYYY-MM-DD format.')
      }

      const [year, month, day] = dateParts.map(Number)
      const [hour, minute] = formData.time.split(':').map(Number)

      // Validate parsed values
      if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(hour) || isNaN(minute)) {
        throw new Error('Invalid date or time values')
      }

      // Validate date ranges
      if (year < 1900 || year > 2100) {
        throw new Error('Year must be between 1900 and 2100')
      }
      if (month < 1 || month > 12) {
        throw new Error('Month must be between 1 and 12')
      }
      if (day < 1 || day > 31) {
        throw new Error('Day must be between 1 and 31')
      }
      if (hour < 0 || hour > 23) {
        throw new Error('Hour must be between 0 and 23')
      }
      if (minute < 0 || minute > 59) {
        throw new Error('Minute must be between 0 and 59')
      }

      // Validate and parse coordinates
      const lat = parseFloat(formData.latitude)
      const lon = parseFloat(formData.longitude)

      if (isNaN(lat) || isNaN(lon)) {
        throw new Error('Please enter valid latitude and longitude coordinates. Use the location search to auto-fill them.')
      }

      // Validate coordinate ranges
      if (lat < -90 || lat > 90) {
        throw new Error('Latitude must be between -90 and 90')
      }
      if (lon < -180 || lon > 180) {
        throw new Error('Longitude must be between -180 and 180')
      }

      // Prepare request payload - backend expects 'lat' and 'lon' (not 'latitude' and 'longitude')
      const requestPayload = {
        year: year,
        month: month,
        day: day,
        hour: hour,
        minute: minute,
        second: 0,
        tz: formData.timezone || 'Asia/Kolkata',
        lat: lat,
        lon: lon
      }

      console.log('Sending request:', requestPayload) // Debug log

      // Get auth token for authenticated users
      const token = localStorage.getItem('auth_token')

      // Prepare headers
      const headers = {
        'Content-Type': 'application/json'
      }

      // Add Authorization header if user is logged in
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      // Call backend API
      const response = await fetch('http://localhost:8001/compute', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestPayload)
      })

      if (!response.ok) {
        let errorMessage = `Failed to compute chart (Status: ${response.status})`
        try {
          const errorData = await response.json()
          console.error('Backend error response:', errorData) // Debug log

          // Handle FastAPI validation errors
          if (errorData.detail) {
            if (Array.isArray(errorData.detail)) {
              // Validation errors from Pydantic - format them nicely
              const formattedErrors = errorData.detail.map(err => {
                const field = err.loc && err.loc.length > 1 ? err.loc.slice(1).join('.') : (err.loc?.[1] || 'field')
                return `${field}: ${err.msg}`
              }).join('\n')
              errorMessage = `Validation errors:\n${formattedErrors}`
            } else if (typeof errorData.detail === 'string') {
              errorMessage = errorData.detail
            } else {
              errorMessage = `Error: ${JSON.stringify(errorData.detail, null, 2)}`
            }
          } else {
            errorMessage = `Server error: ${JSON.stringify(errorData, null, 2)}`
          }
        } catch (e) {
          console.error('Error parsing error response:', e)
          errorMessage = `Server error (${response.status} ${response.statusText})`
        }
        throw new Error(errorMessage)
      }

      const backendData = await response.json()
      setChartData(backendData)
      // Ensure location is included in userData
      setUserData({
        ...formData,
        location: formData.location || 'N/A'
      })
      setSavedChartData(backendData) // Save for menu access
      setShowChart(true)
      setCurrentView('charts')
    } catch (error) {
      console.error('Error computing chart:', error)
      const errorMsg = error instanceof Error ? error.message : String(error)
      alert('Error generating chart: ' + errorMsg + '\n\nPlease check:\n1. Backend is running on http://localhost:8001\n2. All fields are filled correctly\n3. Coordinates are valid\n4. Wait for location search to complete before submitting')
    } finally {
      setLoading(false)
    }
  }

  const handleBackToForm = () => {
    setShowChart(false)
    setCurrentView('birth-form')
    // Reset to user's own data when going back
    resetToUserData()
  }

  // Function to compute chart for other person
  const handleOtherPersonSubmit = async (formData) => {
    setLoading(true)
    try {
      const dateParts = formData.date.split('-')
      const [year, month, day] = dateParts.map(Number)
      const [hour, minute] = formData.time.split(':').map(Number)

      const requestPayload = {
        year: year,
        month: month,
        day: day,
        hour: hour,
        minute: minute,
        second: 0,
        tz: formData.timezone || 'Asia/Kolkata',
        lat: formData.latitude,
        lon: formData.longitude
      }

      const token = localStorage.getItem('auth_token')
      const headers = {
        'Content-Type': 'application/json'
      }

      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch('http://localhost:8001/compute', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestPayload)
      })

      if (!response.ok) {
        throw new Error('Failed to compute chart')
      }

      const computedChart = await response.json()

      // Store other person's data
      setOtherPersonChartData(computedChart)
      setOtherPersonUserData({
        name: formData.name,
        date: formData.date,
        time: formData.time,
        timezone: formData.timezone,
        latitude: formData.latitude,
        longitude: formData.longitude,
        location: formData.location
      })

      // Update current view to show other person's data
      setViewingOtherPerson(true)
      setChartData(computedChart)
      setUserData({
        name: formData.name,
        date: formData.date,
        time: formData.time,
        timezone: formData.timezone,
        latitude: formData.latitude,
        longitude: formData.longitude,
        location: formData.location
      })
    } catch (error) {
      console.error('Error computing other person chart:', error)
      alert('Error generating chart: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Function to reset to user's own data
  const resetToUserData = () => {
    setViewingOtherPerson(false)
    setOtherPersonChartData(null)
    setOtherPersonUserData(null)

    // Restore user's own data
    if (savedChartData) {
      setChartData(savedChartData)

      // Restore user data from saved chart or localStorage
      const token = localStorage.getItem('auth_token')
      const storedUserData = localStorage.getItem('user_data')
      if (token && storedUserData) {
        const user = JSON.parse(storedUserData)
        // Reload user's chart to get fresh userData
        loadUserChart(user, token, false)
      }
    }
  }

  // Reset to user's own data when navigating away from charts/planets/dasha/yogas or on page refresh
  // BUT NOT when navigating between these views while viewing other person
  useEffect(() => {
    const viewsWithOtherPerson = ['charts', 'planets', 'dasha-timeline', 'yogas']
    if (!viewsWithOtherPerson.includes(currentView) && viewingOtherPerson) {
      resetToUserData()
    }
  }, [currentView])

  const handleMenuItemClick = (itemId) => {
    if (itemId === 'home') {
      setCurrentView('home')
      setShowChart(false)
    } else if (itemId === 'charts') {
      // Reset to user's own data when navigating to charts
      if (viewingOtherPerson) {
        resetToUserData()
      }
      // If we have saved chart data, use it; otherwise need to load it
      if (savedChartData && userData) {
        setChartData(savedChartData)
        setShowChart(true)
        setCurrentView('charts')
      } else if (isAuthenticated) {
        // Try to load chart data
        const token = localStorage.getItem('auth_token')
        const storedUserData = localStorage.getItem('user_data')
        if (token && storedUserData) {
          const user = JSON.parse(storedUserData)
          loadUserChart(user, token, true) // Auto-show this time
          setCurrentView('charts')
        }
      }
    } else if (itemId === 'your-info') {
      // Show user information page
      setCurrentView('your-info')
      setShowChart(false)
    } else if (itemId === 'planets') {
      // Show planets page - check if viewing other person or own data
      if (viewingOtherPerson && otherPersonChartData && otherPersonUserData) {
        // Keep viewing other person's data
        setChartData(otherPersonChartData)
        setUserData(otherPersonUserData)
        setCurrentView('planets')
        setShowChart(false)
      } else if (savedChartData && userData) {
        // Show user's own data
        setChartData(savedChartData)
        setCurrentView('planets')
        setShowChart(false)
      } else if (isAuthenticated) {
        // Try to load chart data first
        const token = localStorage.getItem('auth_token')
        const storedUserData = localStorage.getItem('user_data')
        if (token && storedUserData) {
          const user = JSON.parse(storedUserData)
          loadUserChart(user, token, false) // Don't show chart, just load data
          setCurrentView('planets')
        }
      }
    } else if (itemId === 'dasha-timeline') {
      // Show dasha timeline page - check if viewing other person or own data
      if (viewingOtherPerson && otherPersonChartData && otherPersonUserData) {
        // Keep viewing other person's data
        setChartData(otherPersonChartData)
        setUserData(otherPersonUserData)
        setCurrentView('dasha-timeline')
        setShowChart(false)
      } else if (savedChartData && userData) {
        // Show user's own data
        setChartData(savedChartData)
        setCurrentView('dasha-timeline')
        setShowChart(false)
      } else if (isAuthenticated) {
        // Try to load chart data first
        const token = localStorage.getItem('auth_token')
        const storedUserData = localStorage.getItem('user_data')
        if (token && storedUserData) {
          const user = JSON.parse(storedUserData)
          loadUserChart(user, token, false) // Don't show chart, just load data
          setCurrentView('dasha-timeline')
        }
      }
    } else if (itemId === 'yogas') {
      // Show yogas page - check if viewing other person or own data
      if (viewingOtherPerson && otherPersonChartData && otherPersonUserData) {
        // Keep viewing other person's data
        setChartData(otherPersonChartData)
        setUserData(otherPersonUserData)
        setCurrentView('yogas')
        setShowChart(false)
      } else if (savedChartData && userData) {
        // Show user's own data
        setChartData(savedChartData)
        setCurrentView('yogas')
        setShowChart(false)
      } else if (isAuthenticated) {
        // Try to load chart data first
        const token = localStorage.getItem('auth_token')
        const storedUserData = localStorage.getItem('user_data')
        if (token && storedUserData) {
          const user = JSON.parse(storedUserData)
          loadUserChart(user, token, false) // Don't show chart, just load data
          setCurrentView('yogas')
        }
      }
    } else if (itemId === 'birth-form' || itemId === 'match-checker' || itemId === 'ai-astrologer' || itemId === 'api-builder') {
      // For other menu items, you can implement their views later
      setCurrentView(itemId)
      setShowChart(false)
      // TODO: Implement other views
    }
  }

  return (
    <LanguageProvider>
      <div className="app">
        <Header />
        {isAuthenticated && (
          <Sidebar
            onMenuItemClick={handleMenuItemClick}
            isAuthenticated={isAuthenticated}
          />
        )}
        <div className={`app-content-wrapper ${isAuthenticated ? 'with-sidebar' : ''}`}>
          {currentView === 'home' && isAuthenticated ? (
            <Dashboard
              userData={userData}
              onCardClick={(action) => handleMenuItemClick(action)}
            />
          ) : currentView === 'charts' && showChart ? (
            <ChartDisplay
              chartData={viewingOtherPerson ? otherPersonChartData : (chartData || savedChartData)}
              userData={viewingOtherPerson ? otherPersonUserData : userData}
              onBack={() => {
                setShowChart(false)
                setCurrentView('home')
                resetToUserData()
              }}
              onOtherPersonSubmit={handleOtherPersonSubmit}
              onResetToUserData={resetToUserData}
              viewingOtherPerson={viewingOtherPerson}
              loading={loading}
            />
          ) : currentView === 'your-info' && isAuthenticated ? (
            <UserInfo
              userData={userData}
              chartData={savedChartData || chartData}
            />
          ) : currentView === 'planets' && isAuthenticated ? (
            <Planets
              chartData={viewingOtherPerson ? otherPersonChartData : (savedChartData || chartData)}
              userData={viewingOtherPerson ? otherPersonUserData : userData}
            />
          ) : currentView === 'dasha-timeline' && isAuthenticated ? (
            <DashaTimeline
              chartData={viewingOtherPerson ? otherPersonChartData : (savedChartData || chartData)}
              userData={viewingOtherPerson ? otherPersonUserData : userData}
            />
          ) : currentView === 'yogas' && isAuthenticated ? (
            <Yogas
              chartData={viewingOtherPerson ? otherPersonChartData : (savedChartData || chartData)}
              userData={viewingOtherPerson ? otherPersonUserData : userData}
            />
          ) : currentView === 'birth-form' || !isAuthenticated ? (
            <BirthForm onSubmit={handleFormSubmit} loading={loading} />
          ) : currentView === 'match-checker' && isAuthenticated ? (
            <MatchChecker />
          ) : currentView === 'ai-astrologer' && isAuthenticated ? (
            <AIAstrologer
              chartData={viewingOtherPerson ? otherPersonChartData : (savedChartData || chartData)}
              userData={viewingOtherPerson ? otherPersonUserData : userData}
            />
          ) : currentView === 'api-builder' && isAuthenticated ? (
            <DeveloperAPI userData={userData} />
          ) : (
            <Dashboard userData={userData} />
          )}
        </div>
      </div>
    </LanguageProvider>
  )
}

export default App

