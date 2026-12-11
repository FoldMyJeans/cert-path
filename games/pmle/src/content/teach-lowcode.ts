import type { Teach } from '../engine/types';
import { t } from './teach-kit';

// Unit 1: terms an incident is the first to need. See teach.ts.
export const teachLowcode: Record<string, Teach[]> = {
  'model-type-coats': [
    t('ARIMA_PLUS', 'chart', 'a weather forecast for one number, built from its own past.'),
    t('Linear regression', 'number', 'a price list: each column adds a fixed amount to the total.'),
    t('Boosted tree', 'tree', 'a row of tutors, each one fixing the mistakes of the one before.'),
    t('Decision trees', 'tree', 'a game of 20 questions that ends in an answer.'),
  ],
  'model-type-groups': [t('k-means', 'people', 'sorting socks into a set number of look alike piles.')],
  'model-type-price': [t('F1', 'number', 'one grade that is high only when recall and precision are both high.')],
  'model-type-logins': [t('CREATE MODEL', 'code', 'an order form for a model: you name the kind and the answer column, and BigQuery trains it.')],
  'model-type-reasons': [t('Logistic regression', 'number', 'a scale that weighs each column and tips toward yes or no.')],
  'model-type-exam-stay': [
    t('BigQuery ML', 'sparkle', 'teaching the spreadsheet a new column from past rows.'),
    t('Agent Platform', 'cloud', 'the workshop where models are trained, kept and put live.'),
    t('Endpoint', 'server', 'a shop counter: requests come in, answers go out.'),
    t('Gemini, and its prompt', 'chat', 'a well read new hire, and the note you hand them.'),
  ],
  'model-type-exam-picks': [
    t('Matrix factorization', 'table', 'a shop that guesses what you will like from what people like you bought.'),
    t('FEEDBACK_TYPE', 'tag', 'a setting that says whether you have star ratings, or only clicks and buys.'),
    t('ML.RECOMMEND', 'list', 'asking the shop assistant for a few picks for one customer.'),
  ],
  'threshold-block': [t('False positive', 'bell', 'a smoke alarm going off for toast.')],
  'threshold-refill': [t('PR AUC', 'chart', 'one grade for how an alarm trades catches against false alarms (false positives), over every setting.')],
  'threshold-prauc': [t('ROC AUC', 'chart', 'a grade that also gives credit for staying quiet on the many normal days.')],
  'threshold-cheats': [
    t('ML.EVALUATE', 'check', 'a report card for a model, on rows it has not seen.'),
    t('AUTO_CLASS_WEIGHTS', 'coin', 'a setting that makes each rare row count for more, by how rare it is.'),
  ],
  'threshold-trainrows': [t('ML.ROC_CURVE', 'chart', 'testing the alarm at every setting and writing down what each one catches.')],
  'threshold-automl': [
    t('AutoML', 'sparkle', 'a tailor: hand over examples, get a model cut to fit.'),
    t('AUC, and AUC PR', 'chart', 'grades for how well a model ranks the yes rows above the no rows.'),
    t('Loss', 'number', 'the size of the mistakes a model works to shrink while it trains.'),
  ],
  'metric-mae': [
    t('MAE', 'number', 'how many minutes late the trains were, on average.'),
    t('RMSE', 'number', 'a teacher who takes off extra marks for big mistakes.'),
    t('MAPE', 'number', 'saying a train was 10% late, not 5 minutes late.'),
  ],
  'metric-exam-tolls': [
    t('RMSE', 'number', 'a teacher who takes off extra marks for big mistakes.'),
    t('MAE', 'number', 'how many minutes late the trains were, on average.'),
    t('MAPE', 'number', 'saying a train was 10% late, not 5 minutes late.'),
    t('RMSLE', 'number', 'RMSE on the log of each value: a miss counts by how many times too big or small it was. Zeros are fine.'),
  ],
  'threshold-exam-ulcer': [
    t('ML.PREDICT', 'brain', 'handing forms to an expert who stamps a score on each one.'),
    t('BOOSTED_TREE_CLASSIFIER', 'tree', 'the name on the order form for boosted trees that answer yes or no.'),
  ],
  'transform-id': [t('Feature importance', 'list', 'a list of which ingredients gave the dish its taste.')],
  'transform-cross': [t('Feature cross (ML.FEATURE_CROSS)', 'split', 'a column for each pair, such as jackets in size S, rather than jacket and S apart.')],
  'transform-exam-bands': [
    t('Bucketize', 'tag', 'sorting ages into bands: 20s, 30s, 40s.'),
    t('Drift', 'chart', 'a river slowly moving its banks: what comes in today is not what came in last year.'),
  ],
  'transform-exam-visits': [t('Feature Store', 'book', 'a pharmacy counter that hands over the same customer file to everyone who asks, in a second.')],
  'transform-two': [t('Bucketized', 'tag', 'cut into bands, as ages are cut into 20s and 30s.')],
  'transform-exam-sellers': [
    t('Z scores', 'number', 'saying someone is 2 steps taller than average, rather than 190 cm.'),
    t('PCA', 'stack', 'repacking 10 bags into 3 that still hold nearly everything.'),
    t('PCA_EXPLAINED_VARIANCE_RATIO', 'gauge', 'the share of the old bags\' contents the new ones still hold.'),
  ],
  'automl-forms': [
    t('Document AI', 'doc', 'a clerk who reads paper forms and types up what they say.'),
    t('Form Parser', 'list', 'that clerk\'s habit of copying each printed label with the answer written beside it.'),
  ],
  'automl-reviews': [
    t('Cloud Translation', 'chat', 'a translator on call for any language.'),
    t('Natural Language API', 'search', 'a reader who tells you what a text is about and how it feels.'),
  ],
  'automl-transfer': [
    t('Pretrained', 'brain', 'a chef who already trained in another kitchen.'),
    t('Transfer learning', 'arrows', 'hiring that chef and teaching only your own menu.'),
    t('Layers', 'stack', 'the stations on a kitchen line, each adding to the dish.'),
    t('Weights', 'dial', 'the settings a model learned, one dial for each connection.'),
    t('Epochs', 'clock', 'passes through the whole textbook.'),
  ],
  'api-sentiment': [
    t('Entity sentiment', 'search', 'a reviewer who scores each dish, not only the meal.'),
    t('PyTorch', 'code', 'a popular toolkit for writing your own model code in Python.'),
  ],
  'api-speech': [
    t('Cloud Storage', 'box', 'a warehouse for files, with no shelves to manage.'),
    t('Speech-to-Text', 'chat', 'a typist who listens to recordings.'),
    t('Chirp 3', 'sparkle', 'the newest, best trained typist on that team.'),
    t('Streaming', 'flow', 'live captions on TV, word by word as it is said.'),
    t('Batch recognition', 'stack', 'leaving a pile of tapes for the typist to finish by morning.'),
  ],
  'api-invoice': [t('Invoice Parser', 'doc', 'a clerk who only reads invoices, and knows where every total sits.')],
  'api-glossary': [t('Glossary', 'book', 'a list you give a translator: these brand names stay as they are.')],
  'gemini-partner': [t('GPUs', 'chip', 'a kitchen of many small burners, all cooking at once.')],
  'gemini-bq-eval': [
    t('ROUGE', 'number', 'counting the words an essay shares with the model answer.'),
    t('BLEU', 'number', 'the same word count check, first made for translations.'),
  ],
  'gemini-pro': [t('Flash Lite', 'sparkle', 'the smallest, cheapest Gemini: a quick note taker.')],
  'gemini-search': [t('RAG, retrieval augmented generation', 'book', 'an open book exam: look up the pages first, then answer from them.')],
  'gemini-tools': [t('Function calling', 'gears', 'a waiter who writes your order on a ticket for the kitchen, rather than cooking it.')],
  'gemini-agent': [
    t('Agent', 'person', 'an assistant who plans the steps and uses tools to finish a job.'),
    t('ADK', 'code', 'a kit of parts for building an agent in code.'),
    t('Agent Runtime', 'cloud', 'a serviced office where the agent works, with Google doing the upkeep.'),
    t('GKE', 'server', 'renting a building of machines that you run yourself.'),
  ],
  'gemini-chunks': [
    t('RAG Engine', 'book', 'a librarian who keeps your pages cut into passages and fetches the best ones.'),
    t('Chunks', 'list', 'pages cut into short passages, like index cards.'),
    t('Tokens', 'coin', 'a taxi meter that ticks for every 4 letters.'),
    t('Embedding', 'number', 'a spot on a map for each passage, so passages about the same thing sit close.'),
  ],
  'gemini-exam-incidents': [t('LoRA', 'gears', 'a clip on lens: a small add on trained on top, while the camera stays as it was.')],
  'cost-chunks': [t('Vector index', 'search', 'a map of every passage, so the ones closest to a question are found fast.')],
};
