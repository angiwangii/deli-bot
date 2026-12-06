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

      console.log("Signing secret exists:", !!SIGNING_SECRET);
      console.log("Signature received:", !!signature);

      if (!SIGNING_SECRET) {
        console.log("ERROR: Signing secret is missing!");
        return res.sendStatus(500);
      }

      if (!signature) {
        console.log("ERROR: Signature header is missing!");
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
        console.log("ERROR: Signature does not match!");
        return res.sendStatus(401);
      }

      console.log("Signature verified!");

      const message = JSON.parse(req.body.toString());

      // Accept Magma's test callback.
      if (message.test === true) {
        console.log("Magma test callback successful!");
        return res.sendStatus(200);
      }

      // Check whether someone mentioned Del's ID.
      if (
        message.kind === "message" &&
        typeof message.text === "string" &&
        message.text.includes(BOT_ID)
      ) {
        console.log("Del's ID was mentioned!");

        if (!MAGMA_WEBHOOK) {
          console.log("ERROR: MAGMA_WEBHOOK is missing!");
          return res.sendStatus(500);
        }

        const response = await fetch(MAGMA_WEBHOOK, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            channel: message.channel,
            text: "Hi!teehee:3"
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
  console.log("Waiting for its ID to be mentioned...");
});
