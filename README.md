# Kosh — Personal Finance Tracker

Kosh is a simple personal-finance tracker. Create an account, record income and expenses, review your balance, search transactions, and view spending summaries by category. Insights are calculated from the transactions you enter; Kosh does not connect to banks, provide investment advice, or execute trades.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and a MongoDB instance, local or hosted.

1. Configure the API in a terminal:

   ```bash
   cd backend
   npm ci
   cp -n .env.example .env
   ```

   Update `MONGO_URI` if your database is not at the local default, and replace `JWT_SECRET` with a long random value.
   Set `GEMINI_API` to your Gemini API key to enable AI-generated spending insights. The insights page sends category and monthly totals (not transaction descriptions) to Gemini only when you choose to generate insights.

2. Start the API:

   ```bash
   cd backend
   npm run dev
   ```

   The API listens on `http://localhost:5000`. `GET /api/health` is its health check.

3. In another terminal, start the frontend:

   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

   Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the local API. For a deployed frontend, set `VITE_API_URL` to the API base URL including `/api`, and set the API's `FRONTEND_URL` to the deployed frontend origin.

MongoDB stores user accounts and transactions. Passwords are hashed, and transaction endpoints require a JWT bearer token. The Gemini key is read only by the backend and is never exposed to the browser. When you select **Generate insights**, Kosh sends Gemini aggregated category/month totals from your 100 most recent transactions, not descriptions.

Run backend unit tests with `cd backend && npm test`.

## Features

- Account registration and login
- Dashboard totals and recent transactions
- Add income and expense transactions
- Search and filter transaction history
- Edit or delete transactions
- Spending-by-category summary and simple observations
- Optional Gemini-generated spending observations and general budgeting ideas

The app currently provides a simple financial record, not investment tracking, market data, trading, or professional financial advice.

## Technology

- Frontend: React, Vite, Tailwind CSS, Axios
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt
