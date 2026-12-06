const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const MAGMA_WEBHOOK = process.env.MAGMA_WEBHOOK;
const SIGNING_SECRET = process.env.MAGMA_SIGNING_SECRET;

const BOT_ID = "5af906daef90a5b039a512b0";

app.get("/", (req, res) => {
  res.send("Del is online! 💗");
});

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    console.log("Magma callback received!");

    try {
      const signature = req.headers["x-webhook-signature"];

      if (!SIGNING_SECRET) {
        console.log("Signing secret is missing!");
        return res.sendStatus(500);
      }

      if (!signature) {
        console.log("Signature is missing!");
        return res.sendStatus(401);
      }

      // Verify Magma's signature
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
        console.log("Signature does not match!");
        return res.sendStatus(401);
      }

      console.log("Signature verified!");

      const message = JSON.parse(req.body.toString());

      // Handle Magma test callbacks
      if (message.test === true) {
        console.log("Test callback successful!");
        return res.sendStatus(200);
      }

      // Ignore messages without text
      if (
        message.kind !== "message" ||
        typeof message.text !== "string"
      ) {
        return res.sendStatus(200);
      }

      const text = message.text.toLowerCase();

      // Check if Del was tagged
      const taggedDel = text.includes(BOT_ID);

      // Check for greetings
      const greetingPattern =
        /\b(hi+|hello+|hey+|heya|hiya|greetings|howdy|good morning|good afternoon|good evening)\b/i;

      const containsGreeting = greetingPattern.test(text);

      // Reply only when Del is tagged AND a greeting is used
      if (taggedDel && containsGreeting) {
        console.log("Del was tagged with a greeting!");

        if (!MAGMA_WEBHOOK) {
          console.log("Magma webhook is missing!");
          return res.sendStatus(500);
        }

        const response = await fetch(MAGMA_WEBHOOK, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            channel: message.channel,
            text: "hi teehee :3"
          })
        });

        if (!response.ok) {
          console.log(
            "Magma reply failed:",
            await response.text()
          );
        } else {
          console.log("Del replied successfully!");
        }
      }

      return res.sendStatus(200);

    } catch (error) {
      console.error("Webhook error:", error);
      return res.sendStatus(500);
    }
  }
);

app.listen(PORT, () => {
  console.log("Del is online! 💗");
  console.log("Waiting for greetings when tagged...");
});
