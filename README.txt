HOW TO ADD A GAME
1. Put the game file in games/ (example: games/space-race.html)
2. Put its cover picture in covers/ (square or wide, around 600px)
3. Add one entry to games.json (copy an existing one, change id, name, url, cover)
4. Raise "build" by 1 in games.json
5. Upload the whole folder to your host (Netlify, GitHub Pages, etc.)

HOW UPDATES REACH EVERY HANDHELD
Each handheld opens your hosted link. When it is online it downloads the newest launcher,
games and covers by itself and shows "Updated to build N". Offline, it uses its saved copy.
Upload once = every handheld updated. No re-flashing, no SD card swaps.

TESTING ON YOUR COMPUTER
Open a terminal in this folder and run:  python3 -m http.server 8000
then open http://localhost:8000
(Opening index.html by double-click will not work, browsers block it.)

STANDALONE FILE
console-standalone.html has the launcher, both games and covers inside ONE file.
Open it directly on a phone or computer for quick testing. No hosting needed.
It does not auto-update. For updates, host the folder (see above).

STORE, ACCOUNTS AND PAYMENTS
TEST MODE (works now): accounts and purchases are saved on that one device only. No money, no password check.
  To see the Buy button, add "price": 2.99 and "priceLabel": "$2.99" to a game in games.json.

GOING LIVE (real accounts)
1. Create a free Firebase project. Turn on Authentication > Email/Password. Create a Firestore database.
2. Firestore rules: users/{uid}: allow read if request.auth.uid == uid; allow write: if false.
3. Paste your Firebase web config into "firebase" in games.json. Add your hosting domain under
   Authentication > Settings > Authorized domains.
4. For each paid game, make a Stripe (or other) payment link and put it in "buyUrl" with "price".
5. A small server function (Stripe webhook) must add the game id to users/{uid}.owned after payment.
   The uid arrives as client_reference_id. Only the server may write ownership.
NOTE: paid game files are public files unless you protect them on the server. Do that before selling.

LIBRARY, SEARCH AND ORDER
All games are free. Players press "Add to library" or "Remove" in the Store; the home screen shows only their library.
First launch shows every game. Home and Store both list the most played games first. The Store has a search box.

NATIVE (NON-BROWSER) GAMES
Browser pages cannot start other programs, so the ../shell folder is a small handheld app that can.
Web games ("url") work everywhere. Native games ("type":"native") work only inside the handheld app.
See ../shell/SETUP.txt. Android handhelds need an Android version of the shell (not built yet).

APPS ALREADY INSTALLED ON THE PHONE (like Luanti)
Use "type":"link" with a "launchUrl". The launcher opens that app, or the store page if it is missing.
Luanti is free and open source (Android package net.minetest.minetest). Install it from Google Play or F-Droid.
Some browsers refuse to open apps this way. The handheld app (../shell, Android version later) does it reliably.
Add your own screenshot as covers/luanti.jpg and set "cover":"covers/luanti.jpg".

INSTALL AS AN APP (hosted version only)
Open your hosted link in Chrome on Android, menu > Add to Home screen / Install app.
It then opens full screen in landscape with no browser bars, like a real console.
Performance mode (Settings) turns off heavy effects. It switches on by itself on low-memory phones.

SIGN IN, PASSWORD RESET, PAYMENTS
Live accounts send verification and password-reset emails. Buying needs a verified email.
PAYMENTS ARE OFF ("payments":"disabled" in games.json). Paid games show "Coming soon" in live mode.
Do not switch payments on until a server-side payment check exists (see ../server/SETUP.txt).
That needs Cloud Functions, which needs Firebase's paid Blaze plan. Free (Spark) accounts and cloud library need none of it.

CLOUD LIBRARY
Signed-in players keep their library and play time in the cloud. It follows them to any handheld.
Setup steps: ../server/ACCOUNTS-SETUP.txt

CREATOR GAMES
The Create tile lets people send a game for review (rules and fee text are in games.json under "creator").
Review steps and how to add an approved game safely: CREATOR-REVIEW.txt
