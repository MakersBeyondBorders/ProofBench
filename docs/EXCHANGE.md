# Exchange actions and test references

Use **Exchange** for a private, manual CSV handoff. These are ProofBench layouts for mapping work between tools. No account connection, direct transfer, API compatibility or native import in another product is assumed. Map columns only where your organization has approved the transfer.

Keep the files and backups private. Confirm that even the identifiers, task descriptions and source references are permitted in this environment. Leave controlled data, patient information, credentials, raw reports and original documents in their approved systems.

## Try the fictional project

1. Choose **Try a fictional example → Exchange → Choose actions**. Search for `release`, select the production release action and inspect its owner and due date. Save the handoff and download the CSV. Download a fresh backup to retain the comparison values.
2. In a local spreadsheet, preserve the ID columns as text. Set the status to `Done` and change the owner. Save as UTF-8 CSV. To exercise a conflict, also change that owner in **Assess → Edit action** before reviewing the return.
3. In **Exchange → Review returns**, inspect each difference. Select a decision and confirm. Check the private handoff history. An accepted task update leaves implementation, evidence reviews, open findings and test results unchanged. Verify the follow-up separately.
4. Download the Arrowhead template from the fictional project, or use [the fictional test](../templates/arrowhead.csv). Choose **Review tests**. Check the test, select two applicable practices and confirm. Under **Evidence**, inspect the one sensitive record and two pending uses. Decide each separately after inspecting the original.

## File rules

Use UTF-8 CSV with the exact header, in order, up to 500 data rows and 1 MB per file. Quote commas, quotes and line breaks. Double embedded quotes. Outer whitespace is trimmed. Keep IDs and dates as text. Use `FICTIONAL` only for a demo project and `PRIVATE` only for real work. Never relabel training data as real. Check each file before importing. A malformed row rejects the file before applying any changes. Preview does not edit the project.

## BenchBoss task handoff

The [sample layout](../templates/benchboss.csv) illustrates the columns. Its example IDs cannot update a live project. Always start from **Choose actions** in the project that will receive the return. Only the checked rows leave the application. Search preserves earlier selections, including checked items outside the current search.

| Column | What to return |
| --- | --- |
| `material` | Original project label |
| `project_id` | Original project ID |
| `handoff_id` | Original handoff ID |
| `action_id` | Original practice ID. One row per action. |
| `task` | Next action, required, up to 12,000 characters |
| `owner` | Role or name, up to 800 characters. A returned blank can clear an assignment. |
| `due` | YYYY-MM-DD or blank to remove an existing date |
| `status` | `Open`, `In progress`, `Blocked` or `Done` |

An export stores a dated local snapshot. **Private handoff history** lets you download that original again. Keep a backup made after export. A different project, or an earlier backup lacking the snapshot, cannot reconcile the return. A newer handoff supersedes the older one only for the actions it includes. A changed practice revision or assessment scope requires exporting again. Previously applied rows, superseded rows and ineligible actions cannot be reapplied. A file may contain skipped rows. Reimport those later if still current.

ProofBench compares the exported snapshot, your current values and the return field by field. A local change survives when the return matches the snapshot. If the same field changed in both places to different values, explicitly choose which value to keep. Skip a row to leave it untouched. The status is tracked with the exchanged task in the handoff history. A changed action description starts a new status at Open. Spreadsheet-like prefixes are escaped on export. Check the action and owner after a round trip.

## Arrowhead test references

The real-project template contains only the header. Enter one test per row. All columns are required.

| Column | Value |
| --- | --- |
| `material` | Use the material label displayed on Exchange. |
| `test_id` | Stable code, 1–80 letters, numbers, hyphens or underscores. Start with a letter or number. |
| `performed_at` | Actual test time with zone, such as `2026-05-12T10:30:00Z` or `2026-05-12T06:30-04:00`. Future times are rejected. |
| `method`, `revision` | Method identifier and revision in force at the test |
| `instrument`, `serial_or_lot` | Equipment identity and unit or lot tested |
| `result` | `Pass`, `Fail` or `Inconclusive` |
| `reference` | Short approved locator for the original test record |
| `owner` | Responsible role or name |

Descriptive fields accept up to 800 characters each. Test IDs are unique within a project, ignoring case. A repeated ID in a file rejects the file. An ID already in the project is shown separately and skipped. Reconcile revisions against the original in Evidence.

All checked tests receive the same checked practice links. For different sets of links, import separate groups. The evidence date is the UTC date of the test. Collection uses the current UTC date. Each reference receives a new local ID and starts Sensitive, excluded from the review packet by default. Test details are retained privately in the record and handoff history. The app never fetches the source. A reported pass or failure cannot decide evidence sufficiency or change a manual test result.

