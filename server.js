const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const session = require("express-session");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Environment variables (optional)
const MONGO_URI = process.env.MONGO_URI || "your-mongodb-url";
const SESSION_SECRET = process.env.SESSION_SECRET || "replace-this-with-your-secret";

// ======================= DATABASE =======================
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB error:", err));

// ======================= MIDDLEWARE =======================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(cors({
  origin: "https://finalubren.onrender.com", // your frontend URL
  credentials: true // allow session cookies
}));

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 } // 1 hour
}));

// ======================= SCHEMAS =======================
const inventorySchema = new mongoose.Schema({
  name: String,
  price: Number,
  cost: Number,
  quantity: Number
});
const Inventory = mongoose.model("Inventory", inventorySchema);

const salesSchema = new mongoose.Schema({
  customer: String,
  items: Array,
  total: Number,
  profit: Number,
  soldAt: { type: Date, default: Date.now }
});
const Sale = mongoose.model("Sale", salesSchema);

// ======================= ADMIN AUTH =======================
const adminCredentials = {
  username: "admin",
  password: "password"
};

function isAuthenticated(req, res, next) {
  if (req.session.isAuthenticated) return next();
  res.status(401).json({ error: "Not authenticated" });
}

// ======================= ROUTES =======================
app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;
  if (username === adminCredentials.username && password === adminCredentials.password) {
    req.session.isAuthenticated = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

// Inventory APIs
app.get("/inventory", isAuthenticated, async (req, res) => {
  const items = await Inventory.find();
  res.json(items);
});

app.post("/inventory", isAuthenticated, async (req, res) => {
  const { name, cost, price, quantity } = req.body;
  const product = new Inventory({ name, cost, price, quantity });
  await product.save();
  res.json(product);
});

app.patch("/inventory/:id", isAuthenticated, async (req, res) => {
  const product = await Inventory.findById(req.params.id);
  Object.assign(product, req.body);
  await product.save();
  res.json(product);
});

// Sales APIs
app.post("/sale", isAuthenticated, async (req, res) => {
  const { customer, items } = req.body;
  let total = 0;
  let profit = 0;
  const saleItems = [];

  for (let item of items) {
    const product = await Inventory.findById(item.productId);
    if (!product || item.quantity > product.quantity) {
      return res.status(400).json({ error: "Stock issue" });
    }
    product.quantity -= item.quantity;
    await product.save();

    const itemTotal = product.price * item.quantity;
    const itemProfit = (product.price - product.cost) * item.quantity;
    total += itemTotal;
    profit += itemProfit;

    saleItems.push({
      product: product.name,
      quantity: item.quantity,
      price: product.price,
      total: itemTotal,
      profit: itemProfit
    });
  }

  const sale = new Sale({ customer, items: saleItems, total, profit });
  await sale.save();
  res.json({ sale });
});

app.get("/sales", isAuthenticated, async (req, res) => {
  const sales = await Sale.find().sort({ soldAt: -1 });
  res.json(sales);
});

// ======================= START SERVER =======================
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
