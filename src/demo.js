// Construct fixtures only on an explicit request. Never copy an active project.
function makeDemo(qualityOnly=false) {
  const q = newProject('Summit Signal', qualityOnly ? ['quality'] : ['soc','quality'], 'Type II',
    qualityOnly
      ? 'Buyer order B-91 asks for a traceable inspection and shipment record for sensor lot L-0512.'
      : 'A customer requests a SOC 2 Type II report on hosted monitoring. Buyer order B-91 requires passing tests before each software release and traceable authorization before sensor shipment.',
    true);
  const item = id => byId(q.practices,id);
  const set = (id,answer,owner,extra={}) => Object.assign(item(id), {answer,owner,...extra});
  const period = '2026-05-12';
  Object.assign(q.scope,{
    deadline:'2027-01-22',
    commitments:'Order B-91 covers lot L-0512. Retain test results and obtain lot authorization before dispatch.',
    people:'Production assembles sensor boards. Quality checks measurements and authorizes shipment.',
    processes:'Incoming inspection, assembly, voltage test, lot review and dispatch.',
    infrastructure:'Assembly bench, serial fixture and digital multimeter DMM-04.',
    software:'Fixture application 3.1 records readings by board serial.',
    data:'Fixture readings flow to a restricted lot folder. Retention follows order B-91.',
    locations:'Assembly shop and final test bench.',
    vendors:'Copper Vale supplies bare boards. Ridge Calibration checks DMM-04.',
    customers:'Buyer approves design changes and identifies the acceptance limits for its order.',
    assumptions:'Fictional illustration. One lot was selected for a walkthrough. Remaining lots require separate review.',
    questions:'Does the buyer require the full calibration certificate or a reference to it?',
    outline:'Summit Signal assembles industrial sensors. This example follows lot L-0512 from incoming inspection to the shipment decision.'
  });
  set('drawing','Yes','Design lead',{
    procedure:'The job traveler identifies drawing S-12 revision C and the change notice for this lot.',
    rule:'Build lot L-0512 only to revision C of drawing S-12.', next:'2027-01-05'
  });
  set('supplier','Partly','Purchasing lead',{
    action:'Confirm Copper Vale is approved for the revised board stackup.',
    dependencies:'Current supplier review and drawing revision C',due:'2026-12-18',effort:'2 hours'
  });
  set('training','Yes','Production lead',{
    procedure:'Observe a known-good and a known-bad board before authorizing the operator on fixture 3.1.',
    action:'Check the current operator list against the fixture revision.',next:'2027-01-08'
  });
  set('calibration','Yes','Test lead',{
    procedure:'Record the meter ID on each test and check the approved interval and range against the calibration certificate.',
    rule:'The test must fall within the documented interval, including the last valid day. Verify the voltage range separately.',
    action:'Confirm the certificate covers the 5 V range and review measurement uncertainty.',due:'2027-01-04',effort:'45 minutes'
  });
  set('inspection','Yes','Quality technician',{
    procedure:'Use fixture 3.1 to check the supply rail. Save each reading with the instrument and board serial.',
    rule:'Drawing S-12 revision C allows 4.90 V to 5.10 V inclusive under the defined test conditions.',
    action:'Inspect report TR-0512 and verify its limits against drawing S-12.',due:'2027-01-06',dependencies:'DMM-04 certificate',effort:'30 minutes'
  });
  set('quality-release','Partly','Quality lead',{
    procedure:'Check results, holds and release signature against lot L-0512 before dispatch.',
    rule:'Order B-91 requires a completed test and authorized shipment record for this lot.',
    action:'Retrieve the authorized lot traveler and compare its decision time to dispatch.',due:'2026-12-21',
    dependencies:'Inspection results and dispatch register',effort:'1 hour',test:'Insufficient evidence'
  });
  set('nonconforming','Yes','Production supervisor',{
    procedure:'Hold rejected boards in bin H-2 and reconcile against the hold log before returning any unit to stock.'
  });
  q.records.push(
    {id:'EQ-04',kind:'Equipment',title:'DMM-04',practiceId:'calibration',owner:'Test lead',
      date:'2026-01-07',due:'2027-01-06',notes:'Bench multimeter, serial 00421. Certificate CAL-00421. Check the range and uncertainty in the original.'},
    {id:'TR-0512',kind:'Test report',title:'TR-0512 · Sensor S-184',practiceId:'inspection',equipmentId:'EQ-04',owner:'Quality technician',
      date:period,due:'',notes:'Lot L-0512, drawing S-12 revision C. DMM-04 measured 5.02 V against a 4.90–5.10 V range. Operator Q-07.'},
    {id:'SK-07',kind:'Training',title:'Q-07 · Fixture 3.1',practiceId:'training',owner:'Production lead',
      date:'2026-04-30',due:'2027-04-30',notes:'Observed correct handling of the reference board and a known fault. Review again on method change.'},
    {id:'VEN-11',kind:'Vendor',title:'Copper Vale',practiceId:'supplier',owner:'Purchasing lead',
      date:'2026-04-02',due:'2026-12-18',notes:'Board house. Approval on file covers revision B. Confirm revision C before the next order.'},
    {id:'RISK-03',kind:'Risk',title:'Unqualified board revision',practiceId:'supplier',owner:'Purchasing lead',
      date:'2026-12-03',due:'2026-12-18',notes:'A change to the board could affect readings. Hold new orders until the supplier review is complete.'}
  );
  const link = (id,evidenceId,practiceId,reviewer,decision,rationale,date) => q.uses.push({
    id,evidenceId,practiceId,reviewer,decision,rationale,start:period,end:period,date,
    scopeRev:q.scopeRev,practiceRev:item(practiceId).rev,evidenceRev:byId(q.evidence,evidenceId).rev
  });
  if (qualityOnly) {
    q.evidence.push({id:'EV-0512',title:'Sensor S-184 · Final voltage reading',source:'Lot register / L-0512 / TR-0512',
      scope:'One board in lot L-0512',start:period,end:period,collected:'2026-05-13',owner:'Quality technician',
      sensitivity:'Internal',review:'2027-01-06',notes:'Use the original certificate to assess suitability.',rev:1});
    link('USE-0512','EV-0512','inspection','Quality lead','Sufficient',
      'The reading, unit, limits, test date and board ID support the recorded voltage decision for this sample. Meter suitability requires separate review.','2026-05-14');
  } else {
    const s=q.scope;
    Object.assign(s,{
      start:'2026-04-01',end:'2026-06-30',
      commitments:'Protect hosted sensor readings and restrict production changes. '+s.commitments,
      people:'The 15-person team includes operators, engineers and support staff. '+s.people,
      processes:'Collect readings, display trends and deploy the monitoring service. '+s.processes,
      infrastructure:'Hosted application, managed database and identity provider. '+s.infrastructure,
      software:'Monitoring API, dashboard and build repository. '+s.software,
      data:'A gateway sends readings to the service for 90 days of trending. '+s.data,
      locations:'Hosted US region, remote engineering workstations and assembly shop.',
      vendors:'North Ridge Hosting operates the managed database. '+s.vendors,
      customers:'Customers assign dashboard users and secure their gateways. '+s.customers,
      assumptions:'Fictional illustration. The requested quarter is specific to this example. Only the entered events were sampled.',
      questions:'Confirm the hosting provider boundary with the CPA and the acceptable form of shipment evidence with the buyer.',
      outline:'Summit Signal operates a dashboard for industrial sensors. A gateway forwards readings to a managed database. Support staff handle incidents and engineering controls software releases. The buyer’s sensor-lot review has a separate boundary.',
      cpa:'How should we describe the hosting provider’s responsibilities? What will establish the completeness of deployment and departure lists for this quarter?'
    });
    set('governance','Yes','General manager',{procedure:'Review ownership of dashboard uptime, support and release authority at each service change.'});
    set('risk','Partly','Engineering lead',{action:'Review loss of hosted database access with operations.',due:'2027-01-08',effort:'2 hours'});
    set('onboarding','Yes','Access lead',{procedure:'Assign system roles only after the manager and system owner approve the ticket.'});
    set('access-review','No','Access lead',{action:'Export production and repository roles and ask each owner to review inherited grants.',due:'2027-01-11',effort:'3 hours'});
    set('restore','Partly','Platform lead',{action:'Reconcile recovered readings with the source data from the drill.',due:'2027-01-14',effort:'2 hours'});
    set('vendors','Partly','Service owner',{action:'Confirm the hosted service, period and retained duties in the provider report.',due:'2027-01-07'});
    set('release','Yes','Delivery lead',{
      procedure:'Match the build to the change request. Check the test log, obtain a second person’s approval, then deploy and retain the timestamps.',
      rule:'TEST-01 requires a passing test before deployment. REL-01 requires prior approval and REL-02 requires an approver other than the author.',
      action:'Select another deployment to confirm the independent approval gate still works.',next:'2027-01-08',effort:'30 minutes',test:'Met',
      notes:'Release 2.4.8 is a successful follow-up. Keep the exception for release 2.4.7 in view.'
    });
    set('departure','Partly','Access lead',{
      procedure:'Record departure in UTC. List assigned systems. Obtain each removal time, check the deadline and investigate missing log entries.',
      rule:'EXIT-01 requires removal of all assigned access within 24 hours of departure.',
      action:'Find historical VPN evidence and check how the repository request was routed.',due:'2026-05-22',
      dependencies:'Exit ticket 09 and system audit logs',effort:'2 hours',test:'Exception'
    });
    for (const [id,practiceId,title,reviewer] of [
      ['PR-REL','release','Release approval','J. Wu'],
      ['PR-DEP','departure','Access removal','S. Patel']
    ]) {
      const p=item(practiceId);
      q.procedures.push({id,practiceId,title,reviewer,text:p.procedure,rule:p.rule,effective:'2026-04-01',
        date:'2026-03-27',revision:1,status:'Reviewed'});
    }
    q.evidence.push({id:'EV-247',title:'Release 2.4.7 · Test and deployment log',source:'Build register / 2.4.7 / production',
      scope:'Monitoring service 2.4.7 used with sensor lot L-0512',start:period,end:period,collected:'2026-05-13',
      owner:'Delivery lead',sensitivity:'Internal',review:'2027-01-08',notes:'Private working note. Check the original event log before sharing.',rev:1});
    link('USE-REL','EV-247','release','S. Patel','Sufficient',
      'The log ties tests, deployment and independent approval to this build. It establishes that approval was late.','2026-05-13');
    link('USE-LOT','EV-247','quality-release','M. Reed','Insufficient',
      'The software record supports a test before deployment. It does not identify who authorized lot L-0512 for dispatch.','2026-05-14');
    q.records.push({id:'RISK-08',kind:'Risk',title:'Provider recovery gap',practiceId:'risk',owner:'Engineering lead',
      date:'2026-12-08',due:'2027-01-08',notes:'A provider outage could interrupt the dashboard. Check the restoration drill and escalation route.'});
    seedRehearse(q);
  }
  for(const k of q.paths)q.boundaries[k]={owner:k==='soc'?'Service owner':'Quality lead',boundary:k==='soc'?'Hosted monitoring service and production releases.':'Industrial sensor assembly, inspection and release for lot L-0512.',target:'2027-01-15'};
  for(const e of q.evidence)e.expires="";
  seedAssurance(q);seedSimulator(q);seedCollections(q);demoShared(q);
  return q;
}

// This separate example is always synthetic, including its contract and sector labels.
function makePortfolio(all=true){
  const q=makeDemo();
  q.paths=all?Object.keys(paths):V2_PATHS.slice();
  q.scope.categories=CONTENT.categories.map(c=>c.name);
  q.practices.push(...availableDefs(q).filter(d=>!byId(q.practices,d.id)).map(starter));
  q.boundaries.isms={owner:'Security lead',boundary:'Hosted monitoring and the test network',target:'2027-03-12'};
  q.boundaries.lab={owner:'Technical lead',boundary:'Voltage measurements on sensor boards in the assembly laboratory',target:'2027-03-21'};
  q.activities.push({id:'COMMON-02',name:'Check DMM calibration',method:'Check the meter identity, certificate, covered range and due date before use. Review uncertainty separately for the laboratory report.',owner:'Metrology lead',frequency:'Before each use',rev:1,practices:all?['calibration','lab-calibration','aero-calibration']:['calibration','lab-calibration']});
  q.scope.request+=' Explore information security and laboratory competence. All five SOC 2 categories are selected for training.';
  seedRegisters(q);
  if(all){
    q.name='Summit Signal · Training workshop';
    q.scope.assumptions='Fictional exercises for ten different requests. Confirm applicability separately before planning real projects.';
    const topics={
      aero:['Manufacturing lead','First article review on a demonstration bracket'],
      med:['Quality lead','A fictional design change and complaint review'],
      cmmc:['Contracts lead','Public training exercise only'],
      ot:['Plant lead','Fictional remote service closeout'],
      soc1:['Finance lead','Processing a fictional transaction for a customer'],
      soc3:['Communications lead','Proposed public statements about hosted monitoring']
    };
    for(const [path,[owner,boundary]] of Object.entries(topics))q.boundaries[path]={owner,boundary,target:'2027-04-15'};
    const e={id:'EV-FIRST',rev:1,title:'First article inspection · training sample',source:'Fictional index FAI-21',owner:'Manufacturing lead',scope:'Fictional training lot',start:'2026-05-25',end:'2026-05-25',collected:'2026-05-25',review:'',expires:'',sensitivity:'Sensitive',notes:'Simulated sample for independent review. No real documents are attached.'};
    q.evidence.push(e);
    q.uses.push({id:'USE-FIRST',practiceId:'aero-first',evidenceId:e.id,decision:'Pending',reviewer:'',rationale:'',start:e.start,end:e.end,date:'2026-05-26T12:00:00Z',scopeRev:1,evidenceRev:1,practiceRev:1});
    q.cases.push({id:'WALK-FAI',path:'aero',rev:1,at:'2026-05-26T13:00:00Z',scopeRev:1,label:'Training bracket · sample A',owner:'Manufacturing lead',date:e.start,action:'Obtain the approved deviation record for the sample and verify applicability.',due:'2026-06-04',
      steps:caseGuides.aero[1].map(([key])=>({practiceId:'aero-'+key,practiceRev:1,result:key==='first'?'Observed':key==='disposition'?'Gap':'Unknown',evidenceId:key==='first'?e.id:'',evidenceRev:key==='first'?1:0,note:key==='first'?'The measurement list identifies the selected characteristic.':key==='disposition'?'The record refers to a deviation but lacks the disposition.':''}))});
  }
  return validateProject(q);
}
