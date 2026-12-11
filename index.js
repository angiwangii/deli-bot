const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// MAGMA SETTINGS
const MAGMA_WEBHOOK = process.env.MAGMA_WEBHOOK;
const SIGNING_SECRET = process.env.MAGMA_SIGNING_SECRET;

// DEL'S INFORMATION
const BOT_ID = "3e724f8683e157b788979da9";
const BOT_USERNAME = "@del-bot-2";

// =====================================
// MESSAGE HELPERS
// =====================================

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function finish(reply, angry = false) {
  if (!reply) return null;

  return reply.replace(/\s*(:3|>:3)$/, "") +
    (angry ? " >:3" : " :3");
}

// =====================================
// MUSIC ARTISTS
// =====================================

const MUSIC_ARTISTS = {
  "taylor swift": "Pop and Country",
  "billie eilish": "Alternative Pop",
  "lana del rey": "Alternative Pop",
  "deftones": "Alternative Metal",
  "nirvana": "Grunge",
  "slipknot": "Nu-Metal",
  "metallica": "Heavy Metal",
  "mitski": "Indie Rock",
  "melanie martinez": "Alternative Pop",
  "olivia rodrigo": "Pop Rock",
  "radiohead": "Alternative Rock",
  "the weeknd": "R&B and Pop",
  "arctic monkeys": "Indie Rock",
  "tv girl": "Indie Pop",
  "tyler the creator": "Hip-Hop",
  "kendrick lamar": "Hip-Hop",
  "linkin park": "Nu-Metal and Alternative Rock",
  "my chemical romance": "Emo and Alternative Rock",
  "green day": "Punk Rock",
  "limp bizkit": "Nu-Metal",
  "soundgarden": "Grunge",
  "black sabbath": "Heavy Metal",
  "system of a down": "Alternative Metal"
};

// =====================================
// ROBLOX GAMES
// =====================================

const ROBLOX_GAMES = {
  "brookhaven": "Brookhaven is a Roblox roleplay game where players explore a town and create stories.",
  "adopt me": "Adopt Me is about adopting pets, decorating houses, and trading.",
  "dress to impress": "Dress to Impress is a fashion game where players create outfits based on themes.",
  "murder mystery 2": "Murder Mystery 2 is a mystery game with different player roles.",
  "mm2": "MM2 is short for Murder Mystery 2!",
  "blox fruits": "Blox Fruits is an adventure game with abilities, exploration, and combat.",
  "doors": "DOORS is a Roblox horror game where players explore rooms.",
  "dandys world": "Dandy's World is a multiplayer mascot-horror survival game.",
  "regretevator": "Regretevator is an elevator game with unusual floors and characters.",
  "fisch": "Fisch is a Roblox fishing game where players explore and catch fish.",
  "pressure": "Pressure is a Roblox horror game set in an underwater facility.",
  "royale high": "Royale High is a fantasy roleplay game with outfits and exploration.",
  "piggy": "Piggy is a survival game with puzzles and characters.",
  "tower of hell": "Tower of Hell is an obstacle-course game."
};

// =====================================
// SCIENCE KNOWLEDGE
// =====================================

const SCIENCE = [
  {
    words: ["gravity", "gravitation"],
    answer: "Gravity is a force of attraction between objects with mass. Earth's gravity keeps us on the ground!"
  },
  {
    words: ["atom", "atoms"],
    answer: "Atoms are tiny building blocks that make up ordinary matter. Everything around us is made of atoms!"
  },
  {
    words: ["molecule", "molecules"],
    answer: "A molecule is a group of two or more atoms bonded together. Water is made of water molecules!"
  },
  {
    words: ["photosynthesis"],
    answer: "Photosynthesis is how plants use sunlight, water, and carbon dioxide to make sugars. PLANT SCIENCE!!"
  },
  {
    words: ["cell", "cells"],
    answer: "Cells are the basic structural and functional units of living things. Tiny little building blocks!"
  },
  {
    words: ["dna"],
    answer: "DNA carries genetic instructions that help determine how living things develop and function."
  },
  {
    words: ["bacteria"],
    answer: "Bacteria are microscopic single-celled organisms. Some are helpful, while others can cause illness!"
  },
  {
    words: ["evolution"],
    answer: "Evolution is the change in inherited traits of populations over generations."
  },
  {
    words: ["ecosystem", "ecosystems"],
    answer: "An ecosystem includes living organisms and the nonliving parts of their environment interacting together."
  },
  {
    words: ["photosynthesis"],
    answer: "Plants use sunlight to make their own food through photosynthesis!"
  },
  {
    words: ["electricity"],
    answer: "Electricity involves the presence or movement of electric charges. It's what powers so many things!"
  },
  {
    words: ["magnet", "magnets", "magnetism"],
    answer: "Magnets create magnetic fields that can attract certain metals and interact with other magnets!"
  },
  {
    words: ["volcano", "volcanoes"],
    answer: "Volcanoes are openings in Earth's crust where molten rock, gases, and other materials can escape."
  },
  {
    words: ["dinosaur", "dinosaurs"],
    answer: "Dinosaurs were a diverse group of reptiles that lived millions of years ago. Some were enormous!"
  },
  {
    words: ["ocean", "oceans"],
    answer: "Oceans cover most of Earth's surface and contain an incredible variety of life!"
  },
  {
    words: ["water cycle"],
    answer: "The water cycle describes how water evaporates, condenses into clouds, and falls back as precipitation."
  },
  {
    words: ["science"],
    answer: "Science is the study of the natural world through observations, experiments, and evidence. VERY SMART STUFF."
  }
];

// =====================================
// SPACE KNOWLEDGE
// =====================================

const SPACE = [
  {
    words: ["black hole", "black holes"],
    answer: "A black hole is a region of space where gravity is so strong that even light cannot escape!"
  },
  {
    words: ["solar system", "planets"],
    answer: "Our solar system has eight planets orbiting the Sun. Earth is the third planet!"
  },
  {
    words: ["milky way", "galaxy", "galaxies"],
    answer: "The Milky Way is our home galaxy. It contains billions of stars!"
  },
  {
    words: ["moon"],
    answer: "The Moon is Earth's natural satellite. It takes about a month to orbit Earth!"
  },
  {
    words: ["sun"],
    answer: "The Sun is a star at the center of our solar system. It gives Earth light and heat!"
  },
  {
    words: ["star", "stars"],
    answer: "Stars are enormous glowing balls of hot gas that produce light and energy."
  },
  {
    words: ["mars"],
    answer: "Mars is known as the Red Planet because of the rusty iron-rich material on its surface!"
  },
  {
    words: ["jupiter"],
    answer: "Jupiter is the largest planet in our solar system!"
  },
  {
    words: ["saturn"],
    answer: "Saturn is famous for its beautiful ring system!"
  },
  {
    words: ["astronaut", "astronauts"],
    answer: "Astronauts are trained people who travel into space. Imagine seeing Earth from up there!"
  },
  {
    words: ["universe"],
    answer: "The universe includes all of space, time, matter, and energy. It's unbelievably enormous!"
  },
  {
    words: ["space"],
    answer: "SPACE!! There are planets, stars, galaxies, nebulae, and so many mysteries to explore!"
  }
];

// =====================================
// PBS KIDS KNOWLEDGE
// =====================================

const PBS_SHOWS = {
  "wild kratts": "Wild Kratts teaches about animals and their amazing abilities!",
  "curious george": "Curious George follows a curious little monkey and his adventures!",
  "cyberchase": "Cyberchase teaches math and problem-solving through adventures!",
  "the magic school bus": "The Magic School Bus takes students on educational adventures through science!",
  "arthur": "Arthur is an animated show about Arthur Read, his friends, and everyday life.",
  "daniel tiger": "Daniel Tiger's Neighborhood teaches social and emotional skills.",
  "elmo": "Elmo is one of the familiar characters from Sesame Street!",
  "sesame street": "Sesame Street is an educational show with characters like Elmo, Big Bird, and Cookie Monster!",
  "odd squad": "Odd Squad uses math and problem-solving to solve unusual cases!"
};

// =====================================
// FIND TOPICS
// =====================================

function findEntry(text, database) {
  return database.find(entry =>
    entry.words.some(word => text.includes(word))
  );
}

function findArtist(text) {
  return Object.keys(MUSIC_ARTISTS).find(artist =>
    text.includes(artist)
  );
}

function findGame(text) {
  return Object.keys(ROBLOX_GAMES).find(game =>
    text.includes(game)
  );
}

function findShow(text) {
  return Object.keys(PBS_SHOWS).find(show =>
    text.includes(show)
  );
}

// =====================================
// DEL'S PERSONALITY AND REPLIES
// =====================================

function chooseReply(originalText) {
  const text = normalize(originalText);

  if (!text) return null;

  // PLAYFUL ANGER
  const insults = [
    "EXCUSE ME?? what was that supposed to mean",
    "HEY!! be nice to me grrr",
    "I AM GOING TO REMEMBER THIS",
    "RUDE. absolutely RUDE.",
    "you have officially angered the tiny creature",
    "GRRRR I DEMAND AN APOLOGY"
  ];

  if (
    /\b(stupid bot|dumb bot|ugly bot|idiot bot|shut up del|del is stupid|del is dumb|you are stupid|ur stupid|you suck)\b/.test(text)
  ) {
    return finish(
      insults[Math.floor(Math.random() * insults.length)],
      true
    );
  }

  // ORIGINAL GREETING
  if (
    /\b(hi|hii|hiii|hello|helloo|hey|heyy|heyyy|hiya|heya|howdy|greetings)\b/.test(text)
  ) {
    return finish("hi teehee", false);
  }

  if (/\b(good morning|morning)\b/.test(text)) {
    return finish("GOOD MORNING!!", false);
  }

  if (/\b(good afternoon)\b/.test(text)) {
    return finish("good afternoon!!", false);
  }

  if (/\b(good evening)\b/.test(text)) {
    return finish("good evening!!", false);
  }

  // HOW ARE YOU
  if (
    /\b(how are you|how r u|how are u|how have you been|how are things)\b/.test(text)
  ) {
    return finish("im doing good!! how are you?", false);
  }

  // THANK YOU
  if (
    /\b(thank you|thanks|thank u|tysm|ty|thx|i appreciate it)\b/.test(text)
  ) {
    return finish("YOU'RE WELCOME!!", false);
  }

  // YES AND NO QUESTIONS
  // These are playful conversational answers, not reliable factual answers.
  const yesNoQuestion =
    /^(is|are|am|was|were|do|does|did|can|could|will|would|should|has|have|had|may|might)\b/.test(text) ||
    /\b(right|correct|true|false)\?$/.test(originalText.trim().toLowerCase());

  if (yesNoQuestion) {
    const answers = [
      "yes",
      "no",
      "hmm yes",
      "probably yes",
      "maybe",
      "I think so"
    ];

    return finish(
      answers[Math.floor(Math.random() * answers.length)],
      false
    );
  }

  // MUSIC ARTISTS
  const artist = findArtist(text);

  if (artist) {
    if (/\b(genre|what genre|music genre|type of music)\b/.test(text)) {
      return finish(
        `${artist} is associated with ${MUSIC_ARTISTS[artist]}`,
        false
      );
    }

    return finish(
      `I know ${artist}!! They're associated with ${MUSIC_ARTISTS[artist]}. do you listen to them?`,
      false
    );
  }

  // MUSIC
  if (/\b(music|songs|song|artists|singer|band|bands)\b/.test(text)) {
    return finish(
      "MUSIC!! I can recognize some artists and tell you their genres. tell me an artist!",
      false
    );
  }

  // ROBLOX
  const game = findGame(text);

  if (game) {
    return finish(ROBLOX_GAMES[game], false);
  }

  if (/\b(roblox|roblox games)\b/.test(text)) {
    return finish(
      "I KNOW SOME ROBLOX GAMES!! ask me about one!",
      false
    );
  }

  // SCIENCE
  const science = findEntry(text, SCIENCE);

  if (science) {
    return finish(science.answer, false);
  }

  // SPACE
  const space = findEntry(text, SPACE);

  if (space) {
    return finish(space.answer, false);
  }

  // PBS SHOWS
  const show = findShow(text);

  if (show) {
    return finish(PBS_SHOWS[show], false);
  }

  // GENERAL PBS
  if (/\b(pbs|pbs kids|cartoon|cartoons|tv shows)\b/.test(text)) {
    return finish(
      "PBS KIDS!! I know some of their shows. ask me about Wild Kratts, Arthur, or Cyberchase!",
      false
    );
  }

  // CONVERSATIONS
  if (
    /\b(what are you doing|what are u doing|wyd|whatcha doing)\b/.test(text)
  ) {
    return finish("just existing and being silly. what about you?", false);
  }

  if (
    /\b(what is your name|whats your name|who are you)\b/.test(text)
  ) {
    return finish("IM DEL!! your local silly science creature", false);
  }

  if (/\b(bye|goodbye|see you|cya|later)\b/.test(text)) {
    return finish("BYEEEE", false);
  }

  if (/\b(i love you|love you|ily)\b/.test(text)) {
    return finish("AWWW I LOVE THE APPRECIATION", false);
  }

  if (/\b(lol|lmao|haha|hehe)\b/.test(text)) {
    return finish("WHAT IS SO FUNNY HMM", false);
  }

  // UNKNOWN MESSAGE: STAY QUIET
  return null;
}

// =====================================
// ONLINE CHECK
// =====================================

app.get("/", (req, res) => {
  res.send("Del is online! 💗 :3");
});

// =====================================
// MAGMA WEBHOOK
// =====================================

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    console.log("Magma callback received!");

    try {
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

      const cleanSignature = signature.replace(/^sha256=/, "");

      if (!/^[a-f0-9]+$/i.test(cleanSignature)) {
        console.log("Invalid signature format!");
        return res.sendStatus(401);
      }

      const received = Buffer.from(cleanSignature, "hex");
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

      // MAGMA TEST CALLBACK
      if (message.test === true) {
        console.log("Test callback successful!");
        return res.sendStatus(200);
      }

      // ONLY HANDLE MESSAGES
      if (message.kind !== "message") {
        return res.sendStatus(200);
      }

      if (typeof message.text !== "string") {
        return res.sendStatus(200);
      }

      console.log("Received message:", message.text);

      const text = message.text.toLowerCase();

      // CHECK IF DEL WAS TAGGED
      const taggedDel =
        text.includes(BOT_ID) ||
        text.includes(BOT_USERNAME.toLowerCase());

      console.log("Del tagged:", taggedDel);

      if (!taggedDel) {
        console.log("Del was not tagged. Ignoring.");
        return res.sendStatus(200);
      }

      // CHOOSE REPLY
      const reply = chooseReply(message.text);

      if (!reply) {
        console.log("Del does not recognize this message. Staying quiet.");
        return res.sendStatus(200);
      }

      if (!MAGMA_WEBHOOK) {
        console.log("Magma webhook URL missing!");
        return res.sendStatus(500);
      }

      if (!message.channel) {
        console.log("Channel missing!");
        return res.sendStatus(200);
      }

      // SEND REPLY
      const response = await fetch(MAGMA_WEBHOOK, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          channel: message.channel,
          text: reply
        })
      });

      if (!response.ok) {
        console.log("Magma reply failed:", await response.text());
      } else {
        console.log("Del replied successfully:", reply);
      }

      return res.sendStatus(200);

    } catch (error) {
      console.error("Webhook error:", error);
      return res.sendStatus(500);
    }
  }
);

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
  console.log("Del is online! 💗");
  console.log("Waiting for tagged messages...");
});
