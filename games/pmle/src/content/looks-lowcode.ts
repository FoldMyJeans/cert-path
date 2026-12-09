import type { Look } from '../engine/types';

// Picture it: each tool or idea on the table in a level, drawn as what goes in and what comes out.
// Neutral by rule: a look never says which option is right.
export const looksLowcode: Record<string, Look[]> = {
  'lowcode-1': [
    { name: 'BigQuery', icon: 'server', gives: { icon: 'code', text: 'A question in SQL: returns per category last year?' }, gets: { icon: 'table', text: 'The answer as a table, in seconds, even over billions of rows' },
      like: 'a spreadsheet the size of a warehouse. You ask it in one sentence of SQL, and Google runs the machines.' },
    { name: 'BigQuery ML', icon: 'sparkle', gives: { icon: 'table', text: 'Past orders with the answer filled in, plus one CREATE MODEL statement' }, gets: { icon: 'brain', text: 'A model, kept in BigQuery, that fills in the answer for new orders' },
      like: 'teaching the spreadsheet a new column. Show it past rows with the answer, and it fills in the answer for new rows.' },
    { name: 'Classification', icon: 'split', gives: { icon: 'cart', text: 'One order: price, size, category' }, gets: { icon: 'check', text: 'Yes or no, with a % chance' },
      like: 'a mail sorter for rows: each one drops into one slot or the other.' },
    { name: 'Forecast', icon: 'chart', gives: { icon: 'chart', text: 'A number over time: returns per day so far' }, gets: { icon: 'chart', text: 'The same number for the days ahead' },
      like: 'a weather forecast for one number, built from its own past.' },
    { name: 'Clustering', icon: 'people', gives: { icon: 'table', text: 'Rows with no answer column' }, gets: { icon: 'people', text: 'Groups of rows that look alike' },
      like: 'sorting a pile of socks into look alike piles, with nobody telling you the pairs.' },
  ],
  'lowcode-2': [
    { name: 'Cutoff', icon: 'dial', gives: { icon: 'number', text: "Each order's % chance of a return" }, gets: { icon: 'bell', text: 'Flag or no flag' },
      like: "a smoke alarm's sensitivity. Turn it up and it catches every fire, and your toast too." },
    { name: 'ML.ROC_CURVE', icon: 'chart', gives: { icon: 'table', text: 'The model and orders it never saw in training' }, gets: { icon: 'list', text: 'For every cutoff: returns caught, and flags that were real' },
      like: 'testing the alarm at every setting and writing down what each one catches.' },
    { name: 'Class weights', icon: 'coin', gives: { icon: 'table', text: 'Training rows, with returns marked as worth more' }, gets: { icon: 'brain', text: 'A retrained model that leans toward the rare returns' },
      like: 'telling a student the rare questions on the test are worth 10 points each.' },
  ],
  'lowcode-3': [
    { name: 'ML.PREDICT', icon: 'brain', gives: { icon: 'table', text: "Today's orders, as the shop records them" }, gets: { icon: 'number', text: 'Each order with its % chance of a return' },
      like: 'handing a stack of forms to an expert who stamps a score on each one.' },
    { name: 'TRANSFORM clause', icon: 'gears', gives: { icon: 'cart', text: 'A raw order: price $34' }, gets: { icon: 'tag', text: 'Price band $20 to $50, cut at the edges set in training' },
      like: 'a recipe card stapled to the model, so every new order is prepped exactly the way the training orders were.' },
    { name: 'A view', icon: 'eye', gives: { icon: 'code', text: 'A saved query' }, gets: { icon: 'table', text: 'A table anyone can read, rebuilt by the query each time' },
      like: 'a saved filter. Nothing is stored, the query just runs again whenever someone looks.' },
  ],
  'lowcode-4': [
    { name: 'Agent Platform', icon: 'cloud', gives: { icon: 'stack', text: 'Your data and your goal' }, gets: { icon: 'brain', text: 'Models trained, stored, put live and watched, in one place' },
      like: "the workshop where Kepler builds and runs its models. It used to be called Vertex AI." },
    { name: 'Prebuilt API (Vision API)', icon: 'eye', gives: { icon: 'photo', text: 'Any photo' }, gets: { icon: 'tag', text: 'General labels anyone would use: shirt, blue, text "SALE"' },
      like: 'a suit off the rack. Ready now, made for everyone, not cut for you.' },
    { name: 'AutoML', icon: 'sparkle', gives: { icon: 'photo', text: 'Your photos, each sorted into your own reasons' }, gets: { icon: 'brain', text: 'Your own model that tells your reasons apart' },
      like: 'a tailor. You hand over your measurements and get a suit cut to fit, without sewing a stitch.' },
    { name: 'Custom training', icon: 'code', gives: { icon: 'code', text: 'Model code you write, plus the photos' }, gets: { icon: 'brain', text: 'Exactly the model you wrote' },
      like: 'sewing the suit yourself. Any design you want, and every stitch is yours to get right.' },
  ],
  'lowcode-5': [
    { name: 'Gemini', icon: 'sparkle', gives: { icon: 'chat', text: 'A prompt: instructions and a question' }, gets: { icon: 'doc', text: 'A written answer' },
      like: 'a fast, well read new hire who answers anything, and now and then states a rule that does not exist.' },
    { name: 'Grounding', icon: 'book', gives: { icon: 'doc', text: 'The question, plus your own pages' }, gets: { icon: 'chat', text: 'An answer drawn from those pages' },
      like: "an open book exam. The model looks up today's rules before it answers." },
    { name: 'Supervised tuning', icon: 'gears', gives: { icon: 'list', text: 'Hundreds of pairs: a prompt and the answer you want' }, gets: { icon: 'sparkle', text: 'A Gemini that answers more like those pairs' },
      like: 'coaching the new hire on past chats. They pick up the habits, and what they learned stays as it was that day.' },
    { name: 'Model Garden', icon: 'list', gives: { icon: 'search', text: 'What you need: speed, price, size' }, gets: { icon: 'brain', text: 'A model to start from: Gemini, open or partner' },
      like: 'a catalog of ready models, side by side.' },
  ],
  'lowcode-6': [
    { name: 'Tokens', icon: 'coin', gives: { icon: 'doc', text: 'Text sent and text written' }, gets: { icon: 'number', text: 'Pieces of about 4 characters, each one billed' },
      like: 'a taxi meter that ticks for every 4 letters going in and coming out.' },
    { name: 'Context caching', icon: 'stack', gives: { icon: 'doc', text: 'The same long opening, on every call' }, gets: { icon: 'coin', text: 'That opening read from the cache, at a tenth of the price' },
      like: "a regular's usual order. The barista already has it ready, so it costs less." },
    { name: 'Batch inference', icon: 'copies', gives: { icon: 'list', text: 'A big pile of requests, sent as one job' }, gets: { icon: 'clock', text: 'All the answers within hours, at half price' },
      like: 'next day laundry service. Cheaper, but nobody waits at the counter for it.' },
    { name: 'Provisioned Throughput', icon: 'gauge', gives: { icon: 'coin', text: 'A fixed monthly fee' }, gets: { icon: 'server', text: 'Capacity kept for you, used or not' },
      like: 'a gym membership. The same price whether you go once or every day.' },
  ],
};
