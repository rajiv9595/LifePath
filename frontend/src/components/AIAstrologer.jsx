import { useState, useRef, useEffect } from 'react'
import '../styles/AiAstrologer.css'

// Bot Icon Component
const BotIcon = () => (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
        <path d="M5 10a7 7 0 0 1 14 0" />
        <rect x="5" y="10" width="14" height="10" rx="2" />
        <line x1="12" y1="14" x2="12" y2="16" />
    </svg>
)

// User Icon Component
const UserIcon = () => (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
)

// Send Icon Component
const SendIcon = () => (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="send-icon">
        <line x1="22" y1="2" x2="11" y2="13" />
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
)

function AIAstrologer({ chartData, userData }) {
    const [messages, setMessages] = useState([
        {
            type: 'ai',
            content: "Namaste! I am your AI Astrologer. I have analyzed your birth chart (Janma Kundali). How can I guide you today regarding your career, relationships, or personal growth?"
        }
    ])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || loading) return

        const userMessage = input.trim()
        setMessages(prev => [...prev, { type: 'user', content: userMessage }])
        setInput('')
        setLoading(true)

        try {
            // Prepare context data from chartData
            const context = {
                user_name: userData.name,
                birth_details: {
                    date: userData.date,
                    time: userData.time,
                    place: userData.location
                },
                ascendant: chartData.ascendant,
                moon_sign: chartData.moon_sign,
                nakshatra: chartData.nakshatra_of_moon,
                planets: chartData.planets,
                yogas: chartData.yogas,
                lucky_factors: chartData.lucky_factors,
                current_dasha: chartData.vimshottari?.timeline?.find(d => d.is_current)
            }

            const token = localStorage.getItem('auth_token')

            const response = await fetch('http://localhost:8001/ai/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    query: userMessage,
                    context_data: context
                })
            })

            if (!response.ok) {
                throw new Error('Failed to get response')
            }

            const data = await response.json()
            setMessages(prev => [...prev, { type: 'ai', content: data.response }])
        } catch (error) {
            console.error("AI Error:", error)
            setMessages(prev => [...prev, { type: 'error', content: "I apologize, but I am unable to process your request at the moment. Please try again." }])
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="main-content">
            <div className="ai-astrologer-container">
                <div className="ai-header">
                    <h1>AI Vedic Astrologer</h1>
                    <p className="subtitle">Your Personal Cosmic Guide powered by Ancient Wisdom</p>
                </div>

                <div className="chat-interface">
                    {/* Status Bar */}
                    <div className="chat-status-bar">
                        <div className="status-dot"></div>
                        <span className="status-text">Online • Lahiri Ayanamsha</span>
                    </div>

                    {/* Messages Area */}
                    <div className="messages-area">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`message-group ${msg.type}`}>
                                <div className={`avatar ${msg.type === 'ai' ? 'ai-avatar' : 'user-avatar'}`}>
                                    {msg.type === 'ai' ? <BotIcon /> : <UserIcon />}
                                </div>
                                <div className="message-bubble">
                                    {msg.content.split('\n').map((line, i) => (
                                        line.trim() ? <p key={i}>{line}</p> : <br key={i} />
                                    ))}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="message-group ai">
                                <div className="avatar ai-avatar">
                                    <BotIcon />
                                </div>
                                <div className="typing-indicator">
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="input-container">
                        <div className="input-wrapper">
                            <input
                                type="text"
                                className="chat-input"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask about your destiny, yogas, or career path..."
                                disabled={loading}
                            />
                        </div>
                        <button
                            className="send-button"
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            title="Send Message"
                        >
                            <SendIcon />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AIAstrologer
