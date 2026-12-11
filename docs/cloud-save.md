# Cloud save: adding it to a game

Optional Google sign in so a player's progress follows their Google account, with a username and a progress dashboard. One Firebase project serves every Tycho game. The shared module is `shared/cloud/`:

* `cloud.ts`: one cloud save per game (`createCloudSave`). Sign in, sync, debounced writes, daily history.
* `profile.ts`: the player's account across games: username, history for the dashboard, delete everything.
* `react.ts`: `useCloud(cloud)` returns `{ status, user }` and re-renders on change.
* `config.ts`: the Firebase web config. `firebase.ts`: the only file that imports Firebase, always loaded with `import()`.
* `firebase/firestore.rules`: the security rules. Paths and fields in `firebase.ts` match them exactly; change both together.

localStorage stays the real save and the offline cache; the cloud copy follows it.

## The one rule

The game must work exactly as today while `shared/cloud/config.ts` is empty. With no config, `status` is `'off'`, every method does nothing, profile functions return `{ ok: false }`, and no Firebase code is downloaded. Hide all cloud UI when the status is `'off'`. A player who never signs in never downloads Firebase either.

## What each game adds

Next to the game's store (paths are from `games/<id>/src/engine/`):

```ts
import { createCloudSave } from '../../../../shared/cloud/cloud';

export const cloud = createCloudSave({
  game: 'pde',                      // 2 to 12 lowercase letters or digits; names the cloud docs
  storageKey: 'tycho.v1',           // the key save() writes
  score: s => levelsDone(s as GameState) + reviewsDone(s as GameState), // higher = further along
  apply: s => replaceState(s as GameState), // the cloud copy won: load it into the running game
  stats: s => statsFor(s as GameState), // the standard keys below; the hub's cards and growth chart read them
});
```

In `save()`, right after `localStorage.setItem(KEY, json)`, add `cloud.queueSave(json)`. Writes wait 5 quiet seconds, and flush by themselves when the tab is hidden or the page closes.

In the header or settings:

```tsx
import { useCloud } from '../../../../shared/cloud/react';

const { status, user } = useCloud(cloud);
if (status === 'off') return null;
// status 'signed-out': a "Sign in with Google" button -> cloud.signIn()
// otherwise: a chip with the username (or user?.name) and the status, plus Sign out -> cloud.signOut()
//            and Delete my data -> cloud.deleteMyData() (resolves true when deleted)
// a link to the privacy page: <a href="../privacy.html">Privacy</a>
```

## The stats every game reports (the hub reads these)

`stats(save)` returns these keys, all numbers. The hub at `../` (the site root) draws each game's card and growth line from them, from this browser's summary or from the account's daily history.

| Key | Meaning |
|---|---|
| `levelsDone` | levels finished |
| `levelsTotal` | levels in the whole game (the progress bar) |
| `launchesDone` / `launchesTotal` | unit launches passed / in the game |
| `ideasLearned` | ideas the player has learned so far, the growth line (cumulative, never falls) |
| `streakDays` | current streak in days |

A game may add up to 14 more keys of its own. Also call `cloud.replaceCloud(json)` instead of `queueSave` when the player deliberately resets the game, so the reset may lower the cloud copy; a plain save never lowers it.

The game's header links back to the hub (`../`), where the player signs in, picks a username and sees every game. A sign in button inside the game is still welcome; sign in is shared by every game on the site.

## Username and dashboard

```ts
import { claimUsername, deleteAccountData, getProfile, isUsernameFree, listHistory } from '../../../../shared/cloud/profile';

const p = await getProfile();            // { ok: true, value: { username, createdAtMs, updatedAtMs } | null }
const free = await isUsernameFree(name); // { ok: true, value: boolean }, one read
const r = await claimUsername(name);     // { ok: true, value: 'stored_name' } or { ok: false, error: 'That name is taken.' }
const h = await listHistory('pde');      // { ok: true, value: [{ game, day, score, stats, updatedAtMs }] }, oldest first
```

* Every function resolves to `{ ok: true, value }` or `{ ok: false, error }` and never throws. `error` is a plain sentence to show the player as is.
* Usernames are lowercased, then must be 3 to 20 letters, digits or underscores. A rename frees the old name in the same write.
* `listHistory()` with no game id returns every game. Draw growth from `score` per day; `stats` holds the game's own numbers.
* `deleteAccountData()` deletes every game save, all history, the profile and the username, removes the Google sign in record when Firebase allows it (it needs a recent sign in; the result says whether it did), and signs out. Offer it as Delete my account on the dashboard or in settings, behind a confirm. The privacy page uses that name.

## What is stored

* `players/{uid}`: `{ username, createdAt, updatedAt, v }`.
* `usernames/{name}`: `{ uid }`. Players can look up one name to see if it is taken; nobody can list them.
* `players/{uid}/games/{game}`: `{ save, score, updatedAt, v }`, the whole save as JSON, under 400,000 characters.
* `players/{uid}/history/{game}_{YYYY-MM-DD}`: `{ game, day, score, stats, updatedAt, v }`, one per game per local day, overwritten during the day. Written together with a save at most once per 5 minutes per game, plus once when the page closes. That keeps an active player to a few dozen writes a day, far under the free quota.

Notes:

* `score` decides which copy wins at sign in. Higher score wins, a tie goes to the newer copy. Pick a measure that only grows with real progress.
* `apply` gets the parsed save. Run it through the game's own load checks (version, migrations) before using it.
* `stats` keeps at most 20 finite numbers under keys of letters, digits and underscores; anything else is dropped.
* Delete my data in a game removes that game's save and history and signs out. It does not touch the save in this browser, other games, or the username.
* Signing in or out applies to every game, because they share one site and one Firebase project.
* No method ever throws. Failures show as `'offline'` or `'error'`, and local saves keep working.

## Turning it on (the owner, once)

1. Create the Firebase project on the Spark plan. Add a web app and paste its config into `shared/cloud/config.ts`.
2. Authentication: enable the Google provider. Under Settings, Authorized domains, add `foldmyjeans.github.io` (`localhost` is there by default).
3. Firestore: create the database in `northamerica-northeast1` (Montreal). Paste `firebase/firestore.rules` into the Rules tab and publish.

No indexes are needed: history is filtered by game only and sorted in the browser.

## Testing

Unit tests cover the merge rule, the pure helpers, and the module with the config empty (`shared/cloud/*.test.ts`). Testing against the Firebase Auth and Firestore emulators is out of scope. After the config is filled in, test by hand on the dev server and on the live site:

1. Play a level signed out, then sign in: the local progress appears in `players/<uid>/games/<game>` in the Firebase console, and today's entry in `history`.
2. Sign in on a second browser with no progress: the game reloads with the cloud progress.
3. Claim a username, rename it, then try the old name from a second account: it is free again. Try the new one: taken.
4. Block popups and sign in: the page redirects to Google and comes back signed in.
5. Delete my data: that game's save and history are gone, the player is signed out, local progress is still there.
6. Delete account: every doc under `players/<uid>` and the username are gone.
7. Go offline, play, come back online: the chip goes from offline back to synced.
