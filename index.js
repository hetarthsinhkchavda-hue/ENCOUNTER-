const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const crypto = require("crypto");
admin.initializeApp();

const KEY_ID = defineSecret("RAZORPAY_KEY_ID");
const KEY_SECRET = defineSecret("RAZORPAY_KEY_SECRET");
const WEBHOOK_SECRET = defineSecret("RAZORPAY_WEBHOOK_SECRET");

// Prices are decided HERE on the server, in paise (4900 = Rs 49). Never trust the app for prices.
// Keep the game ids and prices in line with console/games.json.
const PRICES = { "example-paid-game": 4900 };

// 1) The launcher asks for an order. We check the player is signed in with a verified email.
exports.createOrder = onCall({ secrets: [KEY_ID, KEY_SECRET] }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  if (!req.auth.token.email_verified) throw new HttpsError("failed-precondition", "Verify your email first.");
  const gameId = String(req.data.gameId || "");
  const amount = PRICES[gameId];
  if (!amount) throw new HttpsError("invalid-argument", "This game is not for sale.");
  const r = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(KEY_ID.value() + ":" + KEY_SECRET.value()).toString("base64"),
    },
    body: JSON.stringify({
      amount, currency: "INR",
      receipt: (req.auth.uid + "_" + gameId).slice(0, 40),
      notes: { uid: req.auth.uid, gameId },
    }),
  });
  const order = await r.json();
  if (!r.ok) throw new HttpsError("internal", "Could not start payment.");
  return { orderId: order.id, key: KEY_ID.value(), amount, currency: "INR" };
});

// 2) Razorpay tells us a payment is complete. Only here is the game unlocked.
exports.razorpayWebhook = onRequest({ secrets: [WEBHOOK_SECRET] }, async (req, res) => {
  const sig = req.get("x-razorpay-signature") || "";
  const expected = crypto.createHmac("sha256", WEBHOOK_SECRET.value()).update(req.rawBody).digest("hex");
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return res.status(400).send("bad signature");
  }
  if (req.body.event === "order.paid") {
    const order = req.body.payload.order.entity;
    const { uid, gameId } = order.notes || {};
    if (uid && PRICES[gameId] && order.amount_paid === PRICES[gameId]) {
      await admin.firestore().doc("users/" + uid).set(
        { owned: admin.firestore.FieldValue.arrayUnion(gameId) }, { merge: true });
    }
  }
  res.status(200).send("ok");
});
