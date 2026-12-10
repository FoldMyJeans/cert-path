// The only file that imports Firebase AI Logic and App Check. coach.ts loads it with import() on the
// first coach request, so players who never ask the coach download none of it.
import { getApp, getApps, initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend, Schema, ThinkingLevel, type GenerativeModel } from 'firebase/ai';
import { firebaseConfig } from '../cloud/config';
import { coachConfig } from './config';

let checked = false;
const models = new Map<string, GenerativeModel>();

function app() {
  const a = getApps().length ? getApp() : initializeApp(firebaseConfig);
  if (!checked) {
    checked = true;
    const { provider, siteKey } = coachConfig.appCheck;
    try {
      initializeAppCheck(a, {
        provider: provider === 'enterprise' ? new ReCaptchaEnterpriseProvider(siteKey) : new ReCaptchaV3Provider(siteKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch { /* Already started on this page, for example after a hot reload. */ }
  }
  return a;
}

const checkSchema = Schema.object({
  properties: {
    verdict: Schema.enumString({ enum: ['right', 'partly', 'not yet'] }),
    feedback: Schema.string(),
  },
});

function model(system: string, json: boolean): GenerativeModel {
  const key = `${json ? 'j' : 't'}${system}`;
  let m = models.get(key);
  if (!m) {
    m = getGenerativeModel(getAI(app(), { backend: new GoogleAIBackend() }), {
      model: coachConfig.model,
      systemInstruction: system,
      generationConfig: {
        maxOutputTokens: 400,
        temperature: 0.3,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        ...(json ? { responseMimeType: 'application/json', responseSchema: checkSchema } : {}),
      },
    });
    models.set(key, m);
  }
  return m;
}

/** One request, one answer. Throws the SDK's error on failure; coach.ts sorts it into a reason. */
export async function generate(system: string, prompt: string, json = false): Promise<string> {
  const res = await model(system, json).generateContent(prompt);
  return res.response.text();
}
