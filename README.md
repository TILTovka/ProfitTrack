# ProfitTrack Pro

A professional reporting application for models, built with Electron and React.

## How to Build (.exe)

1.  **Install Node.js**: Ensure you have Node.js installed on your computer.
2.  **Install Dependencies**: Open a terminal in this folder and run:
    ```bash
    npm install
    ```
3.  **Build the App**:
    ```bash
    npm run dist
    ```
    This will create a `dist` (release) folder containing your `.exe` file.

## Auto-Updates

To enable auto-updates via GitHub:

1.  Create a public repository on GitHub.
2.  Update the `repository` field in `package.json` with your GitHub URL (e.g., `your-username/profit-track-repo`).
3.  Set the `GH_TOKEN` environment variable when building your release:
    ```bash
    GH_TOKEN=your_token_here npm run dist
    ```
4.  Upload the contents of the `release` folder to a new GitHub Release.

## Development

To run the app in development mode:

```bash
npm run dev   # Starts Vite server
npm start     # Starts Electron (in a separate terminal)
```