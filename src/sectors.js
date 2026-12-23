// Six additional paths. Questions, review intervals and decision rules are original examples.
// A reference names the publication behind the topic. No licensed text or scoring tables.
const SECTORS=(()=>{
  const verified='2026-12-23';
  const editions={
    aero:'SAE AS9100D / AS9102C',
    med:'US FDA QMSR · 21 CFR Part 820',
    cmmc:'CMMC · 32 CFR Part 170 / DFARS',
    ot:'OT security · NIST SP 800-82 Rev. 3',
    soc1:'SOC 1 · AT-C 320',
    soc3:'SOC 3 · AICPA general use'
  };
  const sources=[
    ['as9100','SAE · Aerospace quality management','AS9100D · September 2016',
      'https://saemobilus.sae.org/standards/as9100d-quality-management-systems-requirements-aviation-space-defense-organizations',
      'Public scope. Confirm the contract revision, customer additions and applicable regulatory authority.'],
    ['as9102','SAE · First article inspection','AS9102C · June 2023',
      'https://saemobilus.sae.org/standards/as9102c-aerospace-series-first-article-inspection-requirements',
      'Public scope. Obtain the specified forms, revision and acceptance instructions from authorized sources.'],
    ['qmsr','FDA · Quality Management System Regulation','21 CFR Part 820 · effective February 2, 2026',
      'https://www.fda.gov/medical-devices/postmarket-requirements-devices/quality-management-system-regulation-qmsr',
      'US overview including incorporation of ISO 13485:2016. Confirm manufacturer role, exemptions and other applicable rules with regulatory affairs.'],
    ['device-records','eCFR · Device quality regulation','21 CFR Part 820 · 2026',
      'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-820',
      'Consult the applicable text on design scope, complaint records, labeling and packaging. See §§ 820.10, 820.35 and 820.45.'],
    ['mdr','FDA · Mandatory medical device reporting','21 CFR Part 803 · FDA overview',
      'https://www.fda.gov/medical-devices/postmarket-requirements-devices/mandatory-reporting-requirements-manufacturers-importers-and-device-user-facilities',
      'Reporting routes and deadlines depend on the role and event. Escalate immediately through the approved process.'],
    ['cmmc-rule','eCFR · Cybersecurity Maturity Model Certification','32 CFR Part 170 · 2026',
      'https://www.ecfr.gov/current/title-32/subtitle-A/chapter-I/subchapter-G/part-170',
      'Confirm the assessment level, scoping, applicable editions, permitted corrective work and affirmations. No formal score or eligibility determination.'],
    ['cmmc-offer','Acquisition.gov · Solicitation provision','DFARS 252.204-7025 · November 2025',
      'https://www.acquisition.gov/dfars/252.204-7025-notice-cybersecurity-maturity-model-certification-level-requirements.',
      'Review the actual solicitation and any amendments with the contracting officer.'],
    ['cmmc-contract','Acquisition.gov · Contractor compliance','DFARS 252.204-7021 · November 2025',
      'https://www.acquisition.gov/node/36392/printable/print',
      'Check the clause in the signed contract, covered contractor systems and any supplier obligations.'],
    ['nist-ot','NIST · Operational technology security','NIST SP 800-82 Rev. 3 · September 2023',
      'https://csrc.nist.gov/projects/operational-technology-security/publications',
      'Final guidance. Revision 4 was listed as a draft on the review date. Use plant procedures and authorized safety review.'],
    ['cisa-ot','CISA · Primary mitigations for operational technology','OT mitigation fact sheet · 2025',
      'https://www.cisa.gov/sites/default/files/2025-05/fact-sheet-primary-mitigations-to-reduce-cyber-threats-to-operational-technology-508c.pdf',
      'Defensive guidance for owners. Review existing records only. No operational actions are authorized.'],
    ['aicpa-icfr','AICPA · SOC 1 and financial reporting','SOC 1 · AICPA topic overview',
      'https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-1/',
      'Confirm service relevance to user entities’ internal control over financial reporting with the service auditor.'],
    ['aicpa-soc1','AICPA · SOC 1 guide','SOC 1 guide · 2025 · AT-C 320',
      'https://www.aicpa-cima.com/cpe-learning/publication/reporting-on-an-examination-of-controls-at-a-service-organization-relevant-to-user-entities-internal-control-over-financial-reporting-soc-1-guide',
      'Public synopsis only. The CPA determines appropriate procedures. Illustrations do not represent a complete engagement.'],
    ['aicpa-soc3','AICPA · SOC 3 for general use','SOC 3 · AICPA topic overview',
      'https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-3/',
      'Discuss applicable trust services criteria and distribution with the CPA. ProofBench exports stay private.']
  ].map(([id,title,edition,url,limits])=>({id,title,edition,url,limits,verified}));
  const intros={
    aero:'Choose a fictional production order. Follow a drawing revision into first article inspection and trace one discrepancy to an authorized disposition.',
    med:'Use a fictional design change and complaint. Keep patient, device and complaint identifiers out of this project. Review originals in the authorized quality system.',
    cmmc:'Use only fictional or public examples. Keep Federal Contract Information (FCI), Controlled Unclassified Information (CUI) and sensitive metadata out of every field and import.',
    ot:'Follow a fictional maintenance request from authorization through closure. Keep plant identifiers and access details outside ProofBench. Review records without touching live systems.',
    soc1:'Pick a service output used in a customer’s financial statements. Trace a fictional transaction from intake to reconciliation and identify who checks each handoff.',
    soc3:'Start with the audience and the promises made about a service. Ask an independent CPA whether a general-use report fits that need. Treat this workspace as private.'
  };
  const covers={
    aero:'Selected aerospace quality exercises. Confirm editions, first article triggers and release authority with the buyer. Exclude restricted technical data.',
    med:'Selected US device quality exercises. Use fictional data only. Regulatory affairs must determine applicability, reporting duties and deadlines.',
    cmmc:'Public or fictional planning only. Exclude FCI, CUI and sensitive references. No formal assessment, official score or filing.',
    ot:'Record reviews based on selected OT guidance. Site safety and engineering authorities control all plant work.',
    soc1:'Internal preparation for a CPA examination of controls relevant to customers’ financial reporting. No accountant’s report or opinion.',
    soc3:'Internal planning only. Only a separate CPA-issued SOC 3 report is intended for general distribution. Keep these exports private.'
  };
  const questions={
    aero:[
      'Which quality and first article editions, buyer supplements and approvals does this order invoke?',
      'Which changes require a fresh or partial inspection, and which evidence can carry forward?',
      'Who can approve a deviation, release a held lot and notify customers of an escaped defect?'
    ],
    med:[
      'What role does the establishment play and which products, activities and exemptions have regulatory affairs confirmed?',
      'Which verification, validation, risk and regulatory decisions must accompany this change?',
      'Which team must assess a complaint immediately, including reporting clocks and possible field action?'
    ],
    cmmc:[
      'Which solicitation, clause version, level and assessment route has the contracting officer confirmed?',
      'Which systems, providers and subcontractors must be assessed and where may evidence be handled?',
      'Which open items, if any, permit conditional status and how will the responsible official confirm closeout and affirmation dates?'
    ],
    ot:[
      'Who owns the operating boundary and can authorize or stop maintenance?',
      'Which plant conditions, time windows and independent checks must the safety authority approve?',
      'Which records show session closure, return to service and resolution of exceptions?'
    ],
    soc1:[
      'Which transactions, accounts and assertions matter to the user entity and its auditor?',
      'What reporting date or period, engagement type and control objectives should the service auditor consider?',
      'Which controls depend on the customer or another provider, and how should those responsibilities be described?'
    ],
    soc3:[
      'Does the intended audience need a general-use report or more detailed assurance under another engagement?',
      'Which system, period, commitments, criteria and providers will the CPA examine?',
      'How will management verify the issued report, related public statements and any subsequent changes before distribution?'
    ]
  };
  const practices=[];
  const catalog=new Map(sources.map(s=>[s.id,s]));
  const add=(path,id,source,group,title,question,owner,frequency,notes)=>{
    if(notes.length!==7||!catalog.has(source))throw Error('Check sector content for '+path+' / '+id);
    const [risk,how,save,weak,check,cheap,rule]=notes;
    practices.push({path,id:path+'-'+id,source,group,title,question,owner,frequency,verified,
      ref:group+' exercise',edition:catalog.get(source).edition,limits:covers[path],accumulate:true,
      risk,how,save,weak,check,cheap,rule});
  };

  // aero
  add("aero", "scope", "as9100", "Order review", "Confirm the purchase order baseline", "Can the team identify which specifications and customer approvals govern this order?", "Contracts lead", "At acceptance and each amendment", [
    "A quote can omit quality terms added by the buyer.",
    "Compare the order with its attachments, amendments and acknowledged exceptions. Assign a reviewer for conflicting terms.",
    "Revision comparison and disposition references in the approved system.",
    "A quote bearing an earlier date.",
    "Pick one amendment and find its effect on purchasing and inspection.",
    "Add a revision column to the order checklist.",
    "All changed terms have an owner and a recorded decision before affected work begins."
  ]);
  add("aero", "drawing", "as9100", "Configuration", "Match the build to the design", "Does the build record point to the design revision valid for this unit?", "Configuration lead", "At each release or revision", [
    "A traveler may authorize the wrong configuration for a serial range.",
    "Connect each build to its approved design, effectivity and permitted deviations.",
    "Configuration index and work order approval references.",
    "A print marked current without a revision.",
    "Select a unit at the change boundary and compare it with the preceding unit.",
    "Use a revision and effectivity line on the traveler.",
    "Both units match the configuration authorized for their respective ranges."
  ]);
  add("aero", "supplier", "as9100", "Purchasing", "Trace a special process order", "Did the supplier receive the applicable process revision and approval conditions?", "Supplier quality lead", "Before subcontract and at receipt", [
    "A supplier may use an unapproved site for a special process.",
    "Review the authorized source, site and order terms. Match returned certification to the actual lot.",
    "Source approval, order revision and certification review.",
    "A general supplier certificate with no scope.",
    "Check the site named on a returned lot against the approval in force on the process date.",
    "Add a receiving check for the processing site.",
    "The sampled work matches the approved source, site, process and order."
  ]);
  add("aero", "training", "as9100", "Competence", "Verify inspection authority", "Was the inspector authorized for the method on the inspection date?", "Inspection supervisor", "At assignment and renewal", [
    "Training attendance alone can conceal a restricted authorization.",
    "Match the inspection task to the operator’s demonstrated competence and valid authorization.",
    "Qualification scope and dated authorization reference.",
    "A general orientation roster.",
    "Compare one completed inspection to the historical authorization list.",
    "Mark authorized methods beside each role in the skills register.",
    "The inspector held valid authority for that method when the result was signed."
  ]);
  add("aero", "first", "as9102", "First article", "Reconcile first article results", "Can you follow each selected design characteristic to its recorded first article result?", "Quality engineer", "At each first article decision", [
    "A drawing note can be missed when only dimensions are reviewed.",
    "Have the buyer and quality lead confirm the inspection scope. Account for dimensions, notes and invoked processes in the approved records.",
    "Trigger decision, characteristic index and referenced results.",
    "A signed cover sheet alone.",
    "Choose a note and a dimension. Follow each to the result and back to the applicable revision.",
    "Use a two-way index of characteristic and result references.",
    "Both samples trace to the correct revision and any discrepancy is explicitly controlled."
  ]);
  add("aero", "calibration", "as9102", "Measurement", "Check the selected instrument", "Was the measuring instrument suitable and valid when the first article was checked?", "Metrology lead", "At measurement and review", [
    "A valid certificate may cover a different range.",
    "Compare instrument identity, range, capability and calibration interval with the inspection method.",
    "Measurement record and calibration review reference.",
    "A current sticker without historical coverage.",
    "Follow one reported result to its method and the certificate effective that day.",
    "Add a certificate reference beside each measurement method.",
    "The reviewer confirms the instrument, range and interval support the sampled result."
  ]);
  add("aero", "trace", "as9100", "Traceability", "Follow a material split", "Can a finished unit be traced through split lots to the accepted material?", "Materials lead", "At each material split", [
    "A divided batch can lose the link to its source.",
    "Carry the parent lot reference and quantities to child lots, scrap and work orders.",
    "Lot genealogy and receiving acceptance references.",
    "A supplier packing slip with a total quantity only.",
    "Reconcile parent quantity with child lots, scrap and remaining stock.",
    "Use a controlled split log.",
    "The selected unit traces to accepted material and the quantity difference is explained."
  ]);
  add("aero", "disposition", "as9100", "Nonconformity", "Verify disposition authority", "Who authorized the outcome for a discrepancy and which units did it cover?", "Quality lead", "For every discrepancy", [
    "A buyer concession for one lot could be applied to another.",
    "Keep affected work on hold. Confirm who may decide and obtain buyer or design authority approval when applicable.",
    "Hold record, affected range, signed disposition and reinspection reference.",
    "A verbal instruction to ship.",
    "Compare one concession with the actual shipment range and approval time.",
    "Add an affected range field to the hold log.",
    "The disposition covers the sampled unit and all required approvals precede release."
  ]);
  add("aero", "release", "as9100", "Dispatch", "Check permission to ship", "Were inspection results, open holds and required buyer approvals checked before dispatch?", "Release authority", "Every shipment", [
    "A completed first article can be mistaken for shipment authority.",
    "Review the shipment file against order conditions, affected holds and required documentation.",
    "Shipment authorization and supporting record references.",
    "An inspection summary without release authority.",
    "Compare carrier handoff time to release approval and resolution of applicable holds.",
    "Add a final hold check to the dispatch sheet.",
    "A qualified reviewer authorized the matching configuration before handoff."
  ]);
  add("aero", "corrective", "as9100", "Corrective action", "Review a defect found after dispatch", "Can the team account for affected units and demonstrate that a correction held?", "Quality manager", "At discovery and follow-up", [
    "Related lots may remain in circulation after a defect is found.",
    "Use the approved escalation process. Check related shipments, notification decisions, containment and follow-up inspection.",
    "Extent review, communication decisions and later inspection references.",
    "A replaced unit without an extent review.",
    "Compare a later affected-process lot with the original defect and agreed effectiveness test.",
    "Use one action record linking containment to a later sample.",
    "Required escalation is documented and a later independent check addresses recurrence."
  ]);

  // med
  add("med", "scope", "qmsr", "Regulatory scope", "Identify the manufacturer’s role", "Has regulatory affairs confirmed which products, activities and sites fall under the quality system?", "Regulatory lead", "At launch and business changes", [
    "A contract manufacturer and a design owner can each assume the other performs a critical review.",
    "Map responsibilities by product and establishment. Obtain regulatory review of applicability and any claimed exemptions.",
    "Approved scope and responsibility matrix reference.",
    "A generic quality certificate.",
    "Compare one outsourced activity with the actual quality agreement.",
    "Keep a responsibility table beside the agreement.",
    "Every sampled activity has an accountable role and documented scope decision."
  ]);
  add("med", "risk", "qmsr", "Risk management", "Follow a hazard to a control", "Can a reviewer trace a selected risk control to its verification and remaining risk decision?", "Risk manager", "At design review and new signals", [
    "A safety measure may exist on paper without verification.",
    "Link a hazard to its control, acceptance criteria, test and authorized review of remaining risk in the quality system.",
    "Fictional trace reference and review status only.",
    "A risk score without a design reference.",
    "Follow a simulated alarm failure through the agreed mitigation and later review.",
    "Use an approved trace table with one row per control.",
    "The selected control has supporting results and a documented residual risk decision."
  ]);
  add("med", "design", "device-records", "Design planning", "Connect user needs and design inputs", "Has the team confirmed the applicable design requirements and translated a user need into a testable input?", "Design lead", "When defining or revising inputs", [
    "An ambiguous performance promise may pass a bench check while missing the intended use.",
    "Have regulatory affairs confirm the applicable controls. Trace the need through measurable inputs and outputs.",
    "Approved input, output and review references using fictional labels.",
    "A brochure claim.",
    "Compare one input to its output and identify who approved any ambiguity.",
    "Assign stable trace labels within the controlled design file.",
    "A reviewer can identify the intended need, approved input, output and verification method."
  ]);
  add("med", "change", "qmsr", "Design change", "Review the impact of a change", "Did the change review consider risks, labeling, affected inventory and regulatory implications?", "Change owner", "Before implementation", [
    "A firmware fix can alter user behavior or another safety function.",
    "Use the approved change process to review impacted requirements, verification, validation and regulatory decisions.",
    "Fictional change trail and review status.",
    "An engineering ticket marked fixed.",
    "Trace a simulated change to the first affected release and all prerequisite reviews.",
    "Add an impact checklist to the controlled change record.",
    "The authorized change decision accounts for affected functions and required work before use."
  ]);
  add("med", "supplier", "qmsr", "Supplier controls", "Assess a component substitution", "Did the manufacturer evaluate the supplier’s proposed change before using the substitute?", "Supplier quality lead", "At each change notice", [
    "A substitute can alter device performance despite identical dimensions.",
    "Compare changed attributes with the approved specification and involve design and risk owners.",
    "Fictional notice reference and decision category.",
    "A supplier assurance of equivalence.",
    "Trace a simulated substitution to risk review and the receiving decision.",
    "Link supplier notices to the established change process.",
    "The sampled substitution has an authorized disposition before introduction."
  ]);
  add("med", "verification", "device-records", "Design evidence", "Separate verification and validation", "Can the team explain what proves conformance to inputs and what supports intended use?", "Verification lead", "At each applicable design milestone", [
    "A passing engineering test can leave intended use unexamined.",
    "Review approved protocols, criteria, sample rationale and deviations with the design and regulatory teams.",
    "Synthetic trace labels for protocols, results and deviation reviews.",
    "A pass rate without approved criteria.",
    "Trace a revised requirement to its test and the decision on further validation.",
    "Use separate verification and validation columns in the trace table.",
    "Each applicable activity has approved criteria, reviewed results and a disposition for deviations."
  ]);
  add("med", "release", "device-records", "Labeling and release", "Check the label at release", "Did the approved labeling and packaging match the configuration being released?", "Manufacturing quality lead", "Each release review", [
    "An earlier label version can travel with a changed product.",
    "Reconcile released artwork and packaging with production records. Confirm that discrepancies were resolved before release.",
    "Fictional labeling review and release sequence.",
    "A master artwork file alone.",
    "Compare a simulated production run with the approved version in force.",
    "Add artwork revision to the existing release review.",
    "The sample matches approved labeling and packaging and has a documented release decision."
  ]);
  add("med", "complaint", "device-records", "Complaint handling", "Trace a service concern", "Can the team show how a service message was screened, investigated and escalated?", "Complaint coordinator", "At intake and follow-up", [
    "A possible complaint may remain in a support queue.",
    "Follow the approved complaint process from first awareness. Escalate potential safety or reporting issues immediately to qualified personnel.",
    "Synthetic event sequence only. Exclude real case details and identifiers.",
    "A closed service ticket.",
    "Use a fictional return involving intermittent operation and trace the intake and investigation decisions.",
    "Add a complaint referral check to support training.",
    "The exercise shows accountable intake, timely escalation and a documented investigation decision."
  ]);
  add("med", "report", "mdr", "Reporting", "Check the reporting escalation route", "Would a possible reportable event reach the responsible regulatory reviewer without waiting for routine closure?", "Regulatory lead", "On awareness of a potential event", [
    "Delaying review can jeopardize applicable reporting deadlines.",
    "Immediately route real events through approved channels. Regulatory affairs determines the applicable authority, deadline and filing duties.",
    "Fictional escalation roles and exercise outcome only.",
    "A task due at the next monthly review.",
    "Walk through a synthetic weekend alert and identify the backup decision maker.",
    "Keep a role-based escalation card in the approved system.",
    "The rehearsal identifies immediate handoff, accountable backup and a verified route for deadline decisions."
  ]);
  add("med", "corrective", "qmsr", "Quality improvement", "Close the feedback loop", "Did a recurring issue lead to a documented investigation and a later effectiveness check?", "Quality manager", "At trend review and action closeout", [
    "Retraining alone may leave an underlying design problem unresolved.",
    "Review repeat signals, causes, affected products, risk records and needed actions. Check for unintended effects.",
    "Fictional action reference and follow-up result.",
    "An action marked complete when training ended.",
    "Trace a simulated repeat event through the risk update and later trend review.",
    "Choose an effectiveness measure when assigning the action.",
    "The follow-up uses the agreed measure and documents recurrence or the need for further work."
  ]);

  // cmmc
  add("cmmc", "scope", "cmmc-offer", "Contract review", "Confirm the required assessment", "Did the contracts team verify the level and assessment route in the actual solicitation?", "Contracts lead", "At solicitation and each amendment", [
    "A generic statement of readiness may be irrelevant to the specific award.",
    "In authorized systems, compare the solicitation, amendments, applicable clauses and written clarifications with the contracting officer.",
    "A fictional decision label only. Omit contract identifiers.",
    "A marketing statement about certification.",
    "Use a fictitious amendment that changes the required route and identify who must review it.",
    "Add an applicability decision to the bid checklist.",
    "The exercise identifies the responsible role and the authoritative basis for the route."
  ]);
  add("cmmc", "boundary", "cmmc-rule", "Scoping", "Follow information across the boundary", "Can responsible staff account for where covered information is processed, stored or transmitted?", "Information owner", "Before assessment and after changes", [
    "A handoff may move work beyond the reviewed environment.",
    "Have authorized personnel reconcile information categories and transfers with the approved boundary. Resolve uncertain markings with the designated authority.",
    "A fictional handoff status only. Exclude FCI, CUI, diagrams and destinations.",
    "A statement that the whole company is covered.",
    "Trace a fictional handoff to a supplier and back. Identify who authorizes each step.",
    "Use role cards for a tabletop review.",
    "The example identifies decision owners at every handoff and escalates ambiguous scope."
  ]);
  add("cmmc", "assets", "cmmc-rule", "Asset scope", "Check the basis for inclusion", "Can the team explain why an asset or supporting service belongs inside or outside the assessment?", "System owner", "At inventory review or change", [
    "An overlooked service may support a covered process.",
    "Review the official inventory against the applicable scoping rules with a qualified assessor. Keep the inventory in the authorized environment.",
    "A synthetic example category and review outcome only.",
    "A count of workstations.",
    "Discuss a fictional shared support service and identify who verifies its classification.",
    "Prepare a short set of fictional scoping questions.",
    "The exercise produces a reasoned decision or records an unresolved question for the assessor."
  ]);
  add("cmmc", "vendors", "cmmc-contract", "Subcontracting", "Review supplier responsibilities", "Is the applicable supplier obligation established before a covered subcontract is awarded?", "Procurement lead", "Before award or a change in work", [
    "A subcontractor can receive work without appropriate contractual review.",
    "In the authorized workflow, determine what information the supplier will handle and confirm applicable status, affirmation and subcontract terms.",
    "Fictional checklist outcome only. Omit supplier and system identities.",
    "A general cybersecurity questionnaire.",
    "Use two fictional purchases with different information handling and compare the decisions.",
    "Add a contracts review step to the purchasing checklist.",
    "The exercise distinguishes the two scopes and identifies how required checks precede award."
  ]);
  add("cmmc", "access", "cmmc-rule", "Personnel access", "Reconcile role changes", "Who reviews continued access when a person changes duties?", "Access owner", "On role changes and periodic reviews", [
    "Approval for earlier work may remain in place after reassignment.",
    "Have the authorized administrator compare role requirements with access approvals and completed changes inside the approved environment.",
    "A fictional review outcome only. Never enter account details.",
    "A supervisor’s recollection.",
    "Walk through a synthetic transfer and verify who confirms withdrawal of prior privileges.",
    "Add an access review to the transfer checklist.",
    "The example accounts for both new access and the removal of superseded permissions."
  ]);
  add("cmmc", "training", "cmmc-rule", "Workforce readiness", "Practice a handling decision", "Would a new team member know where to take a question about an unfamiliar marking?", "Training lead", "Before assignment and after changes", [
    "A worker may place material in an unauthorized collaboration tool.",
    "Use invented examples to rehearse stopping the transfer and seeking guidance from authorized staff.",
    "A fictional role and exercise result only.",
    "Attendance at a generic orientation.",
    "Present a synthetic ambiguous request and ask the trainee to explain the escalation route.",
    "Use an approved tabletop prompt at onboarding.",
    "The trainee can identify an approved decision route without copying the example into another system."
  ]);
  add("cmmc", "incident", "cmmc-rule", "Escalation", "Exercise incident notification", "Can staff reach the responsible incident team and contracts lead promptly?", "Incident coordinator", "At drills and after contact changes", [
    "Separate notification duties may be overlooked.",
    "Review approved response instructions and any applicable contract reporting obligations with the responsible team. Route real concerns immediately through authorized channels.",
    "A fictional drill result only. Exclude actual events and contact details.",
    "A contact list with no backup role.",
    "Walk through a fictitious off-hours notice and identify who confirms reporting requirements.",
    "Use role names on a rehearsal card.",
    "The team demonstrates an escalation route and identifies who checks each applicable clock."
  ]);
  add("cmmc", "assessment", "cmmc-rule", "Assessment preparation", "Check evidence custody", "Can an authorized reviewer inspect evidence for the right scope through the agreed process?", "Assessment lead", "Before each assessment", [
    "An uncontrolled evidence copy can introduce another information handling problem.",
    "Agree on access, retention and review arrangements with the authorized assessor. Keep all real evidence and references in approved systems.",
    "A fictional walkthrough outcome only. Exclude paths, identifiers and sensitive metadata.",
    "A folder of unrelated screenshots.",
    "Role-play a request for original evidence and identify who grants access and verifies scope.",
    "Rehearse with a completely invented record.",
    "The exercise identifies authorized custody, retrieval and scope verification."
  ]);
  add("cmmc", "plan", "cmmc-rule", "Open items", "Check eligibility for corrective work", "Has a qualified reviewer confirmed which unresolved items may remain on a formal plan and when closeout is required?", "Compliance lead", "At every assessment decision", [
    "An ordinary task list may be mistaken for permission to defer unmet requirements.",
    "Use the governing rules and assessment route to verify eligibility, milestones, required closeout review and deadlines in the official process.",
    "A fictional escalation outcome only. Keep actual findings outside this tool.",
    "An internal target date with no eligibility review.",
    "Ask who would reject an ineligible deferral in a simulated case.",
    "Separate internal tasks from official decisions in training materials.",
    "The exercise identifies who checks eligibility and how timely closeout would be verified."
  ]);
  add("cmmc", "review", "cmmc-contract", "Ongoing status", "Recheck status and affirmation", "Who verifies the official assessment status and applicable affirmations for each covered system?", "Affirming official", "Before award, annual review and material changes", [
    "An old result may no longer represent the work in scope.",
    "Confirm current records, applicable dates and changes using authorized systems. Only the responsible official handles the formal affirmation.",
    "A public or fictional reminder only. Omit official identifiers and status data.",
    "An undated internal dashboard.",
    "Rehearse a synthetic scope change before renewal and identify who escalates discrepancies.",
    "Use a private calendar in the authorized environment.",
    "The rehearsal identifies separate official status and affirmation checks without asserting either here."
  ]);

  // ot
  add("ot", "scope", "nist-ot", "Operational scope", "Identify the affected process", "Can the owner explain which operations could be affected by the maintenance request?", "Plant owner", "At request and scope change", [
    "A small service task may affect another production area.",
    "Review the work order with operations, maintenance and safety staff. Confirm dependencies from authorized documentation.",
    "Fictional process boundary and responsibility labels.",
    "A vendor task title alone.",
    "Ask who evaluates consequences for an adjacent process in a fictional case.",
    "Use a responsibility sketch with generic roles.",
    "The team identifies affected roles and the authority for resolving scope uncertainty."
  ]);
  add("ot", "risk", "nist-ot", "Safety coordination", "Review the permitted conditions", "Did the responsible authority confirm when maintenance could safely proceed?", "Safety lead", "Before each maintenance window", [
    "A schedule alone cannot establish acceptable plant conditions.",
    "Review evidence of the site’s safety assessment, required conditions, stop criteria and delegated authority.",
    "Synthetic decision timeline without plant settings.",
    "A calendar invitation.",
    "Compare a fictional delay with the documented authorization window and identify who must reconsider it.",
    "Add a safety decision reference to the work order.",
    "A qualified authority reviewed applicable conditions before work and reconsidered any change."
  ]);
  add("ot", "vendors", "cisa-ot", "Vendor oversight", "Confirm the service provider", "Was the support request tied to the correct provider, role and approved task?", "Maintenance lead", "For each vendor engagement", [
    "An unverified request may invite unauthorized support activity.",
    "Review the provider agreement, approved scope and plant sponsor’s confirmation using existing records.",
    "Fictional work order and approval status only.",
    "A forwarded message requesting access.",
    "Walk through a substitute technician scenario and identify the responsible verifier.",
    "Add a sponsor confirmation to the approved work order.",
    "The sampled request identifies authorized work and independent confirmation of the provider."
  ]);
  add("ot", "access", "cisa-ot", "Remote authorization", "Review time-limited permission", "Was remote maintenance necessary and authorized for a defined role and interval?", "Access administrator", "Before remote maintenance", [
    "Standing support permissions may outlast the need.",
    "Review the documented necessity, approved access method, identity checks, limited role and expiration with the site owner.",
    "Synthetic authorization timeline only. Exclude credentials and connection details.",
    "An ongoing support agreement alone.",
    "Compare a fictional session with its authorization start and end.",
    "Include an expiry decision in the approval checklist.",
    "The sample has prior authorization covering the task, role and full session interval."
  ]);
  add("ot", "session", "cisa-ot", "Maintenance supervision", "Account for the maintenance session", "Can the responsible operator reconcile the session with the permitted work?", "Shift supervisor", "During the authorized review and at handover", [
    "A handover can lose oversight of work in progress.",
    "Compare approved records of supervision, work performed, deviations and escalation decisions. Follow site procedures for real concerns.",
    "Fictional supervision and handover sequence.",
    "A note that the vendor connected.",
    "Use a synthetic shift change and check who retained stop authority throughout.",
    "Include active maintenance in the shift handover checklist.",
    "The record establishes uninterrupted responsibility and documented treatment of deviations."
  ]);
  add("ot", "release", "nist-ot", "Change management", "Trace a maintenance change", "Was each recorded change approved for the equipment and process in scope?", "Controls engineer", "For each proposed change", [
    "A repair may introduce an unreviewed process change.",
    "Review authorized engineering decisions, validation evidence and the approved contingency plan without changing live equipment.",
    "Synthetic change approval and validation status.",
    "A vendor completion notice.",
    "Compare a fictional extra task with the original scope and change authorization.",
    "Link the engineering review to the work order.",
    "The exercise accounts for each change and the required safety and engineering decisions."
  ]);
  add("ot", "closure", "cisa-ot", "Session closure", "Verify the end of temporary access", "Did an authorized reviewer confirm that maintenance access ended as agreed?", "Shift supervisor", "At session end or cancellation", [
    "Closing a ticket can leave a temporary permission unaccounted for.",
    "Compare the recorded end, permission withdrawal, outstanding exceptions and plant handover with the authorization.",
    "Fictional closeout sequence. Keep real logs in the approved system.",
    "A work order marked complete.",
    "Trace a canceled task through the decision to withdraw any previously granted access.",
    "Separate work completion and access closure on the checklist.",
    "Closure evidence addresses all temporary permissions and identifies any unresolved exception."
  ]);
  add("ot", "incident", "nist-ot", "Incident coordination", "Rehearse an unusual observation", "Would a maintenance concern promptly reach both plant operations and the response team?", "Incident coordinator", "At exercises and after role changes", [
    "An uncoordinated response can create a safety conflict.",
    "Use an offline tabletop exercise. Establish who receives reports, decides priorities and handles external obligations under the site plan.",
    "Fictional role sequence and agreed follow-up.",
    "A generic office response plan.",
    "Present an invented alert during maintenance and ask who has authority over plant decisions.",
    "Use a paper scenario with no live actions.",
    "The team identifies the safety authority, response owner and escalation route."
  ]);
  add("ot", "restore", "nist-ot", "Recovery planning", "Review recovery evidence", "Can the team show how an authorized recovery exercise was evaluated before acceptance?", "Recovery lead", "At scheduled recovery reviews", [
    "A saved copy may be unsuitable for the current configuration.",
    "Review prior authorized exercise records, version compatibility, dependencies and acceptance by plant staff. Do not conduct live tests here.",
    "Synthetic exercise result and acceptance decision.",
    "A successful file copy message.",
    "Compare an approved exercise with its stated recovery and safe operation criteria.",
    "Use a tabletop list to identify missing recovery decisions.",
    "The reviewer can trace the exercise to defined criteria, actual observations and an authorized outcome."
  ]);
  add("ot", "review", "nist-ot", "Management review", "Follow up a maintenance exception", "Are recurring access or work-order exceptions investigated and retested?", "Operations manager", "After exceptions and scheduled reviews", [
    "Repeated extensions may become routine without review.",
    "Compare maintenance histories, reasons for exceptions and assigned actions with subsequent work.",
    "Synthetic review findings and follow-up status.",
    "A count of closed tickets.",
    "Trace an invented repeated overrun to a later review of the revised planning process.",
    "Add exception trends to the maintenance review.",
    "The sample includes a cause, accountable action and later check against a defined measure."
  ]);

  // soc1
  add("soc1", "scope", "aicpa-icfr", "Financial reporting", "Identify the customer’s reliance", "Which service output affects an account or disclosure in the customer’s financial statements?", "Controller", "At engagement planning and service changes", [
    "A general request for assurance can miss the actual financial reporting dependency.",
    "Ask the customer and service auditor which process, output, account and reporting date or period matter.",
    "Approved scope discussion reference and fictional account label.",
    "A list of security features.",
    "Trace a synthetic transaction summary to the customer role responsible for posting it.",
    "Sketch the chain from service output to ledger account.",
    "The sample identifies affected reporting, accountable parties and open questions for the CPA."
  ]);
  add("soc1", "transaction", "aicpa-soc1", "Transaction processing", "Trace one transaction end to end", "Can you follow an authorized input through processing, adjustment and final output?", "Processing lead", "For each selected processing cycle", [
    "A manual adjustment could change the output without a clear origin.",
    "Use a synthetic transaction to map receipt, validation, processing, adjustments, rejection handling and delivery.",
    "Fictional transaction key, stage totals and review points.",
    "A final total without the input population.",
    "Work backward from the output and account for any adjustment.",
    "Reuse a blank batch cover sheet for the walkthrough.",
    "The selected amount and authorization reconcile across every applicable stage."
  ]);
  add("soc1", "objectives", "aicpa-soc1", "Control objectives", "Define what each control should achieve", "Does each proposed objective address a specific financial reporting risk?", "Controller", "At design review", [
    "A control may operate exactly as designed while overlooking duplicate postings.",
    "Describe the failure, affected assertion, responsible control and evidence. Identify checks expected from the customer.",
    "Risk, objective and responsibility references.",
    "A procedure title with no stated objective.",
    "Use a duplicate batch scenario to identify where detection and correction should occur.",
    "Use a table pairing each risk with a review step.",
    "The reviewer can connect the example risk to a precise objective and accountable control."
  ]);
  add("soc1", "vendors", "aicpa-soc1", "Service dependencies", "Explain outsourced processing", "Which responsibilities remain when another provider performs part of the transaction flow?", "Vendor owner", "At onboarding and scope changes", [
    "An outsourced calculation may fall between two reviews.",
    "Map provider inputs and outputs, oversight and customer responsibilities. Ask the CPA how the provider should be addressed.",
    "Service boundary, monitoring and exception review references.",
    "A vendor contract alone.",
    "Trace an invented provider correction to the service team and customer.",
    "Use an annotated flow with responsible roles at each handoff.",
    "Each sampled handoff has an owner, an expected check and a route for corrections."
  ]);
  add("soc1", "access", "aicpa-soc1", "Authority", "Review adjustment permissions", "Is authority to enter and approve adjustments consistent with assigned duties?", "Finance systems owner", "At role changes and scheduled reviews", [
    "One person may be able to enter and conceal an unsupported adjustment.",
    "Review assigned powers, approved exceptions and any independent compensating checks against actual activity.",
    "Role review and sampled approval references.",
    "A current staff list alone.",
    "Choose a historical adjustment and compare the roles in force at that time.",
    "Use the existing approval matrix in the review.",
    "The sample shows authorized roles and evidence of the applicable independent check."
  ]);
  add("soc1", "release", "aicpa-soc1", "Processing changes", "Review a calculation change", "Did a change to transaction logic receive appropriate financial review before use?", "Application owner", "Before deployment of affected changes", [
    "A rounding change can introduce many small discrepancies.",
    "Verify approved calculation rules, boundary cases, expected results, reviewer signoff and the deployed version.",
    "Fictional examples, test summary and release reference.",
    "A developer’s statement that tests pass.",
    "Recalculate an example on each side of a threshold and check the effective date.",
    "Keep a small set of approved synthetic calculation cases.",
    "The deployed logic matches approved results and timing for the sampled transaction types."
  ]);
  add("soc1", "reconcile", "aicpa-soc1", "Reconciliation", "Reconcile a batch across cutoff", "Can the reviewer explain differences between received, processed and delivered transactions near period end?", "Reconciliation lead", "Each close cycle", [
    "Late and rejected items may disappear between periods.",
    "Reconcile counts and amounts. Track holds, duplicates, rejections and carryovers in the approved records.",
    "Synthetic batch totals and exception disposition.",
    "A balanced grand total with no count comparison.",
    "Trace a rejected item into the next cycle and check that it appears only once.",
    "Add opening and closing exception counts to the reconciliation.",
    "The sample accounts for both counts and amounts with supported cutoff decisions."
  ]);
  add("soc1", "exception", "aicpa-soc1", "Exceptions", "Trace a corrected output", "Was a corrected file communicated and reconciled without duplicate posting?", "Operations lead", "On correction", [
    "A user entity could process both the original and replacement output.",
    "Link the original, approved replacement, recipient instructions and reconciliation in the controlled system.",
    "Fictional replacement sequence and acknowledgment status.",
    "A new filename without withdrawal instructions.",
    "Walk through an example in which a recipient saw the original before correction.",
    "Include the superseded output reference in the correction log.",
    "The replacement is authorized and the disposition of the earlier output is accounted for."
  ]);
  add("soc1", "testing", "aicpa-soc1", "Control evidence", "Establish the review population", "Can management explain how the list of control occurrences was assembled?", "Control owner", "For each relevant date or period", [
    "A list of successful jobs alone omits failed or skipped reviews.",
    "Compare the review calendar with source logs, interruptions and exceptions. Discuss period expectations and selection with the CPA.",
    "Population reconciliation reference and limitations.",
    "A handpicked successful run.",
    "Investigate an apparent missing day using an independent processing calendar.",
    "Annotate nonprocessing dates in the review schedule.",
    "The list reconciles to expected activity or identifies each unresolved difference."
  ]);
  add("soc1", "review", "aicpa-icfr", "Management review", "Prepare the service auditor discussion", "Have changes, exceptions and customer responsibilities been reviewed for the intended reporting scope?", "Service executive", "Before the CPA meeting", [
    "A service description may omit a change that affects user entities.",
    "Compare proposed scope with actual processing, known deviations and customer obligations. Ask the service auditor about open items and permitted use.",
    "Private discussion agenda and decision owners.",
    "A sales description copied into the review file.",
    "Select a process change and locate its impact on users, controls and evidence.",
    "Maintain a short change chronology for the CPA.",
    "The agenda identifies material questions, evidence owners and intended recipients for CPA review."
  ]);

  // soc3
  add("soc3", "scope", "aicpa-soc3", "Audience", "Clarify the need for a general-use report", "Does the intended audience need general assurance or detailed evidence about individual controls?", "Service executive", "When a request arrives", [
    "The requester may expect detailed test results that a general-use report does not provide.",
    "Document the audience, intended decision and detail needed. Confirm the appropriate engagement with the CPA.",
    "Audience description and questions for the CPA.",
    "A request for a generic compliance badge.",
    "Compare a public website visitor’s need with a buyer asking to inspect exceptions.",
    "Use two example reader profiles.",
    "Management can explain the difference in needs and has identified questions for the CPA."
  ]);
  add("soc3", "commitments", "aicpa-soc3", "Service promises", "Check what the service promises", "Can each proposed public statement be traced to a commitment that applies to the service?", "Service owner", "At scope review and promise changes", [
    "A marketing promise may extend beyond an examined service.",
    "Compare proposed wording with approved service terms, commitments and operating requirements.",
    "Internal claim register with approved references.",
    "An advertisement as its own supporting evidence.",
    "Choose an uptime statement and check the product tier and period it covers.",
    "Annotate a private draft with source references.",
    "Each selected statement has a supportable scope and unresolved language stays on hold."
  ]);
  add("soc3", "boundary", "aicpa-soc3", "System boundary", "Draw the service boundary", "Can a reader tell which products, locations and dependencies the proposed scope covers?", "System owner", "At engagement planning and major changes", [
    "One product’s assurance could be implied for the entire company.",
    "Map the proposed system and its interfaces. Ask the CPA to review boundaries and exclusions.",
    "Private boundary approval and version reference.",
    "A company-wide brand name.",
    "Test whether a newly acquired service is actually covered by the proposed boundary.",
    "Keep an internal list of products inside and outside scope.",
    "The reviewer can distinguish covered operations from adjacent or later additions."
  ]);
  add("soc3", "categories", "aicpa-soc3", "Trust services", "Connect topics to commitments", "Has management confirmed the relevant trust services categories with the CPA?", "Compliance lead", "During scoping", [
    "A general security statement may be interpreted as a privacy conclusion.",
    "Discuss security, availability, processing integrity, confidentiality and privacy in relation to the specific promises. Confirm applicable criteria and editions.",
    "Category decisions and unresolved questions for the CPA.",
    "A prior checklist with all topics selected.",
    "Match a proposed privacy statement to the agreed scope and assess whether it overreaches.",
    "Maintain a short category decision table.",
    "The sample identifies agreed topics and flags any unsupported inference for revision."
  ]);
  add("soc3", "vendors", "aicpa-soc3", "Third parties", "Review provider dependencies", "Are provider responsibilities and customer responsibilities reflected in the service discussion?", "Vendor owner", "At provider changes and review", [
    "A supplier’s report may be misread as assurance over the entire service.",
    "Identify material provider functions, management oversight and responsibilities retained by the customer. Discuss treatment with the CPA.",
    "Private dependency review and oversight references.",
    "A provider logo.",
    "Trace one service promise through an outsourced function to the owner who monitors it.",
    "Add a retained responsibility column to the provider register.",
    "The example has a clear boundary and review owner without attributing unexamined coverage."
  ]);
  add("soc3", "testing", "aicpa-soc3", "Control evidence", "Prepare evidence for the CPA", "Can management retrieve relevant control records across the proposed period?", "Control owner", "During the proposed period", [
    "A polished summary may conceal missing records.",
    "Reconcile expected activity with available evidence and exceptions in a restricted repository. Agree on the review approach with the CPA.",
    "Internal evidence references and coverage limitations.",
    "A single undated success screenshot.",
    "Review a period with missing activity and identify who can explain it.",
    "Maintain a private calendar of expected evidence.",
    "The sample accounts for records and gaps without drawing a conclusion about the whole period."
  ]);
  add("soc3", "incident", "aicpa-soc3", "Events", "Bring significant changes to review", "Have service incidents and changes been raised with the appropriate reviewers?", "Operations lead", "At significant events and before review", [
    "The proposed scope or wording may no longer reflect operations.",
    "Use approved incident processes. Discuss relevant events, impacts and corrective work with management and the CPA through restricted channels.",
    "Private discussion status without incident details.",
    "A dashboard showing only current availability.",
    "Walk through a fictional service interruption and identify how the CPA would learn of it.",
    "Add an event discussion checkpoint to engagement planning.",
    "The reviewer can trace the decision to escalate and the follow-up owner."
  ]);
  add("soc3", "claims", "aicpa-soc3", "Communications", "Challenge a public claim", "Could a reasonable reader infer a guarantee, certification or broader period from the draft wording?", "Communications lead", "Before external communication", [
    "A headline can imply a guarantee that the CPA never issued.",
    "Compare proposed statements with the authorized report and consult the CPA and legal team about wording, marks and permitted use.",
    "Internal language review and approval decision.",
    "A competitor’s website.",
    "Compare a proposed headline against the actual system, period and topics covered.",
    "Use a two-person review for draft wording.",
    "Any unsupported implication is removed or held for clarification before distribution."
  ]);
  add("soc3", "review", "aicpa-soc3", "Disclosure review", "Keep private records separate", "Can the team distinguish the CPA-issued artifact from internal preparation files?", "Disclosure owner", "Before any proposed distribution", [
    "A review packet can expose private details or be mistaken for an issued report.",
    "Keep ProofBench exports private. Use a separate controlled process for any publication and verify the intended artifact with the CPA.",
    "Internal artifact verification decision.",
    "A renamed internal packet.",
    "Use two synthetic filenames and ask reviewers which source establishes authority for distribution.",
    "Separate preparation and distribution folders with appropriate permissions.",
    "The rehearsal rejects every internal export as a public reporting artifact."
  ]);
  add("soc3", "release", "aicpa-soc3", "Distribution", "Control distribution and replacement", "Who confirms the authorized version and handles later changes to the published material?", "Publication owner", "At release and subsequent changes", [
    "An old link or stale statement can mislead readers about time or scope.",
    "In the approved publication process, verify the final CPA-issued file, its authority, accompanying wording and review date. Refer changes to the responsible reviewers.",
    "Private approval record and replacement owner.",
    "An old link without a version check.",
    "Simulate discovery of an obsolete link and identify who can withdraw or correct it.",
    "Keep a distribution register of authorized locations.",
    "The team can identify the authorized artifact and demonstrate a process for correcting outdated references."
  ]);
  return {sources,practices,covers,intros,questions,editions};
})();
