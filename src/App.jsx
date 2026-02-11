import { useState, useRef, useEffect } from 'react'
import './App.css'

import { chatWithGemini, initializeGemini } from './services/gemini'
import persona from './persona.txt?raw'

function App() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'You did not arrive here without a reason. What is it?',
    },
  ])

  const [isTyping, setIsTyping] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const bottomRef = useRef(null)

  // Initialize Gemini with the L Lawliet persona on mount
  useEffect(() => {
    initializeGemini(persona)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  async function getAIResponse(userText) {
    setIsTyping(true)

    try {
      const responseText = await chatWithGemini(userText)

      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: responseText,
        },
      ])
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: "I cannot respond right now.",
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  function sendMessage() {
    if (!input.trim()) return

    const userText = input

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: userText },
    ])

    setInput('')
    getAIResponse(userText)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') sendMessage()
  }

  return (
    <div className="app-root">
      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-top">
          <span className="icon">⚙</span>

          <div className="sidebar-logo">
            <span className="logo-symbol">L</span>
          </div>

          <span
            className="icon toggle-plus"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ＋
          </span>
        </div>

        <nav className="sidebar-menu">
          <button className="menu-item">New chat</button>
          <button className="menu-item">Search chats</button>
          <button className="menu-item">Images</button>

          <div className="chat-history">
            <p>past chat three</p>
            <p>past chat two</p>
            <p>past chat one</p>
          </div>
        </nav>

        <div className="sidebar-footer">
          <span className="footer-title">DeathNoteAI</span>
          <span className="footer-link">Persona info</span>
        </div>
      </aside>

      {/* CHAT AREA */}
      <main className={`chat-container ${sidebarOpen ? '' : 'full'}`}>
        <div className="top-navbar">
          <div className="top-logo">L</div>

          <div className="top-links">
            <a href="#">Deathnote</a>
            <a href="#">AI</a>
            <a href="#"></a>
            <a href="#"></a>
          </div>

          {!sidebarOpen && (
            <button
              className="navbar-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              ＋
            </button>
          )}
        </div>

        <div className="chat-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message-row ${msg.role}`}>
              <div className="bubble fade-in">{msg.text}</div>
            </div>
          ))}

          {isTyping && (
            <div className="message-row ai">
              <div className="typing-bubble">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="chat-input">
          <button className="plus-btn">＋</button>

          <input
            type="text"
            placeholder="Ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button className="send-btn" onClick={sendMessage}>
            ➤
          </button>
        </div>
      </main>
    </div>
  )
}

export default App
