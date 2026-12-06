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

      if (
        message.kind === "message" &&
        typeof message.text === "string" &&
        message.text.includes(BOT_ID)
      ) {
        const response = await fetch(MAGMA_WEBHOOK, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            channel: message.channel,
            text: "Hi! 💗"
          })
        });

        if (!response.ok) {
          console.error(
            "Magma reply failed:",
            await response.text()
          );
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
  console.log("Waiting for its ID to be mentioned...");
});
