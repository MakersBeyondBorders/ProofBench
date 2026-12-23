// ProofBench training content. Each practice has a stable ID, a source ID and
// edition, and a local example of a procedure and acceptance rule. Keep the
// illustrative decisions separate from contracts and company-approved rules.
const CONTENT = (() => {
  const verified = '2026-12-23';
  const sources = [
    {
      id: 'tsc',
      title: 'AICPA · Trust Services Criteria',
      edition: 'TSP 100 (2017), points of focus revised 2022',
      url: 'https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022',
      limits: 'Published criteria. Only selected Security topics appear here. The exercises and timing rules are local examples.'
    },
    {
      id: 'dc',
      title: 'AICPA · SOC 2 Description Criteria',
      edition: 'DC 200 (2018), implementation guidance revised 2022',
      url: 'https://www.aicpa-cima.com/resources/download/get-description-criteria-for-your-organizations-soc-2-r-report',
      limits: 'Published criteria. The outline is a starting point. Review the full description and any exclusions with your CPA.'
    },
    {
      id: 'example',
      title: 'AICPA · Illustrative SOC 2 report',
      edition: 'Type II example listed 2023-09-30',
      url: 'https://www.aicpa-cima.com/resources/download/illustrative-soc-2-r-report-with-description-and-assertion',
      limits: 'Public overview only. The full example requires membership. Its layout is illustrative.'
    },
    {
      id: 'iso',
      title: 'ISO · Quality management systems',
      edition: 'ISO 9001:2026, edition 6',
      url: 'https://www.iso.org/standard/9001',
      limits: 'Published September 2026. Public overview only. Shop exercises are coaching. No clause mapping or certification assessment.'
    },
    {
      id: 'tsc-draft',
      title: 'AICPA · Trust Services Criteria proposal',
      edition: '2027 exposure draft announced 2026-10-28',
      url: 'https://www.aicpa-cima.com/news/article/aicpa-proposes-update-of-soc-2-r-trust-services-criteria-to-enhance-the-relevance-usability-and-value-of-cpas-reports',
      limits: 'Proposal only. Excluded from the starter.'
    },
    {
      id: 'dc-draft',
      title: 'AICPA · Description Criteria proposal',
      edition: '2027 exposure draft announced 2026-11-17',
      url: 'https://www.aicpa-cima.com/news/article/aicpa-seeks-feedback-on-proposed-updates-to-soc-2-r-description-criteria',
      limits: 'Proposal only. Excluded from the starter.'
    }
  ].map(s => ({ ...s, verified }));

  function practice(path, data) {
    const source = path === 'soc' ? 'tsc' : 'iso';
    const { edition } = sources.find(s => s.id === source);
    const limits = path === 'soc'
      ? 'Selected Security topic. Set the test and frequency to match your commitments and actual procedure.'
      : 'Illustrative shop practice. Confirm buyer terms and applicable specifications. No ISO clause mapping.';
    return { source, edition, verified, limits, path, accumulate: true, ...data };
  }
  const security = data => practice('soc', data);
  const quality = data => practice('quality', { ref: 'Quality coaching', ...data });

  return {
    version: '2026.12.23',
    sources,
    socIntro: 'An independent CPA examines your description of the service and whether the controls are suitably designed for its commitments. Type I looks at design and implementation as of one date. Type II also examines how effectively controls operated over an agreed period. Confirm dates with the CPA and customer. This starter covers selected Security topics only.',
    qualityIntro: 'Start with one buyer order and trace a unit from drawing to shipment. These are shop exercises informed by the ISO 9001:2026 overview, with no clause mapping. Check the edition in the contract and ask a certification body about any transition from 2015.',
    categories: [
      { name: 'Security', description: 'How do you prevent unauthorized access, disclosure or damage to the service and its data?' },
      { name: 'Availability', description: 'Can customers use the service when you promised, including after disruptions?' },
      { name: 'Processing Integrity', description: 'Does each authorized reading arrive on time, once, with the right value and unit? How are invalid inputs handled?' },
      { name: 'Confidentiality', description: 'How do you protect designated secrets such as customer designs, from receipt through disposal?' },
      { name: 'Privacy', description: 'How do you handle personal information, from notice and collection to access, sharing, retention and deletion?' }
    ],
    questions: [
      'Which service commitments, system boundaries and customer responsibilities belong in the description?',
      'Which editions, categories and criteria apply? What would justify any exclusions?',
      'Which report type and date or period will meet the request? When would fieldwork need to start?',
      'Which providers are subservice organizations? How should their controls and our oversight be addressed?',
      'How can we demonstrate that each event list is complete? How should we handle zero events and missing history?',
      'Which incidents, system changes, exceptions and corrections need disclosure? What records will you need to inspect?'
    ],
    qualityQuestions: [
      'Which order, drawing revision, test method and acceptance limits did the buyer authorize?',
      'Which ISO edition and sites are in scope? Does the certification body have a transition timetable?',
      'Ask a measurement specialist which ranges, uncertainties and traceability records support this acceptance decision.',
      'Who can authorize a deviation and when must the buyer be notified?'
    ],
    practices: [
      security({
        id: 'governance', group: 'Governance', ref: 'CC1.3', title: 'Assign responsibility',
        question: 'Does each service commitment have a named decision maker?',
        risk: 'Two teams may each assume the other will respond when monitoring stops.',
        how: 'List each promise, the person who owns it, a backup and who can accept risk. Have management review the list.',
        owner: 'General manager', save: 'Dated responsibility list and the meeting decision that approved it.',
        weak: 'A staff directory with no decision rights.',
        check: 'Pick an after-hours escalation. Ask the backup to identify the decision they can make and compare it with the record.',
        cheap: 'Add an owner and backup column to the commitments sheet.',
        rule: 'A named owner and backup can explain their authority for each selected commitment.',
        frequency: 'On role or service changes', accumulate: false
      }),
      security({
        id: 'communication', group: 'Communication', ref: 'CC2.2, CC2.3', title: 'Communicate changes',
        question: 'Do affected staff and customers receive the changes they need to act on?',
        risk: 'Support may keep using an obsolete incident route after a customer contact changes.',
        how: 'For each change record its audience, contact route, required notice and effective date. Check delivery and resolve failures.',
        owner: 'Service lead', save: 'Approved change, recipient roles, dispatch time and any required acknowledgments.',
        weak: 'A draft notice in an outbox.',
        check: 'Trace one changed commitment to the current staff instructions and any notice promised to customers.',
        cheap: 'Keep a dated change log with links to existing communication records.',
        rule: 'Each affected audience received the required notice within its agreed window.',
        frequency: 'Each material change'
      }),
      security({
        id: 'risk', group: 'Risk assessment', ref: 'CC3.2, CC3.3, CC3.4', title: 'Review service risks',
        question: 'Have you assessed what could break a promise or let someone misuse access?',
        risk: 'A new remote support path can expose customer data without appearing in the old risk list.',
        how: 'Walk a reading from device to dashboard. Include deliberate misuse, failure and supplier change. Record likelihood, impact, treatment and who accepts the remaining risk.',
        owner: 'Engineering lead', save: 'Dated risk entry, decision, control reference and review trigger.',
        weak: 'A generic list of threats without an affected service.',
        check: 'Choose the latest design change. Find the decision for its new risks and follow one treatment to a test.',
        cheap: 'Use a whiteboard walkthrough and save the reviewed decisions.',
        rule: 'Each selected risk has a reasoned response, accountable owner and follow-up date.',
        frequency: 'At design reviews and material changes'
      }),
      security({
        id: 'monitoring', group: 'Monitoring', ref: 'CC4.1, CC4.2', title: 'Check that controls still work',
        question: 'Does someone check completed work and follow missed checks to resolution?',
        risk: 'A scheduled test can stop running while its dashboard keeps the last green result.',
        how: 'Compare expected checks with completed checks. Give each missing or failed item an owner and escalate overdue fixes.',
        owner: 'Operations lead', save: 'Expected schedule, run list, dated review and linked follow-up.',
        weak: 'A green status with no last-run time.',
        check: 'Reconcile one review cycle against the schedule. Trace a missed check to a corrective action and retest.',
        cheap: 'Use recurring calendar reminders and a reviewed spreadsheet.',
        rule: 'Every scheduled check has a result or a tracked exception escalated under the agreed rule.',
        frequency: 'Each review cycle'
      }),
      security({
        id: 'controls', group: 'Control activities', ref: 'CC5.1, CC5.3', title: 'Turn policy into a repeatable check',
        question: 'Can a backup operator carry out the current procedure and recognize a failure?',
        risk: 'A policy may say “verify changes” without telling anyone what should stop a release.',
        how: 'Pick a risk and document its trigger, operator, steps, stop condition, exception authority and record to retain.',
        owner: 'Process owner', save: 'Approved revision and one execution record with its actual result.',
        weak: 'An unsigned policy with no work record.',
        check: 'Observe a backup operator follow the revision in a safe exercise. Include a case that should stop.',
        cheap: 'Add acceptance and escalation fields to the existing ticket template.',
        rule: 'The operator follows the effective version and records both the result and any escalation.',
        frequency: 'At adoption and after procedure changes', accumulate: false
      }),
      security({
        id: 'onboarding', group: 'Logical access', ref: 'CC6.2, CC6.3', title: 'Authorize new access',
        question: 'Are new accounts approved for the specific role before access starts?',
        risk: 'Copying another engineer’s account can grant production rights a new contractor never needed.',
        how: 'Record identity, role, systems and expiry. Get the system owner’s decision before granting access and compare actual permissions with that decision.',
        owner: 'IT lead', save: 'Joiner request, role approval and account creation log with matching identity and times.',
        weak: 'A welcome email with no access details.',
        check: 'Select a recent hire from the staff list. Trace their first login and granted groups back to the authorized request.',
        cheap: 'Use a ticket checklist with one row per assigned system.',
        rule: 'Approved roles match actual rights and authorization precedes activation.',
        frequency: 'Every joiner or role change'
      }),
      security({
        id: 'departure', group: 'Logical access', ref: 'CC6.2, CC6.3', title: 'Remove departing users’ access',
        question: 'Can you show when every assigned access path was removed?',
        risk: 'A closed email account may leave access to source code or a remote network active.',
        how: 'Record the effective departure time and applicable deadline. Reconcile all accounts, tokens and physical access. Retain a removal event for each assignment.',
        owner: 'IT lead', save: 'Departure notice, assignment list and timestamped revocation logs with time zones.',
        weak: 'A disabled account screenshot taken today cannot establish the removal time.',
        check: 'Pick a contractor from the departure list. Compare identity provider, repository and VPN events with your deadline. Mark missing logs separately.',
        cheap: 'Use one dated departure ticket with a row per system and log references.',
        rule: 'Each assignment has a documented removal within the company’s approved window. Specify the window before testing.',
        frequency: 'Every departure'
      }),
      security({
        id: 'access-review', group: 'Logical access', ref: 'CC6.3', title: 'Review existing permissions',
        question: 'Do system owners periodically check actual privileges against current roles?',
        risk: 'Transferred staff may retain administrative rights across unrelated services.',
        how: 'Export active users and inherited groups. Match each account to a person or service owner and record a keep, change or remove decision.',
        owner: 'System owner', save: 'Dated account population, reviewer decisions and proof that requested changes took effect.',
        weak: 'A manager’s “looks fine” without the reviewed list.',
        check: 'Select an administrator and a service account. Expand nested groups, verify the business reason and inspect any removal.',
        cheap: 'Annotate a dated access export in the existing restricted repository.',
        rule: 'Every reviewed privilege has a current justification or a tracked correction.',
        frequency: 'On the company’s access review schedule'
      }),
      security({
        id: 'physical', group: 'Physical access', ref: 'CC6.4', title: 'Limit access to protected spaces',
        question: 'Are equipment rooms, devices and stored records accessible only to authorized people?',
        risk: 'A visitor could reach a test bench containing live customer credentials.',
        how: 'Map protected spaces, key holders, visitor rules and provider responsibilities. Reconcile keys or badge rights after staffing changes.',
        owner: 'Facilities lead', save: 'Dated key register, visitor record and provider coverage review where applicable.',
        weak: 'A photo of a locked door.',
        check: 'Trace one key to its authorized holder and one visitor to their host. For outsourced sites inspect the relevant provider records.',
        cheap: 'Number keys and keep a signed issue and return log.',
        rule: 'Sampled entries and keys have current authorization or a documented, resolved exception.',
        frequency: 'At access changes and scheduled reviews'
      }),
      security({
        id: 'operations', group: 'Operations', ref: 'CC7.1, CC7.2, CC7.3', title: 'Investigate operational alerts',
        question: 'Can the team detect unexpected changes and explain how it handled an alert?',
        risk: 'Configuration drift or a missed alert can leave a service exposed.',
        how: 'Identify the systems to monitor. Compare settings to the approved baseline, route alerts to a responsible role and document triage decisions.',
        owner: 'On-call engineer', save: 'Monitoring coverage list, alert timestamp, investigation, severity decision and ticket.',
        weak: 'A count of alerts with no dispositions.',
        check: 'Select a recent configuration alert and confirm the on-call team assessed its impact and escalated it when required.',
        cheap: 'Route existing provider notifications to a monitored team queue.',
        rule: 'Sampled alerts have a documented decision and timely escalation under the team’s severity rules.',
        frequency: 'At each alert and scheduled coverage review'
      }),
      security({
        id: 'incident', group: 'Operations', ref: 'CC7.3, CC7.4', title: 'Rehearse incident response',
        question: 'Can the team contain an incident and make the required notification decisions?',
        risk: 'An unclear handoff can delay containment or a promised customer update.',
        how: 'In a tabletop exercise, report a lost support laptop. Assign an incident lead, assess affected data, decide containment, consult notification terms and agree a recovery check.',
        owner: 'Incident lead', save: 'Event timeline, decisions, notification rationale and follow-up tasks. Label exercises clearly.',
        weak: 'An invitation to a drill with no record of decisions.',
        check: 'Reconstruct who decided what and when. Compare the timeline to your plan and actual contract terms. Ask counsel about legal deadlines.',
        cheap: 'Run the exercise during a team meeting and log decisions as they happen.',
        rule: 'Decisions and escalation meet the effective plan. Assess real incidents separately from exercises.',
        frequency: 'Every incident and planned drill'
      }),
      security({
        id: 'restore', group: 'Operations', ref: 'CC7.5, CC9.1', title: 'Restore a backup',
        question: 'Have you restored a backup and checked the recovered data?',
        risk: 'A successful copy job may leave unreadable data or omit a configuration needed to run the service.',
        how: 'Choose an authorized backup and restore it in an isolated environment. Time the recovery, compare known records and test the restored service before cleanup.',
        owner: 'Platform lead', save: 'Backup ID, recovery log, expected and actual records, elapsed time and review decision.',
        weak: 'A successful backup notification with no restoration.',
        check: 'Compare a recovered sensor reading with the original. Check data age and elapsed time against your recovery targets.',
        cheap: 'Use a small approved test dataset and a temporary isolated environment.',
        rule: 'The sampled restoration meets documented recovery and data-loss targets and the recovered records match.',
        frequency: 'At the agreed recovery exercise interval'
      }),
      security({
        id: 'release', group: 'Change management', ref: 'CC8.1', title: 'Approve production releases',
        question: 'Can you trace a deployment to the required tests and approvals?',
        risk: 'An unreviewed build can enter production before a failed test is noticed.',
        how: 'Link the change request, build ID, test result, reviewer and deployment. Define who can approve, when approval is due and how emergency changes are handled.',
        owner: 'Release lead', save: 'Matching build and test IDs, decision log, author, approver and deployment times with time zones.',
        weak: 'A green test from a different build or a ticket closed after release.',
        check: 'Start with one production deployment. Match the exact build and compare test, approval and deployment times. Check reviewer independence separately when required.',
        cheap: 'Use the repository review log and include the build ID in the release ticket.',
        rule: 'Check the buyer’s test condition and your approval sequence separately against the effective terms.',
        frequency: 'Every production change'
      }),
      security({
        id: 'vendors', group: 'Risk mitigation', ref: 'CC9.1, CC9.2', title: 'Oversee service providers',
        question: 'Do you check what happens if a critical supplier fails or changes service?',
        risk: 'A provider outage or a gap in its controls can affect customers even when your own systems work.',
        how: 'List provider dependencies, data handled and retained duties. Check contract terms, relevant independent evidence, gaps and fallback arrangements.',
        owner: 'Service owner', save: 'Dated provider assessment, service and period covered, open exceptions, decisions and next review.',
        weak: 'A supplier logo or a report covering another service.',
        check: 'Pick the hosting provider. Match its service and dates to your use, inspect exceptions and trace one retained duty to your own evidence.',
        cheap: 'Add risk, fallback and renewal review fields to the purchasing list.',
        rule: 'The selected dependency has a current review, assigned residual duties and a response to identified gaps.',
        frequency: 'At selection, renewal and material change'
      }),
      quality({
        id: 'drawing', group: 'Document control', title: 'Build to the right revision',
        question: 'Can the operator identify the drawing and firmware revision authorized for this lot?',
        risk: 'A superseded assembly drawing may place the wrong part on a board.',
        how: 'Link each work order to its released drawing, parts list and firmware. Record when a revision takes effect and remove obsolete bench copies.',
        owner: 'Design lead', save: 'Approved change, effective lot or serial range and the work order used at the bench.',
        weak: 'A file named “final” with no revision history.',
        check: 'Pick a lot spanning a change. Compare the drawing at the station, order and parts fitted with the approved cutover.',
        cheap: 'Keep a read-only release folder and stamp printed copies with the revision.',
        rule: 'The build record matches the revision authorized for that order and serial range.',
        frequency: 'Each job setup and revision change'
      }),
      quality({
        id: 'supplier', group: 'Purchasing', title: 'Approve component suppliers',
        question: 'Can you show that a critical part came from a supplier approved for that part?',
        risk: 'An unreviewed substitution can change sensor performance without changing its appearance.',
        how: 'Define qualification criteria by part risk. Check a first article or relevant supplier records. Record authorized parts and conditions before purchase.',
        owner: 'Purchasing lead', save: 'Supplier decision and scope, purchase order, lot identity, receiving results and any authorized deviation.',
        weak: 'An invoice showing only the vendor name.',
        check: 'Trace a sensor lot from receiving back to the purchase order. Check supplier status on the order date and resolve any mismatch.',
        cheap: 'Use a controlled supplier list with part families and review dates.',
        rule: 'The supplier and part were approved at purchase or covered by an authorized exception.',
        frequency: 'At qualification, renewal and source changes'
      }),
      quality({
        id: 'training', group: 'Competence', title: 'Qualify operators',
        question: 'Can you show the operator was qualified for the task on the day of work?',
        risk: 'An operator trained on an older test fixture may miss a new limit.',
        how: 'Define the skill and revision required. Have an experienced operator observe a demonstration and document the result before independent work.',
        owner: 'Production lead', save: 'Operator reference, competency decision, observed task, assessor, revision and qualification dates.',
        weak: 'An attendance sheet without a practical check.',
        check: 'Select one test report. Match its operator and method to a qualification that covered the test date.',
        cheap: 'Use a skills matrix linked to individual demonstration records.',
        rule: 'The qualification covered the assigned task and method on the work date.',
        frequency: 'Before independent work and when methods change'
      }),
      quality({
        id: 'calibration', group: 'Measurement', title: 'Trace instrument calibration',
        question: 'Can you trace a test report to an instrument that was current on the test date?',
        risk: 'An expired or unsuitable meter may let an out-of-limit unit ship.',
        how: 'Record the instrument ID on each report. Keep its certificate reference, effective date, next due date, range and any restrictions. Define how to treat the due date.',
        owner: 'Test lead', save: 'Test report ID, measurement date, asset serial, calibration record, validity dates and scope.',
        weak: 'A current sticker with no earlier certificate or serial number.',
        check: 'Start at one report and match its instrument serial to the certificate. Compare the test date with the interval, then inspect range, uncertainty and any intervening damage.',
        cheap: 'Add asset ID and test date columns to the test log and link the calibration register.',
        rule: 'The same instrument was in its approved interval and suitable for the measurement. A date match alone leaves suitability open.',
        frequency: 'Before use and on each calibration cycle'
      }),
      quality({
        id: 'inspection', group: 'Inspection', title: 'Record measured results',
        question: 'Can someone independently reproduce the acceptance decision from the inspection record?',
        risk: 'A bare pass mark can hide a unit error or an obsolete tolerance.',
        how: 'Identify the lot or unit, method version, instrument, operator and inspection plan. Record readings with units, applicable limits and disposition.',
        owner: 'Quality technician', save: 'Dated readings, method and specification revisions, sample selection and results.',
        weak: 'A tick mark with no limits or device identity.',
        check: 'Choose one sensor reading. Recalculate the decision using the authorized tolerance and units, then confirm the sampling plan was followed.',
        cheap: 'Lock the units and limits in a reviewed inspection worksheet.',
        rule: 'Recorded readings support the decision under the specification and inspection plan in force.',
        frequency: 'Each required inspection'
      }),
      quality({
        id: 'quality-release', group: 'Release', title: 'Authorize shipment',
        question: 'Can you show who released the lot and which checks were complete before shipment?',
        risk: 'A shipment may leave the building with missing tests or an unresolved hold.',
        how: 'Match the lot to its buyer order. Reconcile required tests, holds and approved deviations before recording the release decision and dispatch time.',
        owner: 'Quality lead', save: 'Lot traveler, test references, release authorization, deviation decisions and shipping log.',
        weak: 'A shipping label or a later approval with no evidence of timing.',
        check: 'Work backward from a dispatch record. Compare test completion and authorized release with dispatch and confirm the same units are covered.',
        cheap: 'Add a final release box to the existing lot traveler.',
        rule: 'Authorized release and all required acceptance records precede dispatch unless an applicable approved deviation permits otherwise.',
        frequency: 'Each shipment'
      }),
      quality({
        id: 'nonconforming', group: 'Material control', title: 'Control rejected material',
        question: 'Can you account for each rejected unit through final disposition?',
        risk: 'Rejected boards can rejoin accepted stock after rework or a shift change.',
        how: 'Tag and segregate affected stock, block its release and record quantities. Obtain a disposition decision and reinspect reworked units.',
        owner: 'Production supervisor', save: 'Hold record, serials or lot, quantities, disposition authority, buyer concession when required and reinspection.',
        weak: 'A photo of a red bin with no lot or count.',
        check: 'Reconcile one rejected lot to stock still held, scrap, returns, authorized concessions and rework results.',
        cheap: 'Use a marked quarantine bin and a numbered hold log.',
        rule: 'All quantities reconcile and no affected item was released without a documented disposition.',
        frequency: 'Every rejection'
      }),
      quality({
        id: 'corrective', group: 'Improvement', title: 'Verify corrective action',
        question: 'Did a later check show that the fix prevented the defect from recurring?',
        risk: 'Repairing a single unit can leave the cause in the assembly process.',
        how: 'Contain the affected lot, investigate the cause, change the process and define a follow-up sample and decision rule before checking later work.',
        owner: 'Quality engineer', save: 'Original defect, cause analysis, immediate correction, prevention step, owner and later measurements.',
        weak: 'A closed ticket stating only “operator retrained”.',
        check: 'Compare a later lot with the original failure mode under the planned test. Reopen the action if it recurs or the follow-up is inconclusive.',
        cheap: 'Add a follow-up date and linked retest row to the defect log.',
        rule: 'The planned follow-up sample meets the agreed effectiveness rule. Record the limits of that sample.',
        frequency: 'Each corrective action at its planned follow-up'
      })
    ]
  };
})();
