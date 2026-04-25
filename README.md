# WebRTC Video Calling App

Real-time 1:1 video calling project built with a monolith-style workspace:

- `client`: React + TypeScript + Vite
- `server`: Express + TypeScript + Socket.IO signaling

## Features

- Join a room from the lobby
- Automatic call setup when participants are present
- WebRTC peer connection with offer/answer + renegotiation
- Audio and video toggle controls
- End call flow with media cleanup
- Meet-style room UI (main remote stage + local self preview)

## Tech Stack

- Frontend: React, TypeScript, TanStack Router
- Realtime signaling: Socket.IO
- Media transport: WebRTC (`RTCPeerConnection`)
- Backend: Node.js, Express, TypeScript

## Project Structure

- `client/` - React app and WebRTC UI
- `server/` - Express + Socket.IO signaling server

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start client and server together:

```bash
npm run dev
```

3. Open the app:

- Client: `http://localhost:5173`
- Server: `http://localhost:4000`

## How to Test Locally

1. Open the app in two separate browser windows (or two devices).
2. Join the same room from both users.
3. Allow camera/microphone permissions.
4. Verify:
   - both local and remote video are visible
   - mic/camera toggle works
   - end call stops media and resets room state
