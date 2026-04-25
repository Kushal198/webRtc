import React, { useState, useCallback } from "react";

const LobbyScreen = () => {
    const [email, setEmail] = useState<string>('');
    const [room, setRoom] = useState<string>('');

    const handleSubmitForm = useCallback((e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log({room, email})
    },[room, email])

    
    return (
        <div className="lobby-container">
            <div className="lobby-card">
                <h1 className="lobby-title">Join a Room</h1>
                <p className="lobby-subtitle">Enter your email and room code to continue.</p>

                <form onSubmit={handleSubmitForm} className="lobby-form">
                    <div className="lobby-field">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="lobby-field">
                        <label htmlFor="room">Room Number</label>
                        <input
                            type="text"
                            id="room"
                            placeholder="e.g. 101"
                            value={room}
                            onChange={(e) => setRoom(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="lobby-button">Join Room</button>
                </form>
            </div>
        </div>
    )
}

export default LobbyScreen;