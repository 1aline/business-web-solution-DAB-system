const express = require("express");
const router = express.Router();
const StockStatus = require("../models/StockStatus");

router.post("/", async (req, res) => {
  try {
    const { product, AvailableQuantity, soldQuantity, RemainingQuantity } = req.body;
    const existing = await StockStatus.findOne({ product, user: req.session.userId });
    if (existing) {
      return res.status(400).json({ message: "Stock status already exists for this product" });
    }
    const stock = await StockStatus.create({
      user: req.session.userId,
      product,
      AvailableQuantity,
      soldQuantity: soldQuantity || 0,
      RemainingQuantity: RemainingQuantity ?? AvailableQuantity,
    });
    const populated = await StockStatus.findById(stock._id).populate("product", "productName Category UnitPrice");
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const stocks = await StockStatus.find({ user: req.session.userId })
      .populate("product", "productName Category UnitPrice")
      .sort({ createdAt: -1 });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const stock = await StockStatus.findOne({ _id: req.params.id, user: req.session.userId }).populate(
      "product",
      "productName Category UnitPrice"
    );
    if (!stock) return res.status(404).json({ message: "Stock status not found" });
    res.json(stock);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { AvailableQuantity, soldQuantity, RemainingQuantity } = req.body;
    const stock = await StockStatus.findOneAndUpdate(
      { _id: req.params.id, user: req.session.userId },
      { AvailableQuantity, soldQuantity, RemainingQuantity },
      { new: true, runValidators: true }
    );
    if (!stock) return res.status(404).json({ message: "Stock status not found" });
    res.json(stock);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const stock = await StockStatus.findOneAndDelete({ _id: req.params.id, user: req.session.userId });
    if (!stock) return res.status(404).json({ message: "Stock status not found" });
    res.json({ message: "Stock status deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
