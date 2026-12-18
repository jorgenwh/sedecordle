# SEDECORDLE

A word-guessing game where players solve 16 independent 5-letter word puzzles simultaneously using only 21 total guesses. Each guess applies to all 16 boards at once, with independent color-coded feedback per board.

Play at **[superwordle.com](https://superwordle.com)**

## 1v1

Choose **Find opponent** or **Challenge a friend**. Both players must select
**Ready** within a minute. After a three-second countdown, both players have
10 minutes and 21 guesses to solve the same 16 boards.

Each unused guess takes 60 seconds off a player's finish time. The lower
adjusted time wins. After the first finish, the clock shows how long the
other player can still win or draw with a perfect finish. If neither player
finishes, compare boards solved, then fewer guesses, then the time each
player reached that count. Equal results give a draw.

### Run locally

Use Node.js 22 and Java 21. In one terminal, run the following commands.

```sh
npm ci
npm ci --prefix functions
npm run emulators
```

In a second terminal, run `VITE_USE_EMULATORS=true npm run dev`. This uses
the local `demo-superwordle` project. Open the site in two browser profiles.
Tabs in the same profile share an anonymous Firebase user. After changes to
`functions/src` or `shared`, run `npm --prefix functions run build`.

Run `./run-checks.sh` for unit tests, formatting, lint and the web build.
Stop the local emulators before running `npm run test:emulators`. This test
starts a clean set of emulators and checks access rules, private matches,
concurrent guesses, public matchmaking and rematches.

### Server and storage

- The `duel` callable function validates each command. Firestore transactions
  update the room and each player's view together. A guess must match the
  current room, round and guess count. Retries cannot spend a second guess.
- Only the server can access `duels` and `duelQueue`. A single queue document
  points to the waiting public room. This suits a small player pool. Monitor
  transaction retries if many players search at once.
- Each player listens to their own `duelViews/{uid}` document. It contains
  tile feedback and the opponent's progress. The server reveals the answers
  and both guess lists when the match ends. Solo scores stay separate.
- Each browser contacts the server about every eight seconds. After 30 seconds
  without contact, an active player loses. A hidden tab can lose contact.
  The next command resolves expired deadlines using server time, even if both
  players have gone offline. A rematch requires both players within two minutes.
- Firestore TTL marks room and view documents for deletion after one day.
  Deletion can occur later. Game deadlines do not depend on deletion.

### Enable 1v1 in production

1. Confirm the Firebase project, enable billing on the Blaze plan and enable
   **Anonymous** sign-in in Firebase Authentication. Firestore for
   `sedecordle-cddbe` uses `nam5`. The function uses `us-central1`. For a
   different database, check `REGION` in `shared/duel.ts` before deployment.
2. Install both sets of dependencies as above. Run `npm run deploy:duels`
   to deploy the function, Firestore rules, indexes and TTL settings. The
   function uses the same word files as solo play. Repeat this step for
   server, rule or shared logic changes before publishing the web build.
3. Set the GitHub Actions repository variable `VITE_ENABLE_DUELS` to `true`
   for the next Hosting build. The main branch workflow publishes only the
   web app. To hide 1v1, clear the variable and rebuild. This leaves the
   backend running.
4. Monitor function invocations, Firestore operations and billing. Anonymous
   sign-in identifies a browser. It cannot prevent automated play. Consider
   Firebase App Check before a large public rollout.

Firebase Hosting serves the existing app. Invite links use `#duel=<id>`.
Firestore listeners deliver updates without a separate WebSocket server.

## Themes

Choose a theme from the game header. The selection is remembered and applies to
the game only; the main menu always uses Classic.

Seasonal follows the player's local date and Northern Hemisphere seasons:

| Dates                                        | Theme       |
| -------------------------------------------- | ----------- |
| December 28–January 7                        | New Year    |
| January 8–February 28/29, except Valentine’s | Winter      |
| February 14 only                             | Valentine’s |
| March–May, except Easter and April Fools     | Spring      |
| April 1 only                                 | April Fools |
| Palm Sunday through Easter Monday            | Easter      |
| June–August                                  | Beachy      |
| September–November, except Halloween         | Autumn      |
| October 20–November 2                        | Halloween   |
| December 1–27                                | Christmas   |

Easter follows the Gregorian calendar each year, starting seven days before
Easter Sunday. April Fools takes priority on April 1 if it falls in that window.

Seasonal updates at local midnight and when returning to the tab. Every theme
in this rotation can also be selected individually year-round.

## Google Search setup

The page title, description, canonical URL, sharing metadata, and site-name
structured data are in `index.html`. Vite copies `public/robots.txt` and
`public/sitemap.xml` into the Firebase Hosting build automatically.

After deploying:

1. Open [Google Search Console](https://search.google.com/search-console) and add
   `superwordle.com` as a **Domain** property, unless it is already verified.
2. Verify ownership using the DNS TXT record Google provides. Add it at your DNS
   provider, keeping the existing records used by Firebase Hosting.
3. In **Sitemaps**, submit `https://superwordle.com/sitemap.xml`.
4. In **URL inspection**, inspect `https://superwordle.com/`, run **Test live URL**,
   and check that the rendered page contains the game introduction. Then choose
   **Request indexing**.
5. Use the **Page indexing** and **Performance** reports to monitor indexing and
   search traffic. Indexing takes time and is not guaranteed by submission.

Only the homepage belongs in the sitemap: Daily and Free play use the same URL.
