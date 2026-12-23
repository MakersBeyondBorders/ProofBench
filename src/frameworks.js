// Content additions for 1.6–1.9. The exercises, owners, frequencies and decision
// rules are local illustrations. No external catalog is fetched at runtime.
const EXT = (() => {
  const verified = '2026-12-23';
  const sources = [
    {
      id:'isms', title:'ISO · Information security management systems',
      edition:'ISO/IEC 27001:2022, edition 3, with Amd 1:2024',
      url:'https://www.iso.org/standard/27001',
      limits:'Public overview and amendment listing. Reconcile the complete requirements and Annex A with the licensed edition and your certification body.'
    },
    {
      id:'climate', title:'ISO · Climate action changes',
      edition:'ISO/IEC 27001:2022/Amd 1:2024',
      url:'https://www.iso.org/standard/88435.html',
      limits:'Published amendment. Review how climate-related conditions and interested parties affect your context with a qualified practitioner.'
    },
    {
      id:'soa', title:'ISO/IEC 27001 Auditing Practices Group · Statement of Applicability',
      edition:'SC 27/WG 1, N3298, 2022',
      url:'https://committee.iso.org/files/live/sites/jtc1sc27/files/resources/ISO-IECJTC1-SC27-WG1_N3298_Auditing%20Practices%20Note%20-%20SoA.pdf',
      limits:'Committee discussion of risk treatment and comparison with Annex A. Advisory material only. Confirm applicability against the current standard.'
    },
    {
      id:'lab', title:'ISO · Testing and calibration laboratories',
      edition:'ISO/IEC 17025:2017, edition 3',
      url:'https://www.iso.org/standard/17025',
      limits:'Public overview and status. Ask the accreditation body about the exact methods, sites, ranges and supplementary policies that apply.'
    },
    {
      id:'ilac-guidance', title:'ILAC · Decision rules and measurement uncertainty',
      edition:'G8:09/2019 and G17:01/2021',
      url:'https://ilac.org/publications-and-resources/ilac-guidance-series/',
      limits:'Published guidance index. G17 relates to testing. Ask your accreditation body for applicable policies on testing and calibration.'
    },
    {
      id:'nist-trace', title:'NIST · Metrological traceability',
      edition:'NIST policy and FAQ, Technical Note 2156',
      url:'https://www.nist.gov/metrology/metrological-traceability',
      limits:'Technical background for measurement results. A reference to NIST alone cannot establish traceability or fitness for use.'
    }
  ].map(item=>({...item,verified}));
  const covers = {
    soc:'Selected exercises for Security and each additional requested category. Confirm criteria, system boundaries and sampling with the independent CPA.',
    quality:'Selected manufacturing and management exercises informed by the public ISO 9001:2026 overview. Verify the contract edition and complete requirements with a qualified quality professional.',
    isms:'Selected ISO/IEC 27001:2022 exercises including context for the 2024 amendment. Complete your own risk treatment and full Annex A comparison with a qualified practitioner.',
    lab:'Selected ISO/IEC 17025:2017 exercises. A technical reviewer must assess methods, competence, uncertainty and traceability for the proposed scope of accreditation.'
  };
  const intros = {
    isms:'Start with the information you handle, the people who depend on it and the harm a failure could cause. Document the boundaries of your information security management system (ISMS). Follow one risk from treatment to a test of the control.',
    lab:'Pick a completed test or calibration. Follow the report back to the sample, method, operator, equipment and original observations. Define your scope by site, activity, method and range before discussing accreditation.'
  };
  const questions = {
    isms:[
      'Which locations, people, information, interfaces and outsourced services belong inside our ISMS scope?',
      'How should the 2024 climate amendment and the needs of interested parties affect our context review?',
      'What risk criteria and acceptance authority fit our actual commitments?',
      'Can we reconcile the Statement of Applicability to necessary controls, the whole Annex A reference set, recorded exclusions and supplier responsibilities?',
      'How much operating history and what evidence of internal audit, management review and follow-up will the certification body expect?'
    ],
    lab:[
      'Which activities, locations, methods, measurement ranges and calibration capabilities can we support in the proposed scope?',
      'Which local accreditation policies apply to traceability routes, proficiency testing, sampling and uncertainty reporting?',
      'What evidence will a technical assessor need for method verification or validation and personnel authorization?',
      'Which decision rule applies near an acceptance limit, how does it handle measurement uncertainty and what should we agree with the customer?',
      'Which management system approach and technical review arrangements suit this laboratory? How should we describe work outside the accredited scope?'
    ]
  };
  const practices=[];
  const catalog = new Map([...CONTENT.sources,...sources].map(s=>[s.id,s]));
  const add=(path,id,group,title,question,owner,frequency,notes,extra={})=>{
    const source={soc:'tsc',quality:'iso',isms:'isms',lab:'lab'}[path];
    const ref={quality:'Quality coaching',isms:'ISMS coaching',lab:'Laboratory coaching'}[path];
    const [risk,how,save,weak,check,cheap,rule]=notes;
    if(notes.length!==7)throw new Error('Incomplete practice '+id);
    practices.push({id,path,group,title,question,owner,frequency,source,ref,verified,
      edition:catalog.get(source).edition,limits:covers[path],accumulate:true,
      risk,how,save,weak,check,cheap,rule,...extra});
  };
  const soc=(category,ref,id,title,question,owner,frequency,notes)=>add('soc','soc-'+id,category,title,question,owner,frequency,notes,{category,ref,limits:'Selected '+category+' topic. Confirm applicability, commitments, timing and the actual control design with the CPA.'});
  const quality=(id,...args)=>add('quality','qms-'+id,...args);
  const isms=(id,...args)=>add('isms','isms-'+id,...args);
  const lab=(id,...args)=>add('lab','lab-'+id,...args);

  // 1.6 · Security and optional Trust Services categories
  soc('Security','CC6.5','retire','Retire devices safely',
    'Can you show what happened to the data on a retired device?', 'Asset custodian','Every return, reuse or disposal',[
    'A returned gateway could still contain customer readings.',
    'Match the device to its owner and data class. Keep it under control until the approved removal or destruction step is verified.',
    'Asset serial, handoff, method reference, completion time and verifier.',
    'A recycler invoice with only a total weight.',
    'Start with a shipped return and find the record for that serial before custody changed.',
    'Add a data clearance field to the existing return slip.',
    'The serial matches and the authorized clearance precedes release from custody.'
  ]);
  soc('Security','CC6.6','boundary','Check external access routes',
    'Can you account for each approved connection from outside the service?', 'Platform lead','At network changes and scheduled reviews',[
    'A vendor support connection may outlive its service agreement.',
    'List approved external connections, safeguards, sponsor and expiry. Reconcile them to the current configuration with the responsible administrator.',
    'Approved connection register, dated configuration review and closure tickets.',
    'A diagram without current approvals.',
    'Choose a time-limited support channel. Compare its recorded expiry and the administrator’s closure evidence.',
    'Add external connection owners to the network diagram.',
    'Each sampled connection has an active justification and agreed protection or evidence of closure.'
  ]);
  soc('Security','CC6.7','transfer','Verify transfers of information',
    'Does each sampled export reach only its authorized recipient through the agreed channel?', 'Data owner','Each restricted transfer',[
    'A diagnostic bundle could reach a supplier with unrelated customer data.',
    'Define allowed recipients and fields for support exports. Check the destination, authorization and delivery method before sending.',
    'Request ID, approved recipient role, field list and delivery log reference.',
    'A copy of the attachment with no recipient history.',
    'Trace one transfer back to its approval and compare the sent field list to the authorized subset.',
    'Use an export checklist in the support ticket.',
    'The exported fields, recipient and delivery method agree with the recorded authorization.'
  ]);
  soc('Security','CC6.8','software','Check software safeguards',
    'Do you know when a managed device loses its software protection?', 'IT lead','At deployment and scheduled inventory checks',[
    'An unattended monitoring station could miss required protection updates.',
    'Define approved software sources and protective settings. Reconcile coverage to the device list and route missing coverage for repair.',
    'Dated inventory, protection status, exception decision and recheck.',
    'A purchase receipt for unused licenses.',
    'Choose a station with an earlier coverage gap and trace the alert to its repair or approved exception.',
    'Compare the device list with a dated administration export.',
    'Each selected device meets the current baseline or has an authorized, time-limited exception.'
  ]);

  soc('Availability','A1.1','capacity','Plan for peak demand',
    'Will someone act before storage, traffic or queue growth breaks a service promise?', 'Operations lead','At each capacity review and major rollout',[
    'A new sensor fleet could fill a queue during the first busy shift.',
    'Relate peak load and forecast growth to a service target. Set a trigger, owner and expansion lead time.',
    'Dated peak metrics, forecast assumptions, threshold and capacity decision.',
    'A quiet-hour utilization snapshot.',
    'Pick a past peak. Compare available headroom and actual response time with the thresholds in effect.',
    'Plot the busiest interval from existing monitoring exports.',
    'A forecast crossing the local trigger leads to an owned decision in time to protect the agreed target.'
  ]);
  soc('Availability','A1.2','resilience','Review recovery dependencies',
    'Would recovery still work if the primary site or provider were unavailable?', 'Service owner','After architecture changes and at continuity reviews',[
    'The only recovery instructions could be locked inside the affected service.',
    'Map power, environment, backup location, communication and recovery access dependencies. Assign a fallback to each material failure.',
    'Dependency map, provider coverage checks and dated fallback decisions.',
    'A general provider uptime claim.',
    'Walk through a primary-site outage and identify how operators would reach the needed records and alternate infrastructure.',
    'Annotate the existing architecture drawing with common dependencies.',
    'Every critical dependency in the scenario has a usable fallback or an escalated gap.'
  ]);
  soc('Availability','A1.3','recovery','Exercise service recovery',
    'Has the team measured a complete recovery against the targets promised to customers?', 'Continuity lead','At the approved exercise interval',[
    'A restored database may still leave customer dashboards unavailable.',
    'Define the service start and stop points for the exercise. Include data recovery, access, downstream checks and return to routine operations.',
    'Scenario, authorized test environment, service timestamps, data age, decisions and retest.',
    'A backup job receipt.',
    'Compare the first usable dashboard and last recovered reading with the agreed downtime and data-loss objectives.',
    'Rehearse on an isolated representative service with synthetic readings.',
    'Both the restored service and the recovered data satisfy the documented exercise objectives.'
  ]);

  soc('Processing Integrity','PI1.1, PI1.2','input','Validate incoming measurements',
    'Can operators explain how an invalid unit, duplicate or missing reading is handled?', 'Data engineer','Each input specification or parser change',[
    'A temperature in Fahrenheit could silently enter a Celsius series.',
    'Define units, identifiers, expected sequence and rejection behavior. Reconcile received, accepted and rejected readings.',
    'Input specification, synthetic test vectors and matched acceptance or rejection records.',
    'A chart showing only accepted values.',
    'Submit a controlled test set containing a valid reading, a duplicate and a wrong unit in a test environment.',
    'Keep a short reference CSV alongside the input specification.',
    'Each test row has the documented disposition and the input counts reconcile.'
  ]);
  soc('Processing Integrity','PI1.3','processing','Check calculations and retries',
    'Does the same approved calculation apply when a job is retried?', 'Application lead','When processing logic changes or a replay occurs',[
    'Retrying a partial import could double the reported energy usage.',
    'Define a reference result and a safe retry point. Record job identifiers and reconcile the final results against an independent calculation.',
    'Input IDs, formula revision, run and retry IDs, expected and actual totals.',
    'A job marked successful without output checks.',
    'In a test copy, replay a small batch spanning a reporting cutoff and compare per-device totals.',
    'Hand-check one small series against the approved formula.',
    'Original and replayed data yield the intended result with no missing or repeated contributions.'
  ]);
  soc('Processing Integrity','PI1.4','output','Reconcile delivered reports',
    'Can you trace an output to its intended recipient, reporting interval and source totals?', 'Reporting lead','Each reporting cycle',[
    'A complete internal report could reach the buyer with the last hour missing.',
    'Define the output cutoff, expected audience, delivery time and completeness checks. Reconcile the delivered copy to the approved run.',
    'Report ID, source counts, output totals, cutoff and delivery receipt.',
    'An internal preview that was never delivered.',
    'Choose a report at a month boundary. Compare its totals, recipient and delivery time to the specification.',
    'Add a record count and job ID to the report footer.',
    'The delivered report matches the approved population, destination and timing rule.'
  ]);
  soc('Processing Integrity','PI1.5','storage','Check stored processing records',
    'Can an archived reading be retrieved with the right value, timestamp and processing history?', 'Data custodian','Each archival change and planned retrieval check',[
    'An archive conversion could preserve values but discard time zones.',
    'Name the fields and metadata to preserve at each stage. Compare selected originals to the stored and retrieved versions.',
    'Archive batch, field mapping, retrieval record and reconciliation decision.',
    'A storage volume total without record checks.',
    'Sample a reading near a date change and compare its units, time zone and identifier across stages.',
    'Keep a small synthetic reference set for migration tests.',
    'Required fields and their meaning survive the complete storage and retrieval path.'
  ]);

  soc('Confidentiality','C1.1','classify','Identify restricted information',
    'Can staff identify a restricted drawing and the handling terms that follow it?', 'Information owner','At intake and changes to handling terms',[
    'A supplier design file could enter a general collaboration folder.',
    'Translate contract terms into an information label, approved storage, allowed recipients and an accountable owner. Include working copies.',
    'Terms reference, classification decision, storage review and permitted roles.',
    'A confidentiality agreement with no handling instructions.',
    'Trace one buyer drawing through engineering and purchasing. Confirm each copy has an authorized audience.',
    'Put the handling label on the drawing index.',
    'Each sampled copy follows the restrictions in effect for the information.'
  ]);
  soc('Confidentiality','C1.2','disposal','Close out confidential copies',
    'Can you account for restricted copies when a project ends?', 'Records lead','At contract close and retention expiry',[
    'A design may remain in a contractor workspace after a return obligation takes effect.',
    'Confirm authorized retention, holds and return or disposal instructions. Track active copies, temporary exports and backup handling separately.',
    'Copy register, authority to act, hold review, completion records and remaining due dates.',
    'A deleted top-level folder with no copy inventory.',
    'Choose a completed job. Trace each identified copy to return, disposal or an authorized retention decision.',
    'Add a closeout sheet to the project file.',
    'Every sampled copy has a documented disposition consistent with the applicable terms.'
  ]);

  soc('Privacy','P1.1','notice','Match notices to actual collection',
    'Does the notice people receive describe what the service does with their information?', 'Privacy lead','Before collection changes and at notice reviews',[
    'An optional support form could start collecting a phone number without updated information for users.',
    'Map each collection point to a notice version, effective date and approved use. Review proposed changes with the privacy owner.',
    'Versioned notice, field inventory, approval and evidence of where it appeared.',
    'Today’s notice offered as proof of last year’s wording.',
    'Trace a historical form release to the notice in effect and the actual fields captured.',
    'Keep form and notice version numbers in the release ticket.',
    'The notice and delivery point reflect the approved practice for the sampled date.'
  ]);
  soc('Privacy','P2.1, P3.1, P3.2','consent','Respect collection choices',
    'Where a choice or explicit consent is required, can you show the choice was honored?', 'Product owner','On changes to collection or preferences',[
    'A disabled optional feature may continue collecting information.',
    'Agree when permission is required with the privacy adviser. Record each choice and its effective time, including withdrawal, then check dependent systems.',
    'Choice wording version, dated preference reference and collection test.',
    'A screenshot of a blank consent control.',
    'Use test identities that accept, decline and withdraw. Compare the resulting collection with approved behavior.',
    'Add preference cases to the ordinary release test sheet.',
    'The sampled collection matches the authorized purpose and the applicable choice at that time.'
  ]);
  soc('Privacy','P4.1, P4.2, P4.3','retention','Limit use and retention',
    'Do you know why personal data is still held and which uses remain authorized?', 'Records owner','Each retention review and new use',[
    'Support details retained for follow-up could later be reused for an unrelated purpose.',
    'Link each purpose to approved uses, retention triggers, exceptions and the responsible system owner. Check expiry and authorized disposal.',
    'Purpose register, schedule, hold decisions and dated disposal verification.',
    'A policy without any evidence of execution.',
    'Follow one expired test record and one approved hold across the relevant stores.',
    'Review one data class at a time on a shared schedule.',
    'Use and retention match the applicable decision, including any justified hold.'
  ]);
  soc('Privacy','P5.1, P5.2, P7.1','rights','Follow access and correction requests',
    'Can an authorized request reach all relevant records without exposing another person’s data?', 'Privacy operations lead','Each access or correction request',[
    'An updated account may still display an obsolete address in an export.',
    'Verify the requester under the approved procedure. Track affected systems, access decisions, corrections, refusals and communications.',
    'Redacted request ID, verification decision, affected systems and outcome timeline.',
    'A closed ticket without the result or response.',
    'Use a fictitious case to trace a corrected address through the account and its downstream report.',
    'Add system-by-system completion fields to the request log.',
    'The response, corrections and any justified refusal meet the approved rules and deadlines.'
  ]);
  soc('Privacy','P6.1, P6.2, P6.4, P6.5','disclosure','Account for third-party disclosures',
    'Can you explain what a provider received and which privacy commitments applied?', 'Vendor manager','At provider changes and disclosure reviews',[
    'A subcontractor could see personal information outside the approved support use.',
    'Identify recipients, permitted fields, approved basis, notification arrangements and provider commitments. Compare these to actual transfers.',
    'Provider agreement version, decision, permitted fields and disclosure log references.',
    'An approved supplier name without service details.',
    'Reconcile one outbound file to the authorized recipient and review its notification arrangements.',
    'Extend the supplier register with disclosure purpose and restrictions.',
    'Each sampled disclosure has a recorded basis, authorized scope and applicable provider commitments.'
  ]);
  soc('Privacy','P6.3, P6.6','breach','Record disclosure incidents',
    'Can the team reconstruct an unintended disclosure and the notification decisions?', 'Incident lead','Each suspected disclosure and scheduled exercise',[
    'A mistaken file delivery could be corrected without assessing the effect on people.',
    'Record discovery, data classes, impact and escalation. Ask qualified advisers to determine applicable notifications, recipients and deadlines.',
    'Redacted chronology, decision authority, reasons and dispatch references where applicable.',
    'A message saying the file was recalled.',
    'Reconstruct a simulated misdelivery. Compare the review, escalation and communications to the applicable plan.',
    'Use a separate privacy decision section in the incident log.',
    'The record accounts for the response and each required notification or documented decision against notification.'
  ]);
  soc('Privacy','P8.1','complaints','Resolve privacy complaints',
    'Do complaints lead to a communicated decision and a check for recurring issues?', 'Privacy lead','Each complaint and scheduled trend review',[
    'Repeated preference failures may look like unrelated support requests.',
    'Route complaints to a named reviewer. Record the investigation, response, escalation and any action on a recurring cause.',
    'Pseudonymous case reference, outcome, response date and later trend review.',
    'A count of completed tickets.',
    'Select two related complaints and examine whether the team checked the underlying process after its response.',
    'Use a privacy tag and a restricted case reference in the support queue.',
    'The selected cases have documented outcomes, timely communication and assigned follow-up where needed.'
  ]);

  // 1.7 · Quality management beyond the original eight shop exercises
  quality('scope','Context','Describe the quality system',
    'Can a customer tell which products, sites and outsourced steps the quality system covers?', 'Quality manager','At scope changes and planned context reviews',[
    'A subcontracted assembly step could fall between the buyer’s and supplier’s checks.',
    'Map the route from enquiry to field support. Name process owners, interfaces, external conditions, interested parties and any work excluded with reasons.',
    'Approved scope, process map, obligations and boundary decisions.',
    'An organization chart with no process interfaces.',
    'Trace a real order through an outsourced step. Ask both owners who checks its output and handles a rejection.',
    'Mark responsibilities and handoffs on a single process sketch.',
    'The scope accounts for the sampled work, including external steps and the reasons for any limits.'
  ],{accumulate:false});
  quality('leadership','Leadership','Check the authority to stop work',
    'Can an operator raise a quality concern when a delivery commitment is at risk?', 'General manager','At training, role changes and escalation reviews',[
    'Schedule pressure could override a material hold without an authorized decision.',
    'Communicate the quality policy in terms of real decisions. Name the people who can stop work, release a hold and resolve conflicting instructions.',
    'Role assignments, escalation route, hold decision and leadership response.',
    'A signed policy displayed away from the work area.',
    'Ask a new operator what happens when a test fails just before dispatch. Compare the answer with a recent hold.',
    'Put the escalation route on the lot traveler.',
    'The operator can raise the issue and only the designated role can authorize a disposition.'
  ]);
  quality('risk','Planning','Plan for risks and opportunities',
    'Do you decide how to handle a likely defect and separately evaluate a possible improvement?', 'Process engineer','At process changes and planning reviews',[
    'A new fixture might reduce rework but introduce a false acceptance path.',
    'Compare current failure modes and improvement opportunities. For each selected action, define a pilot, safeguards, owner and measure of effect.',
    'Risk decision, opportunity assessment, trial plan and measured results.',
    'An idea list without owners or acceptance rules.',
    'Review a fixture trial. Check both its effect on rework and its ability to reject a known defect.',
    'Add separate risk and opportunity columns to the change request.',
    'The pilot addresses the identified risk and measures the intended benefit against an agreed baseline.'
  ]);
  quality('objectives','Performance','Measure a quality objective',
    'Can the team recalculate a key quality measure and explain what happens if it misses its target?', 'Quality analyst','Each reporting interval',[
    'A falling return rate may hide excluded repeat repairs.',
    'Define the population, numerator, denominator, target, review date and owner. Decide how to handle missing data and small volumes.',
    'Measure definition, source population, dated calculation and owner decision.',
    'A percentage with no sample size.',
    'Recalculate one period from the repair log. Check repeat returns and periods without shipments.',
    'Publish counts beside the rate in the existing production sheet.',
    'The measure is reproducible and misses or missing denominators have an explicit review decision.'
  ]);
  quality('order','Customer commitments','Review changes to orders',
    'Does the team resolve conflicting requirements before accepting a job or change?', 'Contract lead','Before order acceptance and each amendment',[
    'A quote may allow a tolerance that a revised buyer drawing rejects.',
    'Compare the quote, order, drawing, regulatory constraints and testing capability. Resolve differences with the buyer and pass the agreed version to production.',
    'Order revisions, feasibility review, buyer clarification and production handoff.',
    'A purchase order received without a recorded review.',
    'Pick an amended order and trace the changed limit into the inspection plan used on the first affected lot.',
    'Use a redline and a short capability checklist.',
    'The accepted version is feasible and each sampled change reached affected workers before use.'
  ]);
  quality('design','Design control','Verify design changes',
    'Where you own the design, can you trace a change to both the specification and its intended use?', 'Design authority','Each controlled design change',[
    'A replacement component may meet the drawing while changing the sensor’s field behavior.',
    'Identify design inputs, review the change, check outputs against requirements and evaluate intended use under representative conditions. Track unresolved issues to a release decision.',
    'Input revision, design review, verification record, validation rationale and release decision.',
    'A working prototype with no acceptance criteria.',
    'Follow a changed sensor range from buyer need through bench measurements and a representative use case.',
    'Keep one trace row per changed design input.',
    'The selected change meets its defined requirements and has an authorized decision on fitness for use.'
  ]);
  quality('process','Production','Control a production handoff',
    'Can the next shift distinguish approved work in progress from material awaiting a decision?', 'Production lead','At each shift change or setup',[
    'A partly tested lot could enter final packing after a shift change.',
    'Identify each lot and operation, setup conditions, completion status, outstanding holds and the person receiving the handoff.',
    'Traveler or production log, setup checks and handoff signoff.',
    'A handwritten quantity with no lot number or status.',
    'Select a lot spanning two shifts. Reconcile the counts, completed steps and any holds at both ends.',
    'Attach a status card to each lot container.',
    'The receiving shift can reconcile the quantity and identify the next authorized step.'
  ]);
  quality('feedback','Performance','Connect customer feedback to production',
    'Can you connect a recurring complaint to the affected orders and a decision about improvement?', 'Service manager','At complaint intake and trend reviews',[
    'Repeated sensor drift may be replaced under warranty without reaching engineering.',
    'Group feedback, returns and satisfaction signals by product and period. Investigate recurring patterns and assign follow-up to the responsible process owner.',
    'Case references, related lots, field findings, decision and customer communication.',
    'A satisfaction average that omits service tickets.',
    'Trace two similar returns to their lot history and check whether the decision considered the wider population.',
    'Use a short failure-code list in the support log.',
    'The sampled trend has a documented evaluation, customer response where needed and an owned follow-up decision.'
  ]);
  quality('audit','Internal audit','Audit a process end to end',
    'Can an objective reviewer show which processes were checked and what was found?', 'Audit coordinator','Per the approved audit programme and after material changes',[
    'Routine checks could repeatedly miss the handoff where a defect escaped.',
    'Plan audits around process importance, changes and earlier findings. Agree criteria, scope and sampling before assigning an objective reviewer.',
    'Programme, independence check, workpapers, sampled IDs, findings and follow-up.',
    'A signed checklist with no traceable samples.',
    'Compare the programme to completed audits. Reconstruct one conclusion from the referenced job records.',
    'Arrange a cross-review between competent people from different processes.',
    'The audit covers its planned criteria and sampled evidence supports the reported findings and follow-up.'
  ]);
  quality('review','Management review','Track management decisions',
    'Can management trace a resource or process decision to quality performance and later results?', 'General manager','At planned management reviews',[
    'A recurring inspection bottleneck may remain unresolved across several meetings.',
    'Review objectives, customer feedback, audit findings, supplier performance, risks, opportunities and prior actions. Assign decisions, resources, owners and dates.',
    'Input pack, decisions, resources committed and previous action status.',
    'A calendar invitation or attendance list.',
    'Select a prior equipment request. Compare the documented decision, actual change and subsequent process performance.',
    'Keep a decision log beside the ordinary management agenda.',
    'The decision is traceable to reviewed inputs and its effect or open follow-up is documented.'
  ]);

  // 1.8 · Information security management. The operational checks are examples
  // for a firm that selected those controls through its own risk treatment.
  isms('scope','Context','Set the ISMS boundary',
    'Can you explain which information, activities and external dependencies the ISMS covers?', 'ISMS lead','On material changes and planned context reviews',[
    'Customer support could rely on a shared service that falls outside the documented boundary.',
    'Trace one information flow through people, sites, systems and suppliers. Record interested parties and their needs. Evaluate whether climate-related disruption affects the scope or commitments.',
    'Scope decision, interface map, interested-party needs and context assessment.',
    'A list of servers with no business process or third-party responsibilities.',
    'Follow a service request from a remote employee to a supplier. Identify who owns the controls at each boundary and review the context decision.',
    'Add boundary and dependency annotations to a current service map.',
    'The sampled flow has an accountable owner at each interface and the scope reflects the recorded context decisions.'
  ],{accumulate:false,ref:'ISMS context · Amd 1:2024'});
  isms('leadership','Leadership','Assign security decisions',
    'Do people know who owns security policy, resolves conflicts and authorizes resources?', 'Managing director','At policy reviews and changes in responsibility',[
    'An overdue protection measure might remain unfunded because each team expects another to pay.',
    'Link policy commitments to named decision makers, backups and escalation routes. Record management decisions on unresolved risks and resource requests.',
    'Approved policy, communicated roles and dated resource decision.',
    'A policy template without an owner.',
    'Pick one delayed action. Ask the responsible person who could authorize resources and verify the answer against a recorded decision.',
    'Use a short authority table in the policy.',
    'The selected commitment has an accountable owner with a working route to management.'
  ]);
  isms('risk','Risk assessment','Apply consistent risk criteria',
    'Can two people explain why a security risk received its rating and who owns it?', 'Risk coordinator','At planned reassessments and significant changes',[
    'Teams could treat equal impacts differently or overlook the effect of incorrect readings.',
    'Define likelihood, impact and acceptance scales. Examine loss of confidentiality, integrity and availability. Describe the event, affected information, consequences and owner.',
    'Risk method version, rationale, initial rating and risk owner.',
    'An unexplained red square on a matrix.',
    'Have a second reviewer score a supplier outage using the approved method and reconcile differences.',
    'Publish an example for each rating on a one-page rubric.',
    'The recorded rationale and owner support a reproducible rating and a decision against the local criteria.'
  ]);
  isms('treatment','Risk treatment','Agree on residual risk',
    'Do risk owners approve the treatment plan and decide what remains acceptable?', 'Risk owner','For each treatment and reassessment',[
    'A planned safeguard might be credited before it works.',
    'Compare treatment options and record necessary controls, responsibilities, deadlines and a test. Keep forecasts separate from observed residual risk. Record owner approval and acceptance decisions.',
    'Treatment plan, control reference, implementation evidence, test and owner decision.',
    'A reduced score based solely on a future purchase.',
    'Trace a risk through a completed treatment and check that a reviewer considered the measured result before acceptance.',
    'Add an acceptance decision and evidence link to the risk register.',
    'The owner approved the plan and any accepted remaining exposure has a defensible basis and review trigger.'
  ]);
  isms('soa','Applicability','Justify control selection',
    'Can you reconcile the Statement of Applicability with the risk treatments and the complete Annex A reference set?', 'ISMS lead','At control, contract or risk changes',[
    'A copied control list may omit a necessary supplier or custom safeguard.',
    'Identify necessary controls from risks and obligations. Compare them with the full Annex A reference set. Record inclusion reasons, implementation status and reasons for exclusions. Include necessary custom and outsourced controls.',
    'Versioned Statement of Applicability, comparison record, risk links and decisions.',
    'A generic list marked applicable without reasons.',
    'Select an inclusion, an exclusion and a supplier responsibility. Trace each to its rationale and compare the stated status with evidence.',
    'Create a cross-reference sheet using identifiers from your licensed copy.',
    'The recorded comparison accounts for each selected decision and the statement includes necessary controls beyond the reference set.'
  ],{accumulate:false,ref:'Risk treatment · 6.1.3 · SC 27 guidance',limits:'Topical link supported by SC 27 discussion N3298. This exercise cannot replace a full comparison or generate an authoritative Statement of Applicability.'});
  isms('objectives','Performance','Measure a security objective',
    'Does each selected security objective have a usable measure and an owner who acts on it?', 'Security manager','Each defined reporting cycle',[
    'An improving closure rate might exclude high-risk systems that stopped reporting.',
    'Set a target, owner, resources and review date. Record the population, exceptions, method, missing data and decisions on missed targets.',
    'Objective, data source, numerator and denominator, review and action.',
    'A percentage without a time window or population.',
    'Recompute the on-time access review rate from the full list of due systems, including systems without responses.',
    'Add a denominator and exceptions column to a recurring work list.',
    'The reported result is reproducible, missing data is visible and a miss receives an owned response.'
  ]);
  isms('training','People','Demonstrate security competence',
    'Can a person in a sensitive role demonstrate the decision they were trained to make?', 'Team lead','Before assignment and when duties change',[
    'A support agent may know the policy title but release records to an unverified requester.',
    'Identify the skills needed for the role. Use a realistic exercise, record the assessor’s decision and address gaps before expanding authority.',
    'Role requirements, observed exercise, result, corrective training and recheck.',
    'A training invitation without attendance or demonstrated skill.',
    'Ask a new support agent to handle a fictitious request for an account export and observe the verification and escalation steps.',
    'Add two short cases to existing onboarding.',
    'The person demonstrates the role-specific safeguards or the manager restricts affected duties pending a recheck.'
  ]);
  isms('documents','Document control','Control security instructions',
    'Can an operator locate the authorized instruction that applied on a past incident date?', 'Document owner','At issue, revision and periodic review',[
    'A stale escalation list may direct confidential information to a former provider.',
    'Assign document IDs, authors, approvers and effective dates. Protect restricted content, withdraw superseded use copies and retain the history under agreed rules.',
    'Controlled register, revision approval, distribution record and archived version.',
    'A recently edited file with no effective date.',
    'Compare the version referenced by an incident to the approved revision effective at that time.',
    'Use a read-only current folder and a separate restricted archive.',
    'The selected instruction was approved, available to the right users and traceable to its effective version.'
  ]);
  isms('assets','Information handling','Trace a sensitive asset',
    'For information requiring protection, can you account for its owner, copies and end of use?', 'Information owner','At creation, handoff and retirement',[
    'A service export on a returned support laptop may be forgotten.',
    'Identify the asset and relevant information. Apply handling rules, assign custody and confirm return or authorized disposal when use ends.',
    'Inventory ID, classification, custodian history and return or disposal decision.',
    'A purchase ledger with no user or data class.',
    'Select a retired support device. Trace its custody and the handling decision for local working copies.',
    'Extend the asset list with information class and last verified custodian.',
    'The sampled asset and its information have an accountable owner and documented end-of-use status.'
  ]);
  isms('access','Access management','Review role changes and privileges',
    'Where access control is selected, do actual permissions follow the current job and approved need?', 'System owner','At role changes and periodic access reviews',[
    'An engineer who moved to sales might retain production privileges.',
    'Match current roles and service accounts to approved entitlements. Review inherited permissions, exceptions and expiry dates. Track requested changes to verification.',
    'Dated access population, approvals, review decisions and resulting changes.',
    'A role description without actual permissions.',
    'Compare one transfer and one privileged account to the access list after the change.',
    'Annotate an export with keep, change or remove decisions.',
    'Selected rights match authorized need or have a documented correction and accountable follow-up.'
  ]);
  isms('departure','Access management','Verify access withdrawal',
    'Can you demonstrate when a departing person lost each assigned form of access?', 'IT lead','Each departure or end of contract',[
    'A contractor may keep repository or remote access after the main account closes.',
    'Start from the assignment list. Set deadlines from the applicable procedure. Reconcile identity, applications, remote access, physical items and transferred responsibilities.',
    'End time and zone, authorization, assigned systems, revocation events and exceptions.',
    'A present-day account status without its historical change time.',
    'Choose one contractor. Compare each removal event to the agreed deadline and investigate missing logs separately.',
    'Add one row per system to the departure ticket.',
    'Each assigned access path has evidence of timely withdrawal against the actual rule or an explicit finding.'
  ]);
  isms('vendors','Suppliers','Evaluate a provider’s retained duties',
    'Do you know which safeguards the supplier operates and which ones your own staff must perform?', 'Supplier owner','At selection, renewal and service changes',[
    'A cloud contract could cover infrastructure while assigning backup settings to the customer.',
    'Map relevant supplier activities to the security risks, approved requirements and internal duties. Check scope, applicable dates, exceptions, changes and exit arrangements.',
    'Contract references, provider assessment, control responsibilities and follow-up.',
    'An unrelated provider certificate.',
    'Choose one hosted system and trace a retained duty to your own operating evidence.',
    'Add responsibility and review-date columns to the purchasing register.',
    'The assessed service matches the contract and each selected retained duty has an owner and supporting record.'
  ]);
  isms('release','Change control','Check an authorized change',
    'If release controls are part of treatment, can you reconstruct the decision for a production change?', 'Release manager','Each production change',[
    'An emergency fix could bypass the test that protects customer data.',
    'Match the change request to the released build. Identify required tests, authorization, contingency arrangements and any documented emergency path.',
    'Build identifier, test result, approval record, release time and exception decision.',
    'An approval that references another build.',
    'Trace a production event to the exact reviewed version. Compare timing and independence with the procedure then in force.',
    'Keep build and review IDs in the deployment record.',
    'The release meets its approved change route and every exception is separately authorized and reviewed.'
  ]);
  isms('restore','Continuity','Test a recovery safeguard',
    'Can the team recover the information needed to resume the selected activity?', 'Continuity lead','At scheduled restoration tests and material changes',[
    'A restored database may lack the configuration that makes it usable.',
    'Choose a recovery scenario from the treatment plan. Use an authorized isolated exercise, record start and finish, and verify representative records and dependencies.',
    'Recovery plan version, backup ID, observed duration, data age and usability checks.',
    'A successful copy notification.',
    'Compare the recovered records and usable service to your stated recovery and data-loss objectives.',
    'Include a small reference transaction in a planned recovery drill.',
    'The selected exercise demonstrates the agreed recovery objectives or records a specific remediation need.'
  ]);
  isms('incident','Incident response','Exercise security decisions',
    'Can the team demonstrate who assesses an event and directs the response?', 'Incident coordinator','Each incident and planned exercise',[
    'An escalation could stop at a mailbox that nobody monitors.',
    'Use the response plan to classify a reported issue, assign a lead, decide containment and notification, verify recovery and document lessons.',
    'Timeline, basis for classification, assigned decisions and follow-up.',
    'A meeting invitation without decisions.',
    'Run a lost-device tabletop. Compare who was contacted, what information was available and what the team decided to the approved plan.',
    'Use a timekeeper and an ordinary ticket template.',
    'The sampled response follows its escalation route, accounts for required decisions and assigns improvement actions.'
  ]);
  isms('audit','Internal audit','Sample security controls objectively',
    'Can a reviewer independent of the activity reproduce an internal audit conclusion?', 'Audit coordinator','Per the approved audit programme',[
    'Audits focused on policies could miss a recurring operational failure.',
    'Plan around the scope, risk, changes and previous results. Assign competent objective reviewers, define criteria and record both conforming and adverse observations.',
    'Programme, review scope, sample basis, workpapers, findings and follow-up.',
    'A checklist containing only yes answers.',
    'Reconstruct one finding from a dated sample. Compare the reviewer’s responsibilities with the activity being checked.',
    'Arrange a peer review across teams and record potential conflicts.',
    'The selected conclusion follows from recorded criteria and evidence, with objective review and assigned follow-up.'
  ]);
  isms('review','Management review','Review ISMS performance',
    'Has management used the results of the ISMS to make specific decisions?', 'Executive sponsor','At planned management reviews',[
    'Known supplier risks might persist while leaders see only closed ticket counts.',
    'Bring changes, risk decisions, treatment progress, performance measures, audit results, feedback and prior actions to management. Record resources, changes and improvement decisions.',
    'Review inputs, participant roles, decisions, owners, timing and follow-up.',
    'An agenda without recorded outcomes.',
    'Follow one overdue treatment from the input pack to a management decision and subsequent status.',
    'Add a decision and follow-up register to the leadership meeting.',
    'The reviewed inputs lead to recorded decisions and prior commitments receive a documented status check.'
  ]);
  isms('corrective','Improvement','Check a remedy on a later event',
    'Did the team establish why a security control failed and verify its correction?', 'Control owner','Each identified nonconformity',[
    'Closing one missed departure ticket can leave the same handoff gap for the next contractor.',
    'Contain the issue, examine similar cases, identify cause, assign action and plan a later test. Reconsider risk treatment if the result is unsatisfactory.',
    'Original finding, affected population, cause, action and later test with decision.',
    'A closed task with no effectiveness evidence.',
    'Check a later event under the revised process and compare it with the original failure mode.',
    'Require the action ticket to link to a later sample.',
    'The sample meets the agreed effectiveness test or the issue stays open with a revised action.'
  ]);

  // 1.9 · Testing and calibration laboratory exercises
  lab('scope','Scope and contract review','Match a request to laboratory capability',
    'Before accepting work, do you confirm the requested method, site, range and reporting conditions?', 'Technical manager','At enquiry and whenever the request changes',[
    'An accredited laboratory could accept a range it has never demonstrated.',
    'Compare the request with demonstrated capabilities, current scope and available resources. Identify outsourced work, sampling duties and any requested conformity statement. Resolve differences with the customer.',
    'Request, authorized scope reference, capability comparison, agreed changes and reporting terms.',
    'A general accreditation certificate without its scope.',
    'Select a reported result near the edge of a range. Confirm the actual site, method, range and any scope claim.',
    'Add a capability check to the quotation form.',
    'The sampled service fits documented capability and its accreditation status is represented accurately.'
  ]);
  lab('impartiality','Impartiality','Protect technical judgment',
    'Can staff report pressure to alter a result and obtain an independent decision?', 'Laboratory director','At assignment, changes of interest and reported pressure',[
    'A production team could pressure its own laboratory to release a marginal lot.',
    'Identify commercial, reporting and personal relationships that could influence work. Record the risk, safeguard and route for independent escalation.',
    'Conflict assessment, assigned reviewer, safeguards and escalation decision.',
    'A policy declaration without consideration of the actual job.',
    'Walk through an urgent retest requested by the person responsible for shipment. Identify who can authorize the retest and review the result.',
    'Add a conflict prompt to assignment and review records.',
    'The identified pressure has a documented safeguard and a technically defensible disposition.'
  ]);
  lab('confidentiality','Confidentiality','Control release of laboratory information',
    'Do staff know who may receive a report, raw observations or a customer’s sample details?', 'Laboratory manager','At order review and each disclosure',[
    'A report may reveal proprietary drawings or results to an unapproved recipient.',
    'Record agreed recipients, access conditions and exceptions for compelled disclosure. Confirm applicable notice and approval duties with the responsible adviser.',
    'Recipient authorization, release record, notice decision and restriction references.',
    'A distribution list copied from a different job.',
    'Trace a corrected report to its actual recipients and compare them with the applicable agreement.',
    'Include recipient roles and release authorization in the job folder.',
    'The sampled disclosure has an authorized basis and a traceable recipient decision.'
  ]);
  lab('training','Personnel','Authorize staff by method and task',
    'Was the person performing or approving the work authorized for that activity on the relevant date?', 'Technical supervisor','Before independent work and after relevant changes',[
    'An experienced operator may be authorized to measure but have no authority to approve a report.',
    'Define competence for measurement, method changes, interpretation and approval separately. Observe a demonstration, record limits of authority and monitor performance.',
    'Observed demonstration, method revision, authorization dates, restrictions and ongoing checks.',
    'A course certificate without a decision on authorized work.',
    'Choose one report. Check its operator and approver against the task-specific authorizations on the dates they acted.',
    'Maintain a role-by-method matrix linked to the underlying observations.',
    'The recorded authorization covers the actual task, method, range and dates for each sampled person.'
  ]);
  lab('method','Methods','Show a method is fit for the work',
    'Can you explain why the selected method was verified or validated for its intended use?', 'Method owner','Before introduction and after relevant method changes',[
    'A published procedure may behave differently on the laboratory’s own fixture.',
    'Identify the intended use, revisions and required performance. Plan verification of implementation or validation for a new, adapted or extended method as appropriate. Review deviations before use.',
    'Method revision, performance criteria, study plan, results, technical approval and limitations.',
    'A downloaded method without a local demonstration.',
    'Follow a method change to its impact review. Compare data at the edge of its working range to the acceptance criteria set before the study.',
    'Keep the change rationale and study references on a method cover sheet.',
    'The study supports the intended application and the approved version matches the work performed.'
  ]);
  lab('environment','Facilities','Account for environmental conditions',
    'Can the laboratory show that the conditions affecting this result stayed within the method’s limits?', 'Section supervisor','During affected measurements and after excursions',[
    'An overnight temperature change could influence a sensitive measurement.',
    'Identify influential conditions, monitoring locations, allowed ranges and actions for excursions. Connect each measurement interval to the relevant log.',
    'Method limits, monitor identity, time series, excursion review and authorized restart.',
    'A reading taken the following morning.',
    'Align one test interval with the environmental log. Inspect what happened to results produced during a recorded excursion.',
    'Put the monitor ID and time window in the worksheet.',
    'The sampled period has adequate records and any deviation has a documented technical impact decision.'
  ]);
  lab('calibration','Equipment','Check instrument suitability on the day',
    'Was the instrument both current and suitable for the specific measurement when used?', 'Equipment custodian','Before use, at recalibration and after incidents',[
    'A meter within its date interval may have an unsuitable range or an intervening fault.',
    'Match asset and serial numbers to certificates, covered ranges, uncertainty, applied corrections and intermediate checks. Investigate damage and consider effects on earlier results.',
    'Report ID, instrument serial, certificate revision, dates, working range, restrictions and check results.',
    'A current calibration sticker alone.',
    'Select one voltage result. Compare its test date to the historical interval, then inspect the certificate and records for the actual range and condition.',
    'Link the test report to one equipment interval and reference its original certificate.',
    'The selected instrument was within the approved interval and a technical reviewer confirms fitness for this measurement.'
  ]);
  lab('traceability','Metrological traceability','Trace a measurement to its reference',
    'Can you support a reported result through its calibration chain to an appropriate reference?', 'Metrology lead','At setup, supplier changes and technical review',[
    'A generic traceability claim can conceal a missing calibration link.',
    'Identify the reference appropriate to the measurand. For each link record the provider, scope, certificate, dates, corrections and uncertainty contribution. Consult the accreditation body on acceptable routes.',
    'Measurement ID, chain diagram, scope and certificate references, corrections and uncertainty assessment.',
    'An instrument advertised as traceable without supporting records.',
    'Work backward from one result. Check that successive calibration records support the quantity, range, reference and stated uncertainty.',
    'Attach a reference-chain table to the uncertainty file.',
    'The technical reviewer can account for each relevant link and contribution for this result.'
  ],{ref:'Traceability · NIST TN 2156',limits:'Laboratory coaching informed by NIST’s metrological traceability discussion. Confirm the applicable accreditation policy and technical route.'});
  lab('supplier','External services','Review external laboratory work',
    'Before relying on an external result, do you check the provider’s capability for the actual work?', 'Purchasing lead','At selection, changes and receipt of external work',[
    'An approved provider may subcontract an unfamiliar measurement or use a different method.',
    'Specify technical requirements, acceptance checks, customer arrangements and provider qualification. Verify the returned result before using it in a report.',
    'Supplier decision, service scope, order, external report and technical acceptance.',
    'An invoice or a supplier logo.',
    'Trace one externally calibrated standard from order to technical review against the requested range and uncertainty.',
    'Add a technical acceptance section to the receiving record.',
    'The supplied work meets the agreed technical scope and any difference is resolved before reliance.'
  ]);
  lab('samples','Items and sampling','Maintain item identity and condition',
    'Can you reconstruct how the reported item was selected, received, handled and identified?', 'Sample coordinator','Each intake and transfer',[
    'Two visually identical items could be exchanged after opening a delivery.',
    'Assign an unambiguous ID, note condition, storage and transfers. Where the laboratory samples, record the plan, selection basis, conditions and deviations. Distinguish customer-supplied sampling.',
    'Item ID, sampling responsibility, plan if relevant, receipt, handoffs and disposition.',
    'A shipping label that identifies only the customer.',
    'Trace one report to the item, original request and any subsample. Check how an intake discrepancy was resolved.',
    'Use numbered labels and a handoff log.',
    'Identity and condition are traceable throughout the work and the report respects sampling limitations.'
  ]);
  lab('uncertainty','Measurement uncertainty','Review the uncertainty evaluation',
    'Can a technical reviewer explain the important sources of uncertainty for the reported value?', 'Metrologist','At method introduction and significant changes to inputs',[
    'A precise-looking number may omit the largest source of variation.',
    'Define the measurand and model. Examine calibration, repeatability, resolution, environment, sampling where relevant and dependence between inputs. Have a competent reviewer check the treatment and reporting basis.',
    'Model version, input sources, units, evaluation, coverage basis where relevant and technical review.',
    'An instrument accuracy figure copied into an uncertainty field.',
    'Rebuild one reported evaluation using the recorded inputs. Check units, significant influences and how the applicable method handles uncertainty.',
    'Keep a reviewed input-source table beside the calculation file.',
    'The technical reviewer can reproduce and justify the evaluation for the selected result and its reporting context.'
  ],{ref:'Uncertainty · laboratory coaching',limits:'Technical exercise only. ILAC G17 discusses testing. Obtain the relevant calibration or testing policy from the accreditation body.'});
  lab('competence','Validity of results','Monitor analytical performance',
    'Do ongoing checks reveal drift and do unsuitable comparisons trigger action?', 'Technical lead','Per the laboratory’s monitoring plan',[
    'A gradual offset could remain hidden between calibration dates.',
    'Plan suitable control checks and relevant external comparisons or proficiency testing. Set review triggers, responsibilities and an impact assessment for unacceptable performance.',
    'Coverage plan, selected comparison, evaluation, trend chart and follow-up.',
    'An enrolment receipt without a reviewed result.',
    'Choose a signal that crossed a local review limit. Trace the decision on prior customer results and evidence of recovery.',
    'Trend reference checks already performed and discuss external coverage with the accreditation body.',
    'The selected activity has justified monitoring coverage and documented action on adverse results.'
  ]);
  lab('data','Technical records','Reproduce a result from original observations',
    'Can another authorized person follow the original observations through calculations, edits and final reporting?', 'Laboratory systems lead','For each report and calculation change',[
    'A revised spreadsheet could change historical results without preserving the original values.',
    'Keep observed values, timestamps, personnel, calculation version and changes. Protect originals and validate calculations and transfers before use.',
    'Original record reference, change history, calculation version, verification case and release decision.',
    'A final PDF with no underlying readings.',
    'Recompute a selected result with the version effective on its date. Inspect who changed a corrected entry and why.',
    'Keep dated read-only originals and a controlled calculation file.',
    'The result is reproducible from identifiable source records and authorized changes remain visible.'
  ]);
  lab('report','Reporting','Review a result before issue',
    'Can you defend the reported value and any statement about meeting a specification?', 'Authorized reviewer','Before issue and each amendment',[
    'Two reviewers could reach different conclusions about the same near-limit result.',
    'Confirm the item, method, units, limitations, uncertainty where applicable and authority to issue. If stating conformity, identify the decision rule and document required agreement with the customer. Preserve superseded reports.',
    'Order, reporting terms, decision rule where relevant, reviewed calculations, issued version and amendment history.',
    'A pass stamp without a result or decision basis.',
    'Choose a result near a limit. Reproduce the stated decision under the applicable rule and confirm who authorized release.',
    'Add a decision-rule reference and review box to the report checklist.',
    'The issued result matches the reviewed record and any conformity statement follows the agreed or prescribed rule.'
  ],{ref:'Reporting · ILAC G8 guidance',limits:'Decision rules vary with the request, specification and accreditation policy. A qualified reviewer must assess any statement of conformity.'});
  lab('complaints','Complaints','Review complaints objectively',
    'Can a customer challenge a result and receive a decision reviewed by someone uninvolved in the disputed work?', 'Quality lead','Each complaint',[
    'The person responsible for a disputed calculation could dismiss the complaint without independent review.',
    'Record the concern, validate the facts, assign an objective decision review and communicate progress and outcome under the approved process.',
    'Case ID, investigator, review independence, supporting records and response.',
    'A ticket closed by the original operator without recorded review.',
    'Compare the reviewer roles on a disputed report with those on its complaint. Trace the decision to the response.',
    'Use a restricted case log with a review conflict check.',
    'The selected complaint has a reasoned, appropriately independent outcome and recorded communication.'
  ]);
  lab('corrective','Nonconforming work','Assess affected results and prevent recurrence',
    'When a check fails, can you identify affected work and decide which customers need follow-up?', 'Technical manager','Each nonconforming event and planned effectiveness check',[
    'A later calibration failure could call already issued results into question.',
    'Control the affected work, assess the interval and results at risk, decide notification and amendment needs, authorize resumption and investigate recurring causes.',
    'Original event, affected report list, impact decisions, authorization, corrective action and retest.',
    'A repaired instrument with no assessment of earlier work.',
    'Select one failed intermediate check. Reconcile reports since the last reliable point to the documented impact review and later verification.',
    'Build the affected list from dated instrument references.',
    'Each affected report has a defensible disposition and resumption and corrective action have supporting evidence.'
  ]);
  lab('audit','Internal audit','Audit a technical trail',
    'Has an objective reviewer followed a reported result through the complete laboratory process?', 'Audit lead','Per the laboratory audit programme',[
    'Reviewing only management documents may miss a calculation or authorization error.',
    'Select work by technical risk, changes and prior findings. Use competent reviewers and trace actual records from contract to reporting and follow-up.',
    'Audit criteria, scope, reviewer selection, sampled reports, findings and actions.',
    'A generic annual audit date.',
    'Reconstruct one sampled audit trail and compare its findings with the underlying technical records.',
    'Cross-review a report with a qualified colleague outside the activity.',
    'The reviewer can defend the selected conclusion and track unresolved issues to an accountable owner.'
  ]);
  lab('review','Management review','Decide on laboratory capability',
    'Does management review technical performance before changing the scope or workload?', 'Laboratory director','At planned management reviews',[
    'Additional work could exceed the laboratory’s demonstrated competence or equipment capacity.',
    'Review scope, workload, resources, competence, quality checks, audit findings, customer feedback and prior actions. Record decisions and verification dates.',
    'Inputs reviewed, technical and resource decisions, assigned actions and later status.',
    'A budget meeting without laboratory performance inputs.',
    'Trace one capacity concern to management’s decision on staffing, equipment or limits on accepted work.',
    'Maintain a decision list linked to the performance review.',
    'The review accounts for technical capability and follows up earlier decisions with evidence.'
  ]);
  return {version:'2026.12.23-r2',sources,practices,intros,questions,covers};
})();
