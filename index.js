const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const MAGMA_WEBHOOK = process.env.MAGMA_WEBHOOK;
const SIGNING_SECRET = process.env.MAGMA_SIGNING_SECRET;

// Del's NEW bot ID
const BOT_ID = "3e724f8683e157b788979da9";

// Del's username
const BOT_USERNAME = "@del-bot-2";

app.get("/", (req, res) => {
  res.send("Del is online! 💗");
});

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    console.log("Magma callback received!");

    try {
      // Check signature
      const signature = req.headers["x-webhook-signature"];

      if (!SIGNING_SECRET) {
        console.log("Signing secret missing!");
        return res.sendStatus(500);
      }

      if (!signature) {
        console.log("Signature missing!");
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
        console.log("Signature does not match!");
        return res.sendStatus(401);
      }

      console.log("Signature verified!");

      // Read message
      const message = JSON.parse(req.body.toString());

      // Handle Magma test
      if (message.test === true) {
        console.log("Test callback successful!");
        return res.sendStatus(200);
      }

      if (typeof message.text !== "string") {
        console.log("No message text found.");
        return res.sendStatus(200);
      }

      const text = message.text.toLowerCase();

      console.log("Received message:", message.text);

      // Check whether Del was tagged
      const taggedDel =
        text.includes(BOT_ID) ||
        text.includes(BOT_USERNAME.toLowerCase());

      // Check for greetings
      const greetingPattern =
        /\b(hi+|hello+|hey+|heya|hiya|greetings|howdy|good\s+morning|good\s+afternoon|good\s+evening)\b/i;

      const containsGreeting = greetingPattern.test(text);

      console.log("Del tagged:", taggedDel);
      console.log("Greeting found:", containsGreeting);

      // Reply only when Del is tagged AND greeted
      if (taggedDel && containsGreeting) {
        console.log("Del was tagged with a greeting!");

        if (!MAGMA_WEBHOOK) {
          console.log("Magma webhook missing!");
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
