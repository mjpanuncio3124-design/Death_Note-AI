import React, { useState } from 'react';
import './LandingPage.css';

const LandingPage = ({ onStartChat }) => {
    const [showRules, setShowRules] = useState(false);

    const simpleRules = [
        { title: "CHOOSE A PERSONA", desc: "Pick L, Light, or Ryuk from the sidebar to start a specific investigation." },
        { title: "WATCH THE METERS", desc: "Your messages change their mood. If the meter reaches 100%, something happens." },
        { title: "CHAT & COMMANDS", desc: "Talk normally, or use special commands like /WRITE to use the Death Note." },
        { title: "RESETTING", desc: "Use 'Clear Case Files' to wipe the AI's memory and start a fresh conversation." }
    ];

    return (
        <div className="landing-root">
            <div className={`landing-content-overlay ${showRules ? 'blurred' : ''}`}>
                <div className="landing-action-zone">
                    <h1 className="landing-title">DEATHNOTE AI</h1>
                    <button className="start-chat-btn" onClick={onStartChat}>
                        Start Chat
                    </button>
                    <button className="rules-btn-minimal" onClick={() => setShowRules(true)}>
                        How to Use
                    </button>
                </div>
            </div>

            {showRules && (
                <div className="rules-modal-overlay" onClick={() => setShowRules(false)}>
                    <div className="rules-bubble" onClick={(e) => e.stopPropagation()}>
                        <button className="close-bubble" onClick={() => setShowRules(false)}>✕</button>
                        <div className="bubble-body">
                            <h2 className="rules-header">HOW TO PLAY</h2>
                            <div className="rules-list">
                                {simpleRules.map((rule, index) => (
                                    <div key={index} className="rule-row">
                                        <div className="rule-text">
                                            <strong>{rule.title}</strong>
                                            <p>{rule.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LandingPage;