# ProofBench v3.0.0 verification

23 December 2026 · Internal readiness application · Content 2026.12.23-r3 · JSON schema 3

The release entry point is `web/index.html`. The separate single-file download is identical. For a reproducible check, compare the SHA-256 digest after extraction and after running `python3 build.py`.

```text
8c1bab2cf9ba6ae7348198b57e7ca44af4f940747fa387a9f2fdb761a2fe97ce  web/index.html
```

## Executed checks

Test data was fictional. Python Playwright drove Chromium 158.0.8127.0 and WebKit 26.5 on Linux. Node.js 24.24.0 ran deterministic tests. Chromium ran with its network offline for the file tests. WebKit tests monitored requests with local file navigation enabled. The app made no remote requests during these exercises. The nested path test used a temporary loopback HTTP server, loaded once and switched offline.

| Area | Result | Checks |
| --- | --- | --- |
| Setup and assessment | Passed | Fresh service and manufacturing projects, uncertain request, copyable question, Type I and II dates, optional Availability exercises, four-framework setup, six independent industry and reporting starts, ten-path example, boundaries, saved filters, exclusion reasons, priorities and manual outcomes. |
| Storage and migration | Passed | Simulated disabled storage, write failure, stale tabs and recovery through backup. Rejected invalid JSON, unsafe markup, duplicate IDs and broken links. V1 import and local copy preserved the original data and active v1 selection. Confirmed a pinned 22-exercise mixed project expanded to 36 only after opt-in. Confirmed the 88-exercise v2 project retained its history, shared work, evidence and runs. Adopting v3 retained its questions. Adding aerospace raised the count to 98. Preserved the v2 project and selector. |
| Risk and documents | Passed | Matrix, residual score, acceptance, review dates, policy generation, revision comparison, workflow approvals, periodic reviews, reload and invalid dates. |
| Evidence and shared work | Passed | Paused, recurring and one-time schedules, inclusive expiration date, overlapping periods, gaps, CSV and status filters. Applied independent decisions on the same record, then a method change that required new reviews. Reopened the inactive framework without losing previous work. |
| Exercises and sources | Passed | 148 unique exercises checked for fields and linked source editions. One fresh project and exact JSON round trip per combination. The 8,703 combinations include 511 without SOC 2 plus 512 sets of companion frameworks for each of 16 SOC 2 category choices. This is a software consistency check. |
| Rehearsals | Passed | 12 original and seven expanded engine groups. Checked rule revisions, timestamp ordering, missing data, calibration, recovery, interview evidence, deterministic sampling, corrective actions and retests. Preserved old results. A new local threshold requires separate reconsideration of each affected evidence use. |
| Registers | Passed | Versioned control decisions, linked changes, comparison limits, corrections, retest and technical review. Verified the inclusive limit using decimal inputs. |
| Exchange | Passed | Selected handoffs, conflicting updates, prior exports, invalid input, duplicates and independent pending uses for a single sensitive test reference. Tested the ProofBench layouts with fictional rows. |
| Walkthroughs | Passed | New samples on all six paths, gap follow-up, pending evidence, five independent reviews, revision changes, checked private CSV output, malformed steps and reload. |
| Reports and export | Passed | Download matched the preview. Private markers were absent from packet HTML and PDF. Checked sensitive evidence withholding, linked retests, inactive practices, aliases, optional fields, private backup and formula-guarded CSV. Checked single-framework isolation, withheld counts and cleared opt-ins when switching the selected framework. |
| Interface | Passed | Nine project views at 375, 760 and 1360 CSS pixels. Dark theme at phone width, including immediate button background switching. Long text at 320 pixels, simulated 200% zoom, keyboard focus, Escape, phone-sized corrective action and inspection of example screens. |
| Portability | Passed | Offline file launch, subdirectory hosting on a temporary loopback server, clipboard, downloads, imports and continued operation after switching offline. |

### Rehearsal examples

| Input | Observed result |
| --- | --- |
| Release 2.4.7 at 10:42 UTC on 12 May 2026 | Passing test 12 minutes before deployment. Approval 35 minutes late. Distinct author and reviewer labels. |
| Approval deleted, then entered as 10:35 | Insufficient evidence, then 7 minutes early. The independent review check stayed separate. |
| Equal instants represented with different offsets | Both strict-before rules reported exceptions. |
| Contractor departure | Identity provider on time at 1 hour. Repository 3 hours late at 27 hours. Missing VPN record gave insufficient evidence. |
| Release 2.4.8 on 19 May 2026 | Later passing sample retained alongside its linked original failure and corrective action. |

### Printed material

Chromium downloaded the generated HTML, compared it with the preview and rendered those files to 20 PDFs. Both paper dimensions, page text bounds, blank pages, privacy marker exclusion and long-text tails were checked. Sample pages were inspected visually.

| Fixture | Letter brief | A4 brief | Letter packet | A4 packet |
| --- | ---: | ---: | ---: | ---: |
| Mixed | 3 | 3 | 5 | 5 |
| Supplier only | 2 | 2 | 3 | 3 |
| All four frameworks | 3 | 3 | 8 | 8 |
| Ten paths | 3 | 3 | 12 | 11 |
| Long text | 3 | 3 | 6 | 5 |

## Decisions and limits

- One project groups one or more framework assessments. Fresh starts and restores use independent storage slots. Editing one copy does not synchronize another. A stale-copy check reduces accidental overwrites. Simultaneous writes are outside the supported workflow.
- Dates and recurrence checks use UTC. The customer, company and CPA choose dates. An optional next-review date becomes due when reached. Collection schedules advance from the previous due date. Other reviews require an explicit next date. No observation period is imposed.
- Counts are descriptive. The implementation, evidence, manual test and open findings remain separate. A manual test is self-reported. Structured thresholds are local settings. The defaults are illustrative. The app does not interpret arbitrary procedures or infer population-wide success.
- Exchange files use local templates. No connection to an external installation, direct third-party import or API test took place. The register checks used fictional measurements and applicability decisions. There was no physical laboratory trial, formal proficiency evaluation, real assessment, certification or practitioner sign-off.
- Full ISO text and the member-only illustrative report were outside the source review. Consult the source register. A professional must decide engagement suitability, actual criteria, sampling and evidence sufficiency.
- The print command’s target was tested with a substituted print function. Native dialogs, physical printers, installed Safari, iOS, Android, Firefox, assistive technology, a production server, large-project performance and prolonged browser retention were not tested. A phone viewport is a simulation. Formal accessibility and security assessments remain outside this test scope.
- Local history and names are editable outside the application. Only original documents and independent review can establish authenticity. Review every selected field before sharing.
