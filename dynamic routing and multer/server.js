const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

app.get("/profile/:username", (req, res) => {
  const username = req.params.username;
  res.send(`Welcome, ${username}`);
});

app.post("/upload/:username", upload.single("file"), (req, res) => {
  const username = req.params.username;
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }
  res.send(`File uploaded successfully for ${username} : ${req.file.filename}`);
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Anshul Sharma 2211985010
