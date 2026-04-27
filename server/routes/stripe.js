import { Router } from "express";
import Stripe from "stripe";
import db from "../db.js";

const router = Router();

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY not set");
  return new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });
}

// POST /api/stripe/create-checkout
// Body: { email, priceId?, successUrl?, cancelUrl? }
router.post("/create-checkout", async (req, res) => {
  const { email, priceId, successUrl, cancelUrl } = req.body;
  if (!email) return res.status(400).json({ error: "email required" });

  const stripe = getStripe();
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";

  try {
    // Find or create Stripe customer linked to subscriber
    let customerId;
    const sub = db.prepare("SELECT stripe_customer_id FROM subscribers WHERE email=?").get(email);
    if (sub?.stripe_customer_id) {
      customerId = sub.stripe_customer_id;
    } else {
      const customer = await stripe.customers.create({ email });
      customerId = customer.id;
      db.prepare("UPDATE subscribers SET stripe_customer_id=? WHERE email=?").run(customerId, email);
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{
        price: priceId || process.env.STRIPE_PRICE_ID,
        quantity: 1,
      }],
      success_url: successUrl || `${siteUrl}/?subscribed=1`,
      cancel_url: cancelUrl || `${siteUrl}/`,
      subscription_data: {
        metadata: { email },
      },
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/stripe/webhook
// Stripe sends events here — must be registered in Stripe dashboard
router.post("/webhook", async (req, res) => {
  const stripe = getStripe();
  const sig = req.headers["stripe-signature"];
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    event = secret
      ? stripe.webhooks.constructEvent(req.body, sig, secret)
      : JSON.parse(req.body);
  } catch (err) {
    console.error("Webhook signature error:", err.message);
    return res.status(400).json({ error: "Invalid signature" });
  }

  if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated") {
    const subscription = event.data.object;
    const customerId = subscription.customer;
    const isActive = ["active", "trialing"].includes(subscription.status);

    db.prepare(
      "UPDATE subscribers SET tier=?, stripe_subscription_id=? WHERE stripe_customer_id=?"
    ).run(isActive ? "paid" : "free", subscription.id, customerId);
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object;
    db.prepare(
      "UPDATE subscribers SET tier='free', stripe_subscription_id=NULL WHERE stripe_customer_id=?"
    ).run(subscription.customer);
  }

  res.json({ received: true });
});

// GET /api/stripe/portal — redirect subscriber to Stripe billing portal
router.post("/portal", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "email required" });

  const stripe = getStripe();
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const sub = db.prepare("SELECT stripe_customer_id FROM subscribers WHERE email=?").get(email);

  if (!sub?.stripe_customer_id) {
    return res.status(404).json({ error: "No subscription found" });
  }

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: sub.stripe_customer_id,
      return_url: siteUrl,
    });
    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
