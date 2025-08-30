const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");

const app = express();

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: "my-secret-key@Anshul",
  resave: true,
  saveUninitialized: false,
  cookie: {
    secure: false, 
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 
  }
}));

const usersFile = path.join(__dirname, "users.json");
const cartFile = path.join(__dirname, "cart.json");

app.use((req, res, next) => {
  res.locals.isLoggedIn = !!req.session.user;
  res.locals.currentUser = req.session.user;
  next();
});

function isLoggedIn(req, res, next) {
  console.log("Session user:", req.session.user); 
  if (req.session.user) {
    return next();
  }
  res.redirect("/login");
}

app.get("/", (req, res) => {
  res.render("home");
});

app.get("/login", (req, res) => {
  if (req.session.user) {
    return res.redirect("/products");
  }
  res.render("login", { error: null });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const usersData = fs.readFileSync(usersFile, 'utf8');
    const users = JSON.parse(usersData);

    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      req.session.user = user;
      res.redirect("/products");
    } else {
      res.render("login", { error: "Invalid credentials" });
    }
  } catch (error) {
    res.render("login", { error: "Error reading users file" });
  }
});

app.get("/products", isLoggedIn, (req, res) => {
  const products = [
    { name: "Laptop", price: 1000 },
    { name: "Phone", price: 500 },
    { name: "Headphones", price: 100 }
  ];
  res.render("products", { user: req.session.user, products });
});

app.post("/addcart", isLoggedIn, async (req, res) => {
  const { name, price } = req.body;
  let cart = [];
  
  try {
    if (fs.existsSync(cartFile)) {
      const cartData = fs.readFileSync(cartFile, 'utf8');
      cart = JSON.parse(cartData);
    }
    cart.push({ name, price });
    fs.writeFileSync(cartFile, JSON.stringify(cart, null, 2));
    res.redirect("/mycart");
  } catch (error) {
    res.redirect("/products");
  }
});

app.get("/mycart", isLoggedIn, async (req, res) => {
  let cart = [];
  
  try {
    if (fs.existsSync(cartFile)) {
      const cartData = fs.readFileSync(cartFile, 'utf8');
      cart = JSON.parse(cartData);
    }
    res.render("mycart", { cart });
  } catch (error) {
    res.render("mycart", { cart: [] });
  }
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

app.listen(3000, () => {
  console.log(`Server running at http://localhost:3000`);
});
