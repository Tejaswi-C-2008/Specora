# Specora – local working model

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Open a terminal in this project folder.
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Start the backend in terminal 1:
   ```bash
   npm run dev:server
   ```
4. Start the frontend in terminal 2:
   ```bash
   npm run dev:client
   ```
5. Open http://localhost:5173 in your browser.

The app runs in offline fallback mode without an API key. For Gemini-powered analysis, copy `server/.env.example` to `server/.env`, add your own `GEMINI_API_KEY`, then restart the backend. Never share or commit `server/.env`.

## Production build
```bash

npm run build
npm start
```
The backend serves the built frontend from `client/dist` when that folder exists.
