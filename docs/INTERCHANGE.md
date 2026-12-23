# Data interchange and operating assumptions

For actions and test references, see [Exchange](EXCHANGE.md). For private register exports, see [Registers](REGISTERS.md). The following preparation rules apply to customer requirements and events.

## CSV preparation

Use UTF-8 with a header, comma separators and ISO calendar dates in YYYY-MM-DD form. Keep the columns in the given order. Double-quote fields containing commas or line breaks and double embedded quotation marks. Import 1–500 rows at a time, up to 1 MB. Blank fields still require their delimiters. Preview all rows before committing. Existing IDs and duplicates within a file are rejected. CSV adds entries. It cannot replace existing entries or carry a full project history.

### Buyer requirements

Use **Scope → Import CSV** or **Assess → Import CSV**. [requirements.csv](../templates/requirements.csv) is a working example. Replace its fictional row before using it for a customer.

| Column | Meaning |
| --- | --- |
| `id` | Required unique neutral short code. Use letters, digits, underscores or hyphens. The app prefixes it with `REQ-`. Use at most 70 characters for consistency with manual entry. |
| `requirement` | Buyer’s question or obligation, up to 2,000 characters for CSV |
| `source` | Order, questionnaire, contract or revision, up to 800 characters |
| `rule` | Acceptance rule the buyer and team will check, up to 12,000 characters |
| `owner` | Optional self-reported role or name, up to 800 characters |
| `due` | Optional action due date |

Choose the framework on manual entry or in the CSV dialog. The initial choice is quality when active, otherwise the first selected path. Each import targets one framework. They remain buyer terms. The packet uses numbered aliases for these IDs until the buyer text option is selected.

### Event population

Use **Rehearse → Import events**. Start with [events.csv](../templates/events.csv) or inspect [the fictional rows](../examples/FICTIONAL-events.csv). Use the latter in a fresh practice project. The built-in example already contains those event IDs. Adding rows never records a result automatically.

| Column | Meaning |
| --- | --- |
| `id` | Unique code of 1–80 letters, digits, underscores or hyphens, beginning with a letter or digit |
| `type` | `release` or `departure`. Release needs a SOC 2, quality or ISMS practice. Departure needs SOC 2 or the ISMS path. Enter other exercises individually. |
| `name` | Event label or release number |
| `at` | Deployment or departure timestamp |
| `tested`, `passed` | Release test timestamp and `Pass`, `Fail` or `Unknown` |
| `approved` | Release approval timestamp |
| `author`, `approver` | Release author and reviewer labels. Missing identity prevents confirming independence. |
| `idp`, `repo`, `vpn` | Departure removal timestamps for each assigned system |
| `ref` | Private event source reference. A saved run requires a source or inventory record. |

Leave inapplicable columns and missing timestamps blank. Prefer full timestamps such as `2026-05-12T10:42Z` or `2026-05-12T06:42-04:00`. Release test and approval also accept HH:MM on the deployment’s UTC date. Enter a full timestamp for overnight events. UTC determines period membership. The fictional rules use strict precedence for both test and approval and an inclusive 24-hour removal deadline. Removal before the departure timestamp calls for investigation. Identity labels are normalized for comparison. Confirm actual identities independently.

## Backup schema 3

The UTF-8 JSON envelope contains `format` equal to `ProofBench`, `schema` equal to 3 and one `project`. Use the application to edit and restore. The current reader accepts up to 12 MB and pins application and content versions. Browser quotas can be much smaller. Keep a backup before any upgrade. Schema 1 backups from v1.0.0 with content 2026.12.23 open as new copies with the original catalog pinned. Schema 2 backups from v2.0.0 can carry the original catalog or 2026.12.23-r2. Copies retain their pinned guidance. The new release uses 2026.12.23-r3. Unrecognized editions are rejected. Review and accept expansion in Scope. V3 storage uses `proofbench.v3.` and `pb.v3.current`. Prior project slots and their selectors remain separate.

- `registers.controls` holds applicability revisions with linked decision snapshots. `registers.studies` contains site comparisons with rounds, corrections and reviews.
- `cases` holds current walkthroughs with five observations each, practice and evidence revisions, follow-up and ownership. Earlier revisions are retained in history. The walkthrough CSV includes the current steps for active paths.
- `exchange` stores handoff batches, returned updates and imported test metadata. An exported action can be reconciled only against a copy that contains its matching snapshot. Evidence references imported from tests require human review.

- `boundaries` stores owner, scope text and target for each framework. `savedFilters` holds reusable matching rules. `activities` stores shared methods and linked practice IDs. The individual practice, use and run records retain the independent conclusions.
- `collections` stores dates, interval days, paused state, linked practices and occurrence history. Evidence `expires` is an optional inclusive validity date. Rule-specific uses may reference a structured rehearsal rule via `ruleId`. A change to that rule flags older uses for review.
- Risk assessments are nested on risk records. `policies` and `procedures` hold revisions. `documentReviews` contains workflow decisions. `simulator` stores local thresholds and sample plans. Prior runs retain their original rule and event inputs.

- Project ID and browser storage slot are separate. Restoration preserves IDs, prior history and demo status while creating an independent local copy. The local slot suffix identifies copies on the Projects screen. Changes are not merged.
- A practice is a starter exercise or a user-entered buyer obligation. The active path determines visibility. The prior practice, revision and dated history record preserve edits. A procedure document has its own immutable revision ID and review status. A draft never changes the implementation answer. Explicitly applying a reviewed revision changes the current method and rule, resets the manual result and flags earlier evidence uses.
- One evidence record can have multiple uses. Each practice–record pair has its own decision, reviewer, rationale, dates and captured evidence, practice and scope revisions. Editing a decision saves its previous value. Changes to those revisions mark the use for reconsideration. The reviewer checks the underlying content. A sufficient record may demonstrate an exception.
- Each run saves its event inputs, rule results, revisions and source links. Findings refer to a run and rule. Linked retests retain the original finding. A later failure needs follow-up of its own. Prior recorded closures remain historical. Rehearsals apply the structured settings in effect at run time. Free-text edits cannot execute a rule.
- Supporting records retain a related practice ID. Test reports also store the equipment ID. The date check includes the last valid day. A blank calibration end date produces an evidence gap. Use a new equipment entry for a new calibration interval when a historical test depends on the old interval.
- The plan CSV is an internal export. Fields are quoted and spreadsheet-like leading formulas are prefixed with an apostrophe. Import cells as text when preserving codes or dates. Neither the CSV nor printed HTML can restore a project.

Data is plain text and self-reported. Validation catches malformed input, unsupported editions, invalid dates, duplicates and broken links. It cannot establish authorship or guarantee authenticity. The app never opens an imported URL, executes a buyer rule or retrieves an evidence file.
