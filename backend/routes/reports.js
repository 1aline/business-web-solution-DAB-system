const express = require("express");
const router = express.Router();
const Sale = require("../models/Sale");
const StockStatus = require("../models/StockStatus");

router.get("/sales/daily", async (req, res) => {
  try {
    const { date } = req.query;
    const queryDate = date ? new Date(date) : new Date();
    const start = new Date(queryDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(queryDate);
    end.setHours(23, 59, 59, 999);
    const sales = await Sale.find({
      user: req.session.userId,
      SalesDate: { $gte: start, $lte: end },
    }).populate("product", "productName Category");
    const totalSales = sales.reduce(
      (acc, s) => acc + s.SoldQuantity * s.soldUnitPrice,
      0
    );
    res.json({ date: queryDate.toISOString().split("T")[0], sales, totalSales });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/stock/daily", async (req, res) => {
  try {
    const stocks = await StockStatus.find({ user: req.session.userId })
      .populate("product", "productName Category UnitPrice")
      .sort({ createdAt: -1 });
    const report = stocks
      .filter((s) => s.product)
      .map((s) => ({
        productName: s.product.productName,
        Category: s.product.Category,
        UnitPrice: s.product.UnitPrice,
        AvailableQuantity: s.AvailableQuantity,
        soldQuantity: s.soldQuantity,
        RemainingQuantity: s.RemainingQuantity,
      }));
    res.json({ date: new Date().toISOString().split("T")[0], report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
