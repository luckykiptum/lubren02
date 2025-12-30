// =======================
// REQUIREMENTS
// =======================
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const session = require("express-session");
const cors = require("cors"); // ✅ Added for frontend access

const app = express();
const PORT = process.env.PORT || 3000; // ✅ Use dynamic port for Render

// =======================
// DATABASE CONNECTION
// =======================
const mongoURI = process.env.MONGO_URI; // ✅ Use environment variable
mongoose.connect(mongoURI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB error:", err));

// =======================
// MIDDLEWARE
// =======================
app.use(cors({
  origin: "https://your-netlify-site.netlify.app", // ✅ Replace with your Netlify URL
  credentials: true // Allow cookies for session
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(session({
  secret: "adminsecret",
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 } // 1 hour
}));

// =======================
// SCHEMAS & MODELS
// =======================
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

// =======================
// ADMIN AUTH SETUP
// =======================
const adminCredentials = {
  username: "admin",
  password: "password" // ⚠ Change and hash in production
};

function isAuthenticated(req, res, next) {
  if (req.session.isAuthenticated) return next();
  res.redirect("/admin-login");
}

// =======================
// AUTH ROUTES
// =======================
app.get("/admin-login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin-login.html"));
});

app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;

  if (username === adminCredentials.username && password === adminCredentials.password) {
    req.session.isAuthenticated = true;
    res.redirect("/admin");
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/admin-login");
  });
});

// =======================
// ADMIN DASHBOARD
// =======================
app.get("/admin", isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin-dashboard.html"));
});

// =======================
// FRONTEND ROUTES
// =======================
app.get("/", (req, res) => {
  if (req.session.isAuthenticated) {
    res.redirect("/admin");
  } else {
    res.redirect("/admin-login");
  }
});

// =======================
// INVENTORY API
// =======================
app.get("/inventory", async (req, res) => {
  try {
    const items = await Inventory.find();
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load inventory" });
  }
});

app.post("/inventory", async (req, res) => {
  const { name, price, cost, quantity } = req.body;

  if (!name || price < 0 || cost < 0 || quantity < 0) {
    return res.status(400).json({ error: "Invalid data" });
  }

  try {
    const product = new Inventory({ name, price, cost, quantity });
    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add product" });
  }
});

app.patch("/inventory/:id", async (req, res) => {
  try {
    const product = await Inventory.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Not found" });

    Object.assign(product, req.body);
    await product.save();

    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Update failed" });
  }
});

// =======================
// SALES API
// =======================
app.post("/sale", async (req, res) => {
  const { customer, items } = req.body;

  if (!customer || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Invalid sale" });
  }

  try {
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

    res.json({ success: true, sale });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sale failed" });
  }
});

app.get("/sales", isAuthenticated, async (req, res) => {
  try {
    const sales = await Sale.find().sort({ soldAt: -1 });
    res.json(sales);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch sales" });
  }
});

// =======================
// START SERVER
// =======================
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
