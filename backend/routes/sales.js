const express = require("express");
const router = express.Router();
const Sale = require("../models/Sale");
const Product = require("../models/Product");
const StockStatus = require("../models/StockStatus");

router.post("/", async (req, res) => {
  try {
    const { product: productId, SoldQuantity, soldUnitPrice, SalesDate } = req.body;
    const product = await Product.findOne({ _id: productId, user: req.session.userId });
    if (!product) return res.status(404).json({ message: "Product not found" });
    const sale = await Sale.create({
      user: req.session.userId,
      product: productId,
      SoldQuantity,
      soldUnitPrice,
      SalesDate: SalesDate || Date.now(),
    });
    const stock = await StockStatus.findOne({ product: productId, user: req.session.userId });
    if (stock) {
      stock.soldQuantity = (stock.soldQuantity || 0) + SoldQuantity;
      stock.RemainingQuantity = stock.AvailableQuantity - stock.soldQuantity;
      await stock.save();
    }
    res.status(201).json(sale);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const sales = await Sale.find({ user: req.session.userId }).populate("product", "productName Category").sort({ SalesDate: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const sale = await Sale.findOne({ _id: req.params.id, user: req.session.userId }).populate("product", "productName Category");
    if (!sale) return res.status(404).json({ message: "Sale not found" });
    res.json(sale);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { SoldQuantity, soldUnitPrice, SalesDate } = req.body;
    const oldSale = await Sale.findOne({ _id: req.params.id, user: req.session.userId });
    if (!oldSale) return res.status(404).json({ message: "Sale not found" });
    const sale = await Sale.findOneAndUpdate(
      { _id: req.params.id, user: req.session.userId },
      { SoldQuantity, soldUnitPrice, SalesDate },
      { new: true, runValidators: true }
    );
    const stock = await StockStatus.findOne({ product: oldSale.product, user: req.session.userId });
    if (stock) {
      stock.soldQuantity = stock.soldQuantity - oldSale.SoldQuantity + (SoldQuantity || oldSale.SoldQuantity);
      stock.RemainingQuantity = stock.AvailableQuantity - stock.soldQuantity;
      await stock.save();
    }
    res.json(sale);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const sale = await Sale.findOneAndDelete({ _id: req.params.id, user: req.session.userId });
    if (!sale) return res.status(404).json({ message: "Sale not found" });
    const stock = await StockStatus.findOne({ product: sale.product, user: req.session.userId });
    if (stock) {
      stock.soldQuantity = Math.max(0, stock.soldQuantity - sale.SoldQuantity);
      stock.RemainingQuantity = stock.AvailableQuantity - stock.soldQuantity;
      await stock.save();
    }
    res.json({ message: "Sale deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
