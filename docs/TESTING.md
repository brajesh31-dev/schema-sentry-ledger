# Verification and deployment

Run npm test from the repository root with Node 20+. Eight native tests cover exact baseline issue positions and receipts; 8,400 independently defined value-class combinations across five fields including strict type and duplicate members; all 64 declared-header subsets; 64 correction subsets and exact undo restoration; 63 scenario/status/code filter combinations; ID uniqueness and selection; invalid structural data and filter rejection; and exact canonical, CSP and content-hash reference comparisons. No network or test package is needed for the model.

The source has readable multiline JavaScript. Run node --check on the model, adapter and both test files. Runtime application, SVG, CSS and catalogue references include a version query with the first twelve hex characters of their content SHA-256. The model test compares current actual file hashes against the HTML and application references. For a source edit compute leaf hashes for model, catalogue, style and illustration, update the application model import/catalogue fetch, then recompute application hash and update HTML. The custom 404 style link also holds the exact CSS hash. These cache identifiers are not cryptographic integrity protection.

The actual browser fixture uses an approved existing Chrome-family executable and pinned test-only playwright@1.62.1. In a permitted environment install with scripts disabled, no browser installer, set CHROMIUM_PATH to the existing executable and run npm run test:browser. The gate fails if the browser is missing; it does not download one.

The fixture serves the public static directory over loopback at /schema-sentry-ledger/ and an ephemeral port. Eight journeys cover widths 1280/768/390/320 and standard/reduced motion. They assert all seven exact mixed cell code locations and the quoted text quantity; actual global receipt and code totals; duplicate row filtering and selected row trace; independent status/code empty condition; correction reducing two duplicate findings; undo; keyboard Clear; type correction removing actual cell code; all five corrections and zero receipt; undo and reset; exact missing/extra drift headers, declared-absent cell without row finding, all drift corrections; clean states and disabled controls; and no document overflow. A separate malformed catalogue interception verifies Retry and a real HTTP 404. Unexpected page errors fail ordinary journeys. Local model/static and HTTP fixture checks are distinct from actual hosted browser execution; the recorded hosted verification is below.

Pinned Pages checks the model and actual browser before uploading only site. The downstream deployment job has necessary Pages and identity-token writes. Separate CodeQL scans JavaScript/TypeScript and Actions; workflow references use full commit hashes. No runtime package, backend, credential, license/release or registry operation is included.

Troubleshooting: use HTTP rather than file URLs. If Retry fails, inspect the local catalogue. If filters conflict, Clear filters restores all rows. Row-level clear does not mean header conforms. If a correction option is unavailable, it was already applied or the specimen has no authored repairs; use Undo or Reset. Never infer real data truth, safety or decision fitness from this toy receipt.


## Recorded hosted verification and live proof

The exact [source baseline 9ddd488](https://github.com/brajesh31-dev/schema-sentry-ledger/commit/9ddd4881e4d7cebc075f90f1659e8be217c58dab) passed [Pages run 52382640810](https://github.com/brajesh31-dev/schema-sentry-ledger/actions/runs/52382640810), with its model/static tests and actual hosted Chrome journeys, and [CodeQL run 52382640767](https://github.com/brajesh31-dev/schema-sentry-ledger/actions/runs/52382640767). The hosted browser fixture includes its loopback malformed-catalogue retry and actual fixture HTTP 404. Local source HTTP verification independently matched ten static paths, root alias, local custom 404 and seven content-versioned references. These are local/hosted fixture checks; independent comprehensive direct public route/asset byte auditing and public custom-404 byte verification remain deferred due to an environment access restriction. Neither is claimed as verified publicly.

The following actual visible public-interface interactions were independently observed:

| Action | Observed result |
|---|---|
| Default mixed specimen | 7 total issue entries, 6 of 8 flagged rows, 0 header entries |
| Filter Duplicate valid ID | 2 of 8 visible, Rows 05 and 06 both A-105; global seven unchanged |
| Clear filters; apply prescribed Row 04 label + condition correction | 5 total, 5 flagged rows, 1 of 5 authored corrections applied |
| Undo | 7 total, 6 flagged rows, 0 of 5 corrections applied |
| Choose Changed header / drift specimen | 5 total, 3 of 4 flagged rows, 2 header entries |
| Restore Condition column | 4 total, 3 flagged, 1 header entry |
| Remove unexpected fictional Shelf column | 3 total, 3 flagged, 0 header entries; no header drift shown |
| Choose clean specimen | 0 total, 0 of 4 flagged, 0 header entries |

The recorded security dashboard showed zero open CodeQL, malware, Dependabot and secret-scanning alerts. The repository was also observed with only main, zero open pull requests and issues, website, sixteen topics, Discussions and automatic deletion of merged branches. These are point-in-time configuration and alert observations, not guarantees that the software is comprehensively secure.

The repairs are explicitly pre-authored changes to invented fixtures; they neither determine a correct value for real records nor support a real-world decision. The challenge link remains a conceptual reference only, with no UN Data Commons, external or participant data, real government/operational records, personal information, entry, award or affiliation claim. No separate software reuse license, release or package registry is asserted. This evidence-only update leaves all runtime, catalogue, original vector artwork, tests, workflows and static asset references byte-identical.
