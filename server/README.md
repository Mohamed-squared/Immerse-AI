# Immerse-AI Server

This is the backend for the Immerse-AI browser extension.

## Prerequisites

- Node.js (v18 or later)
- npm

## Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Create Environment File:**
    Copy the `.env.example` file to a new file named `.env`.
    ```bash
    cp .env.example .env
    ```

3.  **Configure Environment Variables:**
    Open the `.env` file and fill in the required values:
    - `SUPABASE_URL`: Your Supabase project URL.
    - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (found in API settings).
    - `GOOGLE_AI_API_KEY`: Your API key for the Google Gemini service.
    - `PORT`: The port the server should run on (defaults to 3001).

## Running the Server

-   **Development Mode (with auto-reloading):**
    ```bash
    npm run dev
    ```

-   **Production Mode:**
    ```bash
    npm start
    ```

The server will be running at `http://localhost:3001`.
