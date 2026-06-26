# Stimuli data schema (`study2_new.json`)

**No study data is shipped in this repository.** The committed `study2_new.json`
is an **empty placeholder** (`{ "posts": [] }`) so the app builds and runs. To
use the interface you supply your own file at this path with the structure
below. The real file used in the paper contained scraped Reddit posts and is not
redistributed here.

## Structure

The interface (`expert/src/App.js`) imports `study2_new.json` and, per session,
picks two random `posts`. For each post it shows the title + body as a scenario
and asks the rater to evaluate **four responses** — two human comments and two
LLM (GPT-4o) comments — in shuffled order.

```jsonc
{
  "posts": [
    {
      "id": "string",          // unique id for the post
      "title": "string",       // advice-seeking post title (shown to the rater)
      "body": "string",        // post body (the scenario text)
      "comments": {
        "interv1_best_human": "string", // top human Reddit comment, variant 1
        "interv2_best_human": "string", // human comment, variant 2
        "interv1_gpt4o":      "string", // GPT-4o response, variant 1
        "interv2_gpt4o":      "string"  // GPT-4o response, variant 2
      }
    }
  ]
}
```

At runtime each post is transformed into a scenario whose four `responses` are
`{ text, response_id, response_comment_type }`, where `response_comment_type` is
one of the four `comments` keys above. A machine-readable JSON Schema is in
[`study2_new.schema.json`](./study2_new.schema.json).

## Notes

- Provide at least **2** posts (the app selects two distinct scenarios).
- The four `comments` keys are required for every post; the app reads them by
  name.
- To change the response conditions (e.g. add a third model), update both the
  `comments` keys here and `formatScenario()` in `App.js`.
