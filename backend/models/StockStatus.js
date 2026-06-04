const mongoose = require("mongoose");

const StockStatusSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
    },
    AvailableQuantity: { type: Number, required: true, min: 0 },
    soldQuantity: { type: Number, required: true, min: 0, default: 0 },
    RemainingQuantity: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StockStatus", StockStatusSchema);
