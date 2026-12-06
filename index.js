const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const MAGMA_WEBHOOK = process.env.MAGMA_WEBHOOK;
const SIGNING_SECRET = process.env.MAGMA_SIGNING_SECRET;

const APPLE_ID = "6abb51df019f43bf144ad846";
const COOLDOWN = 10 * 60 * 1000;

let lastGreeting = 0;
let greetingInProgress = false;

app.get("/", (req, res) => {
  res.send("Del is online! 💗");
});

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const signature = req.headers["x-webhook-signature"];

      if (!SIGNING_SECRET || !signature) {
        return res.sendStatus(401);
      }

      const expected = crypto
        .createHmac("sha256", SIGNING_SECRET)
        .update(req.body)
        .digest("hex");

      const received = Buffer.from(signature, "hex");
      const calculated = Buffer.from(expected, "hex");

      if (
        received.length !== calculated.length ||
        !crypto.timingSafeEqual(received, calculated)
      ) {
        return res.sendStatus(401);
      }

      const message = JSON.parse(req.body.toString());

      // Only respond to actual chat messages
      if (message.kind !== "message" || message.test) {
        return res.sendStatus(200);
      }

      // Check who sent the message
      if (message.user_id !== APPLE_ID) {
        return res.sendStatus(200);
      }

      // Check the 10-minute cooldown
      const now = Date.now();

      if (
        now - lastGreeting < COOLDOWN ||
        greetingInProgress
      ) {
        return res.sendStatus(200);
      }

      if (!MAGMA_WEBHOOK) {
        console.error("Missing MAGMA_WEBHOOK");
        return res.sendStatus(500);
      }

      greetingInProgress = true;

      try {
        const response = await fetch(MAGMA_WEBHOOK, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            channel: message.channel,
            text: "Hi Apple! 💗",
            reply_to: message.message_id
          })
        });

        if (!response.ok) {
          console.error(
            "Magma error:",
            await response.text()
          );

          return res.sendStatus(502);
        }

        // Start cooldown only after successful greeting
        lastGreeting = Date.now();

        console.log("Del greeted Apple! 💗");

        return res.sendStatus(200);

      } finally {
        greetingInProgress = false;
      }

    } catch (error) {
      console.error("Webhook error:", error);
      return res.sendStatus(500);
    }
  }
);

app.listen(PORT, () => {
  console.log("Del is online! 💗");
  console.log("Waiting for Apple to speak...");
});
