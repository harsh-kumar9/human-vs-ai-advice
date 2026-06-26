# expert — rater interface

The expert-rater web app for *When AI Gives Advice*
([arXiv:2512.08937](https://arxiv.org/abs/2512.08937)). Professionals read
well-being advice-seeking posts and rate **four responses** per scenario — two
top human (Reddit) comments and two GPT-4o responses, shown blind and shuffled —
then compare them and answer follow-up questions.

Built with **Create React App** (React 18).

## Run locally

```bash
cp .env.example .env     # set REACT_APP_SUBMIT_ENDPOINT (see ../firebase-function)
npm install
npm start                # http://localhost:3000
```

The app builds and runs with the **empty placeholder** stimuli shipped here. To
show real scenarios, add a populated `src/data/study2_new.json` following
[`src/data/SCHEMA.md`](src/data/SCHEMA.md). **No real data is included** in this
repo.

## Stage flow

A linear stage machine in `src/App.js`:

```
captcha → instructions → consent → scenarioIntro → scenarioText →
responseIntro → responseRating1..4 → compareResponses → RLHFQuestions →
endOfScenario → AIQuestion → professionalExperience → thankYou → end
```

The `scenarioIntro … endOfScenario` block runs **twice** (one block per
randomly-selected scenario). Each data-collecting stage POSTs JSON to the
configured endpoint.

## Key files

| File                         | Role                                                     |
| ---------------------------- | -------------------------------------------------------- |
| `src/App.js`                 | Stage machine; loads stimuli; builds scenarios/responses  |
| `src/ResponseRating.js`      | Rates one response on shuffled criteria                   |
| `src/CompareResponses.js`    | Head-to-head comparison (primary + backup submit)         |
| `src/RLHFQuestions.js` · `AIQuestion.js` | Preference & AI-detection questions           |
| `src/ProfessionalExperience.js` | Rater background survey                                |
| `src/*Context.js`            | Worker/Hit/Post id contexts + survey state                |
| `src/config.js`              | Env-driven endpoints (no hardcoded URLs)                  |
| `src/data/SCHEMA.md`         | Stimuli format (the `study2_new.json` schema)             |

## Configuration

See [`.env.example`](.env.example). All values are `REACT_APP_*` and inlined into
the public bundle, so they must not contain secrets:
`REACT_APP_SUBMIT_ENDPOINT`, `REACT_APP_SUBMIT_BACKUP_ENDPOINT`,
`REACT_APP_COMPLETION_URL`.

## Extending with an LLM

Hand [`../docs/LLM_CONTEXT.md`](../docs/LLM_CONTEXT.md) to any LLM or AI coding
agent for a full explanation of the architecture and recipes for common changes.
