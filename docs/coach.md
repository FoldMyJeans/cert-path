# The Gemini coach

Every Tycho game can use the coach in `shared/coach/`. It uses Google Gemini on its free plan, through Firebase AI Logic on the same Firebase project as cloud save (`tycho-3ccf5`, Spark plan, no billing).

The coach only explains. It never writes questions, never grades the game, and never changes a score. It answers from facts the game passes in, so a bad answer from the model cannot teach a wrong fact.

## What it does

The coach does three things. Each one returns a `CoachResult` and never throws.

1. `coach.why({ facts, situation, picked, right, persona? })` explains why the right choice fits the situation and the player's pick does not. Offer it after a wrong pick. The answer is two to four sentences, and a repeat request comes from the cache for free.
2. `coach.check({ facts, task, answer, persona? })` checks an idea the player wrote in their own words. It returns a verdict (`right`, `partly` or `not yet`) and one or two sentences of feedback. Use it as an optional "Say it back" step after a level. Explaining an idea in your own words makes it stick far better than reading it again. The verdict is feedback only and never counts toward progress.
3. `coach.ask({ facts, question, persona? })` answers a free question. Use it for "Ask Priya" style moments with the cast. If the facts do not cover the question, the answer is exactly "The game has not covered that yet."

`persona` is `{ name, role, wants? }`, for example `{ name: 'Priya', role: 'CFO', wants: 'cheap' }`. It changes the tone only. The rules stay the same.

## What the module enforces for you

- **Off until set up.** The coach is off until `coachConfig.appCheck.siteKey` is filled in `shared/coach/config.ts`. Off means no network request and no AI code download. While `coach.enabled` is false, hide every coach control.
- **Signed in players only.** The free quota belongs to the project, so only signed in players can use it. Strangers cannot drain it.
- **Consent once.** Before the first use, show `CONSENT_TEXT` with a switch that calls `coach.setConsent(true)`. Put the same switch in Settings so the player can turn it off.
- **60 calls per day** per browser, across all games. `coach.left()` says how many are left today.
- **Timeouts and retries.** A request gives up after 20 seconds. A busy reply gets one retry. Every failure comes back with a plain `message` to show as it is.
- **House style.** Answers come back without dashes, markdown or lists.

## Wiring it into a game

```tsx
import { createCoach, CONSENT_TEXT } from '../../../shared/coach/coach';
import { useCoachRequest } from '../../../shared/coach/react';

const coach = createCoach(); // once per page, next to the cloud save

function WhyButton({ level, picked }) {
  const { state, run } = useCoachRequest<string>();
  if (!coach.enabled) return null;
  return (
    <div>
      <button onClick={() => run(() => coach.why({ facts: level.facts, situation: level.brief, picked, right: level.answer }))}>
        Why not that?
      </button>
      <p aria-live="polite">
        {state.phase === 'loading' && 'Thinking…'}
        {state.phase === 'done' && state.value}
        {state.phase === 'failed' && state.message}
      </p>
    </div>
  );
}
```

## UI rules

- **Label it.** Name the coach as "Coach, powered by Gemini" the first time it appears on a screen. Never present a coach answer as the game's own text.
- **Facts come from the game.** Pass the facts the level already teaches: its fact card lines, the idea text and the situation. Never pass anything the player has not been shown yet.
- **No score effect.** A coach verdict never unlocks, blocks or scores anything.
- **Offer, don't push.** The coach is a button the player chooses. It never opens on its own.
- **Announce answers.** Put them in an `aria-live="polite"` region. Show "Thinking…" while waiting.
- **The signed out state.** If `reason === 'signed-out'`, show the message with a link to the hub to sign in.

## Firebase setup (done 2026-12-07)

- **AI Logic.** Firebase AI Logic is on, with the Gemini Developer API (the no-cost option). The project is still on the Spark plan with no billing.
- **App Check.** It uses Fraud Defense (formerly reCAPTCHA Enterprise), free up to 10k checks a month. The key is label tycho-web, score based, for the domains foldmyjeans.github.io and localhost. The site key is in `shared/coach/config.ts`.
- **Enforcement.** App Check is enforced for AI Logic only. Firestore and Authentication are not enforced, because cloud save does not send App Check tokens.
- **Local testing.** Calls from localhost may need an App Check debug token (App Check > Apps > tycho-web > Manage debug tokens).

On the free plan, Google may use what is sent to improve its products. That is why the consent text says so, and why the coach sends only game text and what the player types.
