
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const engine = require("ejs-mate");
const fetch = require("node-fetch"); // ✅ FIXED

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// View engine
app.engine("ejs", engine);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// MongoDB connection
async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/traveldust");
}

main()
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log(err));

// Routes
app.get("/", (req, res) => res.render("dashboard"));
app.get("/ai", (req, res) => res.render("ai"));
app.get("/farm", (req, res) => res.render("farm", { user: "Farmer John" }));
app.get("/dashboard", (req, res) => res.render("dashboard"));
app.get("/profile", (req, res) => res.render("profile"));
app.get("/market", (req, res) => res.render("market"));
app.get("/eco", (req, res) => res.render("market"));


// 🔹 Gemini API function


async function askAI(prompt) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "deepseek/deepseek-chat", // FREE model
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    })
  });

  const data = await response.json();

  // Debug
  console.log("OpenRouter response:", data);

  return data.choices[0].message.content;
}


// 🔹 AI Route
app.post("/ask-ai", async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const reply = await askAI(userMessage);

    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// 🔹 Start server
app.listen(8080, () => {
  console.log("🚀 Server running on http://localhost:8080");
});