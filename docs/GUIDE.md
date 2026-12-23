# ProofBench v3.0.0 user guide

**Start with one customer request.** Keep the original evidence in your company’s repository. ProofBench stores references, descriptions, decisions and history in this browser.

## Your first assessment

1. Choose the closest starting point. Name the service, product, organization or laboratory. Enter the request and deadline. Choose all relevant frameworks and any additional SOC 2 categories. Review the proposed scope and count before creating the assessment. **Projects** brings you back to start fresh or open a saved copy.
2. In **Scope**, capture the customer’s wording and due date. For SOC 2, distinguish an as-of date for Type I from the review period for Type II. If you’re unsure, copy the clarification question and check it before contacting the customer. ProofBench sends nothing. Review the system outline and unanswered questions with a CPA.
3. In **Assess**, answer one question about what actually happens. Use **Unknown** when you need to investigate. Explain any **Not applicable** answer. Compare the suggested rule with your procedure. Add buyer terms separately, including their source and revision. A drafted procedure still needs human review and proof of use.
4. In **Action plan**, assign the next concrete step, owner and due date. Identify dependencies and allow time to collect records. Set the next review separately. Check due reviews when you reopen the project.
5. In **Evidence**, enter the record once. Link it to each practice it informs. Inspect the original, then record the reviewer’s decision, reasons and dates for each use. Revisit a decision when the scope, rule or record changes. **History** preserves prior values.

## Work across frameworks

Open **Scope → Framework boundaries**. Identify the lead, work in scope and target review date for each framework. The shared customer deadline stays separate. Keep separate projects if different customers require different disclosure boundaries. Removing a framework or category hides its exercises. You can restore the earlier work by selecting it again.

Each **Overview** progress bar opens the matching questions. Answered questions include exclusions. Implementation, sufficient evidence and manual test counts each use the applicable questions as their denominator. Resolve missing data and failed results separately. Use **Assess → Filters** to select a framework, category, owner or deadline. **Saved views** stores those choices in the project. A saved view runs the filter again when you open it.

Under **Overview → Shared practices**, select a suggested overlap or create your own. Describe one method, assign an owner, set a frequency and select practices from two or more frameworks. Check each acceptance rule. **Reuse evidence** creates pending reviews only where a link is missing. Updating a method, frequency or linked set resets affected manual tests and flags evidence for review. An overlap suggestion cannot establish that two obligations are equivalent.

For a working example, import [FICTIONAL-four-frameworks.json](../examples/FICTIONAL-four-frameworks.json). Look for **Check DMM calibration**. The same meter certificate could inform both production and laboratory work. Check the conditions, range and uncertainty needed for each decision before relying on it. The example does not supply an actual certificate.

## Follow one sample from start to finish

Choose **Industry & reporting → Try all 10 paths** on the start screen. In **Overview → Walkthroughs**, open the example bracket. Check the drawing revision, outside process, measured characteristic, disposition and release in sequence. A gap in disposition calls for follow-up even when the dimension was within tolerance.

1. Start a walkthrough for any active [industry or reporting path](SECTORS.md). Enter a neutral label, sample date and owner. Use fictional records for practice. Keep restricted information out of every field and file.
2. Use **Unknown** until you have checked a step. For **Observed**, add an observation and a current evidence reference. Check that the dated record covers this sample. For **Gap**, describe the problem and record a next action and due date.
3. Save. Open each pending evidence use. Review the original record, its scope and the relevant acceptance rule. A single record can support several decisions. Each use needs its own review.
4. Use **Review again** to record changes. A change to scope, a linked practice or evidence may require a recheck. History retains earlier values. **Reviewed** covers only the sample and its five observations. Answers and tests still need their own decisions. **Walkthrough CSV** contains private notes.

Under **Overview → Registers**, compare the effect of an outsourced activity on an applicability decision or trace an outlying site result through correction and retest. The [register guide](REGISTERS.md) explains when these tools appear and which decisions require human review.

For external work tracked separately, open **Exchange**. Export only the actions you intend to hand off. Keep a backup after export. On return, resolve conflicts field by field. A completed BenchBoss task still needs a follow-up test. Arrowhead test references start Sensitive, with pending evidence uses. See the [CSV guide](EXCHANGE.md) for templates and mapping instructions.

## Manage risks, documents and evidence

Use **Risks & docs** to assess the exposure before and after controls. Assign treatment, record the decision and set a review date. The document register lets you generate a policy, compare versions and request a human decision. See the [risk and document guide](ASSURANCE.md).

Use **Evidence → Schedule** to set an owner, next date and interval in days. Zero means once. At collection, choose an unexpired inventory record for this occurrence. A recurring date advances from the scheduled date. Follow up on missed intervals separately. The app shows reminders when open. It sends no messages.

A **Valid through** date includes the last day. After expiry, a linked decision needs reconsideration. A review date is a reminder. Under **Coverage**, open a status to inspect matching practices. A changed or expired use takes precedence, then an insufficient use, then a pending one. The SOC 2 Type II display counts distinct calendar days covered by current sufficient reviews inside the selected window. Reconcile gaps to actual events and the expected frequency.

## Try the fictional Summit Signal project

Choose **Try a fictional example**. Start with **EV-247** in Evidence. The log is sufficient to judge release timing, even though approval was late. It is insufficient to prove who authorized the shipment. Each use answers a different question.

| Where to look | What to check |
| --- | --- |
| Rehearse → Events → Release 2.4.7 | On 12 May 2026 the test passed at 10:30 UTC. Deployment occurred at 10:42. The independent approval at 11:17 was 35 minutes late. |
| Rehearse → Findings | Open the closed approval finding. Compare its original result with release 2.4.8, approved seven minutes before deployment. |
| Rehearse → Events → Contractor departure | The identity provider took one hour. Repository removal took 27 hours, three hours beyond the fictional deadline. VPN timing is unknown. A disabled account today cannot establish when access ended. |
| Evidence → supporting records | Follow test report TR-0512 to meter DMM-04. The 12 May test falls within 7 January 2026 through 6 January 2027. Verify the meter serial, range and uncertainty against the original certificate. |

## Record a correction and verify it

In **Rehearse**, choose or add an event. Check its source, time zone and the procedure revision in effect. Leave missing times blank. The default thresholds are fictional. In **Rules**, confirm or revise the structured checks. A revision flags earlier results and affected evidence uses. See the [rehearsal guide](SIMULATOR.md) for release, departure, restoration, calibration, interview and sampling exercises.

Choose **Record run** to save a dated snapshot. Under **Findings**, enter the cause, immediate correction, preventive action, owner, deadline and follow-up test. Choose **Save action**. Under **Retest this finding**, select a different, later event or add one. Choose **Record retest**. Review a successful retest before closing the finding. Editing the original event cannot show that a later action worked.

Check the event list against its source. Zero events could mean an incomplete list. A successful sample supports only that sample. Discuss missing intervals and exceptions with the reviewer.

## Share only what the reviewer needs

In **Reports → Review packet**, choose **Frameworks in this packet** for a combined project. Select one framework or the full scope. Switching frameworks clears optional fields and permissions for sensitive records. Check fields, evidence and runs again. A single-framework export omits shared practice details and project population tables. It retains the project ID, customer deadline, scope revision, project-wide scope question count and omission counts. A shared record or free-text field can mention other work. Check its wording or withhold it. Walkthrough observations, register detail and exchange history stay private. The SOC 3 exercises produce internal working material only.

Review the preview for identifying text, open findings and withheld counts. Withholding evidence also removes its dependent results. Recheck your selection after edits. Download the packet HTML or use **Print / Save PDF** with Letter or A4. Disable browser headers and footers to avoid printing a local path.

Keep the **Management brief**, full **Project backup JSON**, document downloads and all CSV exports private. Packet selections do not redact them. The backup contains full history and sensitive references. It excludes external documents.

## Keep your work recoverable

To copy a v1 or v2 project, keep the original, export its JSON and use **Import project** in v3. Review the pinned exercises first. To expand them in the copy, use **Scope → Review additions → Adopt expanded content**. Add any additional paths under **Edit request & dates**. Existing answers remain, new questions start Unknown and earlier evidence needs review. Use one tab per project. Submit edited forms and look for **Saved locally**. If saving fails, download a private backup before closing the tab or changing projects. Restore through **Projects → Import project**, inspect the preview and verify the new copy. Browser data can be cleared or lost. Names are self-reported and local history can be altered.

Use **Help** for the workflow and **Sources & limits** to check editions and coverage. The app cannot authenticate signatures, issue a certificate or provide an independent opinion.
