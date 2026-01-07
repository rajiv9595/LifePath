import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import '../styles/BirthForm.css'
import '../styles/OtherPersonForm.css'
import '../styles/MatchChecker.css'

function MatchChecker() {
  const [boy, setBoy] = useState({
    name: '', date: '', time: '', timezone: 'Asia/Kolkata', location: '', latitude: '', longitude: ''
  })
  const [girl, setGirl] = useState({
    name: '', date: '', time: '', timezone: 'Asia/Kolkata', location: '', latitude: '', longitude: ''
  })
  const [boySearching, setBoySearching] = useState(false)
  const [girlSearching, setGirlSearching] = useState(false)
  const [boyLocError, setBoyLocError] = useState('')
  const [girlLocError, setGirlLocError] = useState('')
  const [boyTimeout, setBoyTimeout] = useState(null)
  const [girlTimeout, setGirlTimeout] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const resultRef = useRef(null)

  const onChange = (setter, who) => (e) => {
    const { name, value } = e.target
    setter((prev) => ({ ...prev, [name]: value }))

    if (name === 'location') {
      if (who === 'boy') {
        if (boyTimeout) clearTimeout(boyTimeout)
        const t = setTimeout(() => {
          if (value.trim().length > 2) handleLocationSearch('boy', value)
          else if (value.trim().length === 0) {
            setBoy((prev) => ({ ...prev, latitude: '', longitude: '' }))
            setBoyLocError('')
          }
        }, 800)
        setBoyTimeout(t)
      } else {
        if (girlTimeout) clearTimeout(girlTimeout)
        const t = setTimeout(() => {
          if (value.trim().length > 2) handleLocationSearch('girl', value)
          else if (value.trim().length === 0) {
            setGirl((prev) => ({ ...prev, latitude: '', longitude: '' }))
            setGirlLocError('')
          }
        }, 800)
        setGirlTimeout(t)
      }
    }
  }

  const handleLocationSearch = async (who, locationQuery) => {
    if (!locationQuery || locationQuery.trim().length < 2) return
    const setSearching = who === 'boy' ? setBoySearching : setGirlSearching
    const setError = who === 'boy' ? setBoyLocError : setGirlLocError
    const setData = who === 'boy' ? setBoy : setGirl
    const inputId = who === 'boy' ? 'match-boy-location' : 'match-girl-location'
    try {
      setSearching(true)
      setError('')
      const input = document.getElementById(inputId)
      if (input && input.value !== locationQuery) { setSearching(false); return }
      const response = await fetch(`http://localhost:8001/geocode/search?query=${encodeURIComponent(locationQuery.trim())}`)
      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.message || `Location search failed (${response.status})`)
      }
      const data = await response.json()
      const inputAfter = document.getElementById(inputId)
      if (inputAfter && inputAfter.value !== locationQuery) { setSearching(false); return }
      if (data.success && data.latitude != null && data.longitude != null) {
        setData(prev => ({ ...prev, latitude: String(data.latitude), longitude: String(data.longitude), location: data.display_name || locationQuery }))
        setError('')
      } else {
        setError('Location not found. Please try another name or enter coordinates.')
      }
    } catch (e) {
      setError(e.message || 'Geocoding error')
    } finally {
      setSearching(false)
    }
  }

  const toPayload = (f) => {
    const [year, month, day] = (f.date || '').split('-').map(Number)
    const [hour, minute] = (f.time || '').split(':').map(Number)
    return {
      year, month, day, hour, minute,
      second: 0,
      tz: f.timezone || 'Asia/Kolkata',
      lat: parseFloat(f.latitude),
      lon: parseFloat(f.longitude)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    try {
      // minimal validation
      if (!boy.date || !boy.time || !girl.date || !girl.time) throw new Error('Fill date and time for both')
      if (!boy.latitude || !boy.longitude || !girl.latitude || !girl.longitude) throw new Error('Fill coordinates for both')

      const payload = { boy: toPayload(boy), girl: toPayload(girl) }
      setLoading(true)
      const resp = await fetch('http://localhost:8001/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!resp.ok) throw new Error(`Match API failed (${resp.status})`)
      const data = await resp.json()
      setResult(data)
      // Smooth scroll to results after render
      setTimeout(() => {
        if (resultRef.current) {
          resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 50)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  const renderForm = (label, state, setter) => (
    <motion.div 
      className="form-container mc-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.h3 
        className="form-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >{label}</motion.h3>
      <div className="birth-form">
        <div className="form-row">
          <div className="form-group">
            <label>Name</label>
            <input name="name" type="text" placeholder="Full name" value={state.name} onChange={onChange(setter, label === 'Boy' ? 'boy' : 'girl')} />
          </div>
          <div className="form-group">
            <label>Date of Birth</label>
            <input name="date" type="date" value={state.date} onChange={onChange(setter, label === 'Boy' ? 'boy' : 'girl')} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Time of Birth</label>
            <input name="time" type="time" value={state.time} onChange={onChange(setter, label === 'Boy' ? 'boy' : 'girl')} />
          </div>
          <div className="form-group">
            <label>Timezone</label>
            <select name="timezone" value={state.timezone} onChange={onChange(setter, label === 'Boy' ? 'boy' : 'girl')}>
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
              <option value="Australia/Sydney">Australia/Sydney (AEDT)</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Location {label === 'Boy' ? (boySearching ? '(Searching...)' : '') : (girlSearching ? '(Searching...)' : '')}</label>
            <input id={label === 'Boy' ? 'match-boy-location' : 'match-girl-location'} name="location" type="text" placeholder="City, State, Country" value={state.location} onChange={onChange(setter, label === 'Boy' ? 'boy' : 'girl')} />
            {label === 'Boy' && boyLocError && <span className="error-message">{boyLocError}</span>}
            {label === 'Girl' && girlLocError && <span className="error-message">{girlLocError}</span>}
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Latitude</label>
            <input name="latitude" type="number" step="0.0001" placeholder="Auto-filled from location" value={state.latitude} onChange={onChange(setter, label === 'Boy' ? 'boy' : 'girl')} readOnly={!!state.location && !!state.latitude} />
          </div>
          <div className="form-group">
            <label>Longitude</label>
            <input name="longitude" type="number" step="0.0001" placeholder="Auto-filled from location" value={state.longitude} onChange={onChange(setter, label === 'Boy' ? 'boy' : 'girl')} readOnly={!!state.location && !!state.longitude} />
          </div>
        </div>
      </div>
    </motion.div>
  )

  const kootas = result?.ashta_koota?.kootas || []
  const percent = result ? Math.round((result.ashta_koota.total / result.ashta_koota.max) * 100) : 0
  const akRows = kootas.map((k) => {
    const row = { name: k.koota, male: '', female: '', outof: k.max, got: k.score }
    switch (k.koota) {
      case 'Varna':
        row.male = k.groom_varna || ''
        row.female = k.bride_varna || ''
        break
      case 'Vashya':
        row.male = k.groom_group || ''
        row.female = k.bride_group || ''
        break
      case 'Tara':
        row.male = `d(g→b)=${k.dist_g2b}`
        row.female = `d(b→g)=${k.dist_b2g}`
        break
      case 'Yoni':
        row.male = k.groom_yoni || ''
        row.female = k.bride_yoni || ''
        break
      case 'Graha Maitri':
        row.name = 'Maitri'
        row.male = k.groom_lord || ''
        row.female = k.bride_lord || ''
        break
      case 'Gana':
        row.male = k.groom_gana || ''
        row.female = k.bride_gana || ''
        break
      case 'Rashi':
        row.name = 'Bhakut'
        row.male = k.groom_lord || ''
        row.female = k.bride_lord || ''
        break
      case 'Nadi':
        row.male = k.groom_nadi || ''
        row.female = k.bride_nadi || ''
        break
    }
    return row
  })

  return (
    <motion.div 
      className="form-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mc-wrapper">
        <motion.h2 className="form-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Match Finder</motion.h2>
        <form onSubmit={handleSubmit} className="mc-grid-two">
          {renderForm('Boy', boy, setBoy)}
          {renderForm('Girl', girl, setGirl)}
          <motion.button
            type="submit"
            className="submit-btn mc-submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? 'Calculating…' : 'Check Match'}
          </motion.button>
        </form>
      {error && <div className="mc-error">{error}</div>}
      {result && (
        <div className="mc-result" ref={resultRef}>
          {/* Basic details table */}
          <div className="mc-basic">
            <div className="mc-basic-header">Basic Details</div>
            <div className="mc-basic-grid">
              <div className="mc-basic-col">
                <div className="mc-basic-title">{(boy?.name && String(boy.name).trim()) || 'Boy'}</div>
                <table className="mc-basic-table">
                  <tbody>
                    <tr><td>Date of Birth</td><td>{boy.date || '-'}</td></tr>
                    <tr><td>Time of Birth</td><td>{boy.time || '-'}</td></tr>
                    <tr><td>Latitude</td><td>{boy.latitude || '-'}</td></tr>
                    <tr><td>Longitude</td><td>{boy.longitude || '-'}</td></tr>
                    <tr><td>Timezone</td><td>{boy.timezone || '-'}</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="mc-basic-col">
                <div className="mc-basic-title">{(girl?.name && String(girl.name).trim()) || 'Girl'}</div>
                <table className="mc-basic-table">
                  <tbody>
                    <tr><td>Date of Birth</td><td>{girl.date || '-'}</td></tr>
                    <tr><td>Time of Birth</td><td>{girl.time || '-'}</td></tr>
                    <tr><td>Latitude</td><td>{girl.latitude || '-'}</td></tr>
                    <tr><td>Longitude</td><td>{girl.longitude || '-'}</td></tr>
                    <tr><td>Timezone</td><td>{girl.timezone || '-'}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Summary cards */}
          <div className="mc-summary-cards">
            <div className="mc-card mc-total">
              <div className="mc-total-top">
                <span className="mc-total-label">Total</span>
                <span className="mc-total-value">{result.ashta_koota.total} / {result.ashta_koota.max}</span>
              </div>
              <div className="mc-progress">
                <div className="mc-progress-bar" style={{ width: `${Math.min(100, (result.ashta_koota.total / result.ashta_koota.max) * 100)}%` }} />
              </div>
            </div>
            <div className={`mc-card mc-verdict mc-${(result.ashta_koota.verdict || '').toLowerCase()}`}>
              <div className="mc-verdict-label">Verdict</div>
              <div className="mc-verdict-value">{result.ashta_koota.verdict}</div>
            </div>
            <div className="mc-card">
              <div className="mc-person-title">{(boy?.name && String(boy.name).trim()) || 'Boy'}</div>
              <div className="mc-person-meta">{result.boy?.moon_sign} • {result.boy?.nakshatra_of_moon?.nakshatra}</div>
            </div>
            <div className="mc-card">
              <div className="mc-person-title">{(girl?.name && String(girl.name).trim()) || 'Girl'}</div>
              <div className="mc-person-meta">{result.girl?.moon_sign} • {result.girl?.nakshatra_of_moon?.nakshatra}</div>
            </div>
          </div>

          {/* Percentages */}
          <div className="mc-percent-grid">
            <div className="mc-card">
              <div className="mc-verdict-label">Ashtakoot Match Percentage</div>
              <div className="mc-progress"><div className="mc-progress-bar" style={{ width: `${percent}%` }} /></div>
              <div className="mc-percent-text">{percent}%</div>
            </div>
            <div className="mc-card">
              <div className="mc-verdict-label">Match Making Percentage</div>
              <div className="mc-progress"><div className="mc-progress-bar" style={{ width: `${percent}%` }} /></div>
              <div className="mc-percent-text">{percent}%</div>
            </div>
          </div>

          {/* Ashtakoot points detail */}
          <table className="mc-table mc-koota-table">
            <thead>
              <tr>
                <th>Attribute</th>
                <th>Male</th>
                <th>Female</th>
                <th>Out of</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
              {akRows.map((r, idx) => (
                <tr key={idx}>
                  <td className="mc-koota-name"><span className="mc-badge">{r.name}</span></td>
                  <td>{r.male}</td>
                  <td>{r.female}</td>
                  <td>{r.outof}</td>
                  <td className="mc-score"><span className={`mc-chip ${r.got >= (r.outof * 0.75) ? 'mc-chip-good' : r.got >= (r.outof * 0.5) ? 'mc-chip-ok' : 'mc-chip-bad'}`}>{r.got}</span></td>
                </tr>
              ))}
              <tr className="mc-ak-total">
                <td>Total</td>
                <td>-</td>
                <td>-</td>
                <td>{result.ashta_koota.max}</td>
                <td className="mc-score"><span className="mc-chip mc-chip-ok">{result.ashta_koota.total}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      </div>
    </motion.div>
  )
}

export default MatchChecker


