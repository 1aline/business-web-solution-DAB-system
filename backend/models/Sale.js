const mongoose = require("mongoose");

const SaleSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    SoldQuantity: { type: Number, required: true, min: 1 },
    soldUnitPrice: { type: Number, required: true, min: 0 },
    SalesDate: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Sale", SaleSchema);
