// One plain line per term. Shown when a player taps an underlined word.
// Keys are matched case-insensitively, longest first, whole words only.
export const glossary: Record<string, string> = {
  'Pub/Sub': 'Google\'s message service. Apps publish messages to it, other apps read them.',
  'topic': 'A named feed in Pub/Sub. Apps publish messages to it.',
  'subscription': 'One app\'s own copy of a topic\'s feed. Every message on the topic lands in each subscription once.',
  'instances': 'Copies of the same app running side by side to share the work.',
  'retention': 'How long Pub/Sub keeps a message waiting before it throws it away.',
  'service account': 'An account for a program, not a person. Access is granted to it like to a user.',
  'Dataflow': 'Google\'s service that runs data jobs: read, reshape, write, on a stream or a batch.',
  'Beam': 'The open source library Dataflow jobs are written in.',
  'pull and ack': 'Pull: take a message. Ack: say "done", so it is not sent again.',
  'ack': 'Short for acknowledge: the reader says "done" so the message is not sent again.',
  'offset': 'A row\'s position number in a write stream. BigQuery uses it to spot a repeat.',
  'BigQuery': 'Google\'s data warehouse. Tables you query with SQL.',
  'window': 'A slice of time that groups a stream, like "each minute", so it can be counted.',
  'windows': 'Slices of time that group a stream, like "each minute", so it can be counted.',
  'trigger': 'The rule for when a window\'s result is sent out.',
  'streaming job': 'A job that never stops. It handles data as it arrives.',
  'batch': 'A job that runs on a pile of data, then stops.',
  'at-least-once': 'Every row lands, and now and then one lands twice.',
  'exactly-once': 'Every row lands one time, never twice. Costs more work to guarantee.',
  'Storage Write API': 'BigQuery\'s way to write rows as they arrive.',
  'load job': 'BigQuery reads a whole file into a table in one go. Free.',
  'Subscriber': 'A Pub/Sub role: may pull and ack messages. Nothing else.',
  'Viewer': 'A Pub/Sub role: may see settings. Cannot read messages.',
  'Editor': 'A Pub/Sub role: may create and delete topics and subscriptions, and read.',
  'Admin': 'A Pub/Sub role: everything Editor can do, plus who has access.',
  'least access': 'Grant only what the job needs, on only the thing it needs.',
};

const keys = Object.keys(glossary).sort((a, b) => b.length - a.length);
const esc = (k: string) => k.replace(/[.*+?^${}()|[\]\/]/g, '\$&');
export const termPattern = new RegExp(`(?<![\w-])(${keys.map(esc).join('|')})(?![\w-])`, 'gi');
export function define(word: string): string | undefined {
  const k = keys.find(x => x.toLowerCase() === word.toLowerCase());
  return k ? glossary[k] : undefined;
}
