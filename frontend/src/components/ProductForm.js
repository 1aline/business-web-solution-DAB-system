import React, { useState } from "react";
import API from "../api/axios";

function ProductForm({ onProductAdded }) {
  const [form, setForm] = useState({
    productName: "",
    Category: "",
    Quantity: "",
    UnitPrice: "",
    totalPrice: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "Quantity" || name === "UnitPrice") {
        const qty = parseFloat(updated.Quantity) || 0;
        const price = parseFloat(updated.UnitPrice) || 0;
        updated.totalPrice = (qty * price).toFixed(2);
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const payload = {
        ...form,
        Quantity: parseFloat(form.Quantity),
        UnitPrice: parseFloat(form.UnitPrice),
        totalPrice: parseFloat(form.totalPrice),
      };
      await API.post("/products", payload);
      setMessage("Product added successfully!");
      setForm({ productName: "", Category: "", Quantity: "", UnitPrice: "", totalPrice: "" });
      if (onProductAdded) onProductAdded();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error adding product");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Add New Product</h2>
      {message && (
        <div className={`px-4 py-3 rounded mb-4 ${message.includes("success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input name="productName" value={form.productName} onChange={handleChange} placeholder="Product Name" className="border p-2 rounded" required />
        <input name="Category" value={form.Category} onChange={handleChange} placeholder="Category" className="border p-2 rounded" required />
        <input name="Quantity" type="number" value={form.Quantity} onChange={handleChange} placeholder="Quantity" className="border p-2 rounded" required min="0" />
        <input name="UnitPrice" type="number" step="0.01" value={form.UnitPrice} onChange={handleChange} placeholder="Unit Price" className="border p-2 rounded" required min="0" />
        <input name="totalPrice" type="number" step="0.01" value={form.totalPrice} placeholder="Total Price" className="border p-2 rounded bg-gray-50" readOnly />
        <button type="submit" className="bg-green-700 text-white py-2 rounded hover:bg-green-800 font-semibold">
          Add Product
        </button>
      </form>
    </div>
  );
}

export default ProductForm;
