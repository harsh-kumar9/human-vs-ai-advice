// -----------------------------------------------------------------------------
// Centralized runtime configuration
// -----------------------------------------------------------------------------
// Deployment-specific values are read from environment variables at build time.
// Create React App inlines any variable prefixed with `REACT_APP_` into the
// bundle, so do NOT put secrets here. See `.env.example` for the full list.
// -----------------------------------------------------------------------------

const config = {
  // Endpoint that receives experiment payloads (the Firebase Cloud Function in
  // /firebase-function, or any HTTP endpoint that accepts a JSON POST).
  submitEndpoint:
    process.env.REACT_APP_SUBMIT_ENDPOINT ||
    "http://localhost:5001/your-project/us-central1/submitData",

  // Optional secondary endpoint used as a backup for one critical write.
  submitBackupEndpoint: process.env.REACT_APP_SUBMIT_BACKUP_ENDPOINT || "",

  // Where participants are redirected after finishing (e.g. a Prolific/MTurk
  // completion URL). Leave empty to stay on the in-app "Thank You" page.
  completionRedirectUrl: process.env.REACT_APP_COMPLETION_URL || "",
};

export default config;
