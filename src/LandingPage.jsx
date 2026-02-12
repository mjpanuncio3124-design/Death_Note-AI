import React from 'react';
import './LandingPage.css';

const LandingPage = ({ onStartChat }) => {
    return (
        <div className="landing-root">
            <div className="landing-content-overlay">
                <div className="landing-action-zone">
                    <h1 className="landing-title">DEATHNOTE AI</h1>
                    <button className="start-chat-btn" onClick={onStartChat}>
                        Start Chat
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;