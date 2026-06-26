# When AI Gives Advice

Experimental interface and supporting code for:

> **When AI Gives Advice: Evaluating AI and Human Responses to Online
> Advice-Seeking for Well-Being**
> Harsh Kumar, Jasmine Chahal, Yinuo Zhao, Zeling Zhang, Annika Wei, Louis Tay,
> Ashton Anderson — **CHI 2026**
> 📄 [arXiv:2512.08937](https://arxiv.org/abs/2512.08937)

LLMs increasingly give private, on-demand advice at scale, but how good is it?
This project runs an **expert-rater study** in which professionals compare
top-voted human (Reddit) advice with LLM-generated advice on well-being posts,
rating each on effectiveness, warmth, willingness to seek advice again, and more.
The paper finds LLM advice ranked significantly higher overall, that GPT-4o beat
GPT-5 on most metrics, and that human advice can be lightly polished to compete
with AI.

> [!IMPORTANT]
> **No study data is shared in this repository.** The rater interface reads its
> stimuli from `expert/src/data/study2_new.json`, which in the study contained
> scraped Reddit posts and comments. That file ships here as an **empty
> placeholder**; the expected format is documented in
> [`expert/src/data/SCHEMA.md`](expert/src/data/SCHEMA.md). Supply your own data
> to run a live session. This repo is shared to document and open-source the
> *apparatus*, not the data.

## Repository structure

```
human-vs-ai-advice/
├── expert/             # Expert-rater web interface (Create React App)
│   ├── src/            #   stages, components, contexts, config
│   └── src/data/       #   stimuli schema + empty placeholder (no real data)
├── firebase-function/  # Firebase Cloud Function that stores submissions
├── data/               # Python parser: raw submissions -> tidy CSV
├── docs/
│   └── LLM_CONTEXT.md  # 👈 single-file brief to hand to any LLM/agent
├── CONTRIBUTORS.md     # the people who built this
├── LICENSE             # Apache-2.0
└── README.md
```

## How it fits together

1. **`expert/`** — a single-page study app. A rater progresses through a fixed
   sequence of stages (CAPTCHA → instructions → consent → two scenarios, each
   with four response ratings + a comparison + RLHF-style questions → an
   AI-detection question → a professional-background survey → thank-you). Each
   step POSTs its data to a configurable endpoint.
2. **`firebase-function/`** — a minimal Cloud Function (`submitData`) that writes
   those POSTed payloads to Firestore. Point the app's
   `REACT_APP_SUBMIT_ENDPOINT` at it.
3. **`data/data_parser.py`** — turns exported submissions into a tidy CSV for
   analysis (you bring your own exported data).

## Quick start

```bash
# 1) Run the data-collection backend (optional but needed for live submits)
cd firebase-function/functions
npm install
npm run serve            # Firebase emulator, e.g. http://localhost:5001/...

# 2) Run the rater interface
cd ../../expert
cp .env.example .env     # set REACT_APP_SUBMIT_ENDPOINT to your function URL
npm install
npm start                # http://localhost:3000
```

The app builds and runs with the empty placeholder stimuli; to see real
scenarios, drop a populated `study2_new.json` into `expert/src/data/` following
[the schema](expert/src/data/SCHEMA.md).

## Configuration

All deployment-specific values are environment variables — there are **no
secrets in the code**. See [`expert/.env.example`](expert/.env.example):
`REACT_APP_SUBMIT_ENDPOINT`, `REACT_APP_SUBMIT_BACKUP_ENDPOINT`, and
`REACT_APP_COMPLETION_URL` (a Prolific/MTurk completion redirect).

## Working with an LLM or AI agent on this code

**[`docs/LLM_CONTEXT.md`](docs/LLM_CONTEXT.md)** is a self-contained brief you can
paste into ChatGPT / Claude — or point a coding agent at — that explains the
stage flow, every component, the data each stage records, the stimuli schema,
and recipes for common changes (new rating criteria, new response conditions,
new datastore). Start there.

## Contributors

This interface and analysis code were built by a team. **Jasmine Chahal**,
**Yinuo Zhao**, and **Zeling Zhang** made substantial contributions to the
codebase, and their work is gratefully acknowledged. See
[`CONTRIBUTORS.md`](CONTRIBUTORS.md) for details.

## Citation

```bibtex
@inproceedings{kumar2026advice,
  title     = {When AI Gives Advice: Evaluating AI and Human Responses to Online
               Advice-Seeking for Well-Being},
  author    = {Kumar, Harsh and Chahal, Jasmine and Zhao, Yinuo and
               Zhang, Zeling and Wei, Annika and Tay, Louis and Anderson, Ashton},
  booktitle = {Proceedings of the 2026 CHI Conference on Human Factors in
               Computing Systems (CHI '26)},
  year      = {2026}
}
```

## License

Released under the [Apache License 2.0](LICENSE).
