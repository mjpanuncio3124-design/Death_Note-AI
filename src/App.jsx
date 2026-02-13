import { useState, useRef, useEffect } from 'react'
import LandingPage from './LandingPage'
import './App.css'
import { chatWithGemini, initializeGemini } from './services/gemini'
import personaText from './persona.txt?raw'

function App() {
  const [input, setInput] = useState('')
  const [showLanding, setShowLanding] = useState(true)
  const [currentPersona, setCurrentPersona] = useState('L LAWLIET')
  const [gameScore, setGameScore] = useState(0)
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'YOU DID NOT ARRIVE HERE WITHOUT A REASON. WHAT IS IT?' },
  ])
  const [isTyping, setIsTyping] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const bottomRef = useRef(null)

  const rules = [
    "THE HUMAN WHOSE NAME IS WRITTEN IN THIS NOTE SHALL DIE.",
    "THIS NOTE SHALL NOT TAKE EFFECT UNLESS THE WRITER HAS THE PERSON'S FACE IN THEIR MIND.",
    "THE HUMAN WHO USES THIS NOTE CAN NEITHER GO TO HEAVEN NOR HELL.",
    "IF THE CAUSE OF DEATH IS WRITTEN WITHIN 40 SECONDS, IT WILL HAPPEN."
  ];

  useEffect(() => {
    const instructions = personaText.split(`[${currentPersona.split(' ')[0]}]`)[1]?.split('[')[0]?.trim() || "";
    initializeGemini(instructions);
  }, [currentPersona])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const switchPersona = (name) => {
    setCurrentPersona(name);
    setMessages([{ role: 'ai', text: `CONNECTION ESTABLISHED WITH ${name}...` }]);
    setGameScore(name === 'RYUK' ? 50 : 0);
  };

  async function sendMessage() {
    if (!input.trim()) return;
    const userText = input;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsTyping(true);

    try {
      const rawResponse = await chatWithGemini(userText);
      const scoreMatch = rawResponse.match(/\{\{SCORE:\s*(\d+)\}\}/);
      let cleanText = rawResponse;
      if (scoreMatch) {
        setGameScore(parseInt(scoreMatch[1], 10));
        cleanText = rawResponse.replace(scoreMatch[0], '').trim();
      }
      setMessages(prev => [...prev, { role: 'ai', text: cleanText.toUpperCase() }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "SYSTEM ERROR.", isError: true }]);
    } finally { setIsTyping(false); }
  }

  if (showLanding) return <LandingPage onStartChat={() => setShowLanding(false)} />;

  return (
    <div className={`app-root ${sidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>

      <div className="rules-ticker">
        <div className="ticker-content">
          {rules.map((rule, i) => <span key={i}>{rule} &nbsp; • &nbsp; </span>)}
        </div>
      </div>

      <aside className="app-sidebar">
        <div className="sidebar-inner">
          <div className="sidebar-top-section">
            <div className="sidebar-nav">
              <span className="icon">⚙</span>
              <span className="icon close-btn" onClick={() => setSidebarOpen(false)}>✕</span>
            </div>

            <span className="brand-logo">DeathNoteAI</span>

            <div className="status-card">
              <p className="tiny-label">ACTIVE CASE</p>
              <h1 className="persona-title">{currentPersona}</h1>
            </div>

            <div className="meter-box">
              <div className="meter-info">
                <span>
                  {currentPersona === 'L LAWLIET' ? 'L Lawliet (Suspicion level)' :
                    currentPersona === 'LIGHT' ? 'Light Yagami (Loyalty Level)' :
                      'Ryuk (Amusement Level)'}
                </span>
                <span>{gameScore}%</span>
              </div>
              <div className="meter-track">
                <div
                  className={`meter-fill ${currentPersona === 'L LAWLIET' ? 'l-blue' : currentPersona === 'RYUK' ? 'ryuk-purple' : 'kira-red'}`}
                  style={{ width: `${gameScore}%`, minWidth: gameScore > 0 ? '2px' : '0px' }}
                ></div>
              </div>
            </div>

            <div className="action-list">
              <button className="shred-btn" onClick={() => setMessages([])}>CLEAR CASE FILES</button>
              <p className="list-heading">SELECT PERSONA</p>
              {['L LAWLIET', 'LIGHT', 'RYUK'].map(p => (
                <button
                  key={p}
                  className={`persona-btn ${currentPersona === p ? 'active' : ''}`}
                  onClick={() => switchPersona(p)}
                >
                  {p === 'L LAWLIET' ? 'L Lawliet' : p === 'LIGHT' ? 'Light Yagami' : 'Ryuk'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <main className="chat-arena">
        <header className="arena-header">
          {!sidebarOpen && <button className="open-sidebar" onClick={() => setSidebarOpen(true)}>☰</button>}
          <h2 className="header-title">INVESTIGATION LOG</h2>
        </header>

        <section className="log-container">
          <div className="log-spacer"></div>
          {messages.map((msg, i) => (
            <div key={i} className={`msg-row ${msg.role}`}>
              <div className="msg-bubble">
                <p className="bubble-tag">{msg.role === 'ai' ? currentPersona : 'SUSPECT'}</p>
                <p className="bubble-content">{msg.text}</p>
              </div>
            </div>
          ))}
          {isTyping && <div className="typing-msg">ANALYZING EVIDENCE...</div>}
          <div ref={bottomRef} />
        </section>

        <footer className="input-zone">
          <div className="input-bar">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="PROVIDE EVIDENCE OR USE /WRITE [NAME]..."
            />
            <button className="send-btn" onClick={sendMessage}>➤</button>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App