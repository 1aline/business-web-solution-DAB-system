import React, { useState, useEffect, useCallback } from "react";
import API from "../api/axios";

function SalesForm({ onSaleAdded }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    product: "",
    SoldQuantity: "",
    soldUnitPrice: "",
    SalesDate: new Date().toISOString().split("T")[0],
  });
  const [message, setMessage] = useState("");

  const fetchProducts = useCallback(async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "product") {
      const selected = products.find((p) => p._id === value);
      setForm((prev) => ({
        ...prev,
        product: value,
        soldUnitPrice: selected ? selected.UnitPrice : "",
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const payload = {
        ...form,
        SoldQuantity: parseFloat(form.SoldQuantity),
        soldUnitPrice: parseFloat(form.soldUnitPrice),
      };
      await API.post("/sales", payload);
      setMessage("Sale recorded successfully!");
      setForm({
        product: "",
        SoldQuantity: "",
        soldUnitPrice: "",
        SalesDate: new Date().toISOString().split("T")[0],
      });
      if (onSaleAdded) onSaleAdded();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error recording sale");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Record New Sale</h2>
      {message && (
        <div className={`px-4 py-3 rounded mb-4 ${message.includes("success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <select name="product" value={form.product} onChange={handleChange} className="border p-2 rounded" required>
          <option value="">Select Product</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>{p.productName} - ${p.UnitPrice}</option>
          ))}
        </select>
        <input name="SoldQuantity" type="number" value={form.SoldQuantity} onChange={handleChange} placeholder="Sold Quantity" className="border p-2 rounded" required min="1" />
        <input name="soldUnitPrice" type="number" step="0.01" value={form.soldUnitPrice} placeholder="Unit Price" className="border p-2 rounded bg-gray-50" readOnly />
        <input name="SalesDate" type="date" value={form.SalesDate} onChange={handleChange} className="border p-2 rounded" required />
        <button type="submit" className="bg-green-700 text-white py-2 rounded hover:bg-green-800 font-semibold md:col-span-2">
          Record Sale
        </button>
      </form>
    </div>
  );
}

export default SalesForm;
