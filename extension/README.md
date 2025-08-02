# Immerse-AI Browser Extension

This directory contains the source code for the Immerse-AI browser extension.

## Prerequisites

- Node.js (v18 or later)
- npm

## Setup & Building

1.  **Install Dependencies:**
    Navigate to this directory in your terminal and run:
    ```bash
    npm install
    ```

2.  **Add Supabase Credentials:**
    Open the file `src/supabaseClient.js` and replace the placeholder values for `supabaseUrl` and `supabaseAnonKey` with the keys from your Supabase project.

3.  **Build the Extension:**
    -   To build the extension for development with auto-reloading on file changes:
        ```bash
        npm run dev
        ```
    -   To build the extension for production (minified and optimized):
        ```bash
        npm run build
        ```
    This will create a `dist` directory containing all the necessary files for the extension.

## Installation in Browser

1.  **Open your browser's extension page:**
    -   In Chrome, go to `chrome://extensions`.
    -   In Firefox, go to `about:addons`.

2.  **Enable Developer Mode:**
    Make sure the "Developer mode" toggle is switched on.

3.  **Load the Extension:**
    -   Click on the "Load unpacked" button.
    -   Select the `dist` directory that was created by the build process.

The Immerse-AI extension should now be installed and ready to use.
