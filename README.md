# Fastest CSV Dedupe Sprint in Node

[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/firehorse20/fastest-csv-dedupe-node/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/firehorse20/fastest-csv-dedupe-node/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

Bounty: https://make.fun/c/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96

An entry for the make.fun "Fastest CSV Dedupe Sprint in Node" bounty. `main.ts` writes the judged entry text to `/output/entry.txt`: a short Node program `main.mjs` that reads a CSV file from `/input/<id>.in` and writes the deduplicated CSV to `/output/<id>.out` — the header printed once unchanged, exact duplicate data rows removed keeping the first occurrence in original order, rows compared as whole lines, a single trailing empty line ignored, and every output line ending with a newline.

## How it works

One pass over the raw bytes, no CSV parsing and no UTF-8 decoding:

- `Buffer.indexOf(10)` finds each line; a trailing CR is dropped so CRLF and LF rows compare alike.
- Each data row becomes a byte-exact `latin1` string key in a `Set`. Because rows compare as whole lines, quoted commas, escaped quotes and Unicode bytes need no special handling — identical bytes are identical keys, different bytes are different keys. One `Set.add` per row doubles as the lookup: the set grows only when the row is new.
- The header is written once and is never used as a dedupe key, so a data row equal to the header still counts as a first occurrence.
- Kept rows are copied once, byte for byte, into a single preallocated output buffer (the output can never exceed the input by more than one byte), each followed by `\n`. A single trailing empty line is ignored; empty lines elsewhere are ordinary rows and are deduplicated like any other.

Locally the entry program was checked against an independent reference on 325 cases (hand-written edge cases plus randomized fuzzing: empty files, CRLF, trailing blank lines, quoted commas, Unicode, long rows) with no mismatches, and benchmarked against a naive `split('\n')` + `Set` version on 18.7 MB / 500k-row and 16.9 MB / 200k-row inputs, where it matched or beat the naive version.

## Run it

```
node main.ts
```

This writes `/output/entry.txt` (or `$MAKEFUN_OUTPUT_DIR/entry.txt` when set). Save that text as `main.mjs`, place a CSV file in `/input`, and run `node main.mjs` to write the deduplicated CSV to `/output`.

## License

MIT — see `LICENSE`.
