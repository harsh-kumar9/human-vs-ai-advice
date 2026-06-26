# firebase-function — data-collection backend

A minimal [Firebase Cloud Function](https://firebase.google.com/docs/functions)
that receives experiment payloads from the rater interface and stores them in
Firestore. It is intentionally small — a starting point, not a hardened service.

## Endpoint

`submitData` (HTTPS, `functions/index.js`):
- Accepts `POST` with a JSON body (CORS enabled for browser requests).
- Appends the body to the Firestore **`experiment_data`** collection.
- Returns `{ message: "Data stored successfully" }` on success.

It uses the Firebase Admin SDK with the project's **default credentials**, so
there are no keys in the code. The target project is named in `.firebaserc`.

## Run locally

```bash
cd functions
npm install
npm run serve        # starts the Firebase emulator
```

The emulator prints a local function URL (e.g.
`http://localhost:5001/<project>/us-central1/submitData`). Put that in the
rater app's `REACT_APP_SUBMIT_ENDPOINT`.

## Deploy

```bash
# from firebase-function/
firebase use <your-project-id>     # or edit .firebaserc
firebase deploy --only functions
```

Use the deployed function URL as `REACT_APP_SUBMIT_ENDPOINT` in the app's build
environment. For a real study, add request validation, authentication, and
rate limiting before collecting data.
