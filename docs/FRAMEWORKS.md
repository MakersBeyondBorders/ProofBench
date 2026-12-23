# Framework coverage and source notes

This register documents the inherited exercises. For v3 additions, see [industry and reporting sources](SECTORS.md) and [register sources and limits](REGISTERS.md).

ProofBench v2.0.0 · Content 2026.12.23-r2 · Sources checked 23 December 2026

Choose the framework that the customer, agreement or proposed engagement actually names. Define the relevant service, site, product, activity and dates for each. These original exercises help you inspect specific examples of your work. They cover selected topics. Their owners, timings, frequencies and example acceptance rules are suggestions for review.

| Batch | Path | Exercises in v2 | First useful test |
| --- | --- | ---: | --- |
| 1.6 | SOC 2 Security | 18 | Trace a production change to its author, exact build, tests and approval. |
| 1.6 | Availability | 3 optional | Time a full recovery and compare the recovered data age with the service promise. |
| 1.6 | Processing Integrity | 4 optional | Follow an input through validation, processing, delivery and later retrieval. |
| 1.6 | Confidentiality | 2 optional | Trace copies of a buyer drawing from classification through closeout. |
| 1.6 | Privacy | 7 optional | Compare a user choice with the personal information actually collected and retained. |
| 1.7 | ISO 9001 | 18 | Follow an amended order through drawing change, inspection and authorized dispatch. |
| 1.8 | ISO/IEC 27001 | 18 | Follow a risk through treatment, control selection, evidence and a decision on remaining exposure. |
| 1.9 | ISO/IEC 17025 | 18 | Reproduce a reported result using authorized personnel, methods, equipment and original observations. |

The expanded catalog contains **88 exercises** including 22 inherited exercises and 66 additions. A base assessment starts with 18 exercises for each selected path. The four additional SOC 2 categories can add up to 16. Counts describe the exercises in this application. They cannot establish the fraction of a standard implemented, the likelihood of passing or an opinion on conformity.

The [original source register](SOURCES.md) documents the inherited exercises. A project kept on 2026.12.23 uses the original 14 Security and eight manufacturing exercises for its selected paths. Review content changes before adopting the expanded catalog. An unknown answer or an exclusion in this application never changes the governing contract or publication.

## SOC 2

The reference is the AICPA’s [2017 Trust Services Criteria with points of focus revised in 2022](https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022). The exercise references below were checked against [TSP 100](https://assets.ctfassets.net/rb9cdnjh59cm/5jT1narHNQNzt4JGlkd1gr/248661d08e42531329d147782a6f8854/Trust-services-criteria.pdf). They identify the topic addressed by the exercise. A single exercise covers only part of what the CPA may need to examine.

| New exercise ID | Topical reference |
| --- | --- |
| soc-retire | CC6.5 |
| soc-boundary | CC6.6 |
| soc-transfer | CC6.7 |
| soc-software | CC6.8 |
| soc-capacity | A1.1 |
| soc-resilience | A1.2 |
| soc-recovery | A1.3 |
| soc-input | PI1.1, PI1.2 |
| soc-processing | PI1.3 |
| soc-output | PI1.4 |
| soc-storage | PI1.5 |
| soc-classify | C1.1 |
| soc-disposal | C1.2 |
| soc-notice | P1.1 |
| soc-consent | P2.1, P3.1, P3.2 |
| soc-retention | P4.1, P4.2, P4.3 |
| soc-rights | P5.1, P5.2, P7.1 |
| soc-disclosure | P6.1, P6.2, P6.4, P6.5 |
| soc-breach | P6.3, P6.6 |
| soc-complaints | P8.1 |

The CPA should confirm the applicable criteria, customer and provider duties, system description, period, sampling assumptions and exceptions. Some subjects still need separate coverage, including governing-body oversight and accounting for disclosures on request. Ask the privacy adviser to assess the jurisdiction, consent, notification and data-subject obligations. Keep personal information out of exercise records wherever possible.

The proposed [2027 Trust Services Criteria](https://www.aicpa-cima.com/news/article/aicpa-proposes-update-of-soc-2-r-trust-services-criteria-to-enhance-the-relevance-usability-and-value-of-cpas-reports) and [2027 Description Criteria](https://www.aicpa-cima.com/news/article/aicpa-seeks-feedback-on-proposed-updates-to-soc-2-r-description-criteria) were open for comment on the review date. Neither proposal is applied.

## ISO 9001 quality management

[ISO 9001:2026, edition 6](https://www.iso.org/standard/9001) was published in September 2026. Ten new management exercises complement the original manufacturing trail. They cover the scope and process map, leadership, separate consideration of risks and opportunities, measurable objectives, order review, design, production handoff, customer feedback, internal audit and management review. Select the scenarios relevant to the actual work and document your reasons.

Ask the buyer which edition the contract specifies and the certification body about transition arrangements. A firm building to a customer drawing should investigate who actually makes design decisions. An excluded design exercise cannot decide that question by itself. The public ISO overview informed these exercises. The catalog includes no clause-by-clause ISO 9001 mapping.

## ISO/IEC 27001 information security management

[ISO/IEC 27001:2022, edition 3](https://www.iso.org/standard/27001) lists one [amendment, Amd 1:2024](https://www.iso.org/standard/88435.html). Review climate-related conditions and interested-party needs in the context of the ISMS. For example, a site with recurring weather outages may need to reconsider the availability assumptions behind its service commitments.

The [SC 27/WG 1 discussion of the Statement of Applicability, N3298](https://committee.iso.org/files/live/sites/jtc1sc27/files/resources/ISO-IECJTC1-SC27-WG1_N3298_Auditing%20Practices%20Note%20-%20SoA.pdf) supports the topical reference to risk treatment in 6.1.3. This is committee discussion material. Consult the full current standard. Determine necessary controls from the organization’s risks and obligations, compare them with the complete Annex A reference set and keep a justified Statement of Applicability. Preserve controls you design yourself or rely on suppliers to operate.

The catalog samples operational safeguards alongside leadership, planning, performance evaluation and improvement. No complete Annex A control library or ready-to-sign Statement of Applicability is supplied. Ask a qualified practitioner to assess the actual scope and treatment decisions and the certification body to confirm assessment arrangements.

## ISO/IEC 17025 laboratory competence

ISO lists [ISO/IEC 17025:2017, edition 3](https://www.iso.org/standard/17025) as current after its 2023 confirmation. The ISO page identifies the corrected language versions separately. The 18 laboratory exercises address selected technical and management processes. The accreditation body assesses competence for the defined activities, methods and scope.

Two supplementary references support the technical discussion.

- [NIST metrological traceability policy and FAQ](https://www.nist.gov/metrology/metrological-traceability) explains how traceability relates to measurement results. Seek supporting links and uncertainty information for the actual result. A current certificate alone leaves the instrument’s fitness for that use open.
- The [ILAC guidance index](https://ilac.org/publications-and-resources/ilac-guidance-series/) lists G8:09/2019 on conformity decision rules and G17:01/2021 on testing uncertainty. Confirm the current policy for the specific work with your accreditation body. Testing guidance should not be assumed to settle calibration requirements.

A qualified metrologist or relevant technical expert must assess the method, uncertainty evaluation, traceability route, acceptance decision and report. The application’s interval check compares dates only. Confirm that the inclusive end-date convention matches the laboratory’s own documented rule.

## Shared work across frameworks

A qualification record can support both manufacturing and laboratory work. The quality reviewer can check authorization to run the production fixture. A laboratory reviewer must separately check authorization for the specific method, measurement range and task. Approval of a report can require different authority from performance of the measurement. Record two use decisions and explain the basis for each. The same separation applies to an incident, access change, supplier record or corrective action reused across other paths.

Use licensed publications and applicable contracts to complete a formal gap assessment. The content review above used public publisher pages, the published AICPA criteria and selected technical guidance. No independent CPA, certification body, accreditation body or laboratory field review has been completed as part of this software build.
