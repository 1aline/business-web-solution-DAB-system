const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const StockStatus = require("../models/StockStatus");

router.post("/", async (req, res) => {
  try {
    const { productName, Category, Quantity, UnitPrice, totalPrice } = req.body;
    const product = await Product.create({
      user: req.session.userId,
      productName,
      Category,
      Quantity,
      UnitPrice,
      totalPrice,
    });
    await StockStatus.create({
      user: req.session.userId,
      product: product._id,
      AvailableQuantity: Quantity,
      soldQuantity: 0,
      RemainingQuantity: Quantity,
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const products = await Product.find({ user: req.session.userId }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, user: req.session.userId });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { productName, Category, Quantity, UnitPrice, totalPrice } = req.body;
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, user: req.session.userId },
      { productName, Category, Quantity, UnitPrice, totalPrice },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    const stock = await StockStatus.findOne({ product: req.params.id, user: req.session.userId });
    if (stock) {
      stock.AvailableQuantity = Quantity;
      stock.RemainingQuantity = Quantity - stock.soldQuantity;
      await stock.save();
    }
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, user: req.session.userId });
    if (!product) return res.status(404).json({ message: "Product not found" });
    await StockStatus.deleteOne({ product: req.params.id, user: req.session.userId });
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
