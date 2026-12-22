// Demo data for "Lumen Family Clinics", a fictional clinic group with branches in
// Bacolod, Iloilo and Cebu. No real brand names of devices, drugs or companies appear here.

import { recurrenceLabel } from './recurrence.js';

export const DEMO_GROUP = 'Lumen Family Clinics';
export const DEMO_LABEL = 'cp-demo';
export const PLAYBOOK_LABEL = 'clinic-playbook';

export const DEMO_PLAYBOOKS = [
  {
    title: 'Autoclave cycle fails or shows a sterilization error',
    risk: 'high',
    intro: `${DEMO_GROUP}: what to do when the instrument sterilizer does not complete a cycle or reports an error.`,
    triggers: [
      'Autoclave stops mid-cycle or shows an error code',
      'Cycle printout shows low temperature, low pressure or a short hold time',
      'Chemical indicator strip does not change colour after the cycle',
      'Door will not lock or water level alarm sounds',
    ],
    steps: [
      'Do not use any instrument from the failed load. Mark the tray "not sterile" and keep it in the clean utility room.',
      'Note the cycle number, error code and time. Photograph the printout or the display.',
      'Check the water reservoir level and the door gasket. Refill with distilled water only and wipe the gasket.',
      'Run one empty test cycle with a fresh chemical indicator. Record the result.',
      'If the test cycle passes, reprocess the failed load from the cleaning step, not from packaging.',
      'If the test cycle fails, take the unit out of service with a red tag and move the day\'s procedures to the backup sterilizer or the nearest branch.',
      'Tell the clinic manager before the next procedure list starts, and list any procedures that used instruments from the failed load.',
      'Log the failure in the equipment register and open a service request if the unit is out of service.',
    ],
    whoToCall: [
      'Clinic manager on duty: first call, any failed load that reached a patient tray',
      'Biomedical technician for the branch: unit out of service',
      'Infection control nurse (group): if an instrument from a failed load was used on a patient',
    ],
    notes: [
      'A passed test cycle does not clear the failed load. Reprocess it.',
      'Keep printouts for 12 months.',
      'Two failures in a month at one branch means the unit needs a service visit, even if it passes.',
    ],
  },
  {
    title: 'Blood pressure monitor gives readings that look wrong',
    risk: 'low',
    intro: `${DEMO_GROUP}: steps when an automatic blood pressure monitor shows an error or gives readings that do not match a manual check.`,
    triggers: [
      'Monitor shows an error code or will not finish a reading',
      'Readings are much higher or lower than expected for the patient',
      'Reading differs from a manual check by more than 10 mmHg',
      'Cuff does not inflate fully or leaks air',
    ],
    steps: [
      'Check the cuff size against the patient\'s arm. A cuff that is too small reads high and one that is too big reads low.',
      'Check the tube and the cuff for kinks or leaks. Change the batteries or plug the unit in.',
      'Let the patient sit quietly for five minutes, then repeat the reading on the same arm.',
      'Take a manual reading with the manual blood pressure set. Record both readings.',
      'If the two readings differ by more than 10 mmHg, take the monitor out of use and use the manual set for all patients.',
      'Put a note on the unit: "Under review, use the manual set".',
      'Open a service request with both readings, the error text and a photo of the screen.',
    ],
    whoToCall: [
      'Nurse on duty: confirms manual readings while the unit is down',
      'Biomedical technician for the branch: readings still differ after the cuff and battery checks',
      'Group procurement: loan unit from another branch',
    ],
    notes: [
      'Check each monitor against the manual set once a week.',
      'Do not open the casing.',
    ],
  },
  {
    title: 'Vaccine fridge temperature alarm (cold chain)',
    risk: 'high',
    intro: `${DEMO_GROUP}: response when the vaccine refrigerator alarms or the logger shows a reading outside 2 to 8 degrees Celsius.`,
    triggers: [
      'Fridge alarm sounds or the display shows a temperature outside 2 to 8 degrees Celsius',
      'Data logger reports an excursion',
      'Fridge door left open or found ajar',
      'Power cut that lasted more than 30 minutes with vaccines inside',
    ],
    steps: [
      'Close the door and read the current temperature on the display and the data logger. Write down both with the time.',
      'Do not discard or use any vaccine yet. Put a "hold, do not use" sign on the fridge.',
      'Check the plug, the circuit breaker and the door seal. Check whether anything blocks the air vents.',
      'Move vaccines to the backup cool box with ice packs and a thermometer if the fridge does not return to range within 15 minutes.',
      'Record how long the stock was out of range, using the logger history.',
      'Call the pharmacist in charge with the lowest and highest reading and the duration. They decide whether each vaccine is usable.',
      'Record the decision for each vial in the cold chain log. Quarantine anything the pharmacist does not clear.',
      'Open a service request if the fridge does not hold range for two hours.',
    ],
    whoToCall: [
      'Pharmacist in charge: always, before any vaccine is used or discarded',
      'Clinic manager on duty',
      'Biomedical technician for the branch: fridge will not hold range',
    ],
    notes: [
      'Never decide on your own that a vaccine is fine because it looks normal.',
      'Check the logger twice a day, at opening and at closing.',
    ],
  },
  {
    title: 'Patient complaint at the front desk',
    risk: 'medium',
    intro: `${DEMO_GROUP}: how front desk staff receive and record a complaint so that it is handled once and handled well.`,
    triggers: [
      'Patient or family member raises their voice or asks for a manager',
      'Complaint about waiting time, billing or how a staff member spoke',
      'Written complaint left at the desk or sent through the website',
      'Patient says they were hurt or at risk during their visit',
    ],
    steps: [
      'Move the conversation away from the waiting area. Offer a seat and a glass of water.',
      'Listen without interrupting. Repeat back what you heard in one sentence.',
      'If the patient reports an injury, a medication error or a safety concern, call the clinic manager at once and stop here.',
      'Write the complaint on the complaint form: date, branch, what happened, what the person asked for. Do not write the patient\'s name or numbers in the ticket. Use the form number.',
      'Tell the person who will contact them and by when. Use the standard time: two working days.',
      'Raise the ticket with the form number and the category: waiting, billing, communication or safety.',
      'Clinic manager contacts the person within two working days and records the outcome on the form.',
    ],
    whoToCall: [
      'Clinic manager on duty: every complaint, same day',
      'Group patient relations: complaint repeats or involves a clinician',
      'Infection control or medical director: any safety concern',
    ],
    notes: [
      'Do not promise compensation or a refund at the desk.',
      'Keep patient identifiers on the paper form only.',
    ],
  },
  {
    title: 'Power outage during a procedure',
    risk: 'high',
    intro: `${DEMO_GROUP}: what to do when mains power fails while a patient is on the table or in the chair.`,
    triggers: [
      'Lights and equipment go off during a procedure',
      'Generator does not start within one minute',
      'Brownout or voltage drop causes equipment to restart',
      'Backup battery alarm sounds',
    ],
    steps: [
      'The clinician in charge says "pause" and everyone stops. Use a torch or phone light. Keep the patient calm and seated.',
      'Make the patient safe first: stop the procedure at a safe point, remove instruments from the patient, and keep sterile items covered.',
      'Check that the backup battery on the monitor and suction unit is running. Note the time.',
      'Send one person to the generator or the main breaker. Do not use extension cords from other rooms.',
      'If power is not back in 10 minutes, the clinician decides whether to finish, defer or transfer the patient. Write the decision and the time.',
      'When power returns, wait two minutes for the supply to settle, then restart equipment one at a time.',
      'Check every restarted device before use. Check the autoclave and the vaccine fridge.',
      'Record the outage, its duration and what was affected. Tell the clinic manager before the next patient.',
    ],
    whoToCall: [
      'Clinician in charge: every decision about the patient',
      'Clinic manager on duty',
      'Building engineer or electric utility hotline: outage longer than 10 minutes',
      'Biomedical technician for the branch: any device that does not restart cleanly',
    ],
    notes: [
      'Test the generator on the first Monday of the month and write down the result.',
      'Keep two torches at every procedure room, with fresh batteries.',
    ],
  },
  {
    title: 'Medication or supply stock-out',
    risk: 'medium',
    intro: `${DEMO_GROUP}: how to handle an item that has run out, or is about to, so that no procedure is cancelled for lack of stock.`,
    triggers: [
      'Medication, drops, dressings or consumables are out of stock',
      'Stock count is below the reorder level',
      'Supplier says the delivery will be late',
      'Expired items removed leave a gap',
    ],
    steps: [
      'Confirm the count. Check the second storage shelf and the neighbouring room before ordering.',
      'Write down the item, the unit size, the count and the number of patients booked in the next three days who need it.',
      'Ask the nearest branch for a transfer. Record the quantity and who carried it.',
      'Place an urgent order with the usual supplier. If the supplier cannot deliver in 48 hours, ask procurement for an alternative supplier.',
      'For medication, ask the pharmacist in charge whether an equivalent is acceptable. Never swap without their approval.',
      'Tell the clinic manager which appointments are at risk and let the front desk move them, with the patient\'s agreement.',
      'Update the reorder level if this is the second stock-out of the same item in 60 days.',
    ],
    whoToCall: [
      'Pharmacist in charge: any medication, any substitution',
      'Group procurement: order cannot be filled in 48 hours',
      'Nearest branch clinic manager: transfers',
    ],
    notes: [
      'Count controlled items with a second person.',
      'Check expiry dates when you receive a delivery.',
    ],
  },
];

const AUTOCLAVE = DEMO_PLAYBOOKS[0].title;

export const DEMO_ISSUES = [
  {
    summary: 'Autoclave failed cycle twice this morning',
    description: 'The sterilizer stopped at the hold stage and showed an error. Second attempt did the same. Instrument trays for the 10:00 list are waiting.',
    branch: 'Bacolod',
    playbook: AUTOCLAVE,
  },
  {
    summary: 'Autoclave error E4 after cleaning',
    description: 'Error on the display after the weekly clean. Chemical indicator strip did not change colour.',
    branch: 'Bacolod',
    playbook: AUTOCLAVE,
  },
  {
    summary: 'Sterilizer cycle aborted, door will not lock',
    description: 'Door did not lock and the cycle aborted at the start. Water reservoir was refilled but the same thing happened.',
    branch: 'Iloilo',
    playbook: AUTOCLAVE,
  },
  {
    summary: 'Autoclave low temperature on cycle printout',
    description: 'Printout shows low temperature during the hold. Second branch this month with the same printout.',
    branch: 'Iloilo',
    playbook: AUTOCLAVE,
  },
  {
    summary: 'Blood pressure monitor reads high in exam room 2',
    description: 'Readings on the automatic monitor are about 20 mmHg higher than the manual check. The cuff was changed and the reading is the same.',
    branch: 'Cebu',
    playbook: DEMO_PLAYBOOKS[1].title,
  },
  {
    summary: 'Vaccine fridge alarm at opening',
    description: 'Display shows 9.4 degrees Celsius. Door was found ajar when staff arrived. Vaccines are still inside.',
    branch: 'Iloilo',
    playbook: DEMO_PLAYBOOKS[2].title,
  },
  {
    summary: 'Complaint at front desk about waiting time',
    description: 'Pt. Maria Dela Cruz, 0917 123 4567, DOB: 03/14/1985, MRN-12345 raised a complaint at the front desk about a long wait and asked for the manager. All details in this ticket are invented for the demo.',
    branch: 'Bacolod',
    playbook: DEMO_PLAYBOOKS[3].title,
  },
  {
    summary: 'Power outage during minor procedure',
    description: 'Mains power dropped for about six minutes while a patient was in the chair. Generator started late. Procedure paused at a safe point.',
    branch: 'Cebu',
    playbook: DEMO_PLAYBOOKS[4].title,
  },
  {
    summary: 'Local anaesthetic out of stock before Friday clinic',
    description: 'Stock count is zero for the standard local anaesthetic and the next delivery is not until Monday. Nine patients are booked for minor procedures on Friday.',
    branch: 'Cebu',
    playbook: DEMO_PLAYBOOKS[5].title,
  },
  {
    summary: 'Dressing and gauze supplies below reorder level',
    description: 'Stock count is below the reorder level at the Bacolod branch. Supplier says the delivery will be late.',
    branch: 'Bacolod',
    playbook: DEMO_PLAYBOOKS[5].title,
  },
];

/** Labels each demo issue is created with. Matches the labels the panel would add itself. */
export function demoIssueLabels(issue) {
  return [DEMO_LABEL, `branch-${issue.branch.toLowerCase()}`, recurrenceLabel(issue.playbook)];
}
