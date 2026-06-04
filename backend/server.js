const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const saleRoutes = require("./routes/sales");
const stockStatusRoutes = require("./routes/stockStatus");
const reportRoutes = require("./routes/reports");
const authMiddleware = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5555;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/dab_enterprise";

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

app.use(
  session({
    secret: "dab-enterprise-secret-key-2024",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGO_URI, collectionName: "sessions" }),
    cookie: { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 },
  })
);

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use("/api/auth", authRoutes);
app.use("/api/products", authMiddleware, productRoutes);
app.use("/api/sales", authMiddleware, saleRoutes);
app.use("/api/stock-status", authMiddleware, stockStatusRoutes);
app.use("/api/reports", authMiddleware, reportRoutes);

app.get("/", (req, res) => res.send("DAB Enterprise API is running"));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
