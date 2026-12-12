# Nova — Groq Chatbot

A lightweight ChatGPT-style web app. The Groq API key is read by the Node.js server and is never sent to the browser.

## Run locally

1. Install Node.js 18 or newer.
2. Open this folder in a terminal.
3. Install packages:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env`.
5. Open `.env` and add your Groq key:

   ```env
   GROQ_API_KEY=your_real_key
   PORT=3000
   GROQ_MODEL=llama-3.3-70b-versatile
   ```

6. Start the app:

   ```bash
   npm start
   ```

7. Open `http://localhost:3000`.

## Publish online

Deploy this project to a Node.js hosting service (for example, Render, Railway, or a VPS):

- Build command: `npm install`
- Start command: `npm start`
- Add `GROQ_API_KEY` in the host's Environment Variables / Secrets settings.
- Optionally add `GROQ_MODEL` and `PORT` if your host requires them.
- Do **not** upload your real `.env` file or put the API key in `public/app.js`.

The host must support a persistent Node.js web service. A static-only host cannot run `server.js`.

## Notes

- Chat history is stored in the visitor's browser using localStorage.
- The server sends only the latest 20 conversation messages to Groq.
- Change the model using the `GROQ_MODEL` environment variable. Check Groq's current model list if a model is retired or unavailable.
