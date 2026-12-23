# Rehearse the audit

Use **Rehearse** to walk through actual examples or practice with the fictional project. Start with the records that someone else could inspect. A rehearsal reports only the checks shown for that event. It cannot establish compliance, source authenticity, reviewer independence or population completeness.

The industrial cybersecurity path includes a restoration exercise. Aerospace includes an instrument calibration check. All paths support interviews. For the six industry and reporting paths, **Overview → Walkthroughs** also follows a single sample through five decisions. Only a structured rehearsal runs automatic checks.

## Try a release

1. In the fictional project, open **Rehearse → Events → Release 2.4.7**. The deployment occurred at 10:42 UTC. Approval at 11:17 was 35 minutes late. Inspect the three individual results.
2. Open **Runs** and inspect the original snapshot. **Findings** links the approval exception to a later release and its follow-up. That later result leaves the original exception visible.
3. In **Rules → Release approval**, try a minimum approval lead of 8 minutes. Enter a fictional source and reviewer. Save the revision.
4. Revisit **Release 2.4.8**. Its seven-minute approval lead now misses the target by a minute. Record a new run and compare the two snapshots. Rule changes apply across the project to subsequent runs of that exercise, including runs on earlier events. Reconsider earlier evidence against the new threshold for each affected practice. A fresh decision updates one use at a time. To restore an older setting, save it as another revision.

## Choose the right test

The active project paths and categories determine which exercises and practices appear. The default settings are illustrative. Compare your requirements, dates, assigned systems and actual procedures before using a result. A linked procedure supplies context. ProofBench evaluates only the structured settings below.

| Exercise | Illustrative rule | Local setting |
| --- | --- | --- |
| Release approval | Passing test and approval strictly precede deployment. Author and approver labels differ. Verify their identities separately. | Two lead times of 0–10,080 whole minutes. Zero still requires an earlier instant. |
| Contractor departure | Identity provider, repository and VPN removals each occur within 24 hours. The exercise assumes all three systems were assigned. | 1–720 whole hours. The final instant counts. Earlier removal needs a chronology check. |
| Service restoration | Service becomes usable within 240 minutes of interruption. Reconcile restored data to a trusted source separately. | 1–43,200 whole minutes. The final instant counts. |
| Instrument calibration | Identify the instrument and compare the measurement’s UTC date to the inclusive calibration window. Review range and uncertainty separately. | 0–3,650 whole days remaining on the certificate. |
| Mock interview | Choose a practice and a question about routine work, change, exceptions, authorization or sampling. Ask for a dated example. | Reviewer judgment. Record the role, answer and basis to mark an account supported or contradicted. Leave it unclear when records are missing. |

## Build the population and draw a sample

Use **Add event** for individual entries. **Import events** accepts the release and departure CSV template where those exercises are available. Check dates and totals against the source register. Timestamps require `Z` or a numeric UTC offset. Only release test and approval times accept `HH:MM` on the deployment’s UTC date. Use full timestamps across midnight. Leave unavailable times blank.

In **Sampling**, select an exercise, method and count from 1 to 500. The preview includes dated events inside the inclusive UTC review window. A Type I project includes events through its as-of date for context. Check open period boundaries before drawing conclusions.

- **Spread across the ordered list** picks the middle entry of each equal segment after sorting by time, then ID.
- **Most recent first** reverses that order.
- **Prior exceptions and evidence gaps first** gives priority to events that had any such recorded result on an active practice. Newest entries come first within each group.

To cover more of the population, limit the selection to events without current runs. The selection stops at the eligible count. Document why you chose it and what the sample leaves out. Saved selections retain the IDs and timestamps as selected. These deterministic methods give no statistical assurance.

## Record a result and follow up

Open an event, choose the practice and enter a reviewer label. Link evidence or provide a traceable source reference. **Record run** saves the event snapshot and creates a separate finding for each exception or evidence gap. **Add to population** and **Save selection** alone do not complete a test.

Sample coverage counts each eligible event with a current run once, regardless of its outcome. Changing the event, practice revision, scope, applicable rule or linked evidence can remove a run from current coverage. Expired linked evidence also requires review. The history remains available.

In **Findings**, document the owner, due date, cause, immediate correction, preventive action and follow-up test. Choose a different, later event for the same exercise and practice. Record the retest. To close the finding, its latest retest must use current inputs and meet the original check. Other failed checks create their own findings. A follow-up outside the review window cannot add to that period’s coverage. An undated original cannot establish chronology. Obtain its date and record a new run before making time comparisons.

**Private data** stays in the local project and complete backup, including rule sources, sample rationales and interview responses. Use role labels and avoid unnecessary personal details. Treat backups as sensitive. Review each generated report before sharing. Local history and reviewer labels are self-reported and editable outside the app by anyone with access to project files.
