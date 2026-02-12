import { useState, useRef, useEffect } from 'react'
import LandingPage from './LandingPage'
import './App.css'
import { chatWithGemini, initializeGemini } from './services/gemini'
import personaText from './persona.txt?raw'

function App() {
  const [input, setInput] = useState('')
  const [showLanding, setShowLanding] = useState(true)
  const [currentPersona, setCurrentPersona] = useState('L')
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'You did not arrive here without a reason. What is it?' },
  ])
  const [isTyping, setIsTyping] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [confirmClear, setConfirmClear] = useState(false)
  const bottomRef = useRef(null)

  const rules = [
    "The human whose name is written in this note shall die.",
    "This note shall not take effect unless the writer has the person's face in their mind.",
    "The human who uses this note can neither go to Heaven nor Hell.",
    "If the cause of death is written within 40 seconds, it will happen."
  ];

  const getPersonaInstructions = (name) => {
    const parts = personaText.split(`[${name.toUpperCase()}]`)
    if (parts.length < 2) return ""
    return parts[1].split('[')[0].trim()
  }

  useEffect(() => {
    const instructions = getPersonaInstructions(currentPersona)
    initializeGemini(instructions)
  }, [currentPersona])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const switchPersona = (name) => {
    setCurrentPersona(name)
    setMessages([{ role: 'ai', text: `Investigation reset. Talking to ${name}...` }])
  }

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 3000)
    } else {
      setMessages([{ role: 'ai', text: 'Case files shredded. Investigation restarted.' }])
      setConfirmClear(false)
    }
  }

  async function sendMessage() {
    if (!input.trim()) return
    const userText = input
    setMessages(prev => [...prev, { role: 'user', text: userText }])
    setInput('')
    setIsTyping(true)
    try {
      const response = await chatWithGemini(userText)
      setMessages(prev => [...prev, { role: 'ai', text: response }])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'ai',
        text: "CONNECTION JAMMED: QUOTA EXCEEDED. RETRY IN 60s.",
        isError: true
      }])
    } finally { setIsTyping(false) }
  }

  if (showLanding) return <LandingPage onStartChat={() => setShowLanding(false)} />

  return (
    <div className={`app-root ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>

      <div className="rules-ticker">
        <div className="ticker-content">
          {rules.map((rule, i) => <span key={i}>{rule} &nbsp; • &nbsp; </span>)}
        </div>
      </div>

      <aside className="sidebar">
        <div className="sidebar-frame">
          <div className="sidebar-header">
            <span className="header-icon cog-icon">⚙</span>
            <span className="header-icon x-close" onClick={() => setSidebarOpen(false)}>✕</span>
          </div>

          <div className="persona-status-box">
            <span className="status-label">ACTIVE CASE:</span>
            <span className="status-value">{currentPersona}</span>
          </div>

          <nav className="sidebar-menu">
            <button
              className={`menu-item clear-btn ${confirmClear ? 'danger-zone' : ''}`}
              onClick={handleClear}
            >
              {confirmClear ? "CONFIRM SHRED?" : "Clear Case Files"}
            </button>

            <div className="history-section">
              <p className="section-label">Switch Persona</p>
              <button className={`history-item ${currentPersona === 'L' ? 'active-p' : ''}`} onClick={() => switchPersona('L')}>L Lawliet</button>
              <button className={`history-item ${currentPersona === 'LIGHT' ? 'active-p' : ''}`} onClick={() => switchPersona('LIGHT')}>Light Yagami</button>
              <button className={`history-item ${currentPersona === 'RYUK' ? 'active-p' : ''}`} onClick={() => switchPersona('RYUK')}>Ryuk</button>
            </div>
          </nav>

          <div className="sidebar-footer">
            <span className="footer-brand">DeathNoteAI</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="chat-header">
          {!sidebarOpen && (
            <button className="hamburger-btn" onClick={() => setSidebarOpen(true)}>☰</button>
          )}
          <span className="header-title">Investigation Log</span>
        </header>

        <div className="chat-messages-container">
          {messages.map((msg, i) => (
            <div key={i} className={`message-wrapper ${msg.role}`}>
              <div className={`message-panel ${msg.isError ? 'error-panel' : ''}`}>
                <div className="panel-label">{msg.role === 'ai' ? currentPersona : 'Suspect'}</div>
                <div className={`panel-text ${msg.isError ? 'glitch-text' : ''}`}>{msg.text}</div>
              </div>
            </div>
          ))}
          {isTyping && <div className="typing-indicator">Deducing...</div>}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-area">
          <div className="input-container">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Provide evidence..."
            />
            <button className="send-arrow-btn" onClick={sendMessage}>➤</button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App