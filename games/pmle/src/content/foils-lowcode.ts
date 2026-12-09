// Tempting wrong versions of each level's idea, for the match step. Each one is the honest case for another option,
// the way a learner might really reason: same decision, about the same length as the idea, never a word swap.
export const foilsLowcode: Record<string, { text: string; why: string }[]> = {
  'lowcode-1': [
    { text: 'The data you have picks the model. 2 years of dated orders is a history over time, so forecast it: returns per day tell the warehouse how many to expect, and the risky orders are the ones that land on the busiest return days.',
      why: 'A forecast predicts a total for each day, not an answer for each order, so it cannot say which order to check before packing.' },
    { text: 'To find risky rows, group them first. Clustering sorts orders into look alike groups with no answer column needed, and the groups with the most returns show which orders to check, so nobody has to decide in advance what counts as a return.',
      why: 'Clustering ignores the answer column Market already has. A group is not a yes or no for each new order; a model that learns from past returns gives one.' },
  ],
  'lowcode-2': [
    { text: 'When the thing you look for is rare, the model has too few examples to learn it, so retrain with class weights that make each return count for more while it learns. Then the usual 50% threshold catches more returns, with no threshold to pick by hand.',
      why: 'Class weights change training, but nobody weighed what a missed return costs against a $1 message. Picking the threshold from recall, precision and those costs is the step that meets 70 in 100 and pays for itself.' },
    { text: 'When each flag costs money, raise the threshold until nearly every flag is a real return. Precision is what Market pays for, so a high threshold makes every message worth sending, and the returns it lets through cost nothing extra.',
      why: 'Each missed return costs $11, and Market wants 70 in 100 caught. A higher threshold misses even more of them.' },
  ],
  'lowcode-3': [
    { text: 'Write the feature steps once in a view, and point both training and the 6 am scoring at it. One shared query means the bands and the scaling are worked out the same way every morning, from whatever orders the view reads that day.',
      why: "A view works the edges and the average out again from the rows it reads, so today's orders get today's edges, not training's. TRANSFORM keeps training's exact numbers inside the model." },
    { text: 'Computed columns are what broke scoring, so train on raw columns only. Price and past returns go in as the shop records them, ML.PREDICT never looks for a missing column again, and the model learns the bands for itself.',
      why: 'Raw columns stop the error, but the bands and the scaling were there because they helped the model. TRANSFORM keeps them and still runs on raw orders.' },
  ],
  'lowcode-4': [
    { text: "Use a prebuilt API when the photos show ordinary things (shirts, shoes, stains) that Google's model already knows well. Train your own model only when Google has never seen the objects at all, such as a part only your own factory makes.",
      why: "The Vision API can say shirt, but not Market's own reasons, like torn seam or fine to resell. Only Market's sorted photos can teach those." },
    { text: 'Use custom training whenever the labels are your own, since only your own model code can learn categories Google never trained on. AutoML suits standard categories, and a prebuilt API suits a quick demo.',
      why: 'AutoML is made for exactly this: your own labels, learned from your labeled examples, with no model code. And nobody at Market writes model code.' },
  ],
  'lowcode-5': [
    { text: 'When a model must know your own rules, teach them to it: tune Gemini on past chats that answer with your rules, so the rules live inside the model. Grounding only helps when the facts are public and the model has seen them before.',
      why: 'Tuning freezes the rules as they were in the old chats, and the help pages change every month. Grounding reads the current pages each time it answers.' },
    { text: 'When a model invents facts, move up to a larger model and tell it plainly to use only your real rules. Gemini Pro follows instructions more closely than Flash, so it stops inventing, and nothing extra has to be built.',
      why: 'No instruction gives a model rules it was never shown. Pro would still guess at Market\'s rules; grounding hands it the 40 pages.' },
  ],
  'lowcode-6': [
    { text: 'Gemini bills by the token, so send the questions as one batch job at half the price. Waiting a few hours for each answer is fine when every answer costs less, and the help pages ride along with each request as before.',
      why: 'Shoppers wait in the chat for an answer in seconds, so answers within hours do not fit. The 30,000 tokens repeated on every call are what the cache cuts.' },
    { text: 'Gemini bills by the token, so buy Provisioned Throughput: a fixed monthly fee for a set rate, which comes out cheaper per token than paying as you go once traffic is steady, with no change to the prompt.',
      why: 'Provisioned Throughput reserves capacity; it does not make the 30,000 repeated tokens cheaper. Caching bills them at a tenth of the price.' },
  ],
};
