# LLM context: how this codebase works

> **Purpose of this file.** Paste it into an LLM (ChatGPT, Claude, etc.) — or
> point an AI coding agent at it — before asking for changes. It is a compact,
> accurate map of the repository: the rater interface, its stage flow, the
> backend, the analysis script, the data each step records, and recipes for
> common changes. Written to be understood by a model with no prior knowledge of
> the project.

---

## 1. What this repository is

This repo contains the **expert-rater interface and supporting code** for:

> **When AI Gives Advice: Evaluating AI and Human Responses to Online
> Advice-Seeking for Well-Being.** Harsh Kumar, Jasmine Chahal, Yinuo Zhao,
> Zeling Zhang, Annika Wei, Louis Tay, Ashton Anderson. CHI 2026.
> [arXiv:2512.08937](https://arxiv.org/abs/2512.08937)

Professionals (experts) compare top-voted **human** (Reddit) advice with
**LLM-generated** advice on well-being posts and rate each response on several
criteria. The app collects those ratings; a Cloud Function stores them; a Python
script tidies them for analysis.

**No participant data or real stimuli are included** — see §6.

## 2. Repository layout

```
human-vs-ai-advice/
├── expert/             # Create React App rater interface
│   ├── src/            # App.js (stage machine) + one component per stage
│   │   ├── *Context.js # React contexts: Worker/Hit/Post IDs + Survey answers
│   │   ├── config.js   # env-driven endpoints
│   │   └── data/       # stimuli SCHEMA.md + JSON Schema + empty placeholder
│   └── public/
├── firebase-function/  # Firebase Cloud Function `submitData` -> Firestore
│   └── functions/index.js
├── data/data_parser.py # exported submissions -> tidy CSV
└── docs/LLM_CONTEXT.md # this file
```

## 3. The rater interface (`expert/`)

A single-page **Create React App** (React 18) styled with CSS + FontAwesome. The
whole study is a **linear stage machine** in `src/App.js`:

```
captcha → instructions → consent → scenarioIntro → scenarioText →
responseIntro → responseRating1..4 → compareResponses → RLHFQuestions →
endOfScenario → AIQuestion → professionalExperience → thankYou → end
```

`App.js` holds `currentStage` and advances through the `stages` array via
`handleNextStage()`. The block from `scenarioIntro` to `endOfScenario` runs
**twice** — once per scenario (`scenarioIndex` 0 then 1).

### 3.1 Scenarios and responses

On mount, `App.js` reads `src/data/study2_new.json` (`{ posts: [...] }`), shuffles
the posts, and selects **two distinct** posts. Each post becomes a scenario via
`formatScenario()`:

- `text` ← `post.body`, `title` ← `post.title`
- `responses` ← shuffled array of **four** items, each
  `{ text, response_id, response_comment_type }`, drawn from the post's four
  `comments`: `interv1_best_human`, `interv2_best_human` (human) and
  `interv1_gpt4o`, `interv2_gpt4o` (LLM).

The rater therefore scores four responses per scenario (two human, two GPT-4o),
blind to their source, then compares them.

### 3.2 Stage components (`src/*.js`)

| Stage              | Component                | Records / does                                        |
| ------------------ | ------------------------ | ----------------------------------------------------- |
| captcha            | `Captcha.js`             | bot check                                             |
| instructions       | `Instructions.js`        | task instructions                                     |
| consent            | `ConsentForm.js`         | consent                                               |
| scenarioIntro/Text | `ScenarioIntro/ScenarioText.js` | shows the post title + body                     |
| responseIntro      | `ResponseIntro.js`       | rating instructions                                   |
| responseRating1..4 | `ResponseRating.js`      | rates one response on shuffled criteria; POSTs result |
| compareResponses   | `CompareResponses.js`    | head-to-head comparison; POSTs (with backup endpoint) |
| RLHFQuestions      | `RLHFQuestions.js`       | preference / RLHF-style questions                     |
| endOfScenario      | `EndOfScenario.js`       | divider between the two scenarios                     |
| AIQuestion         | `AIQuestion.js`          | which responses were AI-written (across both scenarios)|
| professionalExperience | `ProfessionalExperience.js` | background survey                              |
| thankYou / end     | `ThankYou.js` / `End.js` | final submit + completion redirect                    |

`AdviceInput.js` is a shared input used where raters write free-text.

### 3.3 State (contexts)

- `WorkerIDContext`, `HitIDContext`, `PostIDContext` — recruitment-platform and
  item identifiers parsed from the URL (Prolific/MTurk).
- `SurveyContext` — accumulates the rater's answers across stages.

### 3.4 Data submission & config

Every data-writing stage POSTs JSON via `axios`/`fetch` to
**`config.submitEndpoint`** (`src/config.js`, from `REACT_APP_SUBMIT_ENDPOINT`).
`CompareResponses` also writes to `config.submitBackupEndpoint`. After the final
stage the app redirects to `config.completionRedirectUrl` if set. **No endpoint
or key is hardcoded** — all three come from the environment.

## 4. Backend (`firebase-function/`)

`functions/index.js` exports one HTTPS function, `submitData`: it accepts a POST,
enables CORS, and appends `req.body` to the Firestore `experiment_data`
collection. It uses the Firebase Admin SDK with the project's default
credentials (no keys in code). `.firebaserc` names the Firebase project. Run it
locally with the Firebase emulator (`npm run serve`) and set the app's
`REACT_APP_SUBMIT_ENDPOINT` to the emulator URL.

## 5. Analysis (`data/data_parser.py`)

A standalone Python script (stdlib only: `json`, `csv`, `argparse`) that reads
exported submission records, checks for missing required fields per worker, and
flattens them into a tidy CSV. It contains no credentials and assumes you supply
your own exported data.

## 6. Data policy (important)

This repository **ships no real data**. Specifically:

- `expert/src/data/study2_new.json` is an **empty placeholder** (`{ "posts": [] }`)
  so the app builds. The real file held scraped Reddit posts/comments and is not
  redistributed. Its structure is documented in `expert/src/data/SCHEMA.md` and
  `study2_new.schema.json`.
- All other study CSV/JSON files and the local `db.json` were removed and are
  git-ignored.

To run a live session, place a populated `study2_new.json` matching the schema in
`expert/src/data/`.

## 7. How to make common changes (recipes)

**Run locally.** Start the Cloud Function emulator (`firebase-function/functions`,
`npm install && npm run serve`), then the app (`expert`, `cp .env.example .env`,
`npm install && npm start`).

**Add or reorder a stage.** Edit the `stages` array and the matching
`currentStage === '...'` render block in `App.js`, and add a component.

**Change rating criteria.** Edit the criteria list used by `ResponseRating.js`
(criteria are shuffled per worker via `shuffledCriteria` in `App.js`).

**Change the response conditions (e.g. add a model).** Update the `comments` keys
in your `study2_new.json` (and the schema) and extend `formatScenario()` in
`App.js` to emit an extra `responses` entry; add a `responseRating5` stage.

**Point data somewhere else.** Set `REACT_APP_SUBMIT_ENDPOINT` to any endpoint
that accepts a JSON POST, or edit `firebase-function/functions/index.js` to write
to a different store.

## 8. Conventions and gotchas

- The two-scenario loop is driven by `scenarioIndex`; the stage list is traversed
  twice before continuing to `AIQuestion`.
- Stimuli (`study2_new.json`) are **data**, not committed; the placeholder is
  empty, so with the shipped repo the app renders no scenarios until you add data.
- All endpoints are environment variables (`src/config.js`); never hardcode URLs
  or keys back into components.
- The Firebase function uses default credentials — deploy under your own Firebase
  project (`.firebaserc`).
