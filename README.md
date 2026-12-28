# Schema Sentry Ledger

![Original inspection proof slips with red correction marks](site/sentry.svg)

**An independent local data-quality proof bench for invented artifact records.** Inspect strict field and header conditions, read an exact issue-code ledger, filter rows, apply predefined fictional corrections and undo them. The illustration is original editorial artwork; the table is entirely invented. Nothing is uploaded or fetched from an external service.

A clean receipt means only that the displayed specimen meets this small authored contract. It does not establish the truth or completeness of the underlying data, actual quality, security, statistical reliability, policy suitability or fitness for a real decision.

## Start the specimen book

Node 20+ runs the native model tests without a third-party package. Serve the static site over ordinary HTTP.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the bundled local catalogue is fetched over HTTP. Runtime, style, illustration and catalogue references use content-derived version queries. No runtime library, account or external API is required.

## The authored contract

Five columns are expected: Artifact ID, Label, Kind, Quantity and Condition. Each is required when its column is declared. Types are strict; a string containing a digit is not silently converted to a number. Quantity must be an integer between 1 and 99, inclusive. ID uses the invented A- followed by three digits format. Kind and Condition are finite categorical values. Duplicate valid IDs are marked on every member of the repeated group.

Declared header errors are separate from per-row findings. A missing expected column creates one header issue rather than manufacturing a missing-value finding in every row. An unexpected declared column creates one header issue. Row-level status therefore does not mean the whole table conforms. Missing cells, explicit null, blank strings, wrong types, out-of-range integers and values outside enumerations are separate explanations.

## Three practice specimens

| Specimen | Total issue entries | Row/cell entries | Header entries | Flagged rows | No row-level issue |
|---|---:|---:|---:|---:|---:|
| Marked proof / mixed defects | 7 | 7 | 0 | 6 | 2 |
| Changed header / schema drift | 5 | 3 | 2 | 3 | 1 |
| Unmarked proof / clean specimen | 0 | 0 | 0 | 0 | 4 |

For the mixed specimen, Row 02 quantity is text "7"; Row 03 quantity is zero; Row 04 has a blank Label and a Condition outside the enum; Rows 05 and 06 share a valid synthetic ID; Row 07 has null Quantity. Rows 01 and 08 have no row issues. Seven issue entries occur across six flagged rows.

1. Choose Duplicate valid ID in the issue filter. Rows 05 and 06 remain visible; global counts stay unchanged.
2. Select Row 06 to see the duplicate group identified explicitly as Rows 05 and 06. Set row status to No row issue while keeping the Duplicate filter and observe the deliberate empty state.
3. Apply the pre-authored correction restoring Row 06's distinct ID A-106. Both duplicate findings disappear; the global total becomes five. Undo restores the prior table and duplicate findings. A correction is not inferred or guessed from data.
4. Clear filters, then apply the known Row 02 text-quantity correction. The displayed quoted string becomes a numeric value and the type mark disappears; the global total becomes six.
5. Apply the remaining invented corrections to obtain zero entries for the fixed exercise. Undo and Reset demonstrate reversibility. Reset restores the original named specimen and clears filters/history.
6. Switch to Changed header. Condition is not declared, Shelf is unexpected; there are three additional row errors. Restoring Condition removes one header entry; removing Shelf removes one more. These are predefined synthetic table changes, not advice to overwrite any real dataset.

## How the proof is computed

```text
fixed invented table + declared columns
                  |
  validate structural bounds / inspect headers
                  |
  strict per-cell checks + valid ID grouping
                  |
      row issues + separate header issues
         /              |              \
 global totals       row trace        cell marks
                        |
      independent row/code filter and selected row
                        |
      apply known fictional patch / undo / reset
```

The engine validates the original table and then recomputes all diagnostics from working state after each correction. There is no hidden score or quality percentage. The global totals represent occurrence counts, not severity. Every flagged cell has an explicit reason code and displayed value; the selected row receipt lists those same issue entries. The table uses native column and row semantics and actual computed flags rather than a static example screenshot.

This is an educational sandbox with only finite local specimen choices. No file uploads, arbitrary row text, new schema editor, automatic repair, real inventory, personal information, government records or decision-support system exists.

## Verified hosted source preview

The [live inspection ledger](https://brajesh31-dev.github.io/schema-sentry-ledger/) was verified at the exact [source baseline 9ddd488](https://github.com/brajesh31-dev/schema-sentry-ledger/commit/9ddd4881e4d7cebc075f90f1659e8be217c58dab). [Pages run 52382640810](https://github.com/brajesh31-dev/schema-sentry-ledger/actions/runs/52382640810) and [CodeQL run 52382640767](https://github.com/brajesh31-dev/schema-sentry-ledger/actions/runs/52382640767) passed. The hosted verification includes actual responsive browser journeys with the local fixture. The separately observed public interface was functional; independent comprehensive public HTTP byte and custom-404 auditing remains deferred due to an environment access restriction, not claimed as completed.

Actual visible interaction confirmed the default seven issue entries across six of eight flagged rows, zero header issues. The Duplicate valid ID filter showed only Rows 05 and 06, both A-105, while the global count remained seven. Clearing filters and applying the prescribed Row 04 label/condition correction gave five total, five flagged rows and one of five corrections applied. Undo restored seven issues, six flagged rows and zero corrections. In the drift scenario, five total/three flagged/two header entries changed to 4/3/1 after restoring Condition, then 3/3/0 after removing the unexpected Shelf column. The clean specimen showed zero entries, zero flagged out of four rows and zero header entries.

The recorded security review showed zero open CodeQL, malware, Dependabot and secret-scanning alerts. See [verification and deployment](docs/TESTING.md) for the exact source and scope. Passing this finite invented exercise and hosted checks does not establish real data quality or decision fitness.

## Inspiration and maintenance

The official [UN Tech Over Hackathon 2026 Challenge 2: Trust, QA and Fitness-for-Purpose](https://untechover-2026-b4d0e3.opensource.unicc.org/track2.html) identifies transparent data-quality assessment, including schema, range, missingness and duplicate topics. This independently authored classroom prototype takes only that broad concept. It uses no UN Data Commons, government/public measurements, APIs, participant work, competition entry, award, sponsorship or institutional affiliation. It does not claim to satisfy the full actual challenge.

- [Validation model and exact specimen receipts](docs/MODEL.md)
- [Original data and conceptual source provenance](docs/PROVENANCE.md)
- [Accessible native interaction](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No accounts, storage, telemetry, external computation, runtime package, uploads or personal data. Refresh resets the session. Source preview only; no separate reuse license, release or registry action.
