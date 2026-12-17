# Fastest Bulk IBAN Validator

Entry for the Make Fun bounty **Fastest Bulk IBAN Checksum Validator in Node**.

- Bounty slug: `u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9`
- Reward: $2
- Deadline: 21 December 2026, 11:00 WIB
- Submission ID: `01a283c2-5a50-7140-bab4-e6584b7c77ae` (stage: checked)

## What it does

`main.ts` validates IBAN checksums in bulk, one IBAN per line, reading
`/input/<id>.in` and writing one verdict line per input line to
`/output/<id>.out`, per the bounty spec.

Implementation: a single pass over the input `Buffer`, a byte-classification
table, a mod-97 transition table, and a preallocated output buffer — no
per-line string allocation in the hot path.

Local results recorded during the build:

- Kit examples and brief examples: identical output
- Fuzz: 500,000 lines vs a naive reference implementation, 100% identical
- Benchmark: 1,000,000 lines / 27.4 MB, best 447 ms, median 453 ms including
  startup (naive reference best 4,496 ms, roughly 10x slower)

## How to run

Requires Node 22 (TypeScript type stripping):

```sh
node main.ts
```

The program reads the input files the grader places under `/input/` and
writes the corresponding verdicts under `/output/`.
