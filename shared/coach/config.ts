// Settings for the Gemini coach. It runs on the free Gemini Developer API through Firebase AI Logic,
// on the same Firebase project as cloud save (Spark plan, no billing).
//
// Firebase enforces App Check on AI Logic, so every request needs an App Check token. While siteKey
// is empty the coach is off: no button calls Gemini and no AI code is downloaded.
import { cloudEnabled } from '../cloud/config';

export const coachConfig = {
  /** Stable, free tier, near-off thinking by default, so answers come back fast. */
  model: 'gemini-3.5-flash-lite',
  /**
   * App Check key for this site: Fraud Defense (formerly reCAPTCHA Enterprise), score based, label tycho-web,
   * domains foldmyjeans.github.io and localhost. Public by design. Free up to 10k checks a month.
   */
  appCheck: { provider: 'enterprise' as 'v3' | 'enterprise', siteKey: '6LdxmUEuAAAAAOm3A1nDhcAPY0FAyqKAkCO92k2S' },
  /** Calls per player per day, across every game, counted in this browser. */
  dailyLimit: 60,
};

export const coachEnabled = cloudEnabled && coachConfig.appCheck.siteKey !== '';
