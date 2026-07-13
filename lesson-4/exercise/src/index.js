const express = require("express");
const bcrypt = require("bcrypt");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Server is running"
  });
});

app.post("/hash", async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        error: "Password is required"
      });
    }

    const hash = await bcrypt.hash(password, 10);

    res.json({
      password,
      hash
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.post("/compare", async (req, res) => {
  try {
    const { password, hash } = req.body;

    if (!password || !hash) {
      return res.status(400).json({
        error: "Password and hash are required"
      });
    }

    const isMatch = await bcrypt.compare(password, hash);

    res.json({
      isMatch
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.listen(3000, "0.0.0.0", () => {
  console.log("Server started on port 3000");
});