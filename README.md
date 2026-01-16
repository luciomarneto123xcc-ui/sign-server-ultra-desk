# UltraDesk - Remote Desktop Solution

UltraDesk is a secure, low-latency remote desktop application built with Electron, React, and WebRTC.

## Project Structure

- `/`: Electron Application (Frontend + Main Process)
- `/signaling-server`: Node.js signaling server for WebRTC handshakes.

## How to Deploy Signaling Server (Render.com)

1. Connect this repo to Render.
2. Choose **Web Service**.
3. Set **Root Directory** to `signaling-server`.
4. Build Command: `npm install`.
5. Start Command: `npm start`.

## How to Run Electron App (Local)

1. `npm install`
2. `npm run dev`

## How to Build Executables

1. `npm run dist`
