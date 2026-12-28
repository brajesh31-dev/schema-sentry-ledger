# Exact bounded validation model

Schema Sentry Ledger uses a small, independently invented table with declared columns and row objects. Columns are finite identifiers, unique and bounded. A row may omit a declared field or contain an explicit null, string, number or Boolean. Unbounded rows, object-valued cells, nonfinite values, or row keys not in declared headers fail the local structure check. This is a fixture validation boundary, not a parser for arbitrary CSV, databases, JSON schemas or real-world records.

## Expected contract

| Expected field | Required | Type / rule |
|---|---|---|
| id | yes | String in exact invented A- and three decimal digits format; valid IDs unique |
| label | yes | Nonblank string |
| kind | yes | String from tile, card, spool, sample |
| quantity | yes | Integer numeric value from 1 through 99 inclusive |
| condition | yes | String from ready, hold |

Required is evaluated before other field checks. Missing property, explicit null and whitespace-only string are required-value findings. A nonnull nonblank value of the wrong type is a type finding; in particular "7" remains a string and is not coerced. Noninteger numeric quantities have type issue; integer values outside the closed range have range issue. Unknown ID format is format; unknown valid string category is enum. A boolean is not an accepted numeric quantity or string. Each cell has at most one such field issue. This is deliberate diagnostic precedence, not a universal data validation standard.

First inspect declared headers: all expected fields absent from the declared header set produce one missing-column entry each; every declared name outside expected set produces one unexpected-column entry. Skip cell validation for an undeclared expected column. Its table cells show Declared column absent but are not marked with additional row codes. Unexpected columns are shown in the ledger but their values have no contract checks. A missing value within a declared expected column is a distinct required code. Header drift is not hidden by row filters.

For duplicate detection, group only valid exact ID strings among rows when id is declared. Every member of a repeated group receives duplicate on its ID cell; invalid format, type and missing IDs do not enter the group. Case, whitespace and formatting are not repaired or normalized. Distinct ID assignments resolve group findings only because the authored fixture changes the actual value.

## Receipt arithmetic and filters

A row issue entry has row index, expected column, and code. Each schema entry has column and a schema code. Counts are the number of entries with that code; total equals row entries plus header entries. Flagged rows count unique rows containing at least one row issue. Clear rows are rows with no row issues, regardless of header drift. A row with two defects contributes two entries and one flagged row. No percentage, severity ranking, quality score or real acceptance criterion is derived.

Filters select row status (all, flagged, clear) and row code (all or one of six field/duplicate codes). Both constraints apply together, using the unfiltered report. Schema issues remain visible separately and are not selectable row codes. Global cells/row/header metrics do not change with filters. The selected row is preserved while visible; otherwise select first visible or null. When no rows qualify, display an empty message, hide stale selected details and retain global receipts.

## Independently invented examples

Mixed proof contains eight rows. The exact seven entries are:

| Row | Column | Code |
|---|---|---|
| 02 | quantity | type |
| 03 | quantity | range |
| 04 | label | required |
| 04 | condition | enum |
| 05 | id | duplicate |
| 06 | id | duplicate |
| 07 | quantity | required |

There are no header issues, six flagged rows and two without row issues. The duplicate group is A-105. If Row 06 is corrected to A-106, both duplicate flags disappear and the total changes 7→5, flagged rows 6→4. If Row 02 instead changes from string "7" to number 7, one type issue disappears and count becomes 6, flagged rows 5. These corrections do not infer correct data; fixture values were independently specified.

Drift proof contains four rows and declared condition column is missing while shelf is extra. These produce two header entries. Its three row entries are Row 02 kind enum, Row 03 quantity range, Row 04 ID format. One row has no row issue even though the header contract is broken. Restoring Condition produces one fewer header entry, removing Shelf produces another; the row issues stay three. The clean specimen has four valid rows, declared expected fields and no issues.

Known corrections are pre-authored for each exact scenario. Each patch either replaces a small list of named expected cells with bounded contract-valid values, restores one absent expected column with one provided value per row, or removes one declared unexpected column. It creates new table objects rather than modifying the source fixture, and cannot be applied twice in the same state. A correction is not a general transformation or recommendation to overwrite real records. Undo restores both table and applied patch list from the previous snapshot. Reset clones original practice state and clears filters. The number of corrections is bounded by the fixed five per flawed specimen.

## Independent testing

The model suite defines expected value classes independently, including valid, null, absent, blank, mismatched type, format and enum, and explicit numeric boundary cases. It enumerates 7×5×5×8×6 = 8,400 combinations for the five columns with a second reference row. It verifies first-row issue locations, repeated-group behavior for both rows, and exact totals. All 64 declared subsets of six columns are checked against independently generated missing/extra headers and no multiplied cell findings. All 32 correction subsets for each of two flawed specimens (64 total) are tested against independently specified per-patch deltas and undo restoration. All 63 scenario/status/code combinations are checked using expected row issue arrays rather than filtering the model's own report. Additional tests check exact baseline positions, invalid structure and state, source hash references and canonical URL.

The model intentionally omits other schema constructs, optional fields, transformations, dates, foreign keys, statistical anomalies, consent, provenance of measurements, uncertainty, semantic correctness and fitness for real decisions. Zero findings in this exercise proves only conformity to its finite invented rules.
