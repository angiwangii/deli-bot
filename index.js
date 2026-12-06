if (message.user_id === "6abb51df019f43bf144ad846") {
  await fetch(MAGMA_WEBHOOK, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      channel: message.channel,
      text: "Hi Apple! 💗"
    })
  });
}

return res.sendStatus(200);
