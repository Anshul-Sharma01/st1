const express = require("express");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();
const SECRET_KEY = "mysecret";

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "12345") {
    const token = jwt.sign(
        { username },
        SECRET_KEY,
        { expiresIn: "1h" }
    );
    return res.json({ token });
  } else {
    return res.status(401).json({ error: "Invalid username or password" });
  }
});

function authenticateTokenMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(403).json({ error: "Token is missing" });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(401).json({ error: "Invalid or expired token" });
    req.user = user;
    next();
  });
}

app.get("/dashboard", authenticateTokenMiddleware, (req, res) => {
  res.send(`Welcome to Dashboard, ${req.user.username}`);
});


app.listen(4000, () => {
  console.log(`Server running on http://localhost:4000`);
});
