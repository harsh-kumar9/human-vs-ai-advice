# data — analysis tooling

`data_parser.py` turns exported experiment submissions into a tidy CSV for
analysis. **No data is included** in this repository; supply your own export.

## Usage

```bash
python data_parser.py <input.json> --output parsed.csv
```

(See the script's `argparse` setup for the exact flags it accepts.)

## What it does

- Reads exported submission records (the JSON written by the
  [`firebase-function`](../firebase-function) backend).
- Groups rows by `workerId` and reports any missing required fields per worker
  (a data-quality check).
- Flattens nested values (lists joined, dicts JSON-encoded) and writes one tidy
  CSV row per record.

The script uses only the Python standard library (`json`, `csv`, `argparse`,
`os`, `datetime`) and contains no credentials or hardcoded paths.
