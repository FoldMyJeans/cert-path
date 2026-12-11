import { usd, works } from '../engine/launch';
import type { ChangeOrder, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { curve, e, grid, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 1 of the Machine Learning Engineer course: First models. Weeks 1 to 2 at Tycho Market.
// Which orders customers return (BigQuery ML), then a support assistant on Gemini.
// The player has only played the tour, so every level says the thing in plain words before it names it.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-lowcode.ts.

// ---------- Shared numbers ----------
// Test set rows: 10,000 orders, 4 in 100 returned, so 400 returns.
// A fit check (a friendly "confirm your size and color" note) before packing costs $1 of support time and stops 33% of the returns it reaches; a return costs $11.
// A message pays when more than 27 in 100 flags are real; Mirae asks for 30.

const HELD = '10,000 test set orders, 400 of them returns';
/** Caught against false positives on the test set. */
const returns = (caught: number, alarms: number, title = HELD) => {
  const good = caught >= 280 && caught / (caught + alarms) >= 0.3;
  return grid(title, 'return', 'kept', [caught, 400 - caught, alarms, 9600 - alarms], [good ? 'good' : 'bad', good ? undefined : 'bad', alarms > 1000 ? 'bad' : undefined, undefined]);
};
/** Caught and real flags as tiles, in plain words with the exam name after. */
const rates = (caught: number, alarms: number, tone?: Tone) => {
  // Each tile is toned by its own number against its own target, so a passing number never shows red.
  const recall = Math.round(caught / 4), precision = Math.round((100 * caught) / (caught + alarms));
  const own = (ok: boolean): Tone | undefined => (tone === undefined || tone === 'idle' ? tone : ok ? 'good' : 'bad');
  // Tones use the exact ratios, as the grid beside them does; the rounded numbers are for display only.
  return tiles(tile('Returns caught (recall)', `${recall} in 100`, own(caught >= 280), '70 or more'),
    tile('Flags that were real (precision)', `${precision} in 100`, own(caught / (caught + alarms) >= 0.3), '30 or more'));
};
const bill = (label: string, value: string, tone?: Tone, target?: string) => tiles(tile(label, value, tone, target));
const ORDER_COLS = ['order ID', 'price', 'size', 'category', 'past returns', 'returned?'];

// ---------- Level 1: the shape of the answer picks the model ----------

const modelType: Idea = {
  id: 'model-type',
  idea: 'The kind of answer you want picks the model. A yes or no for each order (will it be returned?) is classification. Regression means predicting a number (how much will it cost?), or forecasting when it is a number over time (sales each week); with no answer column at all, just finding orders that look alike, it is clustering.',
  nearMiss: 'The kind of answer you want picks the model. A yes or no for each order (will it be returned?) is regression. A number (how much will it cost?) is classification, or forecasting when it is a number over time (sales each week); with no answer column at all, just finding orders that look alike, it is clustering.',
  nearMissWhy: 'Classification picks between answers like yes or no; regression predicts a number. This version swaps the 2.',
  runnerUp: 'Forecast the daily return count with ARIMA_PLUS',
  facts: ['A1', 'A2', 'A3', 'A4', 'A51', 'A61'],
  part: 'A returns model in BigQuery ML: classification, trained on 2 years of orders',
  attempt: {
    setup: 'Market keeps 2 years of orders in BigQuery. A model fills the last column for each new order, so risky ones get checked first. Models can give a label, a number, a number over time, or groups.',
    ask: 'Which kind of model fills in the last column?',
    nudge: 'Look at which column is blank for the new order, and what kind of answer the warehouse needs for it.',
    before: only([table('Market orders, 2 years', ORDER_COLS, [['88190', '$64', 'M', 'shoes', 0, 'no'], ['88191', '$129', 'S', 'dresses', 3, 'yes'], ['88192', '$18', 'L', 'socks', 1, 'no'], ['88213', '$89', 'M', 'jackets', 2, '?']], { label: 5, plain: 'Each row is one order: its number, price, size and category, how many orders the shopper has returned before, and whether this order was returned. The last column holds the answer for past orders and a question mark for order 88213, which is new.' })], 'Order 88213 is new. Its returned? column is blank: that is what the model fills in.'),
    options: [
      { id: 'classify', label: 'Classify: for each order, predict returned or kept',
        consequence: 'It learns yes or no from 2 years of orders. Each new order gets a % chance of being returned: order 88213 has a 41% chance. The warehouse can check the risky orders before it packs them.',
        sim: sim([n('bq', 'Orders table', '2 years'), n('m', 'Returns model', 'classification', 'good'), n('out', 'Order 88213', '41% chance of return', 'good')],
          [e('bq', 'm', 2, 'good'), e('m', 'out', 2, 'good')], undefined,
          [text('CREATE MODEL', [{ v: 'CREATE MODEL market.returns OPTIONS(model_type=\'logistic_reg\', input_label_cols=[\'returned\'])', tone: 'good' }, { k: 'answers', v: 'yes or no, per order, with a % chance', tone: 'good' }])]) },
      { id: 'forecast', label: 'Forecast: predict how many orders come back each day',
        consequence: 'A forecast is the right tool for a total over time. It predicts 1,640 returns next week, within 5%. But it names no order: the warehouse knows how busy it will be, not which order to check.',
        sim: only([curve('returns per day', 'day', 'returns', [{ name: 'actual', pts: [221, 240, 236, 228, 251] }, { name: 'forecast', pts: [225, 236, 239, 231, 247], dashed: true }], 'The forecast follows the daily total closely and names no order.'),
          bill('Orders marked', '0', 'bad')]) },
      { id: 'cluster', label: 'Cluster: group shoppers who look alike, then find which groups return most',
        consequence: 'Grouping is the right tool when a table has no answer column. It finds 3 groups of shoppers. Group 3 returns 8 in 100 orders, the other 2 groups 3 and 4. Order 88213 is in group 2, so nobody can say whether it will be returned.',
        sim: only([table('k-means groups', ['group', 'shoppers', 'return rate'], [[1, '41,000', '3%'], [2, '18,000', '4%'], [3, '9,000', '8%']], { rowTones: [null, 'warn', null] }), bill('Orders marked', '0', 'bad')]) },
    ],
    play: { kind: 'sort', prompt: 'Sort each question by the model that answers it.', buckets: ['Classification', 'Forecast', 'Clustering'], wrong: 'forecast', items: [
      { id: 'returned', text: 'Will an order be returned: yes or no?', bucket: 'Classification' },
      { id: 'week', text: 'How many returns will come in next week?', bucket: 'Forecast' },
      { id: 'alike', text: 'Which shoppers behave alike? No column says.', bucket: 'Clustering' },
      { id: 'reason', text: 'Which of Market\'s 4 return reasons will an order have?', bucket: 'Classification' },
    ] },
    correct: 'classify',
    runnerUp: 'forecast',
    why: 'Market asked a yes or no about each order, and 2 years of past orders already hold that answer: that is classification. A forecast is right about the daily total and silent about each order. Clustering is for tables with no answer column at all.',
  },
  incidents: [
    { id: 'model-type-coats', from: 'job', report: 'Tycho Market plans its winter coat stock from BigQuery, where 3 years of daily coat sales sit, with every holiday in them. You need the number of coats Market will sell on each day of the next 8 weeks.', plain: 'This is a request, not a fault: Market wants a number for how many winter coats it will sell on each day of the next 8 weeks, so it can order the right stock. The chart shows 3 years of coats sold per day, and sales climb every winter and fall every spring.',
      ask: 'Which model should you build?',
      nudge: 'Look at what Market wants for each day, and what the chart shows over time.',
      before: only([curve('coats sold per day, 3 years', 'quarter', 'coats', [{ name: 'sold', pts: [40, 35, 60, 380, 42, 36, 64, 400, 45, 38, 66, 410] }], 'Coat sales peak every winter and drop every spring.')]),
      options: [
        { id: 'forecast', label: 'Train ARIMA_PLUS on the daily sales, with holidays for the region', consequence: 'It learns the winter rise and the holiday spikes from the series itself. 8 weeks of daily numbers, each with a range.', sim: only([curve('coats, next 8 weeks', 'week', 'coats a day', [{ name: 'forecast', pts: [220, 260, 310, 380, 410, 300, 120, 60], tone: 'good', dashed: true }], 'The forecast rises to a peak in week 5 and falls.')]) },
        { id: 'regress', label: 'Train a linear regression on day of year, price and a holiday flag', consequence: 'One weight per column, so the winter rise comes out as a straight slope. It misses the peak week by 150 coats a day.', sim: only([bill('Peak week miss', '150 coats a day', 'bad')]) },
        { id: 'trees', label: 'Train a boosted tree regressor (many small decision trees, each fixing the misses of those before) on last year\'s sales for the same day', consequence: 'It copies last year. 2 holidays moved by a week this year, and those weeks are off by 160 coats a day.', sim: only([bill('Holiday week miss', '160 coats a day', 'bad')]) },
      ],
      correct: 'forecast', why: 'A number over time, learned from its own history with seasons and holidays, is a forecast. ARIMA_PLUS finds the yearly pattern and can adjust for the holidays of a region.' },
    { id: 'model-type-groups', from: 'quality', report: 'Tycho Care, the clinics, sends reminder letters to its 80,000 patients. Its patients table holds each patient\'s age, refills and visits a year, and the group column is empty for everyone. You need the patients sorted into groups, so each group gets the right letter.', plain: 'The research scientist noticed that Tycho Care, the clinics, wants its 80,000 patients sorted into groups so each group gets the right reminder letter. The table shows each patient\'s age and how many refills and visits they have in a year, and the group column reads "none" because nobody has been sorted yet. A label is the answer the model learns to predict.',
      ask: 'Which model should you build?',
      nudge: 'Check whether the table has any answer column to learn from.',
      before: only([table('Care patients', ['patient', 'age', 'refills a year', 'visits a year', 'group'], [['P1', 71, 12, 4, 'none'], ['P2', 29, 1, 1, 'none']], { pred: 4, cellTones: { '0,4': 'idle', '1,4': 'idle' } })]),
      options: [
        { id: 'classify', label: 'Train a classifier with the group column as the label', consequence: 'The group column is empty for all 80,000 patients, so there is no answer to learn from. Training stops before its first step.', sim: only([bill('Weeks to first letter', '4', 'warn')]) },
        { id: 'cluster', label: 'Train k-means on age, refills and visits a year', consequence: '6 groups come out, such as older patients with monthly refills. Each patient gets a group; letters go out by group.', sim: only([table('k-means groups', ['group', 'patients', 'looks like'], [['1', '22,000', 'monthly refills, over 65'], ['2', '31,000', 'one visit a year'], ['3 to 6', '27,000', '4 smaller groups']], { rowTones: ['good', 'good', null] })]) },
        { id: 'regress', label: 'Train a linear regression on visits a year, cut into 3 bands', consequence: 'Bands of one number: 0 to 2, 3 to 5, 6 or more visits. The 22,000 over 65 with monthly refills are spread across all 3.', sim: only([bill('Groups that match a letter', '0 of 3', 'bad')]) },
      ],
      correct: 'cluster', why: 'With no answer column there is nothing to learn yes or no from. k-means groups rows that look alike and needs no labels at all.' },
    { id: 'model-type-price', from: 'cost', report: 'Tycho Freight, the delivery service, has 4 million past parcels with their weight, distance, size and real shipping cost. Guessing a price costs $0.40 a parcel. You need a price in dollars for each new parcel before it ships.', plain: 'The finance partner raised this one: Tycho Freight, the delivery service, wants a price in dollars for every parcel, and guessing costs $0.40 a parcel. The table lists each parcel\'s weight in kg, distance in km and size (S, M or L), with the real cost for past parcels and a "?" for parcel F3, which has no price yet. A label is the answer the model learns to predict.',
      ask: 'Which model should you build?',
      nudge: 'Look at what shape the answer takes for each parcel, and whether past parcels already show it.',
      before: only([table('Freight parcels', ['parcel', 'kg', 'km', 'size', 'cost'], [['F1', 2.1, 340, 'S', '$7.80'], ['F2', 14, 1200, 'L', '$31.50'], ['F3', 6, 80, 'M', '?']], { label: 4 })]),
      options: [
        { id: 'forecast', label: 'Train ARIMA_PLUS on the daily shipping cost totals', consequence: 'Tomorrow\'s total cost, to the dollar. Parcel F3 still has no price.', sim: only([bill('Parcels priced', '0', 'bad')]) },
        { id: 'classify', label: 'Train a classifier into cheap, middle and dear', consequence: 'F3 is middle. Middle runs from $9 to $25.', sim: only([bill('Price for F3', '$9 to $25', 'warn')]) },
        { id: 'regress', label: 'Train a linear regression with cost as the label', consequence: 'Each parcel gets a dollar figure. F3: $12.40, within 60 cents on the test set.', sim: only([bill('Typical miss', '$0.60', 'good')]) },
      ],
      correct: 'regress', why: 'One number per row, not a series over time: that is regression. A forecast predicts a total from its own history and prices no single parcel.' },
    { id: 'model-type-logins', from: 'speed', report: 'Tycho Play, the games studio, keeps 90 days of daily logins for each of its 300 games in BigQuery. You need next week\'s daily logins for every game by 4 pm today, and every week after, with no analyst time spent on model upkeep.', plain: 'The product engineer flagged a deadline: Tycho Play, the games studio, wants next week\'s daily logins, meaning how many players sign in each day, for 300 games by 4 pm today and again every week after. The tiles show 90 days of history for each game and no analyst hours free for model upkeep, which means looking after a model once it is built.',
      ask: 'What should you do?',
      nudge: 'Look at the deadline and at how many analyst hours are free once a model is built.',
      before: only([tiles(tile('Games', '300'), tile('History', '90 days each'), tile('Needed by', '4 pm today'), tile('Analyst hours free for model upkeep', '0 a week'))]),
      options: [
        { id: 'forecast', label: 'Run CREATE MODEL with ARIMA_PLUS, one series per game', consequence: 'It trains 300 series in one statement, by 5:30. Someone now owns a model to retrain each week.', sim: only([bill('Ready at', '5:30 pm', 'bad', '4 pm')]) },
        { id: 'aiforecast', label: 'Run AI.FORECAST in a SELECT over the logins table', consequence: 'One query, using a forecasting model already built into BigQuery. 300 forecasts by 1:15, nothing to retrain.', sim: only([text('query', [{ v: 'SELECT * FROM AI.FORECAST(TABLE play.logins, data_col => \'logins\', timestamp_col => \'day\', id_cols => [\'game\'], horizon => 7)', tone: 'good' }, { k: 'models to look after', v: '0', tone: 'good' }])]) },
        { id: 'regress', label: 'Train one linear regression on day of week and game, for all 300', consequence: 'Ready by 2 pm, as one more model to retrain. One weekly shape for every game: a game that peaks on Fridays is missed by 3 times as much.', sim: only([bill('Typical miss', '3 times AI.FORECAST\'s', 'bad')]) },
      ],
      correct: 'aiforecast', why: 'A forecast is still right, but here nobody may train or keep a model, and the answer is due today. AI.FORECAST uses TimesFM, built into BigQuery, straight from a SELECT.' },
    { id: 'model-type-cards', from: 'risk', report: 'Tycho Bank, the cards business, has past card holders with their balance, limit and days late, and whether each one missed the next month\'s payment. Every input column is a number. You want to offer a payment plan to the holders most likely to miss next month\'s payment.', plain: 'The model risk lead raised this one: Tycho Bank, the cards business, wants to offer a payment plan to card holders who are likely to miss next month\'s payment. Every column is a number (balance and limit in dollars, and days late), and the last column says "yes" or "no" for past holders and "?" for H3, whose answer is not known yet. A label is the answer the model learns to predict.',
      ask: 'Which model should you build?',
      nudge: 'Look at the last column: what kind of answer does it hold for past holders?',
      before: only([table('Card holders', ['holder', 'balance', 'limit', 'days late', 'missed next month?'], [['H1', 4200, 5000, 12, 'yes'], ['H2', 300, 2000, 0, 'no'], ['H3', 3900, 4000, 30, '?']], { label: 4 })]),
      options: [
        { id: 'regress', label: 'Train a linear regression with missed next month, 0 or 1, as the label', consequence: 'Linear regression predicts a number with no bounds: H3 gets 1.3 and H7 gets minus 0.2. Neither is a chance, so the offer list has no % to cut at.', sim: only([bill('Holders chosen', '0', 'bad')]) },
        { id: 'classify', label: 'Train a classifier with missed next month as the label', consequence: 'Each holder gets a chance of missing. H3 has a 78% chance and gets the offer before the bill is due.', sim: only([table('scores', ['holder', 'chance of missing'], [['H3', 0.78], ['H2', 0.03]], { rowTones: ['good', null] })]) },
        { id: 'cluster', label: 'Run k-means on spending, then offer the riskiest group', consequence: '4 kinds of spender. Who misses a payment is not one of the groups.', sim: only([bill('Holders chosen', '0', 'bad')]) },
      ],
      correct: 'classify', why: 'The features are numbers, but the answer is yes or no per holder. The shape of the answer picks the model, not the shape of the columns.' },
    { id: 'model-type-reasons', from: 'job', report: 'Tycho Market has 2 years of returns, each tagged with one of 6 return reasons, and wants to act before an order ships. You need to predict which of the 6 reasons each new order would have.', plain: 'This is a request: Market wants to know which of 6 return reasons each order will have, so it can act before the order ships instead of reading about it afterward. The table lists past returns, each tagged with one reason such as too small or damaged, and order 7731 shows a "?" because its reason is not known yet. A label is the answer the model learns to predict.',
      ask: 'Which model should you build?',
      nudge: 'Look at the reason column and ask whether past returns already carry an answer for each order.',
      before: only([table('Returns', ['order', 'price', 'size', 'reason'], [['7710', '$45', 'S', 'too small'], ['7712', '$90', 'M', 'damaged'], ['7731', '$60', 'L', '?']], { label: 3 })]),
      options: [
        { id: 'classify', label: 'Train a classifier with reason as the label, 6 classes', consequence: 'Logistic regression takes up to 50 label values. Each order gets the chance of each of the 6 reasons.', sim: only([table('order 7731', ['reason', 'chance'], [['too large', 0.52], ['damaged', 0.08], ['4 other reasons, together', 0.4]], { rowTones: ['good', null, null] })]) },
        { id: 'cluster', label: 'Run k-means with 6 groups, one for each return reason', consequence: '6 groups appear. Group 4 is half too small and half damaged.', sim: only([bill('Groups matching a reason', '1 of 6', 'bad')]) },
        { id: 'forecast', label: 'Train 6 ARIMA_PLUS forecasts, one for each of the reasons', consequence: 'Next week\'s count of each reason. No order gets one.', sim: only([bill('Orders tagged', '0', 'bad')]) },
      ],
      correct: 'classify', why: 'One of several categories per row is still classification. The tags exist, so the model learns from them instead of guessing groups.' },
    { id: 'model-type-exam-stay', exam: true, from: 'job', report: 'Tycho Care, the clinics, plans beds across 14 hospitals from BigQuery. 6 years of past admissions, about 2 million rows, hold each patient\'s age, ward and diagnosis group and the stay they actually had. The planners already see a weekly total of admissions on their board. Care\'s analysts write SQL and nothing else. Each morning at 7, the bed office books every patient admitted overnight for the nights the model expects. You need to predict how many nights each of those patients will stay, and patient rows must not leave BigQuery.', plain: 'Tycho Care, the clinics, must book hospital beds, and its planning rule books each patient overnight for a number of nights. In the table "ward" is the hospital department, "nights" is how long past patients stayed, and A-6020 shows a "?" because that stay has not happened yet. A label is the answer the model learns to predict.',
      ask: 'Which approach should you use?',
      nudge: 'Look at what the bed office rule needs for each patient, and at where the rows are allowed to go.',
      before: only([text('bed office planning rule', [{ v: 'Book each patient admitted overnight for the nights the model expects, rounded up.' }, { k: 'reviewed', v: 'every morning, 7 am' }]),
        table('Care admissions, 6 years', ['admission', 'age', 'ward', 'diagnosis', 'nights'], [['A-5512', 81, 'medicine', 'heart failure', 6], ['A-5513', 34, 'surgery', 'appendix', 2], ['A-5514', 67, 'medicine', 'pneumonia', 4], ['A-6020', 72, 'medicine', 'heart failure', '?']], { label: 4 })]),
      options: [
        { id: 'classify', label: 'Train a BigQuery ML logistic regression on whether the stay runs past 3 nights', consequence: 'Each patient gets a chance of a long stay: A-6020 has a 71% chance. The planning rule books a number of nights, and "long" is not one, so the bed office still guesses between 4 and 12.', sim: only([table('A-6020', ['answer', 'nights to book'], [['long stay, 0.71', '4 to 12?']], { rowTones: ['bad'] })]) },
        { id: 'regress', label: 'Train a BigQuery ML linear regression with nights stayed as the label', consequence: 'Each patient admitted overnight gets a number of nights: A-6020 reads 5.4 and is booked for 6. The typical miss on the test set admissions is 1.1 nights, trained in SQL, and no row leaves BigQuery.', sim: only([text('ML.PREDICT, this morning', [{ k: 'A-6020', v: 'predicted nights 5.4, booked 6', tone: 'good' }, { k: 'typical miss, test set', v: '1.1 nights', tone: 'good' }])]) },
        { id: 'forecast', label: 'Train ARIMA_PLUS on the number of beds filled each day, for each hospital', consequence: 'A close forecast of each hospital\'s daily total. It names no patient, so the 7 am rule has nothing to book A-6020 for, and the planners already had a total.', sim: only([bill('Patients booked', '0', 'bad')]) },
        { id: 'aigen', label: 'Call a chat model from SQL for each admission, asking for the nights to book', consequence: 'Each patient gets a number of nights, written in SQL. But every row is sent to a chat model outside BigQuery, so patient rows leave BigQuery, which the rule forbids.', sim: only([bill('Patient rows sent outside BigQuery', '2 million', 'bad', '0')]) },
      ],
      correct: 'regress', why: 'The rule needs a number for each patient, and 6 years of rows hold that number: regression, with nights stayed as the label. A yes or no about a long stay is classification and books no nights. A forecast gives a total over time, which the planners already have. Asking a chat model from SQL sends each patient row outside BigQuery, which the BigQuery only rule forbids. SQL only fits every option, so it decides nothing.' },
    { id: 'model-type-exam-calls', exam: true, from: 'risk', report: 'Tycho Bank runs 6 contact centers and keeps 4 years of daily call counts per center in BigQuery. The analysts work only in SQL. Calls jump around public holidays and at every quarter end. The centers take about 30,000 calls on a normal day. You need a daily forecast for the next 10 weeks that shows the holiday effect as its own part, so the model risk team can sign it off.', plain: 'Tycho Bank, the cards business, must staff its contact centers, and the model risk team has to sign off any forecast used for rosters, meaning formally approve it. The checklist asks for the forecast to be broken into parts, including the effect of Canadian public holidays, and the chart shows calls rising slowly with a spike at every quarter end.',
      ask: 'What should you do?',
      nudge: 'Look at what the checklist asks to see for each forecast day.',
      before: only([text('model risk checklist, staffing forecasts', [{ v: 'For each forecast day, show how much comes from the trend, from the weekly and yearly pattern, and from each holiday.' }, { k: 'holidays', v: 'Canada' }, { k: 'sign off', v: 'before rosters are published' }]),
        curve('calls per day, center 1, last 12 quarters', 'quarter', 'calls', [{ name: 'calls', pts: [5200, 5400, 6900, 5100, 5500, 5700, 7300, 5300, 5800, 6000, 7700, 5600] }], 'Calls rise slowly over 3 years, with a spike at each quarter end.')]),
      options: [
        { id: 'aiforecast', label: 'Use AI.FORECAST in a SELECT over the daily counts per center', consequence: '10 weeks of forecasts with ranges, in one query, in minutes. The output is a value and an interval for each day, with no split into trend, patterns and holidays, so the model risk checklist cannot be signed.', sim: only([text('AI.FORECAST output', [{ k: 'columns', v: 'forecast_value, prediction interval bounds' }, { k: 'holiday effect', v: 'not returned', tone: 'bad' }])]) },
        { id: 'regress', label: 'Train a BigQuery ML linear regression on day of week, month and a holiday flag', consequence: 'Every weight is easy to show the risk team. But one weight covers every holiday and the trend is a straight line: quarter end weeks are short by 2,400 calls a day, the spikes the rosters must cover.', sim: only([bill('Quarter end miss', '2,400 calls a day', 'bad')]) },
        { id: 'forecast', label: 'Train ARIMA_PLUS with HOLIDAY_REGION, then run ML.EXPLAIN_FORECAST', consequence: 'One CREATE MODEL in SQL covers all 6 centers. ML.EXPLAIN_FORECAST gives each day its trend, weekly and yearly effects and a column for each holiday, which is the checklist. Rosters are drafted on Thursday.', sim: only([table('ML.EXPLAIN_FORECAST, center 1, 1 July', ['part', 'calls'], [['trend', 5850], ['weekly', 420], ['yearly', -310], ['holiday_effect_Canada_Day', -2900]], { rowTones: [null, null, null, 'good'] })]) },
        { id: 'noholiday', label: 'Train ARIMA_PLUS on the daily counts per center, then run ML.EXPLAIN_FORECAST', consequence: 'Each day comes back split into trend and weekly and yearly patterns. With no holiday region the model learns no holiday effect, so Canada Day has no part of its own and the checklist\'s holiday line cannot be signed.', sim: only([text('ML.EXPLAIN_FORECAST, center 1, 1 July', [{ k: 'trend, weekly, yearly', v: 'shown', tone: 'good' }, { k: 'holiday effect', v: 'none', tone: 'bad' }])]) },
      ],
      correct: 'forecast', why: 'A count per day over time, learned from its own history with holidays and seasons, is a forecast. The checklist asks for the parts of each forecast: ML.EXPLAIN_FORECAST returns them for an ARIMA_PLUS model trained with decompose_time_series. AI.FORECAST needs no model, but returns only values and intervals. Without a holiday region, ARIMA_PLUS splits out trend and seasons but no holiday. A plain regression cannot learn the quarter end shape. SQL only fits all 4, so it decides nothing.' },
    { id: 'model-type-exam-picks', exam: true, from: 'job', report: 'Tycho Market keeps a BigQuery table of 40 million purchases: shopper, product, and how many times it was bought. Shoppers never rate products. There are 90,000 products and 3 million shoppers, and the analysts who will own the model write SQL. Market already pays for BigQuery through a slot reservation. You need each shopper\'s home page to show the 10 products this shopper is most likely to buy next.', plain: 'Tycho Market wants each shopper\'s home page to show 10 products picked for that shopper. The table shows only what shoppers bought and how many times, because shoppers never rate products, and a "slot reservation" means Market already pays a fixed fee for BigQuery\'s computing power.',
      ask: 'Which approach should you use?',
      nudge: 'Look at what the table records about each shopper, and whether anyone gave a rating.',
      before: only([table('purchases', ['shopper', 'product', 'times bought'], [['S4410', 'P2091', 3], ['S4410', 'P7730', 1], ['S4411', 'P2091', 1]], { note: '40 million rows. No ratings anywhere.' })]),
      options: [
        { id: 'kmeans', label: 'Run k-means on shopper columns, then show each group\'s best sellers', consequence: 'Shoppers fall into 12 groups, and everyone in a group sees the same 10 products. Nothing is picked for one shopper.', sim: only([tiles(tile('Lists that differ by shopper', 'no', 'bad'))]) },
        { id: 'explicit', label: 'Train matrix factorization with EXPLICIT feedback on times bought', consequence: 'EXPLICIT is for ratings shoppers gave, such as 1 to 5 stars. Read as stars, a product bought once looks disliked, and products never bought teach nothing.', sim: only([tiles(tile('Ratings in the data', 'none', 'bad'))]) },
        { id: 'implicit', label: 'Train matrix factorization with IMPLICIT feedback, then ML.RECOMMEND', consequence: 'Times bought becomes a built rating, as IMPLICIT expects. ML.RECOMMEND scores every product for every shopper in SQL, and the top 10 per shopper go to the home page.', sim: only([tiles(tile('Lists that differ by shopper', 'yes', 'good'), tile('Owned in', 'SQL', 'good'))]) },
        { id: 'trees', label: 'Train a boosted tree classifier on shopper and product pairs', consequence: 'A row for every shopper and product is 270 billion rows, nearly all of them never bought. Training on a sample of pairs still leaves each list built by hand from 90,000 scores per shopper.', sim: only([tiles(tile('Rows needed', '270 billion', 'bad'))]) },
      ],
      correct: 'implicit', why: 'Ranking items for each user from past behavior is a recommendation task, and matrix factorization in BigQuery ML does it in SQL with ML.RECOMMEND. With no ratings, the feedback is implicit: purchases stand in for a rating. Clusters give one list per group; EXPLICIT is for ratings users gave; a classifier over every pair is far too large. The reservation is what matrix factorization needs, so it rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Which kind of model answers Market\'s question.',
    scenario: 'Tycho Market wants to know [[which]] a customer will return. The table has [[years]] of orders and a [[col]] column. The research scientist (Mirae) wants it [[sql]]. The finance partner (Oskar) notes returns are [[rate]].',
    phrases: [
      { id: 'which', text: 'which orders', owner: 'job', why: 'One answer for each order, not a total over time, so a forecast is out.' },
      { id: 'col', text: 'returned, yes or no', owner: 'job', why: 'Past orders hold the answer, yes or no, so the model can learn it: classification, not clustering.' },
      { id: 'years', text: '2 years', owner: null, why: 'How much history there is does not change the shape of the answer.' },
      { id: 'sql', text: 'in SQL', owner: null, why: 'BigQuery ML trains every one of these kinds of model in SQL.' },
      { id: 'rate', text: '4 in 100 orders', owner: null, why: 'How rare returns are matters when you judge the model, not when you pick its kind.' },
    ],
    verdict: 'Classification: returned is the label, and each order gets a % chance of being returned.',
  },
  practice: {
    question: 'What are we deciding? Which kind of model answers Care\'s question.',
    scenario: 'Tycho Care, the clinics, wants to know [[each]] patients will miss, so staff can send a reminder. Past bookings have a [[label]] column. BigQuery holds [[count]], and Care sees [[mondays]].',
    phrases: [
      { id: 'each', text: 'which booked visits', owner: 'job', why: 'The answer is one for each booked visit, not a count for the day, so a forecast is out.' },
      { id: 'label', text: 'missed, yes or no', owner: 'job', why: 'Past visits hold the answer, so the model can learn it from examples. That makes it classification, not clustering.' },
      { id: 'count', text: '900,000 past visits', owner: null, why: 'How many past visits there are does not change the shape of the answer.' },
      { id: 'mondays', text: 'more missed visits on Mondays', owner: null, why: 'A weekly rhythm tempts a forecast, but the question is still one yes or no per visit. The day of the week can simply be a column the model learns from.' },
    ],
    verdict: 'Classification: missed is the label, and each booked visit gets a % chance of being missed.',
  },
};

// ---------- Level 2: right 96% of the time, and most returns missed ----------

const threshold: Idea = {
  id: 'threshold',
  idea: 'When the thing you look for is rare (4 returns in 100 orders), accuracy hides it: a model that flags nothing is still 96% right. Count recall (how many real returns were flagged) and precision (how many flags were real returns). Then pick the threshold, the chance above which you act, by weighing what a missed return costs against what a wasted message costs.',
  nearMiss: 'When the thing you look for is rare (4 returns in 100 orders), accuracy hides it: a model that flags nothing is still 96% right. Count recall (how many real returns were flagged) and precision (how many flags were real returns). Then leave the threshold, the chance above which you act, at 50%, which already weighs what a missed return costs against what a wasted message costs.',
  nearMissWhy: '50% is only a default and knows nothing about costs. A missed return costs $11 and a message costs $1, so the best threshold here is far lower.',
  runnerUp: 'Retrain with class weights and keep the threshold at 50%',
  facts: ['A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A33', 'A34', 'A35', 'A58'],
  part: 'A 25% threshold on the returns model, chosen from ML.ROC_CURVE',
  attempt: {
    key: 'threshold-a',
    story: { title: 'Test set orders at a 50% threshold, a few rows', label: 'returned?',
      columns: ['order', 'chance of return', 'flagged?', 'returned?'],
      rows: [['90031', '82%', 'yes', 'yes'], ['90044', '64%', 'yes', 'no'], ['90058', '57%', 'yes', 'yes'], ['90086', '28%', 'no', 'yes'], ['90093', '9%', 'no', 'no']] },
    setup: 'The model flags orders above a 50% threshold. Recall, the share of returns caught, is 34 in 100. Precision, the share of flags that are real, is 61. It is right 96% of the time. A $1 message stops a third of the returns it reaches; a missed return costs $11, so messages pay above 27 precision.',
    ask: 'Market wants 70 in 100 caught, and messages that pay. What do you change?',
    nudge: 'Work out how many messages must reach a real return to pay for themselves, then see which way the threshold has to move.',
    before: only([returns(136, 87), tiles(tile('Right overall', '96.5%'), tile('Model that always says no return', '96%'), tile('Returns caught (recall)', '34 in 100', 'bad', '70 or more'))], 'Threshold 50%: the model flags an order when its chance of return is above 50%.'),
    options: [
      { id: 'threshold', label: 'Move the threshold to 25%, read off the ROC curve',
        motion: { kind: 'transform', columns: ['flagged?'], to: [['yes'], ['yes'], ['yes'], ['yes'], ['no']], term: 'threshold', note: 'At 25%, order 90086 with a 28% chance gets a message too, and it is a real return the 50% threshold missed.' },
        consequence: 'Next month, with a 25% threshold: the model catches 288 of 400 returns, 72 in 100. It also messages 641 customers who would have kept the order, so 31 in 100 messages reach a real return. That is enough for the messages to pay for themselves.',
        sim: only([returns(288, 641), rates(288, 641, 'good')], 'Right overall falls to 92.5%. Nobody at Market asked for that number.') },
      { id: 'weights', label: 'Retrain with class weights, leaving the threshold at 50%',
        motion: { kind: 'weight', rows: [0, 2, 3], still: ['flagged?'], term: 'class weights', note: 'Returned orders now count 24 times as much in training, so every chance moves up, but the flag is still set at 50%, a threshold nobody chose.' },
        consequence: 'Class weights are the right tool when a model has learned to ignore the rare class. Returns now count 24 times as much in training, so every chance moves up. At 50% it catches 332 of 400, but it messages 1,050 customers who kept the order: only 24 in 100 messages reach a return, so the messages cost more than they save.',
        sim: only([returns(332, 1050), rates(332, 1050, 'bad')]) },
      { id: 'high', label: 'Raise the threshold to 80%, where every message reaches a real return',
        motion: { kind: 'transform', columns: ['flagged?'], to: [['yes'], ['no'], ['no'], ['no'], ['no']], term: 'threshold', note: 'At 80%, only the 82% order keeps its flag; order 90058 is a real return that still ships with no message.' },
        consequence: 'With an 80% threshold, every flag is a real return, but there are only 52 of them. 348 returns ship with no message, at $11 each.',
        sim: only([returns(52, 0), rates(52, 0, 'bad')]) },
    ],
    play: { kind: 'slider', prompt: 'Drag the threshold and watch both numbers move.', label: 'Threshold', start: 2, stops: [
      { value: '10%', readout: [{ label: 'Returns caught (recall)', value: '95 in 100' }, { label: 'Messages that reach a real return (precision)', value: '7 in 100' }] },
      { value: '25%', option: 'threshold', readout: [{ label: 'Returns caught (recall)', value: '72 in 100' }, { label: 'Messages that reach a real return (precision)', value: '31 in 100' }] },
      { value: '50% (today)', readout: [{ label: 'Returns caught (recall)', value: '34 in 100' }, { label: 'Messages that reach a real return (precision)', value: '61 in 100' }] },
      { value: '80%', option: 'high', readout: [{ label: 'Returns caught (recall)', value: '13 in 100' }, { label: 'Messages that reach a real return (precision)', value: '100 in 100' }] },
    ] },
    correct: 'threshold',
    runnerUp: 'weights',
    why: 'The threshold, also called the cutoff, is the dial between recall (returns caught) and precision (flags that were real), and the costs pick the setting: a message costs $1, a missed return $11. Class weights help a model that has learned to ignore the rare class, but this one already ranks returns well; the retrain moved every score and left the threshold where nobody chose it.',
  },
  incidents: [
    { id: 'threshold-block', from: 'cost', report: 'Tycho Bank, the cards business, blocks every card swipe its fraud model scores above the threshold. In 1 day the model blocked 380 frauds and 2,000 good cards, and missed 20 frauds. A good card blocked costs a $90 support call, and a missed fraud costs $400. You need the threshold set where the blocks save more than they cost.', plain: 'The finance partner noticed that Tycho Bank\'s fraud model checks every card swipe and blocks the ones above its threshold, and support and the fraud team disagree about where that threshold should sit. The grid counts 1 day\'s swipes: 380 frauds caught, 20 missed, 2,000 genuine swipes blocked by mistake and 997,600 genuine swipes let through. A good card that is blocked costs a $90 support call and often a customer, and a fraud that is missed costs $400.',
      ask: 'What should you do?',
      nudge: 'Work out what today\'s blocks save and what they cost: frauds stopped times $400, against good cards blocked times $90.',
      before: only([grid('1 day of swipes', 'fraud', 'genuine', [380, 20, 2000, 997600], ['good', undefined, 'bad', undefined]), tiles(tile('Good card blocked', '$90 support call, and often a lost customer'), tile('Fraud missed', '$400'))]),
      options: [
        { id: 'threshold', label: 'Lower the threshold, since a missed fraud costs $400', consequence: '20 more frauds caught, $8,000 saved. 3,100 more good cards blocked, $279,000 in calls.', sim: only([bill('Good cards blocked', '5,100 a day', 'bad')]) },
        { id: 'high', label: 'Raise the threshold the model blocks at', consequence: 'Blocks fall to 300 good cards a day. 1,700 fewer good cards blocked saves $153,000; 60 more frauds get through at $400 each, $24,000. The day costs $129,000 less.', sim: only([grid('1 day of swipes', 'fraud', 'genuine', [320, 80, 300, 999300], ['good', 'warn', 'good', undefined])]) },
        { id: 'weights', label: 'Retrain with class weights, since fraud is rare', consequence: 'Fraud counts for more, the scores rise, and more good cards are blocked.', sim: only([bill('Good cards blocked', '2,600 a day', 'bad')]) },
      ],
      correct: 'high', why: 'Today\'s blocks stop 380 frauds: 380 × $400 = $152,000 saved. They also block 2,000 good cards: 2,000 × $90 = $180,000 in calls. The blocks already cost more than they save, so the threshold goes up, not down. The same check as Market\'s messages: a block pays only when more than 18 in 100 blocks are real fraud ($90 ÷ ($400 + $90)), and today 380 of 2,380 are, 16 in 100. A miss costs more than a false positive, but false positives are far more common. The same dial as Market\'s, turned the other way.' },
    { id: 'threshold-refill', from: 'risk', report: 'At Tycho Care, the clinics, a model flags patients who may skip a heart drug refill, and nurses call the flagged ones. On the test set it caught 210 of the 400 patients who skip, and flagged 300 who refill anyway. A missed patient may end up in hospital, and a call costs a nurse 4 minutes. You need to minimize the patients who skip and are never called.', plain: 'The model risk lead pointed out that Tycho Care\'s model flags patients who may skip a heart drug refill, and nurses phone the flagged ones. The grid counts test set patients: of the 400 who skip, the model caught 210 and missed 190, and it also flagged 300 patients who would have refilled anyway. A missed patient may end up in hospital, while a reminder call costs a nurse 4 minutes; here recall is the share of real cases the model catches.',
      ask: 'What should you do?',
      nudge: 'Compare what a missed patient costs with what one extra call costs.',
      before: only([grid('test set patients', 'skips', 'refills', [210, 190, 300, 9300], ['warn', 'bad', undefined, undefined]), tiles(tile('Patients missed', '190 of 400', 'bad'), tile('A missed patient', 'may be admitted to hospital'), tile('A reminder call', '4 minutes of a nurse'))]),
      options: [
        { id: 'high', label: 'Raise the threshold, so each call reaches a likely skipper', consequence: 'Nurses save an hour a day. 260 patients who skip are never called.', sim: only([bill('Patients missed', '260 of 400', 'bad')]) },
        { id: 'threshold', label: 'Lower the threshold the model flags at', consequence: 'Caught rises to 372 of 400. Nurses make 900 more calls a week: 60 hours. 28 patients are missed instead of 190.', sim: only([grid('test set patients', 'skips', 'refills', [372, 28, 1200, 8400], ['good', undefined, 'warn', undefined])]) },
        { id: 'prauc', label: 'Compare models on PR AUC, since few patients skip', consequence: 'A useful number for picking a model. The threshold, and the 190 missed patients, stay where they are.', sim: only([bill('Patients missed', '190 of 400', 'bad')]) },
      ],
      correct: 'threshold', why: 'A miss costs far more than a 4 minute call, so recall wins: lower the threshold and pay in false positives.' },
    { id: 'threshold-prauc', from: 'quality', report: 'Tycho Freight, the delivery service: 1 parcel in 500 is damaged. Model A scores ROC AUC 0.97, Model B 0.95. You need to pick the model that catches more damaged parcels.', plain: 'The research scientist is comparing 2 models that look for damaged parcels at Tycho Freight, the delivery service, where only 1 parcel in 500 is damaged. ROC AUC and PR AUC are both scores out of 1 for how well a model separates damaged parcels from good ones, higher being better, but they count the mistakes differently. The report gives only ROC AUC, and Freight wants the damaged parcels caught.',
      ask: 'How do you compare the 2 models?',
      nudge: 'Look at how rare damaged parcels are, and at what each metric rewards.',
      before: only([tiles(tile('Model A, ROC AUC', '0.97'), tile('Model B, ROC AUC', '0.95'), tile('Damaged', '1 in 500'))]),
      options: [
        { id: 'prauc', label: 'Compare PR AUC on the test set', consequence: 'Model A 0.22, Model B 0.41. At 60 caught in 100, B\'s flags are real 3 times as often.', sim: only([tiles(tile('Model A, PR AUC', '0.22', 'bad'), tile('Model B, PR AUC', '0.41', 'good'))]) },
        { id: 'rocauc', label: 'Pick Model A, whose ROC AUC of 0.97 beats 0.95', consequence: 'A ranks the 499 good parcels beautifully, which ROC AUC rewards. Its flags are mostly good parcels.', sim: only([bill('A\'s flags that were damaged', '7 in 100', 'bad')]) },
        { id: 'accuracy', label: 'Compare their accuracy on the test set', consequence: 'Both 99.8 in 100. Saying "fine" to every parcel scores the same.', sim: only([tiles(tile('A', '99.8'), tile('B', '99.8'))]) },
      ],
      correct: 'prauc', why: 'With 1 positive in 500, ROC AUC is lifted by the easy mass of good parcels. PR AUC only scores flags and catches, so it tells the truth about the rare class.' },
    { id: 'threshold-cheats', from: 'ops', report: 'Tycho Play\'s cheat model, play-cheat-v1, was scored on the test set, where 1 match in 300 is a cheat. It gives every match under a 3% chance, a 2% threshold flags 41% of matches, and its ROC AUC is 0.54. You need the model to flag cheats without flagging most honest matches.', plain: 'An alert came in from play-cheat-v1, the model that looks for cheating in Tycho Play\'s games. Only 1 match in 300 is a cheat, the model gives every match under a 3% chance of cheating, and a 2% threshold flags 41% of matches. The ROC curve, a chart of how well the model tells cheats from honest players, is nearly flat, and a ROC AUC of 0.54 is close to the 0.5 of a coin toss.',
      ask: 'What should you fix first?',
      nudge: 'Look at the range of scores the model gives and ask what any threshold could pick from.',
      before: only([text('ML.EVALUATE, test set', [{ k: 'scores', v: 'all between 0.002 and 0.031', tone: 'warn' }, { k: 'roc_auc', v: '0.54', tone: 'bad' }])]),
      options: [
        { id: 'threshold', label: 'Tune the threshold between 2% and 3% on the test set', consequence: 'Every threshold is a coin toss: the scores do not separate cheats from players.', sim: only([bill('ROC AUC', '0.54', 'bad')]) },
        { id: 'high', label: 'Raise the threshold to 50%', consequence: 'Nothing scores above 3%, so nothing is ever flagged.', sim: only([bill('Cheats caught', '0', 'bad')]) },
        { id: 'weights', label: 'Retrain with AUTO_CLASS_WEIGHTS', consequence: 'The model stops treating "no cheat" as the safe answer and learns to separate them. ROC AUC 0.88. Now a threshold means something.', sim: only([bill('ROC AUC', '0.88', 'good')]) },
      ],
      correct: 'weights', why: 'A threshold can only pick from scores that separate the classes. This model learned that "no" is nearly always right; weighting the rare class inversely to its count makes it learn cheats at all.' },
    { id: 'threshold-trainrows', from: 'quality', report: 'Tycho Market\'s launch note for the new returns model quotes a recall of 0.91 from ML.EVALUATE. Returns are 4 in 100 orders, and the note goes out today. You need the note to quote the recall Market will really see on new orders.', plain: 'The research scientist has a launch note ready for the new Market model that quotes a recall (the share of real cases the model catches) of 91 in 100, meaning the model catches 91 of every 100 returns. In the output shown, "rows" names the table recall and pr_auc were measured on (orders_train is the table the model learned from), and pr_auc is a score out of 1 for how well the flags and the catches balance. Returns are 4 in 100 orders, so the number in the note sets what Market expects the model to catch.',
      ask: 'What should you do before the note goes out?',
      nudge: 'Look at which table the shown recall was measured on, and whether the model had seen those rows.',
      before: only([text('ML.EVALUATE', [{ k: 'rows', v: 'market.orders_train' }, { k: 'recall', v: '0.91' }, { k: 'pr_auc', v: '0.88' }])]),
      options: [
        { id: 'heldback', label: 'Rerun ML.EVALUATE on the test set', consequence: 'Recall 0.72 on orders the model never saw. That is the number Market will meet.', sim: only([tiles(tile('Recall, training orders', '0.91', 'warn'), tile('Recall, test set', '0.72', 'good'))]) },
        { id: 'threshold', label: 'Send the note with recall 0.91 and ML.ROC_CURVE from the same run', consequence: 'The curve is read off the orders the model trained on. Live, recall turns out 0.72, not 0.91.', sim: only([tiles(tile('Recall in the note', '0.91', 'bad'), tile('Recall live', '0.72', 'bad'))]) },
        { id: 'accuracy', label: 'Send the note with PR AUC 0.88 instead, since returns are rare', consequence: 'The right number for a rare class, measured on rows it trained on. Live PR AUC is 0.52.', sim: only([tiles(tile('PR AUC in the note', '0.88', 'bad'), tile('PR AUC live', '0.52', 'bad'))]) },
      ],
      correct: 'heldback', why: 'A model is judged on rows it never saw. Evaluate on the test set; recall on training rows measures memory.' },
    { id: 'threshold-automl', from: 'cost', report: 'At Tycho Market, 1 return claim in 1,000 is fake, and each fake costs $140. An AutoML on Agent Platform model trained with its default objective catches 9 in 100 fakes at 1 false positive in 100. You need far more fakes caught at the same false positive rate.', plain: 'The finance partner raised fake return claims at Market: 1 claim in 1,000 is fake, and each one costs $140. AutoML on Agent Platform, Google Cloud\'s tool that trains models for you, was left on its default objective, the metric it tries to improve while it trains, and it catches only 9 in 100 fakes at 1 false positive in 100. A false positive here is an honest claim that gets flagged.',
      ask: 'What should you change in the AutoML training?',
      nudge: 'Look at what AutoML is trying to improve while it trains, and at what the many honest claims do to that metric.',
      before: only([text('AutoML tabular training', [{ k: 'objective', v: 'AUC ROC (default)' }, { k: 'fakes caught at 1 alarm in 100', v: '9 in 100', tone: 'bad' }])]),
      options: [
        { id: 'accuracy', label: 'Set the optimization objective to log loss', consequence: 'Better calibrated chances for the 999 honest claims. Fakes caught: 11 in 100.', sim: only([bill('Fakes caught', '11 in 100', 'bad')]) },
        { id: 'prauc', label: 'Set the optimization objective to AUC PR', consequence: 'AutoML now favors the rare class. 46 in 100 fakes caught at the same false positive rate.', sim: only([bill('Fakes caught', '46 in 100', 'good')]) },
        { id: 'high', label: 'Lower the threshold on the current model', consequence: 'More fakes caught, 21 in 100, but false positives climb to 6 in 100. That is not the same rate.', sim: only([bill('Fakes caught', '5 in 100', 'bad')]) },
      ],
      correct: 'prauc', why: 'AutoML lets you pick what it optimizes. AUC PR puts the weight on the less common class; the default ROC AUC is lifted by the easy honest claims.' },
    { id: 'metric-mae', from: 'quality', report: 'Tycho Freight, the delivery service, predicts delivery hours for each parcel, and 2 models score close. 3 in 1,000 parcels sit 8 days in customs; a model can see which routes risk it, never which parcel. Dispatch loads vans on each parcel\'s predicted hours, and customs holds go to a separate desk. You need an error measure that ranks the models by how well they serve van loading.', plain: 'The research scientist is choosing between 2 models that predict how many hours each Freight parcel takes to arrive. RMSE squares each miss in hours before averaging, MAE averages the misses as they are, and MAPE is a miss as a % of the true value, so the 2 models rank differently under each. Dispatch loads vans from each parcel\'s predicted hours, and the rare customs holds go to a separate desk.',
      ask: 'Which error measure should you use?',
      nudge: 'Look at how rare the customs holds are and at what dispatch actually plans on.',
      before: only([table('2 models, 20,000 test set parcels', ['model', 'RMSE, hours', 'MAE, hours'], [['A', 10.2, 3.5], ['B', 11.0, 3.2]]), text('dispatch note', [{ v: 'Vans are loaded on each parcel\'s predicted hours. Customs holds go to the customs desk, not to the vans.' }])]),
      options: [
        { id: 'rmse', label: 'Use RMSE', consequence: 'RMSE picks A: 10.2 against 11.0. A pads every cross border parcel by a day for the few that sit in customs, so its usual miss is 3.5 hours, not 3.2.', sim: only([bill('Usual miss, model A', '3.5 hours', 'bad')]) },
        { id: 'mae', label: 'Use MAE', consequence: 'MAE picks B: 3.2 hours against 3.5. The 60 customs parcels add about half an hour to it, and dispatch plans on a miss of about 3 hours.', sim: only([bill('Usual miss, model B', '3.2 hours', 'good')]) },
        { id: 'mape', label: 'Use MAPE', consequence: 'A 2 hour delivery missed by 1 hour counts 50%; a 60 hour one missed by 1 counts under 2. Dispatch plans in hours, not in %.', sim: only([bill('Same 1 hour miss', '50 or 2%', 'warn')]) },
      ],
      correct: 'mae', why: 'MAE averages the size of each miss, so a few parcels nobody can foresee barely move it. RMSE squares each miss, so rare huge ones dominate: right when big misses cost most, not here.' },
    { id: 'metric-mape', from: 'job', report: 'Tycho Market forecasts weekly sales for 3,000 products, from 5 to 40,000 units a week, and every product sells every week. Buyers stock each product at its forecast plus a set share of it. You need an error measure that judges every product\'s forecast fairly, whatever its size.', plain: 'Market\'s buyers need a weekly sales forecast for 3,000 products, from 5 to 40,000 units a week, and they stock each product at its forecast plus a set share of it. The table shows 1 week for 2 products: what sold, what was forecast and the miss in units, 2,000 for a phone case and 14 for a wool coat. Each way of scoring the misses ranks the models differently, so the one chosen decides which forecast the buyers get.',
      ask: 'Which error measure should you use?',
      nudge: 'Look at how much sales differ between a phone case and a coat, and at how the buyers set their stock.',
      before: only([table('1 week, 2 products', ['product', 'sold', 'forecast', 'miss'], [['phone case', 40_000, 38_000, '2,000 units'], ['wool coat', 20, 34, '14 units']])]),
      options: [
        { id: 'rmse', label: 'Use RMSE', consequence: 'One miss of 2,000 cases outweighs every coat. The model that wins on RMSE is 70% off on 1,900 small products.', sim: only([bill('Small products off by', '70%', 'bad')]) },
        { id: 'mae', label: 'Use MAE', consequence: 'Still in units: the top 50 products make 88% of the MAE. A coat forecast 70% off barely shows.', sim: only([bill('MAE from top 50 products', '88%', 'bad')]) },
        { id: 'mape', label: 'Use MAPE', consequence: 'Each product counts by its % miss: the coat 70, the case 5. The winning model is 12% off on average, the number buyers order by.', sim: only([table('1 week, 2 products', ['product', 'miss, %'], [['phone case', 5], ['wool coat', 70]], { rowTones: [null, 'warn'] }), bill('Average miss, all 3,000', '12%', 'good')]) },
      ],
      correct: 'mape', why: 'When products range from 5 to 40,000 units and buyers think in %, MAPE weighs every product by its % miss. It needs truths above zero: with a 0 in the target column AutoML does not show MAPE.' },
    { id: 'metric-rmse', from: 'risk', report: 'Tycho Bank, the cards business, fills 400 cash machines from a daily forecast and must choose between 2 models. Some machines close on Sundays. A few hundred dollars over or under is absorbed, but a machine short by over $5,000 empties and strands its customers. You need an error measure that matches what a miss really costs the branch network.', plain: 'The model risk lead is helping Tycho Bank choose between 2 forecasts of how much cash each of its 400 cash machines needs each day. In the table, MAE and RMSE are 2 ways to average the misses in dollars (RMSE squares each miss first), and the last column counts machine days short by over $5,000. The branch network says a few hundred dollars over or under is absorbed, but a machine short by over $5,000 empties and strands its customers.',
      ask: 'Which error measure should you use?',
      nudge: 'Look at what one empty machine costs compared with a small miss.',
      before: only([table('2 forecasts, 12,000 machine days', ['model', 'MAE', 'RMSE', 'short by over $5,000'], [['A', '$610', '$960', 41], ['B', '$680', '$840', 2]]), text('branch network note', [{ v: 'A few hundred dollars over or under is absorbed. Short by over $5,000 empties the machine and strands its customers.' }])]),
      options: [
        { id: 'mae', label: 'Use MAE', consequence: 'MAE picks A: $610 against $680. A also runs short by over $5,000 on 41 machine days a month, each an empty machine.', sim: only([bill('Empty machines a month', '41', 'bad')]) },
        { id: 'rmse', label: 'Use RMSE', consequence: 'RMSE picks B: $840 against $960. Squaring makes the big misses count. B empties 2 machines a month.', sim: only([bill('Empty machines a month', '2', 'good')]) },
        { id: 'mape', label: 'Use MAPE', consequence: 'Closed machines need $0 on Sundays. A % of zero has no value, and AutoML shows no MAPE for this target.', sim: only([bill('MAPE', 'not shown', 'bad')]) },
      ],
      correct: 'rmse', why: 'When one big miss costs far more than many small ones, judge by RMSE: it squares each miss, so large errors dominate. MAE counts one $9,000 miss the same as 15 $600 ones.' },
    { id: 'threshold-exam-ulcer', exam: true, from: 'risk', report: 'At Tycho Care, the clinics, a BigQuery ML logistic regression flags diabetic patients likely to develop a foot ulcer within a year, so a podiatrist sees them first. About 3 in 100 patients develop one. Its ROC AUC on the test set is 0.91, yet the clinic sees few of the patients who go on to develop one. Each clinic visit is billed to the patient\'s insurer, not to Care. You need at least 80 in 100 future ulcers seen first, within the clinic\'s 1,500 visits a year per 10,000 patients.', plain: 'Tycho Care\'s model scores diabetic patients on their chance of a foot ulcer, and a podiatrist, a foot doctor, sees the flagged ones first. In the table, the threshold is the threshold, recall is the share of the 300 real ulcers flagged, and "patients flagged" is how many of 10,000 would get a clinic visit, when the clinic has 1,500 visits a year.',
      ask: 'What should you do?',
      nudge: 'Compare the clinical rule and the clinic\'s visits with the rows of the table.',
      before: only([text('clinical rule and capacity', [{ k: 'clinical lead', v: 'at least 80 in 100 future ulcers seen first' }, { k: 'podiatry clinic', v: '1,500 visits a year per 10,000 patients' }]),
        table('ML.ROC_CURVE, 10,000 test set patients, 300 ulcers', ['threshold', 'recall', 'patients flagged'], [[0.5, 0.31, 140], [0.3, 0.62, 610], [0.15, 0.83, 1240], [0.08, 0.93, 2350]])]),
      options: [
        { id: 'weights', label: 'Retrain with AUTO_CLASS_WEIGHTS and keep the threshold at 50%', consequence: 'Ulcers now count 33 times as much in training and every score rises. At 50% it catches 94 in 100 and flags 2,600 patients: the clinic\'s 1,500 visits are gone by August.', sim: only([tiles(tile('Ulcers seen first', '94 in 100', 'good', '80 or more'), tile('Patients flagged', '2,600', 'bad', '1,500 or fewer'))]) },
        { id: 'threshold', label: 'Score at a 15% threshold, read off ML.ROC_CURVE', consequence: '83 in 100 future ulcers are seen first, and 1,240 of every 10,000 patients are flagged, inside the clinic\'s 1,500 visits.', sim: only([tiles(tile('Ulcers seen first', '83 in 100', 'good', '80 or more'), tile('Patients flagged', '1,240', 'good', '1,500 or fewer'))]) },
        { id: 'trees', label: 'Retrain as a boosted tree model and keep the 50% threshold', consequence: 'ROC AUC 0.92, a slightly better ranking at the same threshold: 36 in 100 future ulcers seen first, under the clinical lead\'s 80.', sim: only([bill('Ulcers seen first', '36 in 100', 'bad', '80 or more')]) },
        { id: 'lowcut', label: 'Score at an 8% threshold, catching 93 in 100', consequence: 'Recall is well over the floor, but 2,350 of every 10,000 patients are flagged, and the clinic has 1,500 visits.', sim: only([tiles(tile('Ulcers seen first', '93 in 100', 'good', '80 or more'), tile('Patients flagged', '2,350', 'bad', '1,500 or fewer'))]) },
      ],
      correct: 'threshold', why: 'An ROC AUC of 0.91 says the scores already rank patients well; only the threshold is wrong. Read the curve for the highest threshold that meets the recall floor and fits the capacity: 15%. An 8% threshold catches more and overruns the clinic. Class weights move every score up and overshoot the clinic; a stronger model at the same 50% threshold still misses the recall floor. Who pays for the visit decides nothing here.' },
    { id: 'metric-exam-tolls', exam: true, from: 'cost', report: 'Tycho Freight, the delivery service, is training an AutoML tabular regression model on Agent Platform to predict the road tolls of each trip, so every quote includes them. 2 million past trips sit in BigQuery, from short city runs to long haul runs, and 41 in 100 trips have tolls of $0. The model is retrained once a month on a budget of 20 node hours. Finance judges every trip, and a $3 miss on a $12 toll is as bad as a $100 miss on a $400 toll. You need the objective that matches how finance judges the quotes.', plain: 'Tycho Freight, the delivery service, wants each trip quote to include its road tolls, and finance has written down how it will judge the quotes. In the table "route" is the kind of trip and "tolls" is the true amount, which is $0 on 41 in 100 trips.',
      ask: 'Which approach should you use?',
      nudge: 'Look at how finance judges a miss, and at what the trips with $0 tolls do to some metrics.',
      before: only([text('finance note', [{ v: 'A $3 miss on a $12 toll is as bad as a $100 miss on a $400 toll.' }, { k: 'judged on', v: 'every trip, not the monthly total' }]),
        table('trips', ['trip', 'km', 'route', 'tolls'], [['T-118', 14, 'city', '$0'], ['T-119', 38, 'ring road', '$12'], ['T-120', 870, 'long haul', '$402'], ['T-121', 22, 'city', '$0']], { label: 3 }),
        tiles(tile('Trips with tolls of $0', '41 in 100'))]),
      options: [
        { id: 'rmse', label: 'Keep the default optimization objective, RMSE', consequence: 'Misses are squared in dollars, so the long haul trips decide the model. Ring road quotes are off by 60% on average, which finance\'s note counts as heavily as a long haul miss.', sim: only([bill('Short trip miss', '60%', 'bad')]) },
        { id: 'mape', label: 'Keep RMSE for training and judge the model on MAPE', consequence: 'MAPE divides by the true value, and 41 in 100 trips have tolls of $0. AutoML does not show MAPE when the target holds a 0, so finance gets no number to judge by.', sim: only([bill('MAPE', 'not shown', 'bad')]) },
        { id: 'mae', label: 'Set the optimization objective to MAE, so outliers weigh less', consequence: 'Misses count in plain dollars, not squared, so long haul trips pull less than under RMSE. But a $10 miss counts the same on a $12 toll as on a $400 one: ring road quotes are off by 35%.', sim: only([bill('Short trip miss', '35%', 'bad')]) },
        { id: 'rmsle', label: 'Set the optimization objective to RMSLE', consequence: 'Misses count by their size relative to the tolls, and trips with no tolls train without trouble. A $12 toll and a $400 toll are each missed by about 14%, as finance\'s note asks.', sim: only([table('typical miss, test set trips', ['route', 'typical miss, % of the toll'], [['ring road', '14%'], ['long haul', '13%']], { rowTones: ['good', 'good'] })]) },
      ],
      correct: 'rmsle', why: 'Finance judges each miss relative to its toll, so the objective must penalize relative error: RMSLE does, and it takes zeros. RMSE counts squared dollars, so big trips decide the model; MAE softens that but still counts dollars, not shares. MAPE is a relative error too, but it is not shown when the target holds a 0. The node hour budget fits every option.' },
    { id: 'metric-exam-listings', exam: true, from: 'quality', report: 'Tycho Market is choosing between 3 BigQuery ML models that flag listings breaking its selling rules, about 2 in 100 of all listings. A flagged listing is hidden until a moderator checks it, so every wrong flag hides an honest seller\'s listing for a day. Moderators work 2 shifts. The trust lead wants one number to rank the models in each monthly review. You need a metric that rewards catching most rule breakers while keeping most flags right.', plain: 'The research scientist is helping Tycho Market choose between 3 models that flag listings breaking its selling rules, and a flagged listing stays hidden until a moderator checks it. In the table, "rule breakers caught" is the share of the 200 real rule breakers each model flagged, and "flags that were right" is the share of its flags that were real.',
      ask: 'Which metric should you use to rank the models?',
      nudge: 'Look at what each metric rewards when only 2 in 100 listings break the rules.',
      before: only([table('10,000 test set listings, 200 break the rules', ['model', 'rule breakers caught', 'flags that were right', 'accuracy'], [['A', '45 in 100', '98 in 100', '98.9%'], ['B', '76 in 100', '66 in 100', '98.7%'], ['C', '97 in 100', '31 in 100', '95.6%']])]),
      options: [
        { id: 'accuracy', label: 'Use accuracy across all listings', consequence: 'Accuracy ranks A first at 98.9%. A catches only 45 in 100 rule breakers; with 98 in 100 listings honest, flagging little still scores high.', sim: only([tiles(tile('Winner', 'A'), tile('Rule breakers caught', '45 in 100', 'bad', 'most'))]) },
        { id: 'recall', label: 'Use recall, since moderators clear wrong flags each shift', consequence: 'Recall ranks C first: 97 in 100 caught. But 69 in 100 of its flags hide an honest listing for a day, 432 sellers in every 10,000 listings.', sim: only([tiles(tile('Winner', 'C'), tile('Flags that were right', '31 in 100', 'bad', 'most'))]) },
        { id: 'precision', label: 'Use precision, since a wrong flag hides an honest seller', consequence: 'Precision ranks A first: 98 in 100 flags right. It gets there by flagging only the surest cases and misses 55 in 100 rule breakers.', sim: only([tiles(tile('Winner', 'A'), tile('Rule breakers caught', '45 in 100', 'bad', 'most'))]) },
        { id: 'f1', label: 'Use F1 score', consequence: 'F1 ranks B first at 0.71, against 0.62 for A and 0.47 for C. B catches 76 in 100 rule breakers and 66 in 100 of its flags are right: most of both.', sim: only([tiles(tile('Winner', 'B', 'good'), tile('Caught', '76 in 100', 'good', 'most'), tile('Flags right', '66 in 100', 'good', 'most'))]) },
      ],
      correct: 'f1', why: 'When catching and being right both matter and the rule breakers are 2 in 100, accuracy rewards flagging little: A tops it while missing most of them. Recall alone rewards flagging everything; precision alone rewards flagging only the surest cases. F1, the harmonic mean of precision and recall, rises only when both do, so it ranks B first. The 2 moderator shifts rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? What to change so the model catches enough returns at a fair cost.',
    scenario: 'Tycho Market wants [[most]] returns caught. A message costs [[call]] and stops 33% of the returns it reaches, and each return costs $11. Returns are [[rare]]. The model is [[acc]], scored on [[rows]].',
    phrases: [
      { id: 'most', text: '70 in 100', owner: 'quality', why: 'The model must catch at least 7 in 10 returns. That is the minimum, so the 50% threshold is out.' },
      { id: 'call', text: '$1', owner: 'cost', why: 'A message is cheap next to a return, so the threshold can go low, as long as enough messages reach a real return to cover their $1. Each one that does saves about $3.63 ($11, stopped 33% of the time), so more than 27 in 100 must.' },
      { id: 'rare', text: '4 in 100 orders', owner: 'quality', alt: 'job', why: 'So rare that a model saying no return to every order is 96% right. Accuracy cannot judge it; recall and precision can.' },
      { id: 'acc', text: '96% right', owner: null, why: 'This is the trap: the same accuracy as saying no to every order.' },
      { id: 'rows', text: '10,000 test set orders', owner: null, why: 'The right orders to measure on, but they do not move the threshold.' },
    ],
    verdict: 'A 25% threshold: 72 in 100 returns caught, and 31 in 100 messages reach a real return, chosen from what each mistake costs.',
  },
  practice: {
    question: 'What are we deciding? What to change so the fraud model catches enough fraud at a fair cost.',
    scenario: 'Tycho Bank, the cards business, wants [[most]] fraud payments caught. A text asking the cardholder to confirm costs [[text]], and a missed fraud costs $100. Fraud is [[rare]]. At the 50% threshold the model is [[acc]], and Bank handles [[volume]].',
    phrases: [
      { id: 'most', text: '80 in 100', owner: 'quality', why: 'The model must catch at least 8 in 10 frauds. That is the floor, so the threshold has to move down until it does.' },
      { id: 'text', text: '50 cents', owner: 'cost', why: 'A text is cheap next to a fraud, so the threshold can go low. Each text that reaches a real fraud saves $100, which is 200 times 50 cents, so the texts pay as long as more than 1 in 200 of them reach a real fraud.' },
      { id: 'rare', text: '2 in 1,000 payments', owner: 'quality', alt: 'job', why: 'So rare that a model calling every payment safe is 99.8% right. Accuracy cannot judge it; recall and precision can.' },
      { id: 'acc', text: '99.8% right', owner: null, why: 'This is the trap: the same accuracy as calling every payment safe.' },
      { id: 'volume', text: '5 million payments a day', owner: null, why: 'Volume sets how many texts go out in all, not where the threshold sits.' },
    ],
    verdict: 'A lower threshold, picked from recall and precision: at least 80 in 100 frauds caught, and more than 1 in 200 texts reaching a real one.',
  },
};

// ---------- Level 3: the feature that was not there at prediction ----------

const transform: Idea = {
  id: 'transform',
  idea: 'When you trained, the price band edges were set from the training orders (under $20, $20 to $50, over $50), and the scaling used their average and spread. Put both steps in the TRANSFORM clause, so the model keeps those exact edges and that average and applies them to every new order in ML.PREDICT. Leave out columns that only name a row, like the order id.',
  nearMiss: 'When you trained, the price band edges were set from the training orders (under $20, $20 to $50, over $50), and the scaling used their average and spread. Put both steps in the TRANSFORM clause, so the model works out fresh edges and a fresh average from each new day of orders in ML.PREDICT. Leave out columns that only name a row, like the order id.',
  nearMissWhy: 'Edges worked out again each day would move, so a $34 order could land in a different band than the one the model learned. TRANSFORM keeps the edges and average from training.',
  runnerUp: 'Copy the feature SQL into a view that scoring reads too',
  facts: ['A11', 'A12', 'A13', 'A14', 'A36', 'A59', 'A60'],
  part: 'A TRANSFORM clause on the returns model: price bands and scaling travel with it',
  attempt: {
    story: { title: 'Training orders with the 2 built features, a few rows', label: 'returned?',
      columns: ['order', 'price', 'past returns', 'price_band', 'returns_scaled', 'returned?'],
      rows: [['88412', '$34', 2, '$20 to $50', 0.8, 'yes'], ['88437', '$12', 0, 'under $20', -1.2, 'no'], ['88450', '$68', 1, 'over $50', -0.2, 'yes'], ['88471', '$45', 3, '$20 to $50', 1.8, 'no']] },
    setup: 'The research scientist (Mirae) trained the model in BigQuery ML, which builds models with SQL. CREATE MODEL is the statement that trains one. Her query cut price into 3 bands and scaled past returns so 0 means average. Scoring now sends raw orders to ML.PREDICT. You need today\'s orders to get the bands and scaling the model learned from.',
    ask: 'What should you do?',
    nudge: 'Look at the second table: what the 6:00 row has in the price_band and returns_scaled columns.',
    before: only([
      table('how training worked out the 2 features, for one order', ['feature', 'worked out once, from the training orders', 'a $34 order from a shopper with 2 past returns'], [['price_band', 'edges at $20 and $50: under $20, $20 to $50, over $50', '$20 to $50'], ['returns_scaled', 'average 1.2 past returns, typical spread 1', '2 is 0.8 above the average: 0.8']], { plain: 'Training runs once. CREATE MODEL reads the training orders, learns, and saves the model in BigQuery, much like a table. From then on ML.PREDICT reads only the saved model and that morning\'s orders, never the training orders. Training worked out the band edges and the average once, from 2 years of training orders, and the model learned what each band and each scaled number means. Steps in a TRANSFORM clause are saved inside the model with those exact numbers; a retrain months later saves new ones. If a separate prep query in the 6:00 job worked them out again from that morning\'s orders alone, a sale morning of cheap orders could set the edges at $10 and $25, and the same $34 order would land in the top band, which in training meant over $50. A morning averaging 2 past returns would make this shopper read 0, just average.' }),
      table('what the model learned from, and what arrives today', ['path', 'price_band', 'returns_scaled', 'price', 'past returns'], [['training query', '$20 to $50', 0.8, 'dropped', 'dropped'], ['today, 6:00', 'missing', 'missing', '$34', 2]], { cellTones: { '1,1': 'bad', '1,2': 'bad' }, plain: 'The top row is what the model learned from: price_band sorts an order into a price range, and returns_scaled is the shopper\'s past returns shifted so the average reads 0. The bottom row is what arrived at 6:00 today, raw as the shop recorded it, and the red cells are the 2 columns it lacks.' }),
      text('scheduled query, 06:00', [{ v: 'ML.PREDICT(MODEL market.returns, TABLE market.orders_today)' }, { v: 'Error: Column price_band is not found in the input data to the PREDICT function', tone: 'bad' }, { k: 'orders unscored', v: '3,400', tone: 'bad' }], 'The first line asks the returns model to score every order in today\'s table. The error says the model looked for a column called price_band and the table did not have it, so 3,400 orders got no score.'),
    ]),
    options: [
      { id: 'transform', label: 'Move both steps into a TRANSFORM clause in CREATE MODEL',
        motion: { kind: 'skew', live: ['90114', '$34', 2, '$20 to $50', 0.8, '?'], diff: [], term: 'TRANSFORM', note: 'Today\'s $34 order gets $20 to $50 and 0.8, from the edges and average saved with the model, the same as training order 88412.' },
        consequence: 'The steps are saved with the model. ML.PREDICT takes raw orders and applies them itself, with the cut points and the mean worked out from training orders. 3,400 orders scored by 6:04.',
        sim: sim([n('raw', 'Today\'s orders', 'raw columns'), n('m', 'Returns model', 'TRANSFORM inside', 'good'), n('out', 'Scores', '3,400 orders', 'good')],
          [e('raw', 'm', 2, 'good'), e('m', 'out', 2, 'good')], undefined,
          [text('CREATE MODEL', [{ v: 'TRANSFORM(ML.QUANTILE_BUCKETIZE(price, 3) OVER () AS price_band, ML.STANDARD_SCALER(past_returns) OVER () AS returns_scaled, category, size, returned)', tone: 'good' }])]) },
      { id: 'view', label: 'Copy the feature SQL into a view that scoring reads as well',
        motion: { kind: 'skew', live: ['90114', '$34', 2, 'over $50', 0, '?'], diff: ['price_band', 'returns_scaled'], term: 'training serving skew', note: 'The view works out edges and an average from today\'s orders alone, so the same $34 order lands over $50 and reads 0, still not what the model learned.' },
        consequence: 'Orders are scored again. But the view cuts bands and works out the mean from whatever rows it is given: on today\'s 3,400 orders, $34 lands in the top band. 18 in 100 orders get a band the model never meant.',
        sim: only([table('order 90114, price $34', ['path', 'price_band'], [['training', '$20 to $50'], ['today\'s view', 'over $50']], { rowTones: [null, 'bad'] }), rates(240, 720, 'bad')]) },
      { id: 'raw', label: 'Retrain on the raw columns, with no computed features',
        motion: { kind: 'drop', columns: ['price_band', 'returns_scaled'], term: 'bucketing, removed', note: 'The 2 built columns are gone, so the model still learns from raw price with no bands, and caught falls to 61 in 100.' },
        consequence: 'Scores flow again: BigQuery ML scales raw numbers and turns categories into 1 or 0 columns itself. The bands are gone, and caught falls to 61 in 100 at the same share of real flags.',
        sim: only([rates(244, 560, 'bad')]) },
    ],
    correct: 'transform',
    runnerUp: 'view',
    why: 'A view does run the same SQL on both paths, but band edges and means come from the rows it is given, so today\'s orders get today\'s edges. TRANSFORM saves the steps, such as the bands and the scaling, and the numbers training computed, with the model; ML.PREDICT applies them to raw rows.',
  },
  incidents: [
    { id: 'transform-scale', from: 'quality', report: 'Tycho Freight, the delivery service, scales parcel weight to mean 0 in training. Scoring scales each day\'s 900 parcels by that day\'s own mean, so the same parcel gets a different score each day. You need every parcel scaled at scoring exactly as it was in training.', plain: 'The research scientist noticed that the same 12 kg parcel at Tycho Freight, the delivery service, gets a different late score on different days. Scaling turns a weight into how far it sits from an average, in steps of 5 kg (0 is average, above 0 is heavier, below 0 is lighter), and training used its own average of 10 kg while each day\'s scoring uses that day\'s average, as the table shows. So the same 12 kg reads as light on Monday and heavy on Tuesday, and dispatch can\'t trust a score that moves with the day\'s mix of parcels; here recall is the share of real cases the model catches.',
      ask: 'What should you do?',
      nudge: 'Look at which numbers the scaling uses on each day, and whether they stay the same.',
      before: only([table('a 12 kg parcel', ['day', 'weight', 'average weight used', 'weight, scaled', 'chance of late'], [['training', '12 kg', '10 kg', 0.4, 0.31], ['Monday', '12 kg', '13 kg', -0.2, 0.18], ['Tuesday', '12 kg', '7.5 kg', 0.9, 0.44]], { rowTones: [null, 'bad', 'bad'] })]),
      options: [
        { id: 'raw', label: 'Train and score on raw kilos, so no scaling can differ', consequence: 'The model is retrained on raw kilos and loses a point of recall it had.', sim: only([bill('Recall', '0.70, was 0.71', 'warn')]) },
        { id: 'transform', label: 'Scale weight in TRANSFORM with ML.STANDARD_SCALER', consequence: 'Training\'s mean and spread are stored with the model. A 12 kg parcel scales to 0.4 every day.', sim: only([table('a 12 kg parcel', ['day', 'weight', 'average weight used', 'weight, scaled'], [['Monday', '12 kg', '10 kg, from training', 0.4], ['Tuesday', '12 kg', '10 kg, from training', 0.4]], { rowTones: ['good', 'good'] })]) },
        { id: 'view', label: 'Scale weight in a view both paths read', consequence: 'The view still takes the mean of the rows in front of it: 900 parcels a day.', sim: only([bill('Same parcel, same score', 'no', 'bad')]) },
      ],
      correct: 'transform', why: 'Scaling must use training\'s numbers forever after. TRANSFORM stores the statistics it computed in training and applies them at prediction.' },
    { id: 'transform-join', from: 'quality', report: 'Tycho Market\'s best returns feature is a shopper\'s returns in the last 90 days, counted from the returns table. ML.PREDICT gets only today\'s order rows. You need training and scoring to build the 90 day count the same way.', plain: 'The research scientist found that the best clue for a return is how many orders a shopper returned in the last 90 days, and that count sits in the returns table, not on the order. The order row sent to ML.PREDICT holds the order, shopper and price only, which is why the table shows the count as "not in the row". Without it the model loses its best clue; here a feature is an input the model learns from.',
      ask: 'Where should you build the 90 day count?',
      nudge: 'Look at which columns the order row holds when it reaches scoring.',
      before: only([table('today\'s order row', ['order', 'shopper', 'price', 'returns, 90 days'], [['90120', 'S-881', '$58', 'not in the row']])]),
      options: [
        { id: 'transform', label: 'Build the count in the TRANSFORM clause, next to the price bands and the scaling', consequence: 'TRANSFORM works on the columns of the rows it is handed. Today\'s order row does not hold the shopper\'s last 90 days.', sim: only([bill('Count at prediction', 'missing', 'bad')]) },
        { id: 'view', label: 'Build the count in a view that joins orders to returns', consequence: 'Both paths count returns the same way, from the same table, up to the order\'s own day.', sim: only([table('order 90120', ['path', 'returns, 90 days'], [['training', 2], ['scoring', 2]], { rowTones: ['good', 'good'] })]) },
        { id: 'raw', label: 'Count the returns in the training query and again in the scoring query', consequence: '2 queries, 2 versions of the count. Training counts up to each order\'s day, scoring counts up to midnight, and caught falls from 72 to 64 in 100.', sim: only([bill('Returns caught', '58 in 100', 'bad')]) },
      ],
      correct: 'view', why: 'TRANSFORM was the answer for steps on a row\'s own columns. This feature needs other rows from another table, so it is built once in shared SQL that training and scoring both read.' },
    { id: 'transform-id', from: 'quality', report: 'Tycho Market\'s boosted tree returns model has AUC 0.99 on training orders and 0.61 on the test set. In ML.FEATURE_IMPORTANCE, order_id leads with 0.62. You need the model\'s AUC on new orders to come close to its AUC on training orders.', plain: 'The research scientist noticed that Market\'s boosted tree model, a model built from many small decision trees, has AUC 0.99 on the orders it trained on and 0.61 on the test set. ML.FEATURE_IMPORTANCE shows how much each column drives the model\'s answers, and order_id, a number that only names an order, leads with 0.62. A gap that wide means real new orders will get worse answers than training AUC suggests.',
      ask: 'What should you do?',
      nudge: 'Look at the top row of the importance table and ask what that column tells you about an order.',
      before: only([table('ML.FEATURE_IMPORTANCE', ['feature', 'importance'], [['order_id', 0.62], ['past_returns', 0.14], ['size', 0.09]])]),
      options: [
        { id: 'morerows', label: 'Retrain on a third year of orders as well', consequence: 'Each new order brings one more id to learn by heart. order_id still leads, and test set AUC moves to 0.63.', sim: only([bill('Test set AUC', '0.63', 'bad')]) },
        { id: 'dropid', label: 'Drop order_id and shopper_id from the features', consequence: 'Training AUC falls to 0.88, test set AUC rises to 0.84. Past returns and size now lead.', sim: only([tiles(tile('Training AUC', '0.88'), tile('Test set AUC', '0.84', 'good'))]) },
        { id: 'importance', label: 'Keep only the top 3 features', consequence: 'order_id is in the top 3.', sim: only([bill('Test set', '0.62', 'bad')]) },
      ],
      correct: 'dropid', why: 'An ID says which row it is, not anything about the order, so the model learns rows by heart. Feature importance points at it; selection removes it.' },
    { id: 'transform-onehot', from: 'cost', report: 'At Tycho Play, the games studio, an analyst wrote 180 one hot columns for country by hand in the training SQL, and adds 1 for each new country. That takes 4 hours a month at $90 an hour. You need the country column handled with the least upkeep.', plain: 'The finance partner raised the upkeep cost at Tycho Play, the games studio: an analyst writes 1 column for each country by hand and adds one for every new country. One hot means a column that holds 1 when a player is from that country and 0 otherwise, as in the training SQL shown. That work takes 4 hours a month at $90 an hour.',
      ask: 'What should you do with the country column?',
      nudge: 'Look at what the 180 lines do by hand, and whether the platform might already do part of it.',
      before: only([text('training SQL, 212 lines', [{ v: 'IF(country = \'BR\', 1, 0) AS c_br,' }, { v: 'IF(country = \'CA\', 1, 0) AS c_ca,' }, { v: '... 178 more', tone: 'warn' }])]),
      options: [
        { id: 'transform', label: 'Move the 180 lines into TRANSFORM', consequence: 'The lines travel with the model. Someone still adds 1 per new country.', sim: only([bill('Hours a month', '4', 'warn')]) },
        { id: 'raw', label: 'Pass country as a plain string column', consequence: 'BigQuery ML one hot encodes string columns itself, in training and prediction. New countries need no new line.', sim: only([bill('Hours a month', '0', 'good')]) },
        { id: 'view', label: 'Move the 180 lines into a shared view', consequence: 'The same 180 lines, in a new place.', sim: only([bill('Hours a month', '4', 'warn')]) },
      ],
      correct: 'raw', why: 'Not every step needs writing. BigQuery ML already one hot encodes strings and scales numbers on its own; TRANSFORM is for steps it does not do, like your own bands.' },
    { id: 'transform-intake', from: 'speed', report: 'At Tycho Care, the clinics, the boosted tree model reads 140 columns. Nurses type 30 of them at intake, 6 minutes per patient, 900 patients a day. You need to choose which typed columns to drop so intake takes under 3 minutes and the model stays accurate.', plain: 'The product engineer noticed that Tycho Care\'s boosted tree model reads 140 columns, and nurses type 30 of them by hand at intake, when a patient is registered. That takes 6 minutes per patient and 900 patients a day, and Care wants intake under 3 minutes. Fewer columns to type would shorten intake, but the model must stay accurate; here recall is the share of real cases the model catches.',
      ask: 'How do you choose the columns to drop?',
      nudge: 'Look at which columns the nurses actually type, and which ones the model hardly uses.',
      before: only([tiles(tile('Columns typed by hand', '30'), tile('Intake time', '6 min', 'bad', 'under 3'))]),
      options: [
        { id: 'dropid', label: 'Drop the ID columns, since IDs only name a row', consequence: 'There are 2. Nurses do not type either of them.', sim: only([bill('Intake time', '6 min', 'bad')]) },
        { id: 'importance', label: 'Drop those ML.FEATURE_IMPORTANCE ranks near zero', consequence: '19 typed columns add almost nothing. Without them test set recall moves from 0.81 to 0.80, and intake takes 2.5 minutes.', sim: only([tiles(tile('Recall, test set', '0.80'), tile('Intake time', '2.5 min', 'good', 'under 3'))]) },
        { id: 'raw', label: 'Drop the typed columns nurses most often leave blank', consequence: 'The 8 most often blank include 2 the model leans on. Recall falls from 0.81 to 0.72, and intake takes 4.5 minutes.', sim: only([bill('Intake time', '6 min', 'bad')]) },
      ],
      correct: 'importance', why: 'Feature importance tells you which columns the trees actually used. Drop the ones that add nothing, then check test set recall did not move.' },
    { id: 'transform-cross', from: 'quality', report: 'Tycho Market\'s logistic regression gives one weight to each size and one to each category, and catches 72 in 100 returns. On test set orders, small shoes are returned 30 times in 100 but small coats only 3. You need the model to catch 75 or more in 100 returns.', plain: 'The research scientist noticed that Market\'s logistic regression gives one weight to each category and one to each size, and a weight is the number that says how much a value pushes the model toward "returned". The table shows how many of 100 test set orders were returned for each pair: small shoes 30, large shoes 4, small coats 3 and large coats 5. The model catches 72 in 100 returns.',
      ask: 'What should you do?',
      nudge: 'Look at the table and ask whether the effect of size stays the same for shoes and for coats.',
      before: only([table('returned per 100, test set orders', ['category', 'size', 'returned'], [['shoes', 'small', 30], ['shoes', 'large', 4], ['coats', 'small', 3], ['coats', 'large', 5]])]),
      options: [
        { id: 'raw', label: 'One hot encode category and size in TRANSFORM', consequence: 'One hot gives each value one weight, as the plain strings already did. Small coats share the weight that small shoes earned. Returns caught stay at 72 in 100.', sim: only([bill('Returns caught', '72 in 100', 'bad', '75 or more')]) },
        { id: 'cross', label: 'Add ML.FEATURE_CROSS of category and size in TRANSFORM', consequence: 'Each pair, shoes_small, coats_small and the rest, gets its own weight. Returns caught rise to 78 in 100.', sim: only([text('TRANSFORM', [{ v: 'ML.FEATURE_CROSS(STRUCT(category, size)) AS pair', tone: 'good' }]), bill('Returns caught', '78 in 100', 'good', '75 or more')]) },
        { id: 'importance', label: 'Drop size, since its feature importance is low', consequence: 'Alone, size says little. Paired with shoes it says a lot. Returns caught fall to 69 in 100.', sim: only([bill('Returns caught', '69 in 100', 'bad', '75 or more')]) },
      ],
      correct: 'cross', why: 'A linear model adds one weight per value, so it cannot learn that size matters for shoes and not for coats. A feature cross turns each pair into its own value, with its own weight.' },
    { id: 'transform-exam-bands', exam: true, from: 'risk', report: 'At Tycho Bank, the cards business, the analysts trained a BigQuery ML logistic regression for loan defaults. Their training query cuts age into bands and scales income between 0 and 1 with ML.MIN_MAX_SCALER over all training rows. Every hour a scheduled query copies that SQL into a view over the hour\'s new applications and sends the view to ML.PREDICT. The model is retrained every month, and the analysts write only SQL. About 900 applications arrive an hour. You need each applicant to get the same score at any hour, with age used only as the risk policy\'s 5 bands.', plain: 'The model risk lead needs Tycho Bank\'s model, which predicts which loans will default, meaning not be repaid, to give an applicant the same score at any hour, with age used only in the policy\'s 5 bands. In the table "income, scaled" is income squeezed to a number between 0 and 1, and the same $58,000 applicant gets different scaled values and scores at different hours.',
      ask: 'What should you do?',
      nudge: 'Look at where the band edges and the income range come from at each hour, and at what the policy says about age.',
      before: only([text('risk policy, credit models', [{ k: 'age', v: 'used only as 5 bands: under 25, 25 to 34, 35 to 49, 50 to 64, 65 and over' }, { k: 'scores', v: 'an applicant gets the same score whichever hour it is scored' }]),
        table('one applicant, income $58,000', ['path', 'income, scaled', 'chance of default'], [['training', 0.31, 0.12], ['scored at 09:00', 0.74, 0.27], ['scored at 10:00', 0.18, 0.08]], { rowTones: [null, 'bad', 'bad'] })]),
      options: [
        { id: 'raw', label: 'Drop the computed columns and let BigQuery ML preprocess raw age and income', consequence: 'Scores stop moving by the hour, because automatic standardizing keeps training\'s numbers. But age now enters as a raw number, which the risk policy forbids.', sim: only([bill('Age used as', 'raw years', 'bad')]) },
        { id: 'transform', label: 'Add a TRANSFORM clause with ML.BUCKETIZE for the age bands and ML.MIN_MAX_SCALER', consequence: 'Training\'s minimum and maximum income are saved with the model, and the bands stay the policy\'s 5. ML.PREDICT takes each hour\'s raw rows: the applicant scores 0.12 at every hour, and next month\'s retrain is still one SQL statement.', sim: only([table('one applicant, income $58,000', ['path', 'income, scaled', 'chance of default'], [['training', 0.31, 0.12], ['scored at 09:00', 0.31, 0.12], ['scored at 10:00', 0.31, 0.12]], { rowTones: [null, 'good', 'good'] })]) },
        { id: 'view', label: 'Keep the view, but have it scale over the last 30 days of applications', consequence: 'The swings shrink, yet the minimum and maximum still come from rows the model never trained on and drift every hour: the applicant reads 0.14, then 0.11. The policy asks for the same score at any hour.', sim: only([bill('Same applicant, same score', 'no', 'bad')]) },
        { id: 'quantile', label: 'Add a TRANSFORM clause with ML.QUANTILE_BUCKETIZE into 5 age buckets and ML.MIN_MAX_SCALER', consequence: 'Scores hold at every hour, since the steps are saved with the model. But quantile buckets split training ages into 5 equal shares, at 31, 42, 53 and 64, not at the policy\'s 25, 35, 50 and 65.', sim: only([bill('Age bands as the policy sets them', 'no', 'bad')]) },
      ],
      correct: 'transform', why: 'Scaling must use training\'s numbers forever after, and the bands must stay the policy\'s. TRANSFORM saves both steps, with the statistics training computed, inside the model, so ML.PREDICT applies them to raw rows and a retrain recomputes them in the same statement. Automatic preprocessing would end the drift but breaks the age rule, and quantile buckets cut ages where the data falls, not at the policy\'s edges. A view keeps a second copy of the steps, run over the wrong rows.' },
    { id: 'transform-exam-visits', exam: true, from: 'quality', report: 'At Tycho Care, the clinics, a BigQuery ML model predicts which discharged patients come back to hospital within 30 days, and nurses call the top 50 scores each morning. Its strongest feature, in the training query, counts each patient\'s emergency visits in the 12 months before discharge, from a separate visits table. Each night a scheduled query sends the day\'s discharge rows to ML.PREDICT. About 400 patients leave hospital a day. You need scoring to use the same visit count as training, in SQL, with no new managed services this year.', plain: 'Tycho Care\'s nurses phone the 50 discharged patients the model thinks are most likely to return to hospital within 30 days, and its strongest clue is a patient\'s emergency department (ED) visits in the 12 months before discharge. The discharge row sent each night does not hold that count, which sits in a separate visits table. A feature is an input the model learns from.',
      ask: 'Which approach should you use?',
      nudge: 'Look at what the discharge row holds, and at where the visit count has to be built from.',
      before: only([table('tonight\'s discharge row', ['patient', 'age', 'ward', 'discharged', 'ED visits, 12 months'], [['P-7731', 74, 'cardiology', '6 May', 'not in the row']], { cellTones: { '0,4': 'bad' } }),
        table('visits table', ['patient', 'visit date', 'type'], [['P-7731', '2 Feb', 'emergency'], ['P-7731', '19 Mar', 'emergency'], ['P-7731', '28 Apr', 'clinic']]),
        text('platform rules, 2026', [{ v: 'no new managed services this year' }])]),
      options: [
        { id: 'featurestore', label: 'Serve the visit count from Agent Platform Feature Store at prediction time', consequence: 'It would hand over the count by patient in milliseconds, to a nightly batch nobody waits on. It is also a new service, which the platform group has ruled out this year.', sim: only([bill('New services', '1', 'bad', '0')]) },
        { id: 'transform', label: 'Compute the count inside the model\'s TRANSFORM clause', consequence: 'TRANSFORM works on the columns of each row it is handed, and a discharge row holds no visits. The count cannot be built there, and the 06:00 scores still lack it.', sim: only([bill('Count at prediction', 'missing', 'bad')]) },
        { id: 'view', label: 'Build the count in one SQL view that training and ML.PREDICT both read', consequence: 'Both paths count visits the same way, up to each patient\'s own discharge day. P-7731 gets 2 in training and in scoring, and nothing new is run.', sim: only([table('P-7731', ['path', 'ED visits, 12 months'], [['training', 2], ['tonight', 2]], { rowTones: ['good', 'good'] })]) },
        { id: 'dropcount', label: 'Retrain without the visit count, on the columns the discharge row holds', consequence: 'Training and scoring now see the same columns. But the strongest feature is gone: of the top 50 called each morning, 14 come back to hospital, where the full model found 22.', sim: only([bill('Returns among the 50 called', '14', 'bad', '22')]) },
      ],
      correct: 'view', why: 'The count is built from other rows in another table, so TRANSFORM, which sees 1 row at a time, cannot make it. One shared SQL definition read by both paths keeps them equal, and a nightly batch needs no online lookup. Feature Store would also work, but fails the rule against a new service. Dropping the count ends the mismatch by throwing away the strongest feature.' },
    { id: 'transform-two', from: 'quality', report: 'Tycho Market\'s boosted tree returns model has AUC 0.99 on training orders and 0.61 on the test set, and order_id leads its feature importance. Its training query bucketized price by where training orders fell. This morning the 6:00 scheduled query sent today\'s raw orders to ML.PREDICT, and it failed. You need scoring to run again and test set AUC to rise.', plain: 'The research scientist found 2 faults in Market\'s returns model. This morning\'s 6:00 query failed with "Column price_band is not found", meaning the model expects a price band column that today\'s raw orders do not have. Separately, the model has AUC 0.99 on training orders and 0.61 on the test set, and the importance table shows order_id, which only names an order, as its top clue at 0.58; here a feature is an input the model learns from.',
      ask: 'Which 2 actions should you take?',
      nudge: '2 things are wrong, so read the error and the importance table one at a time.',
      before: only([text('scheduled query, 06:00', [{ v: 'ML.PREDICT(MODEL market.returns, TABLE market.orders_today)' }, { v: 'Error: Column price_band is not found in the input data to the PREDICT function', tone: 'bad' }]),
        table('ML.FEATURE_IMPORTANCE', ['feature', 'importance'], [['order_id', 0.58], ['price_band', 0.17], ['past_returns', 0.12]])]),
      options: [
        { id: 'transform', label: 'Move the price bands into a TRANSFORM clause', consequence: 'ML.PREDICT now takes raw orders and cuts bands with training\'s own edges, so the 6:00 run scores 3,400 orders. Test set AUC stays 0.61: order_id still leads.', sim: only([bill('Problems fixed', '1 of 2', 'warn')]) },
        { id: 'view', label: 'Copy the price band SQL into a view scoring reads', consequence: 'Scoring runs, but the view cuts bands from today\'s orders: 18 in 100 get a band the model never meant. order_id still leads, and test set AUC stays 0.61.', sim: only([bill('Problems fixed', '0 of 2', 'bad')]) },
        { id: 'dropid', label: 'Drop order_id and shopper_id from the features', consequence: 'Test set AUC rises to 0.84, with past returns and price leading. The 6:00 run still fails: today\'s rows hold no price_band.', sim: only([bill('Problems fixed', '1 of 2', 'warn')]) },
        { id: 'morerows', label: 'Retrain on a third year of orders as well', consequence: 'More order ids to learn by heart: test set 0.62. The 6:00 run still fails on price_band.', sim: only([bill('Problems fixed', '0 of 2', 'bad')]) },
      ],
      correct: 'transform', also: 'dropid', why: '2 faults, 2 fixes. A band cut only in the training query is missing at prediction: TRANSFORM saves it, with training\'s edges, inside the model. An ID names a row, so the trees learned rows by heart: drop it. Either fix alone leaves the other fault in place.' },
    { id: 'transform-exam-income', exam: true, from: 'risk', report: 'Tycho Bank, the cards business, trains a BigQuery ML logistic regression to predict which new card holders will miss a payment in their first year. Income is blank on 28 in 100 applications, and holders who leave it blank miss payments twice as often as the rest. Today the model takes the column as it is. Scoring runs each night on new applications through ML.PREDICT, and the analysts own the SQL. The application form is printed in 2 languages. You need a better model, with blank incomes treated the same way in training and in nightly scoring.', plain: 'Tycho Bank\'s model predicts which new card holders will miss a payment in their first year, and 28 in 100 applications leave income blank. The tiles show the blank itself is a clue: 12 in 100 of those holders missed a payment, against 6 in 100 when income is given. Left alone, BigQuery ML fills a blank number with the average of the training rows.',
      ask: 'What should you do?',
      nudge: 'Look at the blank itself: what do the miss rates say about those applications, and what happens to a blank by default?',
      before: only([table('applications', ['application', 'income', 'missed a payment'], [['K118', '$52,000', 'no'], ['K119', 'blank', 'yes'], ['K120', '$31,000', 'no']], { label: 2 }),
        tiles(tile('Income blank', '28 in 100'), tile('Missed, income given', '6 in 100'), tile('Missed, income blank', '12 in 100'))]),
      options: [
        { id: 'asis', label: 'Leave the blanks for BigQuery ML to fill', consequence: 'BigQuery ML fills a blank income with the mean income of the training rows, so a blank reads as an average earner. The model never sees that the blank itself predicts misses. Test set AUC 0.74.', sim: only([tiles(tile('Test set AUC', '0.74', 'bad', '0.78'))]) },
        { id: 'drop', label: 'Train only on applications that give an income', consequence: 'The model never learns from the group that misses most, and 28 in 100 new applications still arrive blank each night and get the mean. AUC on all new applications 0.71.', sim: only([tiles(tile('Rows trained on', '72 in 100', 'bad'), tile('AUC, all new applications', '0.71', 'bad', '0.78'))]) },
        { id: 'zero', label: 'Fill blank incomes with 0 in the training query', consequence: 'In training a blank now reads as no income at all. The nightly rows never pass through that query, so their blanks get the mean instead: the model scores them unlike anything it learned.', sim: only([tiles(tile('Test set AUC', '0.77'), tile('Nightly rows treated the same', 'no', 'bad'))]) },
        { id: 'flag', label: 'Add a blank income flag in the TRANSFORM clause', consequence: 'IF(income IS NULL, 1, 0) becomes its own column beside the filled income. The model learns the flag, and ML.PREDICT applies the same step each night. Test set AUC 0.80.', sim: only([tiles(tile('Test set AUC', '0.80', 'good', '0.78'), tile('Nightly rows treated the same', 'yes', 'good'))]) },
      ],
      correct: 'flag', why: 'A blank that predicts the label is information. BigQuery ML fills a blank number with the column mean, which erases it, so add a flag for blank and let the fill happen beside it. In TRANSFORM, ML.PREDICT repeats the step on every nightly row. Dropping the rows teaches nothing about the riskiest group; a 0 written only in the training query never reaches the nightly rows. 2 languages rule nothing out.' },
    { id: 'transform-exam-sellers', exam: true, from: 'speed', report: 'Tycho Market wants to group its 6,000 sellers by how their sales move through the year, to plan the warehouse space each group needs. Each seller has 380 numeric columns of weekly sales and returns in BigQuery, and many of them rise and fall together. A first k-means run on all 380 columns took 3 hours, and its groups split mostly on one family of near copies. The warehouse lease runs until 2028. You need far fewer input columns that still keep 90% of the variation, built in SQL.', plain: 'Tycho Market wants to group its 6,000 sellers by how their weekly sales move through the year, and the first k-means run took 3 hours and split mostly on one family of near copies. The 380 columns are the numbers kept about each seller, and "variation" is how much the sellers differ from each other.',
      ask: 'Which approach should you use?',
      nudge: 'Look at how many columns there are, and whether this kind of model has an answer column to rank by.',
      before: only([tiles(tile('Sellers', '6,000'), tile('Columns', '380'), tile('k-means run', '3 h', 'bad'))]),
      options: [
        { id: 'importance', label: 'Keep the 30 columns with the highest feature importance', consequence: 'k-means learns with no answer column, so it reports no feature importance to rank by. Picking 30 by hand drops 350 columns and about 40% of the variation.', sim: only([tiles(tile('Variation kept', '60%', 'bad', '90%'))]) },
        { id: 'scale', label: 'Scale all 380 columns to z scores, then rerun', consequence: 'Every column now counts on the same scale, but there are still 380 of them, and a family of near copies still counts many times over. Same split, 3 hours.', sim: only([tiles(tile('Columns', '380', 'bad'), tile('k-means run', '3 h', 'bad'))]) },
        { id: 'cross', label: 'Feature cross the busiest weeks into new columns', consequence: 'Crosses add columns rather than remove them: 412 inputs, and a longer run.', sim: only([tiles(tile('Columns', '412', 'bad'))]) },
        { id: 'pca', label: 'Train PCA with explained variance ratio 0.9', consequence: 'It keeps 24 components that hold 90% of the variation. ML.PREDICT turns each seller into 24 numbers, and k-means on them runs in 9 minutes, with groups that differ by season.', sim: only([tiles(tile('Inputs', '24', 'good'), tile('Variation kept', '90%', 'good', '90% or more'), tile('k-means run', '9 min', 'good'))]) },
      ],
      correct: 'pca', why: 'Many columns that move together are a job for PCA: it replaces them with a few components that keep most of the variation, and BigQuery ML trains it in SQL with PCA_EXPLAINED_VARIANCE_RATIO. A model with no answer column has no feature importance; scaling keeps every column; feature crosses add more. The lease date rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Where the price bands get worked out.',
    scenario: 'At Tycho Market, a returns model [[band]]. Each morning [[sched]] sends raw orders to ML.PREDICT. The table has [[cols]]. The team [[sql]].',
    phrases: [
      { id: 'band', text: 'cuts price into bands (under $20, $20 to $50, over $50) set by where the training orders fell', owner: 'quality', why: 'The band edges come from the training orders and must stay the same every time. That means they have to travel with the model, in a TRANSFORM clause, not be worked out again on each day\'s orders.' },
      { id: 'sched', text: 'a scheduled query (a saved SQL job that runs at 6:00 each morning)', owner: 'job', why: 'The job sends orders exactly as the shop recorded them, with no price band. Any step that is not stored with the model is simply missing when the orders are scored.' },
      { id: 'cols', text: '40 columns', owner: null, why: 'How many columns there are does not change where the price bands get worked out. It matters for deciding which columns to keep, which is a different question.' },
      { id: 'sql', text: 'writes SQL all day (so a view of the band steps is easy for them to build)', owner: null, either: true, why: 'Read one way, it does not decide it: a view and a TRANSFORM clause are both SQL, so SQL skill does not pick where the bands get worked out. Read the other way, it does rule out tools this team could not use, but both options pass that test, so it does not settle the question.' },
    ],
    verdict: 'A TRANSFORM clause: the bands and their edges from training, saved with the model and applied in every ML.PREDICT.',
  },
  practice: {
    question: 'What are we deciding? Where the weight scaling gets worked out.',
    scenario: 'Tycho Freight, the delivery service, has a BigQuery ML model that [[scale]]. New parcels reach ML.PREDICT [[raw]]. The model [[retrain]], and Freight keeps [[history]].',
    phrases: [
      { id: 'scale', text: 'scales parcel weight by the training average and spread (for example an average of 4 kg and a spread of 3 kg)', owner: 'quality', why: 'Those 2 numbers come from the training parcels and must stay the same when new parcels are scored. So they belong with the model, in a TRANSFORM clause, not worked out again on each day\'s parcels.' },
      { id: 'raw', text: 'as raw rows from the booking app (exactly as booked, with no scaled weight)', owner: 'job', why: 'The rows arrive with no scaled column, so any step that is not stored with the model is missing when the parcels are scored.' },
      { id: 'retrain', text: 'is retrained every Sunday', owner: null, why: 'A retrain sets a new average and spread, but a TRANSFORM clause saves the new ones with the new model. It does not change where the scaling lives.' },
      { id: 'history', text: '3 years of parcels', owner: null, why: 'How much history there is does not change where the scaling gets worked out.' },
    ],
    verdict: 'A TRANSFORM clause: the weight scaling, with its training average and spread, saved with the model and applied in every ML.PREDICT.',
  },
};

// ---------- Level 4: photos of returns ----------

const automlOrApi: Idea = {
  id: 'automl-or-api',
  idea: 'Use a prebuilt API when the labels you need are general ones anyone would use (shoe, shirt, text in a photo). Use AutoML when the labels are your own (Market\'s own return reasons) and you have labeled examples. Write custom training only when neither fits, such as mixed inputs or your own model code.',
  nearMiss: 'Use AutoML when the labels you need are general ones anyone would use (shoe, shirt, text in a photo). Use a prebuilt API when the labels are your own (Market\'s own return reasons) and you have labeled examples. Write custom training only when neither fits, such as mixed inputs or your own model code.',
  nearMissWhy: 'A prebuilt API only knows the general labels Google trained it on and cannot learn yours. AutoML learns your own labels from your examples. This version swaps them.',
  runnerUp: 'The Vision API\'s label detection',
  facts: ['A15', 'A16', 'A17', 'A18', 'A19', 'A20', 'A37', 'A45', 'A46', 'A47', 'A48', 'A53', 'A54'],
  part: 'An AutoML image model that sorts return photos into Market\'s own reasons',
  attempt: {
    setup: 'Staff sort 8,000 return photos a week by hand into Market\'s 4 reasons, such as torn seam. Each reason has 3,000 or more sorted photos. Nobody at Market writes model code.',
    ask: 'What sorts the photos?',
    nudge: 'Look at whether the reasons are general ones or Market\'s own, and at what Market already has for each.',
    before: only([table('return photos, sorted by staff', ['photo', 'item', 'reason'], [['r-1101.jpg', 'shirt', 'torn seam'], ['r-1102.jpg', 'jeans', 'fine to resell'], ['r-2290.jpg', 'dress', '?']], { label: 2, plain: 'Each row is one returned item: the name of its photo file, what the item is, and the reason staff gave after looking at the photo. Photo r-2290 has a question mark because nobody has sorted it yet.' })], '8,000 a week, by hand.'),
    options: [
      { id: 'automl', label: 'AutoML on Agent Platform, trained on the sorted photos',
        consequence: 'It trains on 14,000 sorted photos with no model code. 91 in 100 test set photos get the right reason. Staff check only the ones it is unsure of.',
        sim: sim([n('gcs', 'Sorted photos', '14,000'), n('m', 'AutoML image model', 'Market\'s 4 reasons', 'good'), n('out', 'r-2290.jpg', 'stain, 0.93', 'good')],
          [e('gcs', 'm', 2, 'good'), e('m', 'out', 2, 'good')], undefined, [bill('Right on the test set', '91 in 100', 'good')]) },
      { id: 'api', label: 'The Vision API\'s label detection, with no training at all',
        consequence: 'Each photo comes back "dress, textile, sleeve, blue". Not one says torn seam, stain or fine to resell: those are Market\'s own reasons, and no general model learned them. Staff still sort all 8,000.',
        sim: only([text('Vision API labels, r-2290.jpg', [{ v: 'dress 0.97' }, { v: 'textile 0.91' }, { v: 'blue 0.88' }, { k: 'reason', v: 'none', tone: 'bad' }])]) },
      { id: 'custom', label: 'Custom training: an image model a contractor writes for Market',
        consequence: '6 weeks of an engineer Market does not have. 92 in 100 right, one point above AutoML, and the code is now Market\'s to keep.',
        sim: only([tiles(tile('Weeks to live', '6', 'bad'), tile('Right on the test set', '92 in 100'))]) },
    ],
    play: { kind: 'sort', prompt: 'Sort each question about a photo: can any photo model answer it, or only one trained on Market\'s photos?', buckets: ['Any photo model knows it', 'Only Market\'s photos teach it'], wrong: 'api', items: [
      { id: 'item', text: 'Is it a dress, a shirt or shoes?', bucket: 'Any photo model knows it' },
      { id: 'color', text: 'What color is it?', bucket: 'Any photo model knows it' },
      { id: 'seam', text: 'Is the seam torn?', bucket: 'Only Market\'s photos teach it' },
      { id: 'resell', text: 'Is it fine to resell?', bucket: 'Only Market\'s photos teach it' },
      { id: 'size', text: 'Is it marked with the wrong size?', bucket: 'Only Market\'s photos teach it' },
    ] },
    correct: 'automl',
    runnerUp: 'api',
    why: 'A prebuilt API knows the general world: a dress, a word, a face. Market\'s reasons are its own, and it has thousands of sorted photos for each, which is what AutoML needs. Custom training buys one point for weeks of code.',
  },
  incidents: [
    { id: 'automl-forms', from: 'ops', report: 'Tycho Care, the clinics, receives 2,000 scanned refill forms a day, and staff type the name, drug and dose from each. The backlog stands at 3 days. You need to clear the backlog so staff no longer type each form.', plain: 'An alert from the intake desk at Tycho Care, the clinics: 2,000 scanned refill forms arrive a day, and staff type the name, drug and dose from each. A refill form asks the clinic to supply a patient\'s medicine again, and the backlog stands at 3 days of forms.',
      ask: 'What should read the forms?',
      nudge: 'Look at what staff have to pull out of each form, and whether a plain block of words would give it.',
      before: only([tiles(tile('Forms a day', '2,000'), tile('Typed by hand', 'all', 'bad'), tile('Backlog', '3 days', 'bad'))]),
      options: [
        { id: 'api', label: 'Use Vision API text detection', consequence: 'Every word on the page comes back in one block. Which word is the dose? Staff still look.', sim: only([bill('Fields found', '0 of 3', 'bad')]) },
        { id: 'docai', label: 'Use Document AI\'s Form Parser', consequence: 'Name, drug and dose come back as fields with values. Staff check the few it is unsure of.', sim: only([text('Form Parser output', [{ k: 'Patient name', v: 'A. Moreau', tone: 'good' }, { k: 'Drug', v: 'atorvastatin', tone: 'good' }, { k: 'Dose', v: '20 mg', tone: 'good' }])]) },
        { id: 'automl', label: 'Train AutoML image classification on the scans', consequence: 'It can sort forms into kinds. It cannot read the dose off one.', sim: only([bill('Fields found', '0 of 3', 'bad')]) },
      ],
      correct: 'docai', why: 'Forms are a document problem: Document AI turns a page into fields and values. Plain text detection gives words with no structure.' },
    { id: 'automl-reviews', from: 'job', report: 'Tycho Market\'s buyers read only English, and shoppers write 5,000 product reviews a week in 9 languages. You need the buyers able to read every review, with the least effort.', plain: 'This is a request from Market\'s buyers, who want to know what shoppers say in 5,000 product reviews a week. The reviews arrive in 9 languages, and the buyers read only English.',
      ask: 'What should you do?',
      nudge: 'Look at what the buyers need to be able to do with each review.',
      before: only([tiles(tile('Reviews a week', '5,000'), tile('Languages', '9'), tile('Buyers read', 'English'))]),
      options: [
        { id: 'translate', label: 'Use the Cloud Translation API into English', consequence: 'Every review arrives in English within seconds. Nobody trains anything.', sim: only([bill('Reviews readable', '5,000 a week', 'good')]) },
        { id: 'custom', label: 'Train a Cloud Translation custom model on Market\'s reviews', consequence: 'It needs thousands of reviews paired with English translations, which Market does not have, and the general model already reads these reviews well. Weeks of collecting before any review is readable.', sim: only([bill('Weeks to first review', '6', 'bad')]) },
        { id: 'nlapi', label: 'Run the Natural Language API on each review, set to English', consequence: 'The Natural Language API reads mood and names in text; it does not translate. Buyers still cannot read the 3,000 a week not in English.', sim: only([bill('Reviews readable', '2,000 of 5,000', 'bad')]) },
      ],
      correct: 'translate', why: 'Translation is a general task Google has already trained for. Call the API; a model of your own is for words and styles the general model gets wrong.' },
    { id: 'automl-avatars', from: 'risk', report: 'Tycho Play, the games studio, lets players upload profile pictures, about 20,000 a day. Some will be explicit, and children play. No picture has been labeled yet. You need explicit pictures held before anyone sees them, starting as soon as possible.', plain: 'The model risk lead raised a safety problem at Tycho Play, the games studio: players upload 20,000 profile pictures a day, some will be explicit, and children play. The tiles show 0 labeled examples, meaning no picture has been marked as explicit or fine yet.',
      ask: 'What should screen the pictures?',
      nudge: 'Look at how many labeled examples exist today, and at what kind of picture is being screened.',
      before: only([tiles(tile('Uploads a day', '20,000'), tile('Labeled examples', '0'))]),
      options: [
        { id: 'automl', label: 'Run Vision API label detection, holding pictures labeled explicit', consequence: 'Label detection names what is in a picture, such as dog or beach. It gives no explicit likelihood, so explicit pictures pass.', sim: only([bill('Weeks to first screen', '5', 'bad')]) },
        { id: 'api', label: 'Use Vision API SafeSearch detection', consequence: 'Each upload gets likelihoods for adult and violent content. Pictures above the line are held before anyone sees them. Live today.', sim: only([text('SafeSearch, upload 55102', [{ k: 'adult', v: 'VERY_LIKELY', tone: 'bad' }, { k: 'action', v: 'held', tone: 'good' }])]) },
        { id: 'custom', label: 'Run Vision API object localization on each upload', consequence: 'It boxes objects such as person or bottle. It says nothing about explicit content.', sim: only([bill('Weeks to first screen', '8', 'bad')]) },
      ],
      correct: 'api', why: 'Explicit content is a general label, not Play\'s own, and there are no labeled examples. That is what a prebuilt API is for: SafeSearch is part of the Vision API.' },
    { id: 'automl-mixed', from: 'quality', report: 'At Tycho Freight, the delivery service, 40,000 parcels are labeled damaged or fine. Each has a photo plus its weight, route and handler count, and Kepler\'s team writes Python and SQL. You need a damage model that reads the photo and the row of facts together.', plain: 'The research scientist wants Tycho Freight\'s damage model to read a parcel\'s photo together with its row of facts: weight in kg, route (airport codes) and the number of people who handled it. The table shows parcel p-77 with the damaged? column as "?", which is what the model must fill in, and 40,000 other parcels already have it labeled.',
      ask: 'How should you build the damage model?',
      nudge: 'Look at what the damage model has to read at once for each parcel.',
      before: only([table('one parcel', ['photo', 'kg', 'route', 'handlers', 'damaged?'], [['p-77.jpg', 9, 'LYS to OSL', 4, '?']], { label: 4 })]),
      options: [
        { id: 'automl', label: 'Train AutoML tabular on the facts, with each photo\'s path as a column', consequence: 'AutoML tabular reads the path as text, not the picture behind it. It learns the route and handler count only: 71 in 100 right.', sim: only([bill('Right, test set', '74 in 100', 'warn')]) },
        { id: 'api', label: 'Use Vision API object detection', consequence: 'It finds "box" and "tape". Damage is not a general label.', sim: only([bill('Damage found', 'no', 'bad')]) },
        { id: 'custom', label: 'Write custom training: one model with an image branch and a table branch', consequence: 'The research scientist (Mirae) writes the model. It reads the photo and the route together: 86 in 100 right.', sim: only([bill('Right, test set', '86 in 100', 'good')]) },
      ],
      correct: 'custom', why: 'AutoML was the answer for photos with your own labels. Mixed inputs, an image plus table columns in one model, are a reason for custom training.' },
    { id: 'automl-fakes', from: 'quality', report: 'Tycho Market wants its AutoML photo model to learn a new return reason: counterfeit. There are 40 photos labeled counterfeit, and 3,000 or more for each other reason. You need the model to find most fakes.', plain: 'The research scientist wants AutoML to learn a new reason for a return photo: counterfeit, meaning a fake copy of a brand\'s product. The table shows how many labeled photos each reason has, thousands for torn seam and stain but only 40 for counterfeit.',
      ask: 'What should you do?',
      nudge: 'Look at how many photos each reason has, and compare counterfeit with the others.',
      before: only([table('labeled photos per reason', ['reason', 'photos'], [['torn seam', '3,400'], ['stain', '3,100'], ['counterfeit', '40']])]),
      options: [
        { id: 'automl', label: 'Train AutoML on all 5 reasons as labeled', consequence: 'It trains: 40 is over the floor of 10 per label. On test set photos it finds 21 in 100 fakes and calls the rest torn seams.', sim: only([bill('Fakes found', '21 in 100', 'bad')]) },
        { id: 'label', label: 'Label more counterfeit photos first, then train', consequence: 'The returns desk tags suspected fakes for 6 weeks: 1,100 photos. AutoML then finds 83 in 100 fakes.', sim: only([bill('Counterfeit photos', '1,100', 'good')]) },
        { id: 'api', label: 'Run Vision API label detection on each returned item', consequence: 'It says "handbag". Real or fake is not a label it knows.', sim: only([bill('Fakes found', '0', 'bad')]) },
      ],
      correct: 'label', why: 'AutoML is still right, but not yet. It will train on as few as 10 photos per label, yet it does well only near 1,000. The work is labeling.' },
    { id: 'automl-transfer', from: 'quality', report: 'The research scientist (Mirae) built a damage model that reads the photo and the route together. Only 900 photos are labeled damaged or fine, and trained from random weights the model is right on 61 in 100. You need the damage model right on 80 or more in 100 test set photos.', plain: 'The research scientist built a damage model that reads the photo and the route together, but only 900 photos are labeled damaged or fine. "Random weights" means the model starts out knowing nothing, and trained that way it is right on 61 in 100 test set photos, against the 80 in 100 it needs.',
      ask: 'What should you change?',
      nudge: 'Look at how many labeled photos there are, and at what the model knows before it sees any of them.',
      before: only([tiles(tile('Labeled photos', '900'), tile('Right, test set', '61 in 100', 'bad', '80 or more'))]),
      options: [
        { id: 'scratch', label: 'Train from random weights for 5 times the epochs', consequence: 'It learns the 900 photos by heart: 99 in 100 on them, 60 on the test set.', sim: only([tiles(tile('Training photos', '99 in 100', 'warn'), tile('Test set', '60 in 100', 'bad', '80 or more'))]) },
        { id: 'transfer', label: 'Fine tune a pretrained image model on the 900', consequence: 'Its early layers already know edges, corners and textures from millions of images. Only the last layers learn dents. 86 in 100 right.', sim: only([bill('Right, test set', '86 in 100', 'good', '80 or more')]) },
        { id: 'automl', label: 'Train AutoML image classification on the 900 photos', consequence: 'It trains on the 900 photos, but drops the route: 74 in 100 right.', sim: only([bill('Right, test set', '74 in 100', 'bad', '80 or more')]) },
      ],
      correct: 'transfer', why: 'A model pretrained on millions of images already sees shapes. Fine tuning it on your few labeled photos is transfer learning, and it needs far less data than training from scratch.' },
    { id: 'api-sentiment', from: 'job', report: 'Shoppers write 5,000 English reviews a week at Tycho Market, and none is labeled with a topic or a mood. You need to show buyers which products shoppers are unhappy with, starting next Monday.', plain: 'Market\'s buyers have asked which products shoppers are unhappy with, from 5,000 English reviews a week, starting next Monday. The table shows this week\'s reviews with their star ratings, and "labeled? no" means nobody has tagged them with a topic or a mood.',
      ask: 'What should you do?',
      nudge: 'Look at what the buyers want to learn about each product, and whether any of the reviews are labeled.',
      before: only([table('reviews this week', ['review', 'stars', 'labeled?'], [['The zip on the Arc jacket broke in a week', 2, 'no'], ['Love the Fjord boots, but they run small', 4, 'no'], ['Arc jacket zip again. Third one.', 1, 'no']])]),
      options: [
        { id: 'tune', label: 'Tune Gemini on 2,000 reviews tagged with product and mood', consequence: 'No review is tagged yet: 3 weeks of labeling before the first answer. Live in 4 weeks, not Monday.', sim: only([bill('Weeks to first answer', '4', 'bad')]) },
        { id: 'nlapi', label: 'Run Natural Language API entity sentiment on each review', consequence: 'Each review comes back with the products it names and a score from minus 1 to 1 for each. Arc jacket: minus 0.8 across 140 reviews. Live Thursday, nothing trained.', sim: only([table('entity sentiment, this week', ['product', 'reviews', 'sentiment'], [['Arc jacket', 140, -0.8], ['Fjord boots', 310, 0.4]], { rowTones: ['bad', null] })]) },
        { id: 'custom', label: 'Train a sentiment model of Market\'s own in PyTorch', consequence: 'An engineer Market does not have, and labeled reviews it does not have either. Months, not days.', sim: only([bill('Months to first answer', '3', 'bad')]) },
      ],
      correct: 'nlapi', why: 'How a text feels about the things it names is a general task: the Natural Language API returns entities and the sentiment about each, with no training. Tuning is for your own categories, once you have labeled examples.' },
    { id: 'api-speech', from: 'ops', report: 'Tycho Care, the clinics, records every pharmacy phone call: 400 a day, 6 to 50 minutes each, saved as audio files in Cloud Storage. Pharmacists read the transcripts the next morning. You need each transcript to show which lines the patient said.', plain: 'An alert about the pharmacy phone line at Tycho Care, the clinics: 400 calls a day are recorded as audio files in Cloud Storage, Google\'s file storage, and each lasts 6 to 50 minutes. Pharmacists read the transcripts, the calls written out as text, the next morning, and need to see which lines the patient said.',
      ask: 'How are the calls transcribed?',
      nudge: 'Look at how long the calls are, when they are read, and what the pharmacists need to see on each line.',
      before: only([tiles(tile('Calls a day', '400'), tile('Shortest call', '6 min'), tile('Read', 'next morning'), tile('Who said it', 'needed'))]),
      options: [
        { id: 'stream', label: 'Speech-to-Text streaming recognition with Chirp 3, live on each call', consequence: 'Words appear live, and nobody is reading them then. Streaming does not tag speakers, so no line says who spoke: 400 of 400 transcripts.', sim: only([bill('Transcripts with speakers', '0 of 400', 'bad')]) },
        { id: 'batch', label: 'Speech-to-Text batch recognition with Chirp 3, speakers tagged', consequence: 'Each night the day\'s files go in from the bucket. Every line is tagged speaker 1 or speaker 2. 400 transcripts are ready by 6 am.', sim: only([tiles(tile('Transcripts by 6 am', '400 of 400', 'good'), tile('Lines with a speaker', 'all', 'good'))]) },
        { id: 'sync', label: 'Synchronous recognition, one request per recorded call', consequence: 'Synchronous requests take audio under 1 minute. The shortest call is 6 minutes. 400 of 400 refused.', sim: only([bill('Calls refused', '400 of 400', 'bad')]) },
      ],
      correct: 'batch', why: 'Recorded audio longer than a minute, waiting in Cloud Storage, with nobody waiting on it, is batch recognition. Chirp 3 tags speakers in batch and synchronous requests, not in streaming. Streaming fits live captions.' },
    { id: 'api-invoice', from: 'cost', report: 'Tycho Market pays 3,000 supplier invoices a month from 40 suppliers, each with its own layout. Staff type the supplier, invoice number, total and every line item. A Form Parser test found the total on 61 invoices in 100. You need the typing stopped with the least upkeep.', plain: 'The finance partner raised the cost of typing in Market\'s supplier invoices: 3,000 a month from 40 suppliers, each with its own layout, and staff type the supplier, invoice number, total and every line item. The table shows a Form Parser test: for each supplier it found a "key" printed on the page and the value beside it, but each supplier names its total differently, such as Amount due, Balance or a phrase in another language.',
      ask: 'What should read the invoices?',
      nudge: 'Look at what each supplier calls its total, and at what the Form Parser test found.',
      before: only([table('Form Parser test, 3 suppliers', ['supplier', 'key it found', 'value'], [['Lund Textiles', 'Amount due', '$4,210'], ['Okafor Ltd', 'Balance', '$880'], ['Brisa SA', 'Total a pagar', '$1,302']])]),
      options: [
        { id: 'form', label: 'Keep the Form Parser and add a key map per supplier', consequence: '40 mapping tables, and a new one each time a supplier changes its layout. Totals right on 90 in 100 after 3 weeks.', sim: only([bill('Mapping tables to keep', '40', 'bad')]) },
        { id: 'invoice', label: 'Use Document AI\'s Invoice Parser, a processor for invoices', consequence: 'Every layout comes back with the same named fields: supplier name, invoice number, invoice amount and each line item. Totals right on 96 in 100, with nothing to map.', sim: only([text('Invoice Parser, Brisa SA', [{ k: 'supplier_name', v: 'Brisa SA', tone: 'good' }, { k: 'total_amount', v: '$1,302', tone: 'good' }, { k: 'line items', v: '7', tone: 'good' }])]) },
        { id: 'automl', label: 'Train AutoML image classification on the scanned invoices', consequence: 'It sorts pages into kinds. It cannot read an amount off one.', sim: only([bill('Fields found', '0 of 4', 'bad')]) },
      ],
      correct: 'invoice', why: 'A general reader returns each page\'s own words for its keys. For a common document type, a specialized Document AI processor returns the same named fields every time: the Invoice Parser knows header fields and line items. The Form Parser fits forms with no specialized processor.' },
    { id: 'api-glossary', from: 'quality', report: 'Tycho Market translates its 5,000 weekly reviews into English with Cloud Translation, and buyers search them by product name. Most text reads well, but in 1 review in 6 a product name comes back translated. You need every catalog name kept as written, without changing the rest of the translation.', plain: 'The research scientist noticed that Cloud Translation, which turns Market\'s reviews into English, sometimes translates a product name that should be left alone: in 1 review in 6 the name comes back changed. The table shows one review where the French name "Swift" became "Rapid", so buyers searching for the catalog name will not find it.',
      ask: 'What should you do?',
      nudge: 'Look at the table and ask whether the whole translation is bad or only part of it.',
      before: only([table('one review', ['French review', 'English translation', 'name in the catalog'], [['La veste Swift est trop courte', 'The Rapid jacket is too short', 'Swift jacket']], { cellTones: { '0,1': 'bad' } })]),
      options: [
        { id: 'custom', label: 'Train a custom translation model on Market\'s reviews', consequence: 'Weeks of collecting sentence pairs to fix 600 names, when the rest of each review already reads well.', sim: only([bill('Weeks to fix', '6', 'bad')]) },
        { id: 'glossary', label: 'Add a glossary of the 600 catalog names to Cloud Translation', consequence: 'Each request carries the glossary, so Swift stays Swift. Reviews found by product name: 100 in 100, from the next request on.', sim: only([bill('Names kept', '100 in 100', 'good')]) },
        { id: 'gemini', label: 'Translate with Gemini, told to leave product names alone', consequence: 'Better, not certain: 1 name in 40 still changes, and nothing tells the buyers which.', sim: only([bill('Names kept', '39 in 40', 'warn')]) },
      ],
      correct: 'glossary', why: 'When a general translation is right except for your own terms, a glossary fixes those terms and keeps the rest. Cloud Translation Advanced applies it on every request. A custom model is for a style the general model gets wrong everywhere.' },
    { id: 'automl-exam-pallets', exam: true, from: 'job', report: 'Tycho Freight, the delivery service, photographs every pallet at its 12 depots, about 30,000 photos a day, and the photos land in Cloud Storage. The claims team has drawn a box around each damaged spot on 9,000 photos and named its kind, with over 2,500 boxes per kind. Nobody on the team writes model code. Kepler\'s team already keeps the claims data in BigQuery. You need each damaged spot on new photos boxed and named with the insurer\'s damage codes, within 4 weeks.', plain: 'Tycho Freight\'s insurer will pay claims faster if photos of pallets show each damaged spot, drawn as a box and named with the insurer\'s damage codes. In the table, "box drawn" says where a box sits on the photo (where it starts, then its width by height) and "kind" is the type of damage. Precision is the share of its flags that are real.',
      ask: 'What should you do?',
      nudge: 'Look at what the insurer asks to see on each photo, and at how many labeled boxes the claims team has.',
      before: only([text('insurer claim rule 4', [{ v: 'Each damaged spot is boxed and named with our damage codes.' }]),
        table('labeled by the claims team', ['photo', 'box drawn', 'kind'], [['p-4410.jpg', 'x 120, y 40, 80 by 60', 'crushed corner'], ['p-4411.jpg', 'x 300, y 210, 140 by 90', 'torn wrap'], ['p-4412.jpg', 'x 60, y 330, 50 by 50', 'wet carton']], { label: 2 }),
        tiles(tile('Photos labeled', '9,000'), tile('Boxes per kind', 'over 2,500'), tile('Staff who write model code', '0'))]),
      options: [
        { id: 'api', label: 'Run Vision API object localization on every photo', consequence: 'It boxes "pallet" and "box", general objects it already knows. A crushed corner is the insurer\'s own kind of damage, so no spot is marked the way the claims need.', sim: only([text('object localization, p-4410.jpg', [{ v: 'Pallet 0.94' }, { v: 'Box 0.91' }, { k: 'damage marked', v: 'none', tone: 'bad' }])]) },
        { id: 'classify', label: 'Train AutoML image classification into the 3 kinds of damage', consequence: 'Each photo gets one kind for the whole picture, and no box. A pallet with a torn wrap and a wet carton gets one of the 2, and the insurer asks for each spot marked.', sim: only([bill('Spots marked', '0', 'bad')]) },
        { id: 'automl', label: 'Train AutoML object detection on the boxed photos', consequence: 'It learns the 3 kinds from the drawn boxes, with no model code, and draws a box and a kind on each new photo. Test set precision is 0.88. Marked photos reach the insurer in week 3.', sim: only([text('AutoML object detection, p-5120.jpg', [{ k: 'box 1', v: 'crushed corner, 0.93', tone: 'good' }, { k: 'box 2', v: 'wet carton, 0.87', tone: 'good' }])]) },
        { id: 'custom', label: 'Fine tune an open detection model in a custom training job', consequence: 'A detector trained in Python would learn the boxes as well. But someone must write and keep the training code, and the claims team has nobody who writes model code.', sim: only([bill('Staff who can write it', '0', 'bad', '1 or more')]) },
      ],
      correct: 'automl', why: 'The kinds of damage are someone\'s own labels, with thousands of labeled boxes, and nobody writes model code: AutoML. The claim needs where each spot is, so it is object detection, which learns from boxes, not classification, which labels a whole image. A prebuilt API knows only general objects, and custom training needs model code nobody on the team writes. Where the photos and claims data sit decides nothing.' },
    { id: 'automl-exam-specs', exam: true, from: 'cost', report: 'Tycho Market\'s buyers receive 4,000 product spec sheets a month from 300 suppliers, as PDFs saved to Cloud Storage. Staff type 8 fields from each into the catalog at about $3 a sheet, and every supplier has its own layout. In last week\'s Form Parser test, one supplier\'s fabric sat inside a sentence with no key. Market has no ML engineers. You need the 8 catalog fields from every sheet without typing, starting this quarter.', plain: 'Market\'s buyers receive 4,000 product spec sheets a month as PDFs, and staff type 8 fields from each into the catalog at about $3 a sheet. A spec sheet lists a product\'s details, and in the table the Form Parser looks for printed "keys" such as Composition, but for Ondina SA it found none because the fabric is written inside a sentence.',
      ask: 'Which approach should you use?',
      nudge: 'Look at where the fabric sits on the Ondina SA sheet, and at what the test found there.',
      before: only([text('catalog fields from each sheet', [{ v: 'fabric_content, origin_country, supplier_item_code, care_code, color, size_range, weight_grams, pack_count' }]),
        table('last week, Form Parser on 200 sheets', ['supplier', 'key it found', 'value'], [['Harrow Knitwear', 'Composition', '80% wool'], ['Ondina SA', 'none, inside a sentence', 'made of cotton in Portugal'], ['Mensah Ltd', 'Origin', 'Nigeria']], { cellTones: { '1,1': 'bad' } })]),
      options: [
        { id: 'ocr', label: 'Run Document AI OCR, then a SQL pattern per field for each supplier\'s layout', consequence: 'Words come back, but 300 layouts need 300 pattern sets, and Ondina\'s fabric inside a sentence matches none.', sim: only([bill('Pattern sets to keep', '300', 'bad')]) },
        { id: 'form', label: 'Keep the Form Parser and map each supplier\'s keys to the catalog fields', consequence: 'Key value pairs as printed: 300 mapping tables to keep. Ondina\'s fabric sits in a sentence with no key at all, so its sheets are still typed by hand.', sim: only([bill('Mapping tables to keep', '300', 'bad')]) },
        { id: 'customext', label: 'Use a Document AI Custom Extractor with the 8 catalog fields defined', consequence: 'It returns the same 8 named fields from every layout, sentences included, with no model code to write. On test set sheets, 94 in 100 fabric contents are right, and staff check the rest.', sim: only([text('Custom Extractor, Ondina SA sheet', [{ k: 'fabric_content', v: 'cotton', tone: 'good' }, { k: 'origin_country', v: 'Portugal', tone: 'good' }, { k: 'fields returned', v: '8 of 8', tone: 'good' }])]) },
        { id: 'invoice', label: 'Use the Invoice Parser, with its line item fields mapped to the catalog', consequence: 'It reads the supplier name and each line item description and amount on every layout. Fabric content, care code and origin are not invoice fields, so 5 of the 8 are still typed.', sim: only([bill('Catalog fields returned', '3 of 8', 'bad', '8 of 8')]) },
      ],
      correct: 'customext', why: 'Use a specialized processor when one exists for the document type; a spec sheet has none, and the Invoice Parser returns invoice fields. OCR with hand patterns needs a pattern set per layout, the Form Parser returns keys as printed, and a field inside a sentence has no key. A Custom Extractor returns the fields you define from any layout, with no model code, which suits a team with no ML engineers.' },
    { id: 'api-two', from: 'quality', report: 'Tycho Care, the clinics, records 400 pharmacy calls a day as audio files in Cloud Storage, 6 to 50 minutes each, and no call is labeled. You need a Monday list of the drugs patients spoke badly of last week, ranked by how badly, with nothing to train.', plain: 'The research scientist was asked by the pharmacists at Tycho Care, the clinics, for a Monday list of the drugs patients spoke badly of last week, and how badly. The tiles show 2,800 recorded calls a week and 0 labeled calls, meaning nobody has marked which calls are positive or negative.',
      ask: 'Which 2 services should you set up?',
      nudge: 'Look at the form the calls are in now and the form the pharmacists\' list needs.',
      before: only([tiles(tile('Calls a week', '2,800'), tile('Shortest call', '6 min'), tile('Labeled calls', '0'), tile('Needed', 'Mondays'))]),
      options: [
        { id: 'sync', label: 'Run Speech-to-Text synchronous recognition, one request per call', consequence: 'Synchronous requests take audio under 1 minute. The shortest call is 6 minutes, so 400 of 400 are refused.', sim: only([bill('Calls transcribed', '0 of 400', 'bad')]) },
        { id: 'batch', label: 'Run Speech-to-Text batch recognition on each night\'s recordings', consequence: 'Every call is a transcript by morning. On its own that is 2,800 transcripts a week for pharmacists to read.', sim: only([bill('Drugs ranked', 'none yet', 'warn')]) },
        { id: 'docsent', label: 'Run Natural Language API document sentiment on each transcript', consequence: 'One score per call, from minus 1 to 1. A call that praises metformin and blames atorvastatin gives both drugs the same 0.1, so no drug can be ranked.', sim: only([bill('Drugs ranked', '0', 'bad')]) },
        { id: 'nlapi', label: 'Run Natural Language API entity sentiment on each transcript', consequence: 'Each drug a text names gets a score from minus 1 to 1, with nothing trained. It reads text, so on its own it has nothing to read.', sim: only([table('entity sentiment, last week', ['drug', 'calls', 'sentiment'], [['atorvastatin', 90, -0.7], ['metformin', 140, 0.1]])]) },
      ],
      correct: 'batch', also: 'nlapi', why: '2 general tasks, 2 prebuilt APIs, chained. Recorded calls over a minute with nobody waiting are batch recognition. How a text feels about each thing it names is entity sentiment. Document sentiment gives one score per call; entity sentiment gives 1 per drug named.' },
  ],
  clue: {
    question: 'What are we deciding? Which way to build the tool that sorts the return photos.',
    scenario: 'Market\'s return photos must be sorted by [[own]]. There are [[examples]]. The team [[nocode]]. Photos arrive [[volume]] and are stored [[gcs]].',
    phrases: [
      { id: 'own', text: 'Market\'s own 4 reasons (for example torn seam, stain, fine to resell)', owner: 'job', why: 'These labels are Market\'s own, and no general prebuilt API knows them. That rules out the Vision API.' },
      { id: 'examples', text: 'thousands of sorted photos for each reason', owner: 'quality', why: 'A model can only learn a reason from examples of it. Thousands per reason is enough to train AutoML.' },
      { id: 'nocode', text: 'writes no model code', owner: 'cost', alt: 'speed', why: 'Custom training needs someone to write and keep the model code. A team with none rules it out.' },
      { id: 'volume', text: '8,000 a week', owner: null, why: 'Any of the 3 ways handles 8,000 photos a week, so the volume does not pick between them.' },
      { id: 'gcs', text: 'in Google Cloud\'s file storage, where the photo files sit', owner: null, why: 'Every option can read photos from there, so where they sit does not pick between them.' },
    ],
    verdict: 'AutoML image classification: Market\'s own labels, enough examples, no model code.',
  },
  practice: {
    question: 'What are we deciding? Which way to build the tool that sorts the damage photos.',
    scenario: 'Tycho Freight, the delivery service, wants its depot photos sorted into [[types]]. Staff have [[labeled]]. The depot team [[nocode]]. The photos are [[size]] and taken [[phones]].',
    phrases: [
      { id: 'types', text: 'its own 3 damage types (crushed corner, water stain, torn tape)', owner: 'job', why: 'These labels are Freight\'s own, and no general prebuilt API knows them. That rules out the Vision API.' },
      { id: 'labeled', text: 'sorted 5,000 photos of each type', owner: 'quality', why: 'A model learns each type from examples of it, and 5,000 per type is plenty to train AutoML.' },
      { id: 'nocode', text: 'has nobody who writes model code', owner: 'cost', alt: 'speed', why: 'Custom training needs someone to write and keep the model code, so a team without one rules it out.' },
      { id: 'size', text: 'about 2 MB each', owner: null, why: 'All 3 ways read photos this size, so it does not pick between them.' },
      { id: 'phones', text: 'on the drivers\' phones', owner: null, why: 'Where a photo was taken does not change who knows the labels. Every option can sort a photo from any camera.' },
    ],
    verdict: 'AutoML image classification: Freight\'s own damage types, enough sorted photos, no model code.',
  },
};

// ---------- Level 5: a support assistant on Gemini ----------

const ASK = 'Can I return opened earbuds?';
const pickGemini: Idea = {
  id: 'pick-gemini',
  idea: 'Pick a model for the task in Model Garden, Google\'s catalog of models, and try a prompt first. When the facts are your own and they change (Market\'s help pages), ground the model on them, so it looks them up each time it answers. Tune it only for a task or style that prompting and grounding cannot reach.',
  nearMiss: 'Pick a model for the task in Model Garden, Google\'s catalog of models, and try a prompt first. When the facts are your own and they change (Market\'s help pages), tune the model on them, so it learns them once and keeps them. Ground it only for a task or style that prompting and tuning cannot reach.',
  nearMissWhy: 'Tuning fixes facts in place at one moment, so a changed help page goes stale until you tune again. Grounding reads the current pages every time it answers.',
  runnerUp: 'Supervised tuning of Gemini on 2,000 past chats',
  facts: ['A21', 'A22', 'A23', 'A24', 'A25', 'A26', 'A27', 'A41', 'A42', 'A43', 'A44', 'A38', 'A49', 'A57'],
  part: 'A support assistant on Gemini Flash, grounded on Market\'s 40 help pages',
  attempt: {
    setup: 'Support questions are mostly about Market\'s return rules: 40 help pages that change monthly. In a test, Gemini Flash, the fast, cheap size, answered with a rule Market never had. Pro is bigger and slower. You need replies that follow Market\'s real rules, live by Friday.',
    ask: 'What do you build?',
    nudge: 'Look at how often the facts change and at how many days there are before Friday.',
    before: only([text('first test, Gemini Flash', [{ k: 'question', v: ASK }, { k: 'reply', v: 'Yes, within 30 days, if unused.', tone: 'bad' }, { k: 'Market\'s rule, page 12', v: '14 days, only if the seal is unbroken.' }], 'The question is what was sent to the model, and the reply is what it wrote back. Market\'s real rule on page 12 of its help pages says something different.')]),
    options: [
      { id: 'ground', label: 'Gemini Flash, grounded on the 40 help pages',
        consequence: 'The right page goes in with each question, and the reply comes from it: "14 days, only if the seal is unbroken (page 12)." When a page changes, the next answer changes with it.',
        sim: only([text('grounded reply', [{ k: 'prompt', v: ASK }, { k: 'reply', v: '14 days, only if the seal is unbroken.', tone: 'good' }, { k: 'source', v: 'help page 12, updated 3 March', tone: 'good' }]), bill('Answers matching the pages', '94 in 100', 'good')]) },
      { id: 'tune', label: 'Supervised tuning of Gemini on 2,000 past chats and the help pages',
        consequence: '2 weeks to clean the chats and pages into question and answer pairs. It learns Market\'s tone and the rules as they stood. The March change is in no chat, so it is not in the model.',
        sim: only([tiles(tile('Days to live', '16', 'bad', 'by Friday'), tile('Answers matching this month\'s pages', '71 in 100', 'bad'))]) },
      { id: 'pro', label: 'Gemini Pro, with the 10 most asked return rules written into every question',
        consequence: 'Longer, surer answers on those 10 rules. Page 12 is not one of them, so it invents a rule that sounds right. Each answer costs more.',
        sim: only([text('Gemini Pro reply', [{ k: 'reply', v: 'Opened audio items can be returned within 21 days.', tone: 'bad' }]), bill('Cost per answer', 'higher than Flash', 'warn')]) },
    ],
    correct: 'ground',
    runnerUp: 'tune',
    why: 'The facts are Market\'s and they change monthly, so the model must read them at question time: grounding. Tuning teaches a task or a style, not this month\'s rule, and takes longer than the 4 days the product engineer (Tobi) has. A bigger model cannot know a page it never sees.',
  },
  incidents: [
    { id: 'gemini-style', from: 'job', report: 'Tycho Play\'s assistant gets the facts right but sounds like a manual. 3 style prompts, up to 800 words each, changed nothing. Writers have 1,500 example replies in the house voice. You need replies in the house voice while the facts stay right.', plain: 'This is a request from Tycho Play, the games studio: its player assistant gets the facts right but sounds like a manual. Writers have 1,500 example replies in the house voice, the studio\'s own friendly style, and the "style prompts tried" line says 3 attempts to describe that voice in the prompt changed nothing.',
      ask: 'What should you do?',
      nudge: 'Look at what is already right in the replies, and at what the writers have in hand.',
      before: only([text('assistant reply', [{ k: 'reply', v: 'The requested item is not available in your region.', tone: 'warn' }, { k: 'house voice', v: 'That skin is not out where you are yet. Soon!' }, { k: 'style prompts tried', v: '3 versions, up to 800 words: no change', tone: 'warn' }])]),
      options: [
        { id: 'ground', label: 'Ground every reply on Play\'s 40 page style guide', consequence: 'It quotes the guide back at players. The voice stays stiff.', sim: only([bill('Replies in house voice', '22 in 100', 'bad')]) },
        { id: 'tune', label: 'Run supervised tuning on the 1,500 example replies', consequence: 'The tuned model writes in Play\'s voice. Facts still come from the grounded pages.', sim: only([bill('Replies in house voice', '88 in 100', 'good')]) },
        { id: 'pro', label: 'Switch the assistant to Gemini Pro', consequence: 'More careful prose in the same manual voice, at a higher price.', sim: only([bill('Replies in house voice', '30 in 100', 'bad')]) },
      ],
      correct: 'tune', why: 'Grounding was right for Market\'s facts. Here the facts are fine and the gap is a style, prompts already failed, and there are labeled examples: that is what supervised tuning is for.' },
    { id: 'gemini-open', from: 'risk', report: 'At Tycho Care, the clinics, patient notes will go into a new model. You need a model whose weights the auditors can inspect and that runs on machines in Care\'s own project.', plain: 'The model risk lead is working with Tycho Care, the clinics, where auditors want to inspect a model\'s weights, the numbers it learned in training, and want it to run on machines inside Care\'s own project. Patient notes will be sent to it, so where it runs matters.',
      ask: 'Which model should you use?',
      nudge: 'Look at what the auditors need to open and at where the model has to run.',
      before: only([tiles(tile('Weights inspectable', 'required'), tile('Runs in', 'Care\'s project'))]),
      options: [
        { id: 'open', label: 'Deploy an open model such as Gemma in Care\'s project', consequence: 'The weights are Care\'s to inspect and the model runs on machines Care pays for by the hour.', sim: only([text('deployment', [{ k: 'model', v: 'Gemma, open weights', tone: 'good' }, { k: 'runs in', v: 'care-prod', tone: 'good' }, { k: 'billed as', v: 'serving machines' }])]) },
        { id: 'partner', label: 'Call a partner model from Model Garden as a managed API', consequence: 'No machines to run, and no weights to inspect.', sim: only([bill('Weights inspectable', 'no', 'bad')]) },
        { id: 'ground', label: 'Use Gemini Flash in Care\'s project and region', consequence: 'It answers in Care\'s region under Care\'s project, but Google hosts it and its weights are not Care\'s to open.', sim: only([bill('Weights inspectable', 'no', 'bad')]) },
      ],
      correct: 'open', why: 'Open models in Model Garden can be deployed in your own project and inspected. You pay for the machines that serve them.' },
    { id: 'gemini-partner', from: 'speed', report: 'Kepler\'s 30 analysts want Anthropic\'s Claude for code review, a few times an hour each. Kepler\'s 2 engineers already carry the website\'s on call. You need Claude working for the analysts by Monday, with no servers to run.', plain: 'The product engineer noticed a request from Kepler\'s analysts: they want Anthropic\'s Claude for code review by Monday, for 30 people using it a few times an hour. Kepler\'s 2 engineers already carry the website\'s on call, meaning they are the ones called when the site breaks, so none are free this quarter.',
      ask: 'What should you do?',
      nudge: 'Look at how many engineers are free and at when the analysts need it.',
      before: only([tiles(tile('Users', '30'), tile('Engineers free this quarter', '0'), tile('Needed by', 'Monday'))]),
      options: [
        { id: 'open', label: 'Deploy an open model on GPUs in Kepler\'s project', consequence: 'A different model, and GPUs billed all night for 30 people.', sim: only([bill('Machines billed', '24 hours a day', 'bad')]) },
        { id: 'partner', label: 'Use Claude from Model Garden as a managed API', consequence: 'Enable it, call it, pay per use. Nothing to deploy. Live on Friday.', sim: only([bill('Servers to run', '0', 'good')]) },
        { id: 'pro', label: 'Use Gemini Pro, already enabled in Kepler\'s project', consequence: 'Live today, nothing to set up. The analysts\' review rules and test set are written for Claude: 41 of 60 test reviews match theirs.', sim: only([bill('Test reviews matching', '41 of 60', 'bad')]) },
      ],
      correct: 'partner', why: 'Partner models are offered as a managed, serverless API on Agent Platform. Nothing to provision, billed by use.' },
    { id: 'gemini-media', from: 'job', report: 'Tycho Market is refreshing its catalog. You need 3,000 product photos a week on clean backgrounds, and a 10 second clip for each of Market\'s 50 top sellers.', plain: 'This is a request from Market: 3,000 product photos a week on clean backgrounds, and a 10 second clip for each of its 50 top sellers. That makes 2 kinds of output, still images and short video.',
      ask: 'Which models should you use?',
      nudge: 'Look at what kind of thing each request asks for: a still picture or something that moves.',
      before: only([tiles(tile('Still images', '3,000 a week'), tile('Clips', '50 a week'))]),
      options: [
        { id: 'imageall', label: 'Use Imagen for both the stills and the clips', consequence: 'The 3,000 stills get clean backgrounds. Imagen makes images, not video, so the 50 clips are not made.', sim: only([tiles(tile('Images made', '3,000', 'good'), tile('Clips made', '0', 'bad'))]) },
        { id: 'imagen', label: 'Use Imagen to edit the stills and Veo for the clips', consequence: 'Imagen replaces each background; Veo makes a short clip from each top seller\'s photo.', sim: only([tiles(tile('Images made', '3,000', 'good'), tile('Clips made', '50', 'good'))]) },
        { id: 'automl', label: 'Use Veo for both the stills and the clips', consequence: 'Veo makes the 50 clips. It makes video, not edited stills, so the 3,000 photos keep their old backgrounds.', sim: only([bill('Images made', '0', 'bad')]) },
      ],
      correct: 'imagen', why: 'Imagen generates and edits images; Veo generates video from text and images. Gemini reads and writes; AutoML classifies.' },
    { id: 'gemini-bq', from: 'quality', report: 'Tycho Market\'s staff tagged 3,000 reviews in BigQuery as size, quality or late. A prompt to Gemini gets 78 in 100 right. The 4 analysts work only in BigQuery SQL. You need 90 in 100 right, in a way the analysts can rerun.', plain: 'The research scientist noticed that Market\'s staff tagged 3,000 reviews in BigQuery as size, quality or late, and a prompt to Gemini sorts them right 78 times in 100 when the team wants 90. The 4 analysts work only in BigQuery SQL, the language for asking questions of a table.',
      ask: 'What should you do?',
      nudge: 'Look at who will rerun the work and which language those people use.',
      before: only([table('reviews', ['review', 'tag'], [['"Runs small, order up"', 'size'], ['"Seam split after a wash"', 'quality']], { label: 1 }), tiles(tile('Analysts', '4'), tile('Tools they use', 'BigQuery SQL'))]),
      options: [
        { id: 'bqtune', label: 'Tune Gemini in BigQuery on the tagged reviews', consequence: 'The tuned model is trained on prompt and tag columns, and ML.EVALUATE compares it with the base: 91 in 100 right.', sim: only([tiles(tile('Base Gemini', '78 in 100'), tile('Tuned in BigQuery', '91 in 100', 'good'))]) },
        { id: 'pro', label: 'Send the same prompt to Gemini Pro instead of Flash', consequence: '81 in 100, at a higher price per review.', sim: only([bill('Right', '81 in 100', 'warn')]) },
        { id: 'console', label: 'Run supervised tuning of Gemini in the Agent Platform console', consequence: 'It tunes, in a console the analysts do not use, and nobody can rerun it from SQL.', sim: only([bill('Analysts who can rerun it', '0', 'bad')]) },
      ],
      correct: 'bqtune', why: 'A labeled task the base model half gets is a tuning case, and BigQuery can tune Gemini in SQL: CREATE MODEL on the labeled rows, then evaluate tuned against base.' },
    { id: 'gemini-bq-columns', from: 'job', report: 'At Tycho Bank, the cards business, the analysts tune Gemini in BigQuery to write a one line summary of each complaint, like the 2,500 their team wrote by hand. Their CREATE MODEL statement does not run. You need the statement to run on the complaint and summary columns the table already has.', plain: 'Tycho Bank\'s analysts want Gemini to write a one line summary of each customer complaint, like the 2,500 summaries their team wrote by hand. Their CREATE MODEL statement, the SQL that builds a model, does not run, and the table shows the 2 columns it reads: the complaint and the team\'s summary. In the statement, max_iterations is how many training steps to run and AS SELECT lists the columns handed to the model, and tuning learns from examples that pair a prompt, the input, with a label, the answer wanted.',
      ask: 'What should you change?',
      nudge: 'Look at what the table has and at what each row must hold for tuning.',
      before: only([text('CREATE MODEL, as written', [{ k: 'options', v: 'endpoint gemini-3.5-flash, max_iterations 300' }, { k: 'AS SELECT', v: 'complaint_text, team_summary FROM complaints' }]),
        table('complaints', ['complaint_text', 'team_summary'], [['"Charged twice for one transfer, still not refunded"', 'double charge, refund late'], ['"Card blocked abroad with no warning"', 'card blocked while travelling']])]),
      options: [
        { id: 'alias', label: 'Select complaint_text AS prompt and team_summary AS label', consequence: 'Tuning reads a prompt column and a label column. With the 2 renamed, the statement runs and the tuned model trains on the 2,500 pairs.', sim: only([bill('Tuning job', 'running', 'good')]) },
        { id: 'jsonl', label: 'Set input_label_cols to team_summary in OPTIONS', consequence: 'That option names the label for BigQuery ML\'s own models. Gemini tuning still finds no prompt column, and the statement does not run.', sim: only([bill('Steps outside SQL', '2', 'warn')]) },
        { id: 'iter', label: 'Rename the columns input_text and output_text', consequence: 'Those names come from tuning files outside BigQuery. Tuning in BigQuery looks for prompt and label, so the statement still does not run.', sim: only([bill('Tuning job', 'not started', 'bad')]) },
      ],
      correct: 'alias', why: 'Tuning Gemini from BigQuery is CREATE MODEL on a Gemini endpoint with an AS SELECT that returns a prompt column and a label column. Naming them with the prompt_col and input_label_cols options works too. The text and the summaries are already there; only their names were wrong.' },
    { id: 'gemini-bq-eval', from: 'risk', report: 'Tycho Bank, the cards business, has tuned Gemini in BigQuery on 2,500 complaint summaries, holding back 300. The tuned model may replace the base one in the nightly AI.GENERATE_TEXT query. You need proof in numbers that the tuned model\'s summaries are closer to the team\'s than the base model\'s.', plain: 'The model risk lead wants proof in numbers, before Tycho Bank\'s tuned Gemini replaces the base one in the nightly summaries, that its summaries are closer to the team\'s own. The base model is the original Gemini before tuning. The table lists 3 proposed tests: A evaluates only the tuned model on 300 test set rows, B evaluates tuned and base on those rows, and C evaluates the tuned model on the 2,500 rows it trained on.',
      ask: 'Which evaluation should you run?',
      nudge: 'Look at which rows each run is evaluated on, and at what its ROUGE L would be compared with.',
      before: only([table('evaluations proposed', ['run', 'model', 'rows'], [['A', 'tuned only', '300 test set'], ['B', 'tuned and base', '300 test set'], ['C', 'tuned only', '2,500 trained on']])]),
      options: [
        { id: 'both', label: 'Run ML.EVALUATE on tuned and base, text generation, the 300 test set rows', consequence: 'Both models are scored on rows neither trained on. ROUGE L rises from 0.49 to 0.61 and BLEU from 0.31 to 0.44, side by side.', sim: only([table('ML.EVALUATE, 300 test set', ['model', 'ROUGE L F1', 'BLEU 4'], [['base', 0.49, 0.31], ['tuned', 0.61, 0.44]], { rowTones: [null, 'good'] })]) },
        { id: 'tunedonly', label: 'Run ML.EVALUATE on the tuned model only, over the 300 test set rows', consequence: 'ROUGE L 0.61 on unseen rows. With no base score beside it, nobody can say whether tuning helped.', sim: only([bill('Better than base?', 'unknown', 'warn')]) },
        { id: 'trainrows', label: 'Run ML.EVALUATE on the tuned model over the 2,500 rows it trained on', consequence: 'ROUGE L 0.83, on summaries the model has already seen. It says how well it remembered, not how it will summarize tomorrow\'s complaints.', sim: only([bill('Rows the model had seen', '2,500 of 2,500', 'bad')]) },
      ],
      correct: 'both', why: 'ML.EVALUATE with the text generation task scores a Gemini model\'s output against the labels with BLEU and ROUGE. Run it on the test set for both models: one number alone has nothing to beat, and training rows measure memory.' },
    { id: 'gemini-pro', from: 'cost', report: 'At Tycho Bank, the cards business, analysts ask 40 questions a day across 300 page loan agreements, each needing several reasoning steps. Flash gets 7 in 10 right, and a wrong answer costs a $2,000 review. Gemini Pro costs about $6 a day more than Flash. You need the lowest total daily cost of answers and reviews.', plain: 'The finance partner raised a quality problem at Tycho Bank: analysts ask questions across loan agreements of 300 pages each, and Flash, a fast and low cost Gemini model, gets only 7 in 10 answers right. A wrong answer costs a $2,000 review, and the analysts ask 40 questions a day. At the prices used in this game, Gemini Pro costs about $6 a day more than Flash for those 40 questions.',
      ask: 'Which model should you use?',
      nudge: 'Work out how many wrong answers Flash gives a day and what their reviews cost, then set that against the price gap between models.',
      before: only([tiles(tile('Flash right', '7 in 10', 'bad'), tile('A wrong answer', '$2,000'), tile('Questions a day', '40'), tile('Pro over Flash', 'about $6 a day more'))]),
      options: [
        { id: 'pro', label: 'Use Gemini Pro for the questions', consequence: '9.5 in 10 right: 2 wrong answers a day instead of 12, so $20,000 a day less in reviews, for about $6 a day more.', sim: only([bill('Right', '9.5 in 10', 'good')]) },
        { id: 'lite', label: 'Use Gemini Flash Lite, the cheapest', consequence: 'Faster and cheaper, and 6 in 10 right.', sim: only([bill('Right', '6 in 10', 'bad')]) },
        { id: 'ground', label: 'Ground Flash on the agreements', consequence: 'The text is already in the prompt. The gap is the reasoning: 7.2 in 10.', sim: only([bill('Right', '7.2 in 10', 'bad')]) },
      ],
      correct: 'pro', why: 'Pro models are for complex reasoning. Flash gets 3 in 10 wrong, so 40 questions a day bring 12 wrong answers: 12 × $2,000 = $24,000 a day in reviews. Pro costs about $6 a day more, so it pays for itself if it saves a single review. Flash suits high volume and simpler answers.' },
    { id: 'gemini-search', from: 'job', report: 'Tycho Freight\'s assistant should warn shippers about port strikes and storms. The news is public and changes by the hour, and Freight\'s own 300 pages hold nothing about today. You need the assistant to answer from today\'s news.', plain: 'This is a request: Freight\'s assistant should warn shippers about port strikes and storms today, and that news is public and changes by the hour. The test shows a shipper asking whether the port of Rotterdam is closed this afternoon, and Freight\'s own 300 pages hold nothing about today.',
      ask: 'What should the assistant answer from?',
      nudge: 'Look at how old the news can be and at where it lives.',
      before: only([text('test question', [{ k: 'shipper', v: 'Is Rotterdam closed this afternoon?' }, { k: 'Freight\'s 300 pages', v: 'nothing about today' }])]),
      options: [
        { id: 'ground', label: 'Use RAG Engine over port news, imported each morning', consequence: 'The morning import misses what broke since: a strike called at 11 am is in no chunk. 9 of 20 test questions answered right.', sim: only([bill('Test questions answered', '1 of 20', 'bad')]) },
        { id: 'search', label: 'Use Grounding with Google Search', consequence: 'Each reply draws on public web results from the last hours, with links to check. 18 of 20 test questions answered right.', sim: only([text('grounded reply', [{ k: 'reply', v: 'Port workers strike until 6 pm.', tone: 'good' }, { k: 'sources', v: '3 news links', tone: 'good' }]), bill('Test questions answered', '18 of 20', 'good')]) },
        { id: 'tune', label: 'Tune Gemini on this year\'s port news', consequence: 'It learns this year\'s strikes up to the tuning day. Today\'s is in no example.', sim: only([bill('Test questions answered', '0 of 20', 'bad')]) },
      ],
      correct: 'search', why: 'Grounding on your own pages fits facts that are yours. Public news that changes by the hour is what Grounding with Google Search is for: fresh web results, with links to check.' },
    { id: 'gemini-tools', from: 'job', report: 'Tycho Market\'s shoppers ask the assistant where their order is, 1,800 times a day. Status lives in Market\'s order system and changes by the minute. You need each answer to quote the current status of that shopper\'s order.', plain: 'This is a request from Market: shoppers ask the assistant where their order is, 1,800 times a day. The answer sits in Market\'s order system, which changes by the minute, and the test shows order 90120 as "out for delivery, 3 pm".',
      ask: 'How should the assistant get the status?',
      nudge: 'Look at how fast the order status changes and at where it is kept.',
      before: only([text('test question', [{ k: 'shopper', v: 'Where is order 90120?' }, { k: 'order system', v: 'out for delivery, 3 pm' }])]),
      options: [
        { id: 'ground', label: 'Ground the assistant on the orders table through RAG Engine', consequence: 'RAG Engine searches an index built at import, so it quotes the status as of the last import, and one shopper\'s order sits in an index with everyone\'s. 1 in 3 answers out of date.', sim: only([bill('Answers out of date', '1 in 3', 'bad')]) },
        { id: 'tools', label: 'Use function calling with an order status tool', consequence: 'Gemini replies with a call: get_order_status for 90120. Market\'s code runs it, hands back "out for delivery, 3 pm", and the reply quotes it.', sim: only([text('one turn', [{ k: 'Gemini asks', v: 'get_order_status(order 90120)' }, { k: 'Market\'s code returns', v: 'out for delivery, 3 pm' }, { k: 'reply', v: 'Your order arrives about 3 pm today.', tone: 'good' }])]) },
        { id: 'pro', label: 'Use Grounding with Google Search on the order number', consequence: 'No model can reach a system it was never given. It guesses: "within 3 to 5 days".', sim: only([bill('Answers from the order system', '0', 'bad')]) },
      ],
      correct: 'tools', why: 'Live facts in your own systems come through function calling: you describe a tool, Gemini returns the call and its arguments, your code runs it and hands back the result. The model never touches the system.' },
    { id: 'gemini-agent', from: 'ops', report: 'Tycho Market wants its assistant to take a whole return: check the order, check the rule, book a courier, email the label. Kepler writes Python, and its 2 engineers already carry the website\'s on call. You need returns handled end to end, with no servers for Kepler to run.', plain: 'This is a request for Market\'s assistant to handle a whole return: check the order, check the rule, book a courier and email the label. That is 4 steps using 4 tools, a tool being a piece of code the assistant can run, and Kepler writes Python while its 2 engineers already carry the website\'s on call.',
      ask: 'How should you build and run the assistant?',
      nudge: 'Look at how many steps there are, and at who is free to run servers.',
      before: only([tiles(tile('Steps per return', '4'), tile('Tools to call', '4'), tile('Engineers already on call', '2'))]),
      options: [
        { id: 'tools', label: 'Call functions from the chat app, with steps coded in order', consequence: 'Each tool call works. The app fixes the order of steps, so a return that needs a second check or a new label stalls: 31 of 50 test returns done.', sim: only([bill('Test returns done', '31 of 50', 'bad')]) },
        { id: 'gke', label: 'Build the agent with ADK and run it on GKE Autopilot', consequence: 'It works, but Kepler now owns a cluster for one service, with its upgrades and alerts. Platforms on call: 2.', sim: only([bill('Clusters Kepler now runs', '1', 'warn')]) },
        { id: 'agent', label: 'Build the agent with ADK and host it on Agent Runtime', consequence: 'The agent picks each next step and calls the 4 tools. Agent Runtime hosts and scales it. 46 of 50 test returns done end to end.', sim: only([tiles(tile('Test returns done', '46 of 50', 'good'), tile('Servers Kepler runs', '0', 'good'))]) },
      ],
      correct: 'agent', why: 'A task of several steps, each choosing the next tool, is an agent. ADK is Google\'s code first framework for agents; Agent Runtime, formerly Agent Engine, hosts and scales them, so nobody runs servers.' },
    { id: 'gemini-chunks', from: 'quality', report: 'Market\'s assistant answers from its 40 help pages through RAG Engine, imported in chunks of 4,096 tokens. In a test of 100 questions, 14 answers quote the rule for the wrong item. You need the right item\'s rule in each answer, with replies still under 2 seconds.', plain: 'The research scientist found that Market\'s assistant quotes the rule for the wrong item in 14 of 100 test answers, such as giving a shoe buyer the jacket rule. It answers from the 40 help pages after they are cut into pieces of 4,096 tokens, a token being about 4 characters, and it looks up the pieces closest to each question. Replies must stay under 2 seconds.',
      ask: 'What do you change?',
      nudge: 'Look at what one retrieved chunk holds in the printout, and at which rule the reply picked.',
      before: only([text('retrieved for "how long can I return shoes?"', [{ k: 'chunk', v: 'returns page, sections 1 to 9, 4,096 tokens' }, { k: 'inside it', v: 'shoes 30 days; jackets 14 days; earbuds only if sealed' }, { k: 'reply', v: 'You have 14 days.', tone: 'bad' }])]),
      options: [
        { id: 'pro', label: 'Switch to Gemini Pro for the answers', consequence: 'It reads the same mixed chunk a little better: 9 answers in 100 still quote the wrong item, and replies take 3.4 seconds.', sim: only([tiles(tile('Wrong item rule', '9 in 100', 'bad'), tile('Reply time', '3.4 s', 'bad', 'under 2 s'))]) },
        { id: 'chunks', label: 'Import the pages again with 512 token chunks', consequence: 'Each chunk now holds one or two rules, so the shoe question pulls the shoe rule. Prompts get shorter too.', sim: only([tiles(tile('Wrong item rule', '2 in 100', 'good'), tile('Reply time', '1.1 s', 'good', 'under 2 s'))]) },
        { id: 'tune', label: 'Retrieve 10 chunks per question instead of 3', consequence: '10 chunks of 4,096 tokens, each still mixing several items\' rules. Prompts grow 3 times, replies take 2.6 seconds, and 13 in 100 are still wrong.', sim: only([tiles(tile('Wrong item rule', '12 in 100', 'bad'), tile('Reply time', '1.3 s', 'good', 'under 2 s'))]) },
      ],
      correct: 'chunks', why: 'Retrieval can only be as precise as its chunks. A chunk that holds a whole page matches every question about that page; smaller chunks make each embedding more precise, so the right rule comes back. A bigger model reads the same wrong context.' },
    { id: 'gemini-exam-branch', exam: true, from: 'job', report: 'Tycho Bank, the cards business, wants an assistant on Gemini Flash for its 2,000 branch staff. Lending policy answers sit in 900 intranet pages that change weekly, and account answers sit in the core banking system, which changes by the minute. Bank has saved a year of staff questions with the answers branch managers gave, about 40,000 pairs. The assistant should be live for the spring lending season. You need current answers to both kinds of question, and compliance requires every reply to show where its answer came from.', plain: 'Tycho Bank wants an assistant for its 2,000 branch staff, and compliance requires every reply to show where its answer came from. The table shows 2 kinds of question: a lending policy answer sits on a page of 900 pages that change weekly, and a live account answer sits in the core banking system, the bank\'s main record of accounts, which changes by the minute.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Look at where each of the 2 kinds of answer lives, and at how often each changes.',
      before: only([table('2 typical questions', ['question', 'answer in', 'kept in', 'changes'], [['What is the most we lend on a second home?', 'lending policy, page 214 of 900', 'intranet, staff sign in', 'weekly'], ['Why can account 4471 not withdraw today?', 'live account holds', 'core banking system', 'by the minute']])]),
      options: [
        { id: 'tune', label: 'Run supervised tuning of Gemini Flash on the 40,000 saved pairs', consequence: 'It learns how managers answered last year. Pages changed since are in no pair, and a tuned reply cites no source, which compliance requires.', sim: only([bill('Replies with a source', '0 in 100', 'bad')]) },
        { id: 'ground', label: 'Ground Gemini on the 900 policy pages with RAG Engine', consequence: 'Each policy question pulls the current page into the prompt, and the reply cites it. A page changed on Monday is answered from on Monday. It knows nothing about account 4471.', sim: only([text('grounded reply', [{ k: 'reply', v: 'Up to 80% of the value.', tone: 'good' }, { k: 'source', v: 'lending policy, page 214', tone: 'good' }])]) },
        { id: 'search', label: 'Ground Gemini replies on the public web with Grounding with Google Search', consequence: 'Replies cite public web pages. Bank\'s policy pages are internal, so the replies cite other banks\' rules.', sim: only([bill('Replies from Bank\'s own policy', '0 in 100', 'bad')]) },
        { id: 'tools', label: 'Add function calling to a get_account_holds tool on the core banking system', consequence: 'Gemini asks for account 4471; Bank\'s code runs the call and hands back the live hold, and the reply quotes it as its source. Policy questions get no page from it.', sim: only([text('one turn', [{ k: 'Gemini asks', v: 'get_account_holds(4471)' }, { k: 'Bank\'s code returns', v: 'cheque hold until Thursday', tone: 'good' }])]) },
      ],
      correct: 'ground', also: 'tools', why: '2 kinds of fact, 2 ways in. Internal pages that change weekly are read at question time by grounding, which cites the page. Live account state lives in a system, so Gemini asks for it with function calling and Bank\'s code fetches it. Tuning bakes in last year and cites nothing; Google Search sees only the public web.' },
    { id: 'gemini-exam-incidents', exam: true, from: 'quality', report: 'At Tycho Freight, the delivery service, the safety team turns each driver\'s transcribed incident note into a report of 9 fields that use Freight\'s own cause codes. A prompt to Gemini Flash holding the code book and 10 worked examples gets 81 in 100 reports right. The team has 6,000 past notes with finished reports, and the codes have not changed since 2021. Freight\'s 2 engineers already carry the website\'s on call. You need 95 or more in 100 reports right, at under 1 cent a report.', plain: 'Tycho Freight\'s safety team turns each driver\'s incident note into a report of 9 fields, using Freight\'s own cause codes, the labels it gives each cause of an incident. A prompted Gemini Flash gets 81 in 100 reports right, and the team wants 95 or more without a person reading every note. The budget is under 1 cent a report, and at the prices used in this game a report costs 0.3 cents on Flash and 1.2 cents on Gemini Pro.',
      ask: 'What should you do?',
      nudge: 'Look at what the prompt already holds, at what the 6,000 finished reports could teach, and at each model\'s price a report against the budget.',
      before: only([tiles(tile('Prompted Flash, reports right', '81 in 100', 'bad', '95 or more'), tile('Past notes with finished reports', '6,000'), tile('Cause codes changed', 'none since 2021'), tile('Budget', 'under 1 cent a report'), tile('Price a report, game prices', 'Flash 0.3 cents, Pro 1.2 cents'))]),
      options: [
        { id: 'ground', label: 'Ground each request on the code book with RAG Engine', consequence: 'The code book is already in the prompt, so retrieval brings back the same pages. 82 in 100 reports right, short of the 95.', sim: only([bill('Reports right', '82 in 100', 'bad', '95 or more')]) },
        { id: 'gemma', label: 'Run LoRA tuning of an open Gemma model on Freight\'s own GPUs', consequence: 'It reaches 95 in 100 right. But Freight must serve, patch and scale the model on its own machines, and its 2 engineers already carry the website\'s on call.', sim: only([bill('Engineers free to run it', '0', 'bad', '1 or more')]) },
        { id: 'tune', label: 'Run supervised tuning of Gemini Flash on the 6,000 notes and reports', consequence: 'It learns how the safety team maps a note to a cause code. 96 in 100 right on the test set, at Flash\'s price per report, with nothing for Freight to run.', sim: only([tiles(tile('Reports right', '96 in 100', 'good', '95 or more'), tile('Cost a report', '0.3 cents', 'good', 'under 1 cent'))]) },
        { id: 'pro', label: 'Switch to Gemini Pro with the same code book and 10 examples', consequence: '95 in 100 right, at 1.2 cents a report against a budget under 1 cent: over budget on every report, forever.', sim: only([bill('Cost a report', '1.2 cents', 'bad', 'under 1 cent')]) },
      ],
      correct: 'tune', why: 'The facts are stable and already in the prompt, so the gap is the task itself, and there are thousands of labeled examples: supervised tuning. Grounding adds nothing the prompt lacks. A bigger model closes the gap, but Pro at 1.2 cents a report is over the 1 cent budget on every report, forever, while tuned Flash stays at 0.3 cents. Tuning an open model works too, but leaves a model to run with no one free to run it.' },
  ],
  clue: {
    question: 'What are we deciding? How the assistant gets Market\'s own return rules right.',
    scenario: 'Market\'s assistant must answer from [[pages]] that [[monthly]]. It handles [[volume]]. The product engineer (Tobi) wants it live [[friday]]. Support has saved [[chats]].',
    phrases: [
      { id: 'pages', text: 'its own 40 help pages', owner: 'job', why: 'The facts are Market\'s own, which the model has never seen. It has to be handed the right page with each question.' },
      { id: 'monthly', text: 'change every month', owner: 'quality', why: 'Rules that change need a method that reads this month\'s pages. A model taught last month\'s rules would keep giving last month\'s answers.' },
      { id: 'friday', text: 'by Friday (4 days from now)', owner: 'speed', why: '4 days leave no time to clean chats into training pairs and tune a model on them.' },
      { id: 'volume', text: '6,000 questions a day', owner: null, why: 'Volume matters for the bill, not for how the assistant learns the rules. Any way of building it has to handle the same number of questions.' },
      { id: 'chats', text: '2,000 past chats', owner: null, either: true, why: 'Read one way, it does not decide it: having data you could tune on is not a reason to tune. Read the other way, it does point toward tuning, because those chats are exactly what tuning needs, but they hold last year\'s rules and not the March change.' },
    ],
    verdict: 'Gemini Flash, grounded on the 40 help pages, prompted first and tuned never, for now.',
  },
  practice: {
    question: 'What are we deciding? How the clinic assistant gets Care\'s own booking rules right.',
    scenario: 'Tycho Care, the clinics, wants an assistant that answers patients from [[rules]], which [[weekly]]. It must go live [[soon]]. Care expects [[volume]], and an old system left [[logs]].',
    phrases: [
      { id: 'rules', text: 'its own 25 pages of clinic hours and booking rules', owner: 'job', why: 'These facts are Care\'s own and no model has seen them, so each answer needs the right page handed to it.' },
      { id: 'weekly', text: 'are updated every week', owner: 'quality', why: 'Facts that change need a method that reads the current pages each time. A model tuned on last week\'s hours would give last week\'s answers.' },
      { id: 'soon', text: 'in 3 days', owner: 'speed', why: '3 days leave no time to build training pairs and tune a model, so a prompt and grounding come first.' },
      { id: 'volume', text: '2,000 questions a day', owner: null, why: 'Volume sets the bill, not how the assistant learns the rules.' },
      { id: 'logs', text: '5,000 old chat logs', owner: null, either: true, why: 'Read one way, it does not decide it: having data you could tune on is not a reason to tune. Read the other way, it points toward tuning, since logs are what tuning needs, but they hold old hours and rules that have since changed.' },
    ],
    verdict: 'Gemini Flash, grounded on Care\'s 25 pages, prompted first and not tuned.',
  },
};

// ---------- Level 6: the bill and the wait ----------

const geminiCost: Idea = {
  id: 'gemini-cost',
  idea: 'Gemini bills by the token, a piece of text about 4 characters long. Put a long opening that repeats on every call in the cache; send work nobody waits for as a batch; buy Provisioned Throughput for a steady rate you must promise; send refusals at peak to the global endpoint unless the data must stay in 1 region. A smaller model or a shorter reply does the rest.',
  nearMiss: 'Gemini bills by the token, a piece of text about 4 characters long. Put a long opening that repeats on every call in a batch; send work nobody waits for to the cache; buy Provisioned Throughput for a steady rate you must promise; send refusals at peak to the global endpoint unless the data must stay in 1 region. A smaller model or a shorter reply does the rest.',
  nearMissWhy: 'The cache stores text that repeats, so later calls pay less for it; a batch runs work that can wait, at a lower price. This version swaps the 2.',
  runnerUp: 'Send the questions as batch inference, at half price',
  facts: ['A28', 'A29', 'A30', 'A31', 'A32', 'A21', 'A38', 'A39', 'A40', 'A50', 'A55', 'A56'],
  part: 'Context caching on the assistant\'s 30,000 tokens of help pages',
  attempt: {
    setup: 'Each question the assistant sends starts with the same 30,000 tokens of help pages (a token is about 4 characters), and 6,000 shoppers a day wait in the chat for answers.',
    ask: 'What cuts the cost of each answer?',
    nudge: 'Look at how much of each request is identical, and at whether the shopper is waiting.',
    before: only([text('one request', [{ k: 'help pages', v: '30,000 tokens, the same every time' }, { k: 'question', v: '40 tokens' }, { k: 'reply', v: '180 tokens' }, { k: 'the same in every request', v: '30,000 of 30,220 tokens, 99%' }], 'A token is a small piece of text, about 4 characters, and the model bills for every one it reads and writes. Every question carries the same 30,000 tokens of help pages, then the shopper\'s 40 token question, and the reply is 180 tokens.'),
      tiles(tile('Cost per answer', '4.0 cents', 'bad', 'under 3 cents'), tile('First words after', '3.9 s'))]),
    options: [
      { id: 'cache', label: 'Context caching for the 30,000 tokens of help pages',
        consequence: 'The pages start every request, so they come from the cache, billed at a tenth. Each answer costs 0.6 cents, and first words arrive sooner.',
        sim: only([tiles(tile('Cost per answer', '0.6 cents', 'good', 'under 3 cents'), tile('First words after', '1.1 s', 'good'))]) },
      { id: 'batch', label: 'Send the questions as batch inference, at half the price',
        consequence: 'Half price: 2.0 cents. Answers come back within hours. The shopper who asked at 2:14 has left by 2:15.',
        sim: only([tiles(tile('Cost per answer', '2.0 cents', 'good', 'under 3 cents'), tile('Answer arrives', 'within 24 h', 'bad'))]) },
      { id: 'pt', label: 'Buy Provisioned Throughput, reserved capacity for a fixed monthly fee',
        consequence: 'Reserved capacity at a fixed price. Every request still sends 30,000 tokens, and the reservation is sized for them.',
        sim: only([tiles(tile('Cost per answer', '4.4 cents', 'bad', 'under 3 cents'), tile('Refusals', '0'))]) },
    ],
    play: { kind: 'sort', prompt: 'Put each job under the lever that fits it. Market\'s chat is one.', buckets: ['Context caching', 'Batch inference', 'Provisioned Throughput'], wrong: 'batch', items: [
      { id: 'chat', text: 'Market\'s chat: 30,000 tokens of help pages open every question, shoppers waiting', bucket: 'Context caching' },
      { id: 'tags', text: 'Write tags for 20,000 old product pages, due next week', bucket: 'Batch inference' },
      { id: 'steady', text: 'A steady 300 requests a minute at checkout that must never be refused, even at peak', bucket: 'Provisioned Throughput' },
    ] },
    correct: 'cache',
    runnerUp: 'batch',
    why: '99 in 100 tokens of every request are the same pages. Caching bills those at a tenth and keeps answers live. Batch halves the price of work nobody waits for, but shoppers are waiting.',
  },
  incidents: [
    { id: 'cost-nightly', from: 'cost', report: 'Tycho Market summarizes 50,000 reviews each night for a buyers report due 2 days later. Live calls cost $60 a night, and buyers rate 85 in 100 summaries useful. You need the nightly cost under $40 without losing summary quality.', plain: 'The finance partner noticed that summarizing 50,000 reviews each night costs $60 in live calls, and wants it under $40. The buyers report is due 2 days later, so nobody reads the summaries on the night they are made, and buyers already rate 85 in 100 of them useful.',
      ask: 'What should you do?',
      nudge: 'Look at when anyone reads the summaries, and at how long the report can wait.',
      before: only([tiles(tile('Reviews a night', '50,000'), tile('Report due', '2 days later'), tile('Live calls', '$60 a night', 'warn'))]),
      options: [
        { id: 'cache', label: 'Cache the instructions and keep the live calls', consequence: 'The instructions are 200 tokens, too short to cache. $60 a night.', sim: only([bill('A night', '$60', 'bad')]) },
        { id: 'batch', label: 'Run one batch inference job at 10 pm', consequence: 'Half price. Most batch jobs finish within 24 hours, well inside the 2 days.', sim: only([bill('A night', '$30', 'good')]) },
        { id: 'lite', label: 'Switch the live calls to Flash Lite', consequence: 'Cheaper, and the summaries lose the detail buyers read for.', sim: only([bill('Summaries buyers rated useful', '61 in 100', 'bad', '85')]) },
      ],
      correct: 'batch', why: 'Nobody waits on a reply and the report has 2 days, so the work can be a batch job: half the live price, and most jobs finish within 24 hours.' },
    { id: 'cost-router', from: 'speed', report: 'Tycho Market\'s search box sorts each query into size, delivery or other, 200 times a second. Gemini Pro takes 2 seconds. You need each query sorted within the page\'s 300 ms wait.', plain: 'The product engineer noticed a speed problem in Market\'s search box, which sorts each query into size, delivery or other, 200 times a second. The page waits at most 300 ms, a millisecond being a thousandth of a second, and Gemini Pro takes 2 seconds to answer.',
      ask: 'Which model should you use?',
      nudge: 'Look at how long the page can wait and at how simple the task is.',
      before: only([tiles(tile('Queries', '200 a second'), tile('Pro answers in', '2.0 s', 'bad', 'under 300 ms'))]),
      options: [
        { id: 'lite', label: 'Use Gemini Flash Lite', consequence: '3 labels, one word out: 180 ms, at the lowest price per token.', sim: only([bill('Answers in', '180 ms', 'good', 'under 300 ms')]) },
        { id: 'pro', label: 'Use Gemini Pro with Provisioned Throughput', consequence: 'Reserved capacity makes Pro steady, not fast. Still 2 seconds.', sim: only([bill('Answers in', '2.0 s', 'bad', 'under 300 ms')]) },
        { id: 'cache', label: 'Use Gemini Pro, with its sorting instructions in the context cache', consequence: 'The instructions are too short to cache at all. Pro still thinks for 1.9 seconds before its one word.', sim: only([bill('Answers in', '1.9 s', 'bad', 'under 300 ms')]) },
      ],
      correct: 'lite', why: 'A simple sort at high volume needs the smallest, fastest model. Flash Lite models are built for the lowest cost and latency.' },
    { id: 'cost-refusals', from: 'ops', report: 'Tycho Market\'s gemini-flash requests in us-central1 get 429 RESOURCE_EXHAUSTED on 3% of requests at 20:00, for 40 minutes a day. No rule limits where Market\'s data is processed. You need the refusals stopped while paying only for what you use.', plain: 'An alert from gemini-flash in the us-central1 region: at 20:00, 3% of requests got "429 RESOURCE_EXHAUSTED" for 40 minutes a day, which means the service had no spare capacity at that moment and turned requests away. The log shows 540 refused requests, and "residency rule: none" means no rule says where Market\'s data must be processed.',
      ask: 'What should you do?',
      nudge: 'Look at when the refusals happen, and at whether any rule limits where requests may be processed.',
      before: only([text('error log, 20:00', [{ v: '429 RESOURCE_EXHAUSTED x 540', tone: 'bad' }, { k: 'region', v: 'us-central1' }, { k: 'residency rule', v: 'none' }])]),
      options: [
        { id: 'global', label: 'Send requests to the global endpoint', consequence: 'Each request goes to any region with room. 429s at 8 pm fall from 540 to 6.', sim: only([bill('429s at 8 pm', '6', 'good')]) },
        { id: 'pt', label: 'Buy Provisioned Throughput sized for 8 pm', consequence: 'Refusals stop, and a fixed fee is paid for a peak that lasts 40 minutes a day.', sim: only([bill('Reserved and idle', '23 hours a day', 'warn')]) },
        { id: 'lite', label: 'Switch to Flash Lite', consequence: 'Cheaper answers, the same busy region.', sim: only([bill('429s at 8 pm', '510', 'bad')]) },
      ],
      correct: 'global', why: 'The global endpoint serves from any region with capacity, for fewer 429 errors and higher availability. With no residency rule, it costs nothing to use.' },
    { id: 'cost-eu', from: 'risk', report: 'At Tycho Care, the clinics, the EU clinics see 429 errors at 8 pm, for about 40 minutes a night. Care pays only for what it uses. You need the refusals stopped while patient data is processed only in the EU.', plain: 'The model risk lead noticed that Tycho Care\'s EU clinics see the same 429 errors, which mean the service has no spare capacity for a request at that moment, for about 40 minutes at 8 pm. The log shows 310 refused requests in an EU region, and the residency rule says patient data may be processed only in the EU.',
      ask: 'What should you do?',
      nudge: 'Look at where the residency rule says the data may be processed.',
      before: only([text('error log, 20:00', [{ v: '429 RESOURCE_EXHAUSTED x 310', tone: 'bad' }, { k: 'region', v: 'europe-west4' }, { k: 'residency rule', v: 'EU only' }])]),
      options: [
        { id: 'global', label: 'Send requests to the global endpoint', consequence: 'Refusals fall, and some patient messages are processed in the US.', sim: only([bill('Messages outside the EU', '1 in 4', 'bad')]) },
        { id: 'eumulti', label: 'Send requests to the EU multi-region endpoint', consequence: 'Requests spread across EU regions with room. Refusals fall, and every message stays inside the EU.', sim: only([tiles(tile('429s at 8 pm', '12', 'good'), tile('Messages outside the EU', '0', 'good'))]) },
        { id: 'pt', label: 'Buy Provisioned Throughput in europe-west4, sized for 8 pm', consequence: 'Refusals stop and messages stay in the EU. The fixed fee pays for a 40 minute peak, and the capacity sits idle 23 hours a day.', sim: only([tiles(tile('429s at 8 pm', '0', 'good'), tile('Reserved and idle', '23 hours a day', 'bad'))]) },
      ],
      correct: 'eumulti', why: 'The global endpoint is the usual fix for 429s, but it does not meet data residency. The EU multi-region endpoint spreads load and keeps processing inside the EU.' },
    { id: 'cost-steady', from: 'speed', report: 'At Tycho Bank, the cards business, the dispute assistant runs at a steady 40 requests a second, 8 am to 8 pm, and last month 0.4 in 100 requests were refused. You need every request answered, as the contract with 3,000 agents promises.', plain: 'The product engineer noticed that Tycho Bank\'s dispute assistant, which helps staff handle card disputes, runs at a steady 40 requests a second from 8 am to 8 pm. The contract with 3,000 agents promises an answer every time, yet last month 0.4 in 100 requests were refused.',
      ask: 'What should you do?',
      nudge: 'Look at how steady the load is and at what the contract promises.',
      before: only([curve('requests a second', 'hour', 'requests', [{ name: 'disputes', pts: [0, 40, 41, 40, 39, 40, 41, 40, 0] }], 'A flat 40 a second all working day.'), bill('Refused last month', '0.4 in 100', 'bad', '0')]),
      options: [
        { id: 'pt', label: 'Buy Provisioned Throughput for 40 a second', consequence: 'A fixed fee reserves the capacity. No refusals in a month.', sim: only([bill('Refused', '0 in 100', 'good', '0')]) },
        { id: 'global', label: 'Move every request to the global endpoint', consequence: 'Fewer refusals, none promised. 0.05 in 100 still fail.', sim: only([bill('Refused', '0.05 in 100', 'warn', '0')]) },
        { id: 'cache', label: 'Add context caching on the dispute instructions', consequence: 'Cheaper requests, the same shared capacity.', sim: only([bill('Refused', '0.4 in 100', 'bad', '0')]) },
      ],
      correct: 'pt', why: 'A steady load with a promise to keep is what Provisioned Throughput is for: a fixed fee, a reserved rate, a predictable experience.' },
    { id: 'cost-long', from: 'cost', report: 'At Tycho Play, the games studio, the assistant writes replies of about 900 tokens, and players read only the first 2 lines. A reply costs half a cent, and the chat earns a tenth of a cent. You need each reply to cost less than the chat earns.', plain: 'The finance partner noticed that Tycho Play\'s assistant writes long replies of 900 tokens, a token being about 4 characters, and each token is billed. A reply costs half a cent while the chat earns a tenth of a cent, and players read only the first 2 lines.',
      ask: 'What should you do?',
      nudge: 'Look at how much of each reply the players read and at what each token costs.',
      before: only([text('a reply', [{ k: 'tokens', v: '900' }, { k: 'read by players', v: 'first 2 lines' }])]),
      options: [
        { id: 'cache', label: 'Cache the replies with context caching', consequence: 'Each reply is new, so nothing repeats to cache.', sim: only([bill('A reply', '0.5 cents', 'bad')]) },
        { id: 'short', label: 'Ask for 2 sentences and cap max output tokens', consequence: 'Replies average 70 tokens. Players read the same 2 lines.', sim: only([bill('A reply', '0.05 cents', 'good')]) },
        { id: 'lite', label: 'Switch to Flash Lite, at a lower price per token', consequence: 'Cheaper tokens, and still 900 of them: about 0.2 cents a reply, against a tenth of a cent earned.', sim: only([bill('A reply', 'about 0.2 cents', 'bad')]) },
      ],
      correct: 'short', why: 'Tokens nobody reads are still billed and still take time to write. Ask for less, and cap the length.' },
    { id: 'cost-chunks', from: 'cost', report: 'At Tycho Freight, the delivery service, the driver assistant answers from a 2,000 page handbook: 900,000 tokens. Drivers ask 3,000 questions a day. Each answer needs about 2 handbook pages. You need each answer to cost under 1 cent.', plain: 'The finance partner raised the cost of Freight\'s driver assistant, which answers from a 2,000 page handbook of 900,000 tokens, with drivers asking 3,000 questions a day. Each answer needs only about 2 pages of it, and the budget is under 1 cent an answer.',
      ask: 'What does each request send?',
      nudge: 'Look at how much of the handbook one answer needs, compared with how much each request could send.',
      before: only([tiles(tile('Handbook', '900,000 tokens'), tile('Pages one answer needs', 'about 2'), tile('Budget', 'under 1 cent an answer'))]),
      options: [
        { id: 'cache', label: 'The whole handbook, from the context cache', consequence: 'Billed at a tenth, plus storage by the hour, the 900,000 tokens still cost about 12 cents a question, and first words take 20 seconds.', sim: only([tiles(tile('Cost per answer', '12 cents', 'bad', 'under 1 cent'), tile('First words after', '20 s', 'bad'))]) },
        { id: 'rag', label: 'The 5 closest handbook chunks, found by embedding', consequence: 'The handbook is split into chunks, each stored as an embedding in a vector index. Each question pulls its 5 nearest: 2,500 tokens, 0.4 cents. The right page is among them 93 times in 100.', sim: only([tiles(tile('Cost per answer', '0.4 cents', 'good', 'under 1 cent'), tile('Right page sent', '93 in 100', 'good'))]) },
        { id: 'tune', label: 'No pages: a Gemini tuned on the handbook', consequence: 'Tuning teaches a style, not 2,000 pages of rules that change each month. 64 in 100 answers match the handbook.', sim: only([bill('Answers matching the handbook', '64 in 100', 'bad')]) },
      ],
      correct: 'rag', why: 'When the source is far bigger than one answer needs, retrieve: split it into chunks, store their embeddings in a vector index, send only the nearest few. Caching suits a start sent whole every time.' },
    { id: 'cost-stream', from: 'speed', report: 'At Tycho Play, the games studio, the helper writes answers of about 300 tokens, and players read them line by line. Nothing shows until the whole answer is done, 4.2 seconds after the question, and 1 player in 5 closes the chat first. You need the first words on screen within 1 second, without making the answers less useful.', plain: 'The product engineer noticed that players of Tycho Play\'s helper see nothing for 4.2 seconds, because an answer of about 300 tokens appears only once it is finished, and 1 player in 5 closes the chat first. Players rate the answers useful 88 times in 100.',
      ask: 'What should you do?',
      nudge: 'Look at when the first words appear, not only when the whole answer is done.',
      before: only([tiles(tile('First words after', '4.2 s', 'bad', 'under 1 s'), tile('Players who leave first', '1 in 5', 'bad'), tile('Rated useful', '88 in 100'))]),
      options: [
        { id: 'lite', label: 'Switch the helper to Flash Lite for speed', consequence: 'Whole answers arrive in 1.8 seconds, still after a blank wait, and they are thinner.', sim: only([tiles(tile('First words after', '1.8 s', 'bad', 'under 1 s'), tile('Rated useful', '71 in 100', 'bad', '88 or more'))]) },
        { id: 'stream', label: 'Stream the reply and show each chunk as it arrives', consequence: 'Same model, same answer. The first line shows after 0.6 seconds and the rest follows as it is written. 1 player in 30 leaves first.', sim: only([tiles(tile('First words after', '0.6 s', 'good', 'under 1 s'), tile('Rated useful', '88 in 100', 'good', '88 or more'))]) },
        { id: 'pt', label: 'Reserve Provisioned Throughput for the helper\'s peak hours', consequence: 'Capacity is reserved, not faster. First words still after 4.2 seconds, now at a fixed monthly fee.', sim: only([tiles(tile('First words after', '4.2 s', 'bad', 'under 1 s'))]) },
      ],
      correct: 'stream', why: 'When people read as text appears, the wait that matters is the first words. A streaming request returns the reply in chunks as it is written. A smaller model shortens the whole wait but costs quality; reserved capacity makes speed steady, not higher.' },
    { id: 'cost-two', from: 'cost', report: 'Tycho Market\'s assistant costs 4.0 cents an answer, and shoppers wait in the chat for each reply. From 8 pm, for about 40 minutes, 3% of requests are refused, and no rule limits where data is processed. You need answers under 3 cents and no refusals at 8 pm, with shoppers still answered live.', plain: 'The finance partner flagged 2 problems with Market\'s assistant. Each answer costs 4.0 cents against a 3 cent target, and from 8 pm for about 40 minutes 3% of requests are refused with a 429 RESOURCE_EXHAUSTED error, meaning the service has no spare capacity. The first box shows what one request sends, and the second shows the error log, where "residency rule: none" means no rule says where data must be processed.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Count the problems, then match each one to its cause: what repeats in every request, and when the refusals happen.',
      before: only([text('one request', [{ k: 'help pages', v: '30,000 tokens, the same every time' }, { k: 'question', v: '40 tokens' }, { k: 'reply', v: '180 tokens' }]),
        text('error log, 20:00', [{ v: '429 RESOURCE_EXHAUSTED x 540', tone: 'bad' }, { k: 'region', v: 'us-central1' }, { k: 'residency rule', v: 'none' }])]),
      options: [
        { id: 'batch', label: 'Send the questions as batch inference, at half price', consequence: 'Half price, 2.0 cents, with answers within hours to shoppers who left in seconds. Nothing is refused, because nothing is live.', sim: only([bill('Answer arrives', 'within 24 h', 'bad')]) },
        { id: 'global', label: 'Send every request to the global endpoint', consequence: 'Requests go to any region with room: 429s at 8 pm fall from 540 to 6. Each answer still costs 4.0 cents.', sim: only([tiles(tile('429s at 8 pm', '6', 'good'), tile('Cost per answer', '4.0 cents', 'bad', 'under 3 cents'))]) },
        { id: 'pt', label: 'Buy Provisioned Throughput sized for the 8 pm peak', consequence: 'Refusals stop. The fixed fee covers a 40 minute peak, and every request still sends 30,000 tokens: 4.4 cents an answer.', sim: only([tiles(tile('429s at 8 pm', '0', 'good'), tile('Cost per answer', '4.4 cents', 'bad', 'under 3 cents'))]) },
        { id: 'cache', label: 'Use context caching for the 30,000 tokens of help pages', consequence: 'The pages come from the cache at a tenth of the price: 0.6 cents an answer. The 8 pm refusals stay at 540.', sim: only([tiles(tile('Cost per answer', '0.6 cents', 'good', 'under 3 cents'), tile('429s at 8 pm', '540', 'bad'))]) },
      ],
      correct: 'cache', also: 'global', why: '2 problems with 2 levers. A long start that repeats is cached and billed at a tenth. Refusals at a short peak, with no residency rule, go to the global endpoint. Batch fits work nobody waits for; Provisioned Throughput fits a steady load, not 40 minutes.' },
    { id: 'cost-exam-disputes', exam: true, from: 'risk', report: 'At Tycho Bank, the cards business, the dispute assistant helps 1,500 agents while a customer is on the line. It runs at a steady 25 requests a second around the clock, each with a 2,000 token prompt, on Gemini Flash in us-central1. Last month 0.6 in 100 requests were refused with 429 errors in busy hours. Finance has approved a fixed monthly line for the assistant in next year\'s budget. You need every request answered without delay, and customer data must be processed in the US only.', plain: 'Tycho Bank\'s dispute assistant helps 1,500 agents while a customer waits on the line, so a slow or refused answer is felt at once. The terms say every request must be answered around the clock, and customer data may be processed in the US only.',
      ask: 'What should you do?',
      nudge: 'Look at what the terms promise, at where data may be processed and at what finance has approved.',
      before: only([text('service terms and data rules', [{ k: 'answers promised', v: 'every request, 24 hours a day' }, { k: 'customer data', v: 'processed in the US only' }, { k: 'agents', v: 'wait on the line for each reply' }]),
        curve('requests a second, 1 day', 'hour', 'requests', [{ name: 'disputes', pts: [25, 24, 25, 26, 25, 25, 24, 25] }], 'A flat 25 requests a second all day and night.')]),
      options: [
        { id: 'global', label: 'Send every request to the global endpoint instead of us-central1, to ride out the busy hours', consequence: 'Refusals fall to 0.05 in 100, but requests are served from any region with room, so customer data leaves the US.', sim: only([bill('Requests served outside the US', 'some', 'bad')]) },
        { id: 'usmulti', label: 'Send requests to the US multi region endpoint to spread the load across US regions', consequence: 'Data stays in the US and refusals fall to 0.1 in 100. It is still shared capacity with no rate reserved, so the promise of every request is not kept.', sim: only([bill('Refused', '0.1 in 100', 'bad', '0')]) },
        { id: 'retry', label: 'Retry each refused request with exponential backoff, on the same shared capacity', consequence: 'Most refused requests get through on a second or third try. Each retry adds seconds in the busy hours, while the agent and the customer wait on the line.', sim: only([bill('Wait on a retried reply', 'several seconds', 'bad')]) },
        { id: 'pt', label: 'Buy Provisioned Throughput for Gemini Flash, sized from 25 requests a second at 2,000 tokens', consequence: 'The rate is reserved in the US region for a fixed monthly fee, the line finance approved. No refusals in a month, and data stays in the US.', sim: only([tiles(tile('Refused', '0 in 100', 'good', '0'), tile('Requests outside the US', '0', 'good'))]) },
      ],
      correct: 'pt', why: 'A steady load, a promise of every request and a fixed budget line is what Provisioned Throughput sells, reserved in the location you choose. The global endpoint breaks the US rule; the US multi region endpoint keeps it but reserves nothing. Retrying keeps every request in the end, but makes the agent on the line wait. The 2,000 token prompt is what sizes the order, not a reason to pick it.' },
    { id: 'cost-exam-letters', exam: true, from: 'cost', report: 'At Tycho Care, the clinics, the research office wants a structured summary of each of its 120,000 discharge letters a quarter, for a study database researchers query the following month. Live calls to Gemini Flash in europe-west4 cost $2,400 a quarter, and researchers rate 92 in 100 summaries usable. Each request carries 600 tokens of instructions before the letter. The letters sit in a BigQuery table. You need the cost under $1,500 a quarter, with 90 in 100 summaries usable and letters processed in the EU only.', plain: 'Tycho Care\'s research office wants a structured summary of each of 120,000 discharge letters a quarter, the letters patients get when they leave hospital, for a study database. The research rules say letters may be processed in the EU only and at least 90 in 100 summaries must be usable, and the summaries are needed by the 1st of the next month.',
      ask: 'Which approach should you use?',
      nudge: 'Look at when the researchers need the summaries, at where the letters may be processed and at the quality floor.',
      before: only([text('research data rules', [{ k: 'letters', v: 'processed in the EU only' }, { k: 'summaries usable', v: '90 in 100 or more' }, { k: 'needed by', v: 'the 1st of the next month' }]),
        tiles(tile('Live calls, a quarter', '$2,400', 'bad', '$1,500 or less'), tile('Usable', '92 in 100'))]),
      options: [
        { id: 'lite', label: 'Make live calls to Gemini Flash Lite in europe-west4', consequence: '$900 a quarter, but researchers rate 71 in 100 summaries usable, under the 90 the rules ask.', sim: only([tiles(tile('A quarter', '$900', 'good', '$1,500 or less'), tile('Usable', '71 in 100', 'bad', '90 or more'))]) },
        { id: 'batch', label: 'Run batch inference from the BigQuery table, in europe-west4', consequence: 'Half the live price: $1,200 a quarter. Most jobs finish within a day, weeks before the study needs them, and the letters are processed in the EU.', sim: only([tiles(tile('A quarter', '$1,200', 'good', '$1,500 or less'), tile('Usable', '92 in 100', 'good', '90 or more'))]) },
        { id: 'cache', label: 'Use context caching on the 600 token instructions', consequence: 'A cache needs a prefix of a few thousand tokens, and the instructions are 600, so nothing is cached. The quarter still costs $2,400.', sim: only([bill('A quarter', '$2,400', 'bad', '$1,500 or less')]) },
        { id: 'global', label: 'Run a batch inference job through the global endpoint', consequence: 'The same half price, but the global endpoint serves from any region with room and does not meet the EU only rule.', sim: only([bill('Letters processed outside the EU', 'some', 'bad')]) },
      ],
      correct: 'batch', why: 'Nobody waits on these summaries, so batch inference halves the price with the same model and quality. Residency is kept by sending the job to a regional endpoint; the global one does not meet residency needs. A smaller model saves money and loses quality. Caching discounts only a repeated prefix of a few thousand tokens or more, and these instructions are shorter.' },
  ],
  clue: {
    question: 'What are we deciding? Which lever cuts the cost of each answer.',
    scenario: 'Each of [[count]] questions is sent with [[prefix]] first. Shoppers [[wait]] for every reply. Answers are [[right]]. The pages [[change]].',
    phrases: [
      { id: 'prefix', text: 'the same 30,000 tokens of help pages (a token is about 4 characters, so roughly 120,000 characters)', owner: 'cost', why: 'A long start that repeats can be stored once and read back at a tenth of the price.' },
      { id: 'wait', text: 'wait in the chat', owner: 'speed', why: 'Someone is waiting for each reply, so a batch that answers within hours is out.' },
      { id: 'count', text: '6,000', owner: null, why: 'Volume sets the size of the bill, not which lever cuts it. The same lever is cheaper per answer at any volume.' },
      { id: 'right', text: 'right 94 times in 100', owner: null, why: 'Quality is fine already, so nothing here calls for a bigger model. It does not pick a lever for the cost.' },
      { id: 'change', text: 'change monthly', owner: null, either: true, why: 'Read one way, it does not decide it: a stored copy is simply rebuilt when the pages change, once a month. Read the other way, it could count against storing the pages, but a monthly rebuild is tiny next to 6,000 questions a day.' },
    ],
    verdict: 'Context caching on the help pages: 0.6 cents an answer, still live.',
  },
  practice: {
    question: 'What are we deciding? Which lever cuts the cost of each card helper answer.',
    scenario: 'Tycho Bank, the cards business, runs a chat helper. Every question goes out with [[terms]] in front. Cardholders [[live]]. Bank gets [[count]], and answers are [[good]].',
    phrases: [
      { id: 'terms', text: 'the same 20,000 tokens of card terms (about 80,000 characters)', owner: 'cost', why: 'A long opening that repeats on every call can be stored once and read back at a tenth of the price.' },
      { id: 'live', text: 'read each reply as it arrives', owner: 'speed', why: 'Someone waits for every reply, so a batch that answers within hours is out.' },
      { id: 'count', text: '9,000 questions a day', owner: null, why: 'Volume sets the size of the bill, not which lever cuts it.' },
      { id: 'good', text: 'rated good 9 times in 10', owner: null, why: 'Quality is fine already, so nothing calls for a different model. It does not pick a lever for the cost.' },
    ],
    verdict: 'Context caching on the card terms: stored once and read back cheaply on every live answer.',
  },
};

// ---------- Launch: Market\'s returns model, from blank ----------

// Game prices: monthly, scaled for Tycho Market. Real prices depend on volume and region.
// Share of flags that are real, at the threshold that catches 72 in 100 returns, by model and features.
const REAL_AT_72: Record<string, number> = { 'logreg/transform': 31, 'logreg/raw': 24, 'logreg/ids': 12, 'trees/transform': 38, 'trees/raw': 33, 'trees/ids': 13, automl: 40 };
const CAUGHT_AT_HALF: Record<string, number> = { logreg: 34, trees: 41, automl: 44 };
/** Mirae's test set: 10,000 past orders kept out of training, 4 in 100 of them returned. */
const TEST_ORDERS = 10000, TEST_RETURNS = 400;

/** Caught in 100 and real flags in 100 for a design that flags orders. */
function flagRates(p: Picks): { caught: number; real: number } {
  const key = p.model === 'automl' ? 'automl' : `${p.model}/${p.feat}`;
  const r = REAL_AT_72[key] ?? 0;
  if (p.cut === 'half') return { caught: CAUGHT_AT_HALF[p.model!] ?? 34, real: Math.min(70, r * 2) };
  if (p.cut === 'low') return { caught: 95, real: 7 };
  if (p.cut === 'weights') return { caught: 83, real: r - 10 };
  return { caught: 72, real: r };
}

// Expected loss a month, from the brief's own figures: 1,600 returns a day at $11 each, and a $1 fit check message on every
// flag, which stops 33% of the real returns it reaches. Designs that catch the same returns differ only in wasted messages.
const RETURNS = 48000, RETURN_COST = 11, STOPS = 0.33;
const messages = (caught: number, real: number) => (real ? Math.round((RETURNS * caught) / real) : 0);
const returnsLoss = (caught: number, real: number, perMessage = 1) =>
  Math.round((RETURNS - STOPS * RETURNS * (caught / 100)) * RETURN_COST + perMessage * messages(caught, real));
const PAR_REAL = REAL_AT_72['trees/transform'];
const price = (k: string, id: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id)!.cost;
// Money hints: every figure comes from the option prices and the loss above, so a hint cannot drift from the bill.
const flagsTip = (real: number) => `Boosted trees with TRANSFORM make ${PAR_REAL} of every 100 flags real; this design makes ${real}. That is ${(messages(72, real) - messages(72, PAR_REAL)).toLocaleString('en-US')} more fit check messages a month, at $1 each.`;
const eachTip = () => `A query per order costs ${usd(price('score', 'each') - price('score', 'quarter'))} more than scoring every 15 minutes, and packing waits 2 hours either way.`;

const launch: LaunchSpec = {
  brief: 'Market takes 40,000 orders a day, and customers return about 4 in 100 of them, at $11 each. The warehouse packs each order 2 hours after it is placed. A $1 fit check before packing (a polite one, of course) stops 33% of the returns it reaches. 2 years of orders, with the answer, sit in BigQuery, and the shop writes each new order there as a raw row. The research scientist (Mirae) will judge the model on 10,000 test set orders.',
  checks: {
    job: 'Asked: flag each new order a customer is likely to return.',
    quality: 'At least 70 of every 100 returns caught on the test set, and at least 30 of every 100 flags real. Where did those numbers come from?',
    speed: 'The flag lands before the warehouse packs the order. 300 packers start at 6 am.',
    cost: 'Under $500 a month. A return costs Market $11; a $1 fit check stops 33% of the returns it reaches.',
  },
  budget: 500,
  oneOff: false,
  // Option order is fixed so the canvas does not jump, and set so no position is a winning habit.
  columns: [
    { key: 'model', title: 'What the model answers', options: [
      { id: 'linreg', name: 'Linear regression on returns per day, BigQuery ML', short: 'Linear regression', desc: 'Predicts how many orders are returned tomorrow.', cost: 30, managed: 1, care: 1 },
      { id: 'logreg', name: 'Logistic regression on returned, BigQuery ML', short: 'Logistic regression', desc: 'A chance of return for each order.', cost: 40, managed: 1, care: 2 },
      { id: 'kmeans', name: 'k-means on shoppers, BigQuery ML', short: 'k-means', desc: 'Groups shoppers who look alike.', cost: 25, managed: 1, care: 0 },
      { id: 'trees', name: 'Boosted tree classifier on returned, BigQuery ML', short: 'Boosted trees', desc: 'A chance of return for each order, from many small trees.', cost: 120, managed: 1, care: 2 },
      { id: 'automl', name: 'AutoML tabular classification on Agent Platform', short: 'AutoML', desc: 'Trains and tunes many models on the orders table for you.', cost: 900, managed: 3, care: 3 } ] },
    { key: 'feat', title: 'Features', options: [
      { id: 'query', name: 'Bands and scaling in the training query', short: 'Training query', desc: 'Price bands and scaled returns, written where the model is trained.', cost: 20, managed: 1, care: 1 },
      { id: 'transform', name: 'Bands and scaling in a TRANSFORM clause', short: 'TRANSFORM', desc: 'The same steps, saved with the model.', cost: 10, managed: 2, care: 3 },
      { id: 'ids', name: 'Every column, order and shopper IDs included', short: 'All columns', desc: 'Nothing left out; BigQuery ML preprocesses the rest.', cost: 0, managed: 1, care: 0 },
      { id: 'raw', name: 'Raw columns, IDs left out', short: 'Raw, no IDs', desc: 'BigQuery ML scales and encodes them itself.', cost: 0, managed: 2, care: 2 } ] },
    { key: 'cut', title: 'When the model says yes', options: [
      { id: 'half', name: 'The default threshold, 50%', short: 'Threshold 50%', desc: 'Flags only orders over a 50% chance of return: most flags are real, but it catches only about a third of returns.', cost: 0, managed: 2, care: 1 },
      { id: 'curve', name: 'Threshold read off ML.ROC_CURVE: the highest that catches 72 in 100', short: 'Threshold from the curve', desc: 'The highest threshold that still catches 72 in 100 returns on the test set, so as many flags as possible stay real.', cost: 0, managed: 1, care: 2 },
      { id: 'low', name: 'A 10% threshold: flag anything doubtful', short: 'Threshold 10%', desc: 'Catches almost every return, but flags so many orders that very few flags are real returns.', cost: 0, managed: 1, care: 3 },
      { id: 'weights', name: 'Class weights in training, threshold 50%', short: 'Class weights', desc: 'Returns count 24 times as much in training, so every score rises: more returns caught at 50%, and more flags that are wrong.', cost: 0, managed: 2, care: 2 } ] },
    { key: 'score', title: 'When new orders are scored', options: [
      { id: 'nightly', name: 'Scheduled scoring at 2 am', short: 'Nightly', desc: 'Every order of the day, once, at night.', cost: 15, managed: 2, care: 0 },
      { id: 'quarter', name: 'Scheduled scoring every 15 minutes', short: 'Every 15 minutes', desc: 'The orders that arrived since the last run.', cost: 60, managed: 2, care: 2 },
      { id: 'each', name: 'One prediction query per order, as it lands', short: 'Per order', desc: 'About 2 seconds after each order.', cost: 400, managed: 1, care: 3 },
      { id: 'weekly', name: 'Scheduled scoring each Monday', short: 'Weekly', desc: 'A score column for the week\'s report.', cost: 5, managed: 2, care: 0 } ] },
  ],
  unused(p: Picks) {
    if (p.model === 'automl') return ['feat'];
    if (p.model === 'linreg' || p.model === 'kmeans') return ['cut'];
    return [];
  },
  judge(p: Picks): Verdict {
    const off = new Set(launch.unused(p));
    const cost = (k: string) => (off.has(k) ? 0 : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0);
    const bill = launch.columns.reduce((s, c) => s + cost(c.key), 0);
    let job: Mark = { ok: true, why: 'Each new order gets a yes or no.' };
    if (p.model === 'linreg') job = { ok: false, why: 'It says 1,640 returns next week. It cannot say which orders.' };
    else if (p.model === 'kmeans') job = { ok: false, why: 'It puts shoppers into 3 groups. No order is flagged.' };
    else if (p.model !== 'automl' && p.feat === 'query') job = { ok: false, why: 'ML.PREDICT stops at 6:00: column price_band is not found in the input data. Raw orders never carried it.' };
    let quality: Mark;
    if (!job.ok) quality = { ok: false, why: 'No order is flagged, so no return is caught.' };
    else {
      const { caught, real } = flagRates(p);
      const ok = caught >= 70 && real >= 30;
      const ids = p.model !== 'automl' && p.feat === 'ids';
      quality = { ok, why: ok
        ? `Caught ${caught} of 100 returns on the test set; ${real} of every 100 flags real.`
        : ids ? `Caught ${caught} of 100, but only ${real} of 100 flags real. The model learned order numbers by heart.`
          : caught < 70 ? `Caught ${caught} of 100 returns. The rest ship unflagged.`
            : `Caught ${caught} of 100, but only ${real} of 100 flags real. The messages cost more than they save.` };
    }
    let speed: Mark;
    let lane = 'flags';
    if (!job.ok) { speed = { ok: false, why: 'No flag reaches the warehouse at all.' }; lane = 'none'; }
    else if (p.score === 'nightly') { speed = { ok: false, why: 'An order placed at 9 am is packed by 11. The 2 am run flags it after it ships.' }; lane = 'late'; }
    else if (p.score === 'weekly') { speed = { ok: false, why: 'Monday\'s scores arrive days after the parcels left.' }; lane = 'late'; }
    else speed = { ok: true, why: p.score === 'each' ? 'Each order is flagged 2 seconds after it lands, long before packing.' : 'Each order is flagged within 15 minutes, well before packing at 2 hours.' };
    const { caught, real } = job.ok ? flagRates(p) : { caught: 0, real: 0 };
    return { bill, marks: { job, quality, speed }, lane, loss: returnsLoss(caught, real) };
  },
  lossWhat: 'returns and fit check messages',
  // With no model nothing is flagged: every return ships, and no message is sent.
  baseline: { label: 'with no model', loss: returnsLoss(0, 0) },
  kicker: 'Model 1 of 6 · Tycho Market',
  twist: 'a model that always says no is 96% right',
  diagramLabel: "Tycho Market\'s returns model. Dashed parts are not built yet.",
  sim(p: Picks, v: Verdict | null): Sim {
    const off = new Set(launch.unused(p));
    const opt = (k: string) => (off.has(k) ? undefined : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]));
    const tone = (o: 'job' | 'quality' | 'speed'): Tone | undefined => (v ? (v.marks[o]?.ok ? 'good' : 'bad') : undefined);
    const m = opt('model'), f = opt('feat'), c = opt('cut'), s = opt('score');
    const nodes = [
      n('bq', 'Orders in BigQuery', '40,000 a day'),
      off.has('feat') ? n('feat', 'Features', 'AutoML builds its own', 'idle') : n('feat', f?.short ?? 'Features', f ? `$${f.cost.toLocaleString('en-US')} a month` : 'not built', tone('job'), !f),
      n('model', m?.short ?? 'Model', m ? `$${m.cost.toLocaleString('en-US')} a month` : 'not built', tone('job'), !m),
      off.has('cut') ? n('cut', 'No threshold', 'not a yes or no model', 'idle') : n('cut', c?.short ?? 'Threshold', c ? 'yes or no' : 'not built', tone('quality'), !c),
      n('score', s?.short ?? 'Scoring', s ? `$${s.cost.toLocaleString('en-US')} a month` : 'not built', tone('speed'), !s),
      n('wh', 'Warehouse', 'packs at 2 hours'),
    ];
    const flow = v ? 2 : 0;
    let art;
    if (v) {
      const r = v.marks.job?.ok ? flagRates(p) : null;
      art = [tiles(
        tile('Returns caught', r ? `${r.caught} in 100` : 'none', r ? (r.caught >= 70 ? 'good' : 'bad') : tone('quality'), '70 or more'),
        tile('Flags real', r ? `${r.real} in 100` : 'none', r ? (r.real >= 30 ? 'good' : 'bad') : tone('quality'), '30 or more'),
        tile('Bill', `$${v.bill.toLocaleString('en-US')} a month`, !works(v) ? 'idle' : v.bill <= launch.budget ? 'good' : 'bad', '$500 or less'))];
    }
    return {
      nodes,
      edges: [
        e('bq', 'feat', flow, tone('job') ?? 'idle'),
        e('feat', 'model', flow, tone('job') ?? 'idle'),
        e('model', 'cut', flow, tone('quality') ?? 'idle'),
        e('cut', 'score', flow, tone('quality') ?? 'idle'),
        e('score', 'wh', flow, tone('speed') ?? 'idle', 'flags'),
      ],
      log: v ? (v.marks.job?.ok && v.marks.speed?.ok ? 'Every new order is flagged before it is packed.' : 'Orders leave the warehouse unflagged.') : undefined,
      art,
    };
  },
  laneAxis: 'whether the warehouse gets a flag before packing',
  lanes: [
    { id: 'flags', label: 'Flagged before packing', test: v => v.lane === 'flags' },
    { id: 'late', label: 'Flagged after it ships', test: v => v.lane === 'late' },
    { id: 'none', label: 'No order flagged', test: v => v.lane === 'none' },
  ],
  outcome: v => (v.marks.job?.ok && v.marks.speed?.ok && v.marks.quality?.ok ? 'Returns are caught before packing, and the messages pay for themselves.' : 'Returns ship unflagged, or the messages cost more than they save.'),
  share: {
    headline: ['I launched a returns model', 'that flags orders before packing'],
    sub: ['4 orders in 100 are returned,', 'so 96% right meant nothing.'],
    parts: ['BigQuery ML', 'TRANSFORM clause', 'ML.ROC_CURVE'],
    post: 'I launched a returns model in a study game about machine learning: 40,000 orders a day, 4 in 100 returned, and the threshold set by what a miss and a false positive each cost.',
  },
  // ML.ROC_CURVE for the picked model, on the test set: the same caught and real rates the judge scores, as counts.
  curve: {
    column: 'cut',
    need: 'Pick what the model answers and its features first. Each trained model has its own ML.ROC_CURVE.',
    table(p: Picks) {
      if (!REAL_AT_72[p.model === 'automl' ? 'automl' : `${p.model}/${p.feat}`]) return null;
      const row = (cut: string, threshold: string) => {
        const { caught, real } = flagRates({ ...p, cut });
        const returns = (TEST_RETURNS * caught) / 100;
        return [threshold, returns, Math.round((returns * 100) / real)];
      };
      return table(`ML.ROC_CURVE, ${launch.columns[0].options.find(o => o.id === p.model)!.short}${p.model === 'automl' ? '' : ` with ${launch.columns[1].options.find(o => o.id === p.feat)!.short}`}`,
        ['threshold', 'returns caught', 'flagged'],
        [row('half', '50%'), row('curve', 'highest at 72 caught'), row('low', '10%'), row('weights', '50%, class weights')],
        { note: `${TEST_ORDERS.toLocaleString('en-US')} test set orders, ${TEST_RETURNS} of them returned. Flagged: orders flagged. Flags real = returns caught ÷ orders flagged. The class weights row is a different model: class weights retrain it.` });
    },
  },
  cheapHint(p) {
    const tips: string[] = [];
    const { caught, real } = flagRates(p);
    if (caught === 72 && real < PAR_REAL) tips.push(flagsTip(real));
    if (p.score === 'each') tips.push(eachTip());
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'lowcode-1': {
    by: 'job', title: 'Monday, 6 am',
    text: 'It works. CREATE MODEL ran for 4 minutes on 2 years of orders, and your model now runs in BigQuery, scoring every new order. Monday\'s first 40,000 orders each have a % chance of being returned.',
    sim: only([table('Monday\'s orders, scored', ['order ID', 'price', 'size', 'chance of return'], [['90001', '$129', 'S', '47%'], ['90002', '$22', 'M', '2%'], ['90003', '$64', 'L', '11%']], { pred: 3, rowTones: ['warn', null, null], note: 'Amber: likely to be returned, so worth a check before packing.' })]),
  },
  'lowcode-2': {
    by: 'quality', title: 'Tuesday packing',
    text: '3,716 of 40,000 orders flagged before packing; customers returned 1,152 of them. The messages stopped 384 returns: $4,224 saved for $3,716 in messages.',
    sim: only([grid('Tuesday, 40,000 orders, 1,600 returns', 'return', 'kept', [1152, 448, 2564, 35836], ['good', undefined, undefined, undefined]), tiles(tile('Saved', '$4,224', 'good'), tile('Messages', '$3,716'))]),
  },
  'lowcode-3': {
    by: 'ops', title: 'Wednesday, 06:00',
    text: '3,412 raw orders go into ML.PREDICT. The bands and scaling apply themselves, with training\'s cut points. No errors.',
    sim: only([text('scheduled query, 06:00', [{ v: 'ML.PREDICT(MODEL market.returns_v2, TABLE market.orders_today)' }, { k: 'rows in', v: '3,412' }, { k: 'rows scored', v: '3,412', tone: 'good' }, { k: 'errors', v: '0', tone: 'good' }])]),
  },
  'lowcode-4': {
    by: 'job', title: 'Thursday morning',
    text: '1,140 return photos sorted in an hour, 91 in 100 right on photos it never saw in training. Staff look only at the photos the model is unsure of.',
    sim: only([table('Thursday, 9 to 10 am', ['reason', 'photos'], [['fine to resell', 612], ['stain', 248], ['torn seam', 174], ['unsure, to staff', 106]], { rowTones: [null, null, null, 'warn'] })]),
  },
  'lowcode-5': {
    by: 'speed', title: 'Friday, 9 am',
    text: 'The assistant opens to 6,000 questions. 94 in 100 answers match the help pages, and the March return rule shows up the day it changed.',
    sim: only([text('grounded reply', [{ k: 'prompt', v: ASK }, { k: 'reply', v: '14 days, only if the seal is unbroken.', tone: 'good' }, { k: 'source', v: 'help page 12', tone: 'good' }]), bill('Answers matching the pages', '94 in 100', 'good')]),
  },
  'lowcode-6': {
    by: 'cost', title: 'The first full week',
    text: '42,000 answers. The help pages come from the cache at a tenth of the price: 0.6 cents an answer, first words in 1.1 seconds.',
    sim: only([tiles(tile('Cost per answer', '0.6 cents', 'good', 'under 3 cents'), tile('First words after', '1.1 s', 'good'), tile('Week\'s bill', '$252'))]),
  },
};

const levels: Level[] = [
  { id: 'lowcode-1', title: 'Which orders are returned', hook: 'Tycho Market, the online shop, pays $11 for every order a customer returns. They want to know which orders are likely to be returned, before the warehouse packs them. Build the first model that predicts this.', hookBy: 'job', brief: 'Welcome to Kepler, Tycho\'s new machine learning team, with 13 weeks to put 6 models live across Tycho\'s shop, delivery service, clinics, bank and games studio. First stop is Tycho Market, the online shop, where every returned order costs $11, and today you decide what kind of model its question needs.', symptom: 'A question that is not yet a model', idea: modelType, peak: peaks['lowcode-1'], skip: ['clue'],
    reflect: 'Why was classification the right kind of model for Market\'s question? One line, in your own words.',
    proof: 'On 10,000 past orders it never saw in training, the orders it gave a 50% chance or more were returned 61 times in 100. The rest were returned 3 times in 100.',
    after: { by: 'job', text: 'Asked: which orders are returned. Each new order now has a % chance of being returned, before the warehouse packs it.' } },
  { id: 'lowcode-2', title: 'Right 96% of the time', hook: 'Your returns model is right 96% of the time. Yet it missed 264 of the 400 orders customers returned. How can both be true?', hookBy: 'quality', brief: 'Last time you built Tycho Market\'s first model, and the research scientist (Mirae) tried it on 10,000 past orders kept out of training (engineers call them the test set, or the holdout): it was right 96% of the time, yet it missed 264 of the 400 orders customers returned. Today you work out how a model can score so well and still miss so much.', symptom: '96% right, most returns missed', idea: threshold, peak: peaks['lowcode-2'],
    reflect: 'The model was right 96% of the time. Why was that not good enough for Market? One line, in your own words.',
    proof: 'On the 10,000 test set orders, the 25% threshold caught 288 of 400 returns, and 31 in 100 messages reached a real return, above the 27 in 100 it needs to pay for itself: a message to a real return saves about $3.63 ($11 for the return, stopped 33% of the time), so $1 per message pays once more than 27 in 100 reach a real return. The same check works for any flag, with any costs: work out what the flags save on the real ones and what they cost on the rest. If they cost more than they save, raise the threshold; if they save more, lowering it can catch more.',
    after: { by: 'quality', text: '72 in 100 caught at a 25% threshold, and 31 in 100 messages reach a real return. Same test set orders. Would 27% be better? One more run.' } },
  { id: 'lowcode-3', title: 'Missing at 6', hook: 'ml.predict market.returns 06:00: Column price_band is not found in the input data. 3,400 orders unscored.', hookBy: 'ops', brief: 'Last time you set the threshold, and the returns model went live, scored every morning at 6 by a scheduled query, a saved query that runs on a timer. This morning it sent nothing back, so today you find out why and make sure it cannot happen again.', hookPlain: 'At 6 this morning the returns model gave no return chance to 3,400 orders, so the warehouse packed them unchecked. The model expected a column called price_band, which sorts each order into a price range, and the table of today\'s orders did not have one. "ml.predict" is the step that asks a model for its scores, and "unscored" means an order got none.', symptom: 'Orders unscored since 6 am', idea: transform, peak: peaks['lowcode-3'],
    reflect: 'Why did moving the bands and scaling into the TRANSFORM clause fix the 6 am failure? One line, in your own words.',
    proof: 'At 6 am, 3,412 raw orders went into ML.PREDICT and all 3,412 were scored, with the price bands cut at training\'s own points.',
    after: { by: 'ops', text: 'ml.predict market.returns_v2 06:00: 3,412 rows in, 3,412 scored. Bands from TRANSFORM.' } },
  { id: 'lowcode-4', title: 'Torn seam or wrong size', hook: 'Asked: sort the photos of returned items, so refunds go out in a day, not a week.', hookBy: 'job', brief: 'Last time you fixed the 6 am scoring, so the returns model scores every order each morning. Today Tycho Market has a new problem: staff sort 8,000 return photos a week by hand into Market\'s own reasons, such as a torn seam, and you pick what sorts them so refunds go out in a day. An API is a service your code calls for an answer.', symptom: '8,000 return photos a week, sorted by hand', idea: automlOrApi, peak: peaks['lowcode-4'], skip: ['incident'],
    reflect: 'Why was AutoML the right tool for Market\'s photos, rather than a ready made vision API? One line, in your own words.',
    proof: 'On test set photos it never trained on, the model sorted 91 in 100 into the right reason, and staff only look at the ones it is unsure of.',
    after: { by: 'job', text: 'Asked: sort return photos. 8,000 a week now sort into Market\'s own 4 reasons; refunds go out the next day.' } },
  { id: 'lowcode-5', title: 'The assistant', hook: 'Market\'s support chat gets 6,000 questions a day. I told them an assistant answers by Friday. That is 4 days.', hookBy: 'speed', brief: 'Last time the return photos got sorted into Tycho Market\'s own 4 reasons, and refunds now go out the next day. Today you build the support chat assistant that the product engineer (Tobi) promised for Friday, 4 days away, and it has to get Market\'s return rules right.', symptom: 'An assistant that invents return rules', idea: pickGemini, peak: peaks['lowcode-5'],
    reflect: 'Why was grounding on the help pages the right call here, rather than tuning the model? One line, in your own words.',
    proof: 'On its first day, 94 in 100 answers matched the help pages, and the March return rule showed up the day it changed.',
    after: { by: 'speed', text: 'The assistant answers 6,000 questions a day from Market\'s own pages. Live Friday. Play wants one by the end of the month; I said yes.' } },
  { id: 'lowcode-6', title: '4 cents an answer', hook: '4 cents an answer. Each chat it handles saves Market 3 cents of support time.', hookBy: 'cost', brief: 'Last time the assistant went live, answering 6,000 questions a day from Tycho Market\'s own help pages, but the finance partner (Oskar) has read the first bill: 4 cents an answer, against 3 cents of support time saved. Today you make every answer cost less than it saves, without changing the answers.', symptom: 'Each answer costs more than it saves', idea: geminiCost, peak: peaks['lowcode-6'],
    reflect: 'Why did caching the help pages cut the cost of each answer without changing the answers? One line, in your own words.',
    proof: 'In the first full week, 42,000 answers cost 0.6 cents each, under the 3 cents each one saves Market, with first words in 1.1 seconds.',
    after: { by: 'cost', text: '0.6 cents an answer; each one saves Market 3 cents. The assistant pays for itself now.' } },
];

// ---------- Change orders: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'fastpack', by: 'speed', text: 'Market\'s new warehouse packs each order 5 minutes after it is placed.',
    dropTips: [eachTip()],
    brief: [['The warehouse packs each order 2 hours after it is placed.', 'The new warehouse packs each order 5 minutes after it is placed.']],
    checks: { speed: 'The flag lands before the order is packed, 5 minutes after it is placed. 300 packers, no waiting.' },
    judge(p, v) {
      if (!v.marks.speed?.ok) return v;
      if (p.score === 'quarter') return { ...v, marks: { ...v.marks, speed: { ok: false, why: 'A run every 15 minutes: 2 orders in 3 are packed before their run.' } }, lane: 'late' };
      return { ...v, marks: { ...v.marks, speed: { ok: true, why: 'Each order is flagged 2 seconds after it lands, minutes before packing.' } } };
    } },
  { id: 'email', by: 'cost', text: 'Market moves fit checks to an automatic email. Each one now costs nothing, and still stops 33% of the returns it reaches.',
    dropTips: [flagsTip(REAL_AT_72['logreg/transform']), flagsTip(REAL_AT_72['trees/raw'])],
    lossWhat: 'returns',
    still: 'Free emails remove the cost, not Mirae\'s 30 in 100 rule.',
    brief: [['A $1 fit check before packing (a polite one, of course) stops 33% of the returns it reaches.', 'A free fit check email before packing (a polite one, of course) stops 33% of the returns it reaches.']],
    checks: {
      quality: 'At least 70 of every 100 returns caught on the test set, and at least 30 of every 100 flags real: shoppers stop reading a sender who is mostly wrong. Measured on which orders?',
      cost: 'Under $500 a month. A return costs Market $11; a free fit check email stops 33% of the returns it reaches.',
    },
    judge(p, v) {
      if (!v.marks.job?.ok) return v;
      const { caught, real } = flagRates(p);
      return { ...v, loss: returnsLoss(caught, real, 0) };
    } },
];

// ---------- Tycho Market\'s systems, one diagram per lane ----------

function cloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const [l1, l2, l3, l4, l5, l6] = [1, 2, 3, 4, 5, 6].map(i => has(`lowcode-${i}`));
  const at = (ok: boolean): Tone | undefined => (ok ? 'good' : undefined);
  const returnsModel: Sim = {
    nodes: [
      n('bq', l1 ? 'Orders in BigQuery' : 'Orders table', '40,000 a day'),
      n('tf', l3 ? 'TRANSFORM' : 'Feature steps', l3 ? 'bands and scaling' : 'not built', at(l3), !l3),
      n('m', 'Returns model', l1 ? 'BigQuery ML, classification' : 'not built', at(l1), !l1),
      n('cut', l2 ? 'Threshold' : 'Flag line', l2 ? '25%, from ML.ROC_CURVE' : 'not built', at(l2), !l2),
      n('wh', 'Warehouse', 'flags before packing'),
    ],
    edges: [
      e('bq', 'tf', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
      e('tf', 'm', l1 && l3 ? 2 : 0, l1 && l3 ? 'good' : 'idle'),
      e('m', 'cut', l1 && l2 ? 2 : 0, l1 && l2 ? 'good' : 'idle'),
      e('cut', 'wh', l2 ? 2 : 0, l2 ? 'good' : 'idle', 'flags'),
    ],
  };
  const support: Sim = {
    nodes: [
      n('photos', 'Return photos', '8,000 a week'),
      n('automl', l4 ? 'AutoML image model' : 'Photo model', l4 ? 'Market\'s 4 reasons' : 'not built', at(l4), !l4),
      n('chat', 'Support chat', '6,000 questions a day'),
      n('gem', l5 ? 'Gemini Flash' : 'Chat model', l5 ? 'grounded on 40 pages' : 'not built', at(l5), !l5),
      n('cache', l6 ? 'Context cache' : 'Cost saver', l6 ? 'help pages, a tenth the price' : 'not built', at(l6), !l6),
    ],
    edges: [
      e('photos', 'automl', l4 ? 2 : 0, l4 ? 'good' : 'idle'),
      e('chat', 'gem', l5 ? 2 : 0, l5 ? 'good' : 'idle'),
      e('cache', 'gem', l5 && l6 ? 2 : 0, l5 && l6 ? 'good' : 'idle', 'help pages'),
    ],
  };
  return [{ title: 'Market returns model', sim: returnsModel }, { title: 'Market support and returns desk', sim: support }];
}

export const lowcode: Unit = {
  id: 'lowcode',
  number: 1,
  title: 'First models',
  subtitle: 'low code AI',
  section: 'Section 1',
  course: 'Professional Machine Learning Engineer',
  levels,
  launch,
  changes,
  launchLine: 'A return costs Market $11. A message that stops one costs $1. The model may cost $500 a month. Build it.',
  launchBy: 'cost',
  cloud,
};
