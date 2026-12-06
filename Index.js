const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const MAGMA_WEBHOOK = process.env.MAGMA_WEBHOOK;
const SIGNING_SECRET = process.env.MAGMA_SIGNING_SECRET;

app.get("/", (req, res) => {
  res.send("Del is online! 💗");
});

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const signature = req.headers["x-webhook-signature"];

      if (!SIGNING_SECRET || !MAGMA_WEBHOOK || !signature) {
        return res.sendStatus(401);
      }

      const expected = crypto
        .createHmac("sha256", SIGNING_SECRET)
        .update(req.body)
        .digest("hex");

      const receivedBuffer = Buffer.from(signature, "hex");
      const expectedBuffer = Buffer.from(expected, "hex");

      if (
        receivedBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
      ) {
        return res.sendStatus(401);
      }

      const message = JSON.parse(req.body.toString());

      if (message.kind !== "message") {
        return res.sendStatus(200);
      }

      const text = message.text || "";

      if (!/@del\b/i.test(text) && !/^del\b/i.test(text)) {
        return res.sendStatus(200);
      }

      const reply = "Hey! I'm Del! 💗 Nice to meet you!";

      const response = await fetch(MAGMA_WEBHOOK, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          channel: message.channel,
          text: reply,
          reply_to: message.message_id
        })
      });

      if (!response.ok) {
        console.error("Magma reply failed:", await response.text());
      }

      res.sendStatus(200);

    } catch (error) {
      console.error("Webhook error:", error);
      res.sendStatus(500);
    }
  }
);

app.listen(PORT, () => {
  console.log("Del is online on port " + PORT);
});
