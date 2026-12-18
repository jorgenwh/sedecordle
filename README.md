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
npm run emulators
```

In a second terminal, run `VITE_USE_EMULATORS=true npm run dev`. This uses
the local `demo-superwordle` project. Open the site in two browser profiles.

Run `./run-checks.sh` for unit tests, formatting, lint and the web build.
Stop the local emulator before running `npm run test:emulators`. This command
starts a clean Firestore emulator and checks access rules, private matches,
concurrent guesses, public matchmaking and rematches.

### How matches work

Firebase Hosting serves the game. The Spark plan supports this version.
It uses Firestore listeners and transactions. It needs no Cloud Functions,
sign-in, separate WebSocket server or billing account.

- `duelQueue/open` points to one waiting public room. A transaction creates
  a listing or fills the vacant seat and removes the listing. Private rooms
  use a random link with the format `#duel=<id>`.
- Each tab stores its seat secret in session storage. Reload the same tab
  to reconnect. Each move uses a single-use proof. Firestore rules check
  the proof and the server timestamp and prevent changes to past moves.
- Each browser replays the events in `duels/{id}` in order. The room ID
  and start event determine the puzzle. Both browsers use the same word
  list and scoring rules. A late or duplicate guess does not count.
- Keep the tab active. Each browser sends an update every 10 to 12 seconds.
  An active player loses after 30 seconds without contact. Players have two
  minutes to agree to a rematch. The app stops offering rematches before
  the room reaches the limit of 500 events.
- Use nicknames. Anyone with a room ID can read the names and guesses and
  derive the answers. The game displays the other guesses only at the end.
  Use this mode for casual play. It does not submit leaderboard scores.
- The last player to leave deletes the room. Access to abandoned rooms
  expires after 24 hours. The free plan has no automatic deletion. Monitor
  stored rooms and the Firestore read, write and bandwidth quotas. All
  modes share the same database. Unauthenticated traffic can use the quota.

### Enable 1v1 in production

1. Compare the deployed Firestore rules and indexes with the local files.
   Preserve unrelated leaderboard settings. Apply the multiplayer rules
   before publishing the web app. Use `npm run deploy:duels` only if the
   local rules include all production rules. Exclude `duels.room` from
   indexing as shown in `firestore.indexes.json`.
2. Set the GitHub Actions repository variable `VITE_ENABLE_DUELS` to `true`.
   The main branch workflow publishes the web app. Clear the variable and
   rebuild to hide the menu and disable invite links. This does not change
   Firestore permissions.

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
