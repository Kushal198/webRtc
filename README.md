# Monolith Boilerplate (Client + Server)

Simple starter template with separate folders:

- `client`: React + TypeScript + Vite
- `server`: Express + TypeScript

## Project Structure

- `client/`
- `server/`

## Getting Started

1. Install dependencies from root:

```bash
npm install
```

2. Run both apps in development mode:

```bash
npm run dev
```

- Client: `http://localhost:5173`
- Server: `http://localhost:4000`

The client calls `GET /api/health` on the server and displays the response.
