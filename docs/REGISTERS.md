# Applicability and laboratory registers

Open **Overview → Registers** in a project with information security management, laboratory competence or both. The register for each path appears while that path is in scope. Reselecting the path restores the register. Changing scope requires a fresh look at earlier decisions.

## Record your Statement of Applicability

1. Choose **Statement of Applicability → Add control**. Use a unique control reference, your own description and a source with its edition or revision. Compare your risk treatment work with the full applicable reference set, including controls you defined locally.
2. Choose **Include**, **Exclude** or **Undecided**. Explain your reasoning. Record implementation separately. For an exclusion, use **Outside scope** and explain how you reached the decision. An undecided item stays open.
3. Identify the risk, treatment or other obligation behind the decision. You can link a risk from **Risks & docs** and a current inventory reference from **Evidence**. Explain what a supplier performs and which responsibilities you keep. If everything happens internally, record that explicitly.
4. Save the revision. **Record review** stores a reviewer, decision, note and future review date. A reviewer can request changes. A completed review confirms only the recorded applicability decision. It leaves assessment answers, evidence sufficiency and risk acceptance unchanged.
5. Use **New revision** for changes or a follow-up review. The detail view compares the current and previous fields. Earlier revisions keep their original decisions. A changed scope, linked risk assessment, risk decision, revised evidence record or expired reference prompts reconsideration. Check external supplier terms and other changes yourself.

For example, a hosting provider may operate backup storage while your staff must restore data and reconcile the result. Document who can request a restore, which records show it worked and what happens when the provider changes.

The register starts with your entries. It does not include a licensed control catalog or check completeness. Confirm control selection, exclusions and supplier obligations with a qualified practitioner.

## Compare measurements across sites

Use **Site comparisons → New comparison** only if your documented plan allows a common assigned value and an inclusive absolute limit for all participating sites. Review the item, method, revision, units, assigned value, uncertainties, conditions and decision rule with a technical reviewer before entering results. Keep the source report separately.

1. Enter a unique comparison reference, the item and quantity, common method and unit, owner, plan reference and maximum absolute difference. Record the observation date and source for that round.
2. Use one site label and one decimal result per line. Include 2–40 distinct sites. Use a decimal point, up to 12 whole digits and nine fractional digits. The app does no unit conversion.
3. Inspect each displayed difference before saving. The app compares the absolute difference between each result and the assigned value with the stated limit using fixed-point decimal arithmetic.
4. When a site falls outside the limit, investigate the cause and effects on prior work. Save the correction, preventive step, verification plan, responsible person and retest deadline. **Record retest** requires a later observation date and a distinct record reference. The same sites, unit, method and limit appear again. Enter the assigned value for the new round. A further exception requires another action.
5. Once all results are within the limit, a technical reviewer can record closure and the basis for it. Review the source results and follow-up evidence first. Original rounds and actions remain visible. A scope change prompts a new closure review.

For a fictional 5.000 V signal and a maximum absolute difference of 0.010 V, try these readings.

```text
Assembly | 5.005
Calibration | 5.018
Reference bench | 4.990
```

The differences are 0.005 V, 0.018 V and 0.010 V. Calibration exceeds the limit. Reference bench lies exactly at the inclusive boundary. In a later round, a reading of 5.007 V at Calibration would fall within the example limit if the assigned value remains 5.000 V.

A saved round is retained. If a transcription error or a change in method, unit, site list or criterion requires a replacement, start a separate comparison and cross-reference the original in the plan field. Retain the correction record in your repository. A retrospective entry should use the real observation date. Entry and review timestamps use the browser’s UTC clock.

The arithmetic is an internal check. It cannot interpret a provider’s scheme, calculate measurement uncertainty, determine proficiency, authorize release or establish accreditation. Use the provider’s evaluation where applicable. Confirm acceptable participation, scope, frequency and follow-up with the relevant accreditation body.

## Sharing and recovery

**Private CSV** contains all revisions or rounds of the selected register, including notes, references and review records. The laboratory export includes one row per site per round. Import as text if exact identifiers and signs matter. Spreadsheet-safe quoting may add an apostrophe to signed readings. Use **Backup** for a complete restorable project.

The management brief includes register counts. Register detail stays outside the review packet. Separately linked evidence or risks can appear under the report’s own field rules. Inspect the preview before sharing. Names are self-reported.

## Sources and limits

Public references checked on 23 December 2026.

- [ISO/IEC 27001:2022](https://www.iso.org/standard/27001) and the [ISO/IEC JTC 1/SC 27/WG 1 auditing practices note N3298](https://committee.iso.org/files/live/sites/jtc1sc27/files/resources/ISO-IECJTC1-SC27-WG1_N3298_Auditing%20Practices%20Note%20-%20SoA.pdf) informed the register design. The committee note is advisory. Reconcile your records against the applicable licensed edition and amendments.
- [ISO/IEC 17025:2017](https://www.iso.org/standard/17025) provides the laboratory context. [ILAC’s P9:01/2024 announcement](https://ilac.org/latest_ilac_news/latest-revisions-of-ilac-p9-and-g18-published/) describes policy for accreditation bodies on proficiency testing and other interlaboratory comparisons. Confirm the current policy with your accreditation body. The example limit, site count, date restrictions and workflow in this application are local design choices.

