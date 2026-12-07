import type { Idea, Level } from '../engine/types';
import { n, e, sim, only, table, tile } from './kit';

// The tour's idea, "From a mess to an answer". The tutorial screen teaches it by hand; this file holds the idea
// so it comes back later as incidents, like every level's idea. Facts T1 to T7 are in facts.ts.

const rides = ['ride_id', 'start_station', 'minutes'];

const countOnce: Idea = {
  id: 'count-once',
  idea: 'Count each ride once, and leave an unknown value blank, never 0.',
  runnerUp: 'Turn the unknown into 0 so the sum works',
  facts: ['T1', 'T2'],
  part: 'A clean rides table: one row a ride, unknowns left blank',
  attempt: {
    setup: 'Eight rides from Harbour St. Ride 5531 is in the file twice. Ride 5536 says N/A for minutes: the dock lost the end time.',
    ask: 'What goes in ride 5536\'s minutes?',
    before: only([table('Rides, Monday 7 to 9', rides,
      [[5530, 'Harbour St', 12], [5531, 'Harbour St', 18], [5532, 'Park Ave', 9], [5536, 'Harbour St', 'N/A']],
      { cellTone: { '3,2': 'bad' } })]),
    options: [
      { id: 'blank', label: 'Leave it blank', consequence: 'The average skips the blank and reads 13.2 minutes, the same as Ines gets.',
        sim: only([table('Rides', rides, [[5530, 'Harbour St', 12], [5531, 'Harbour St', 18], [5536, 'Harbour St', null]], { cellTone: { '2,2': 'good' } }), tile('Average ride', '13.2 min', { tone: 'good', sub: 'blank skipped' })]) },
      { id: 'zero', label: 'Put 0', consequence: 'A ride that lasted 0 minutes pulls the average down to 11.3. Ines gets 13.2.',
        sim: only([table('Rides', rides, [[5530, 'Harbour St', 12], [5531, 'Harbour St', 18], [5536, 'Harbour St', 0]], { cellTone: { '2,2': 'bad' } }), tile('Average ride', '11.3 min', { tone: 'bad', sub: 'Ines has 13.2' })]) },
      { id: 'delete', label: 'Delete the ride', consequence: 'The average is right, but the ride count drops by one. Harbour St looks quieter than it was.',
        sim: only([table('Rides', rides, [[5530, 'Harbour St', 12], [5531, 'Harbour St', 18], [5536, 'Harbour St', 'deleted']], { struck: [2] }), tile('Rides from Harbour St', '6', { tone: 'warn', sub: 'one real ride gone' })]) },
    ],
    correct: 'blank',
    runnerUp: 'zero',
    why: 'A blank says "we do not know", and an average skips it. A 0 says "this ride took no time", which is false and drags the average down. Deleting the ride loses a ride that really happened.',
  },
  incidents: [
    { id: 'count-once-battery', from: 'depot', report: '12 docks sent no battery reading last night. The 6:00 average charge is due, and someone typed 0 into those 12.',
      ask: 'What should those 12 readings be?',
      before: only([table('Dock batteries', ['dock', 'charge_pct'], [['D-07', 84], ['D-12', 0], ['D-19', 0], ['D-21', 91]], { cellTone: { '1,1': 'bad', '2,1': 'bad' } }), tile('Average charge', '61%', { tone: 'bad', sub: '12 zeros in it' })]),
      options: [
        { id: 'blank', label: 'Blank: no reading came in', consequence: 'The average covers the docks that reported: 88%. The 12 show as missing, so someone checks them.', sim: only([table('Dock batteries', ['dock', 'charge_pct'], [['D-07', 84], ['D-12', null], ['D-19', null], ['D-21', 91]], { cellTone: { '1,1': 'good', '2,1': 'good' } }), tile('Average charge', '88%', { tone: 'good', sub: '12 docks did not report' })]) },
        { id: 'zero', label: 'Keep the 0', consequence: 'The average says 61%. Gus sends vans to swap batteries that are nearly full.', sim: only([tile('Average charge', '61%', { tone: 'bad', sub: 'vans sent for nothing' })]) },
        { id: 'dedupe', label: 'Remove repeated rows', consequence: 'No row is repeated. The zeros stay and the average is still 61%.', sim: only([tile('Average charge', '61%', { tone: 'bad' })]) },
      ],
      correct: 'blank', why: 'No reading is unknown, not empty. Blank keeps it out of the average and keeps it visible.' },
    { id: 'count-once-retry', from: 'bea', report: 'The app retried an upload, so ride 8812 is in the payments file twice. My fare total is $4 too high. That is a bike seat.',
      ask: 'What fixes the total?',
      before: only([table('Payments', ['ride_id', 'fare'], [[8811, 3], [8812, 4], [8812, 4], [8813, 3]], { rowTone: { 2: 'bad' } }), tile('Fares today', '$14', { tone: 'bad', sub: 'Bea counts $10' })]),
      options: [
        { id: 'dedupe', label: 'Keep one row per ride id', consequence: 'The repeat goes. The total is $10, the same as the bank.', sim: only([table('Payments', ['ride_id', 'fare'], [[8811, 3], [8812, 4], [8812, 4], [8813, 3]], { struck: [2] }), tile('Fares today', '$10', { tone: 'good' })]) },
        { id: 'zero', label: 'Set the second fare to 0', consequence: 'The total is right, but the table now says ride 8812 happened twice, once for free.', sim: only([tile('Rides today', '4', { tone: 'bad', sub: 'there were 3' })]) },
        { id: 'keep', label: 'Keep both rows', consequence: 'The total stays $4 high.', sim: only([tile('Fares today', '$14', { tone: 'bad' })]) },
      ],
      correct: 'dedupe', why: 'The same ride id twice is one ride written twice. Keep one.' },
    { id: 'count-once-twins', from: 'gus', report: 'Two rides, same rider, same station, 3 minutes apart at 7:52 and 7:55. Different ride ids. The first bike had a flat.',
      ask: 'Is that one ride or two?',
      before: only([table('Rides', ['ride_id', 'rider', 'start'], [[6101, 'R-220', '07:52'], [6102, 'R-220', '07:55']], { rowTone: { 0: 'warn', 1: 'warn' } })]),
      options: [
        { id: 'keep', label: 'Two rides: keep both', consequence: 'Two bikes left the dock, so the dock count stays right. Gus sees the flat in the data.', sim: only([table('Rides', ['ride_id', 'rider', 'start'], [[6101, 'R-220', '07:52'], [6102, 'R-220', '07:55']], { rowTone: { 0: 'good', 1: 'good' } })]) },
        { id: 'dedupe', label: 'One ride: remove the second', consequence: 'The dock shows one more bike than it has. A rider walks up to an empty dock.', sim: only([tile('Bikes at Harbour St', '1', { tone: 'bad', sub: 'really 0' })]) },
        { id: 'blank', label: 'Blank the second start time', consequence: 'Nothing was unknown. Now a real time is missing.', sim: only([table('Rides', ['ride_id', 'rider', 'start'], [[6101, 'R-220', '07:52'], [6102, 'R-220', null]], { cellTone: { '1,2': 'bad' } })]) },
      ],
      correct: 'keep', why: 'A repeat is the same ride written twice: same ride id. Two ride ids are two rides, even close together.' },
    { id: 'count-once-empty', from: 'ines', report: 'For the record, Mill Lane dock reported 0 bikes at 8:00. It was empty: I stood there. Your cleaning turned it blank.',
      ask: 'What should that 0 be?',
      before: only([table('Bikes at 8:00', ['station', 'bikes'], [['Union Sq', 7], ['Mill Lane', null], ['Park Ave', 3]], { cellTone: { '1,1': 'bad' } })]),
      options: [
        { id: 'zero', label: 'Keep the 0: it was measured', consequence: 'Mill Lane shows empty at 8:00. That is the minute the contract counts.', sim: only([table('Bikes at 8:00', ['station', 'bikes'], [['Union Sq', 7], ['Mill Lane', 0], ['Park Ave', 3]], { cellTone: { '1,1': 'good' } })]) },
        { id: 'blank', label: 'Leave it blank', consequence: 'The empty minute disappears from the count. Ines finds it, and the report looks hidden.', sim: only([tile('Empty minutes, 8:00', '0', { tone: 'bad', sub: 'Ines counts 1' })]) },
        { id: 'delete', label: 'Delete the row', consequence: 'Mill Lane vanishes from 8:00 altogether.', sim: only([table('Bikes at 8:00', ['station', 'bikes'], [['Union Sq', 7], ['Mill Lane', 0], ['Park Ave', 3]], { struck: [1] })]) },
      ],
      correct: 'zero', why: 'Blank is for unknown. The dock counted 0 bikes, so 0 is a real, known value. Keep it.' },
    { id: 'count-once-avg', from: 'ines', report: 'For the record, my average ride is 13.2 minutes. Yours is 11.3. Same rides. Forty of yours say 0 minutes.',
      ask: 'What makes the two match?',
      before: only([tile('Your average ride', '11.3 min', { tone: 'bad', sub: '40 rides at 0' }), tile('Ines', '13.2 min')]),
      options: [
        { id: 'blank', label: 'Make the 40 unknown times blank', consequence: 'The average skips them and reads 13.2. The two match.', sim: only([tile('Your average ride', '13.2 min', { tone: 'good', sub: '40 left blank' })]) },
        { id: 'dedupe', label: 'Remove repeated rides', consequence: 'There were none. Still 11.3.', sim: only([tile('Your average ride', '11.3 min', { tone: 'bad' })]) },
        { id: 'delete', label: 'Delete the 40 rides', consequence: 'The average matches, but your ride count is 40 short of hers.', sim: only([tile('Rides', '39,830', { tone: 'warn', sub: 'Ines counts 39,870' })]) },
      ],
      correct: 'blank', why: 'Those 0s were unknown end times. Blank keeps the ride and keeps it out of the average.' },
  ],
  clue: {
    scenario: 'The city asks for the average wait at a dock. [[lost]] sent no wait time. [[twice]] appears two times in the file. The file is [[size]], and it came in [[late]].',
    phrases: [
      { id: 'lost', text: 'Nine docks', owner: 'ines', why: 'No wait time is unknown. It stays blank, or the average drops.' },
      { id: 'twice', text: 'One ride id', owner: 'ines', why: 'The same id twice is one ride written twice. Keep one.' },
      { id: 'size', text: '2 MB', owner: null, why: 'Size does not change how you count.' },
      { id: 'late', text: 'at 6:05', owner: null, why: 'When it arrived does not change what the values mean.' },
    ],
    verdict: 'Keep one row per ride id, and leave the nine waits blank.',
  },
};

export const tour: Level = {
  id: 'tour',
  title: 'From a mess to an answer',
  hook: 'Three counts of the same month. They cannot all be right.',
  hookBy: 'nell',
  symptom: 'Three ride counts that disagree',
  idea: countOnce,
  peak: {
    by: 'ines', title: 'The first number',
    text: 'One clean month: 39,870 rides. Ines runs the same question on the same table and gets the same number.',
    sim: sim([n('file', 'Ride files'), n('table', 'rides table', 'one row a ride', 'good'), n('dash', 'Dashboard', '39,870 rides', 'good')], [e('file', 'table', 2, 'good'), e('table', 'dash', 2, 'good')]),
  },
};
