import React, { useState, useEffect, useCallback } from "react";
import API from "../api/axios";

function StockStatusList({ onStockAdded }) {
  const [stocks, setStocks] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ product: "", AvailableQuantity: "" });
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchStocks = useCallback(async () => {
    try {
      const res = await API.get("/stock-status");
      setStocks(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => { fetchStocks(); fetchProducts(); }, [fetchStocks, fetchProducts]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const selected = products.find((p) => p._id === form.product);
      await API.post("/stock-status", {
        product: form.product,
        AvailableQuantity: parseFloat(form.AvailableQuantity),
        RemainingQuantity: parseFloat(form.AvailableQuantity),
      });
      setMessage("Stock status created successfully!");
      setForm({ product: "", AvailableQuantity: "" });
      fetchStocks();
      if (onStockAdded) onStockAdded();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error creating stock status");
    }
  };

  const startEdit = (stock) => {
    setEditingId(stock._id);
    setEditForm({
      AvailableQuantity: stock.AvailableQuantity,
      soldQuantity: stock.soldQuantity,
      RemainingQuantity: stock.RemainingQuantity,
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => {
      const updated = { ...prev, [name]: value };
      const avail = parseFloat(updated.AvailableQuantity) || 0;
      const sold = parseFloat(updated.soldQuantity) || 0;
      updated.RemainingQuantity = avail - sold;
      return updated;
    });
  };

  const saveEdit = async (id) => {
    try {
      await API.put(`/stock-status/${id}`, {
        AvailableQuantity: parseFloat(editForm.AvailableQuantity),
        soldQuantity: parseFloat(editForm.soldQuantity),
        RemainingQuantity: parseFloat(editForm.RemainingQuantity),
      });
      setEditingId(null);
      fetchStocks();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteStock = async (id) => {
    if (!window.confirm("Are you sure you want to delete this stock status?")) return;
    try {
      await API.delete(`/stock-status/${id}`);
      fetchStocks();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Add Stock Status</h2>
        {message && (
          <div className={`px-4 py-3 rounded mb-4 ${message.includes("successfully") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {message}
          </div>
        )}
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select name="product" value={form.product} onChange={handleFormChange} className="border p-2 rounded" required>
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>{p.productName} - {p.Category}</option>
            ))}
          </select>
          <input name="AvailableQuantity" type="number" value={form.AvailableQuantity} onChange={handleFormChange} placeholder="Available Quantity" className="border p-2 rounded" required min="0" />
          <button type="submit" className="bg-green-700 text-white py-2 rounded hover:bg-green-800 font-semibold">
            Add Stock Status
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Stock Status List</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-2 px-4 border text-left">Product Name</th>
                <th className="py-2 px-4 border text-left">Category</th>
                <th className="py-2 px-4 border text-right">Unit Price</th>
                <th className="py-2 px-4 border text-right">Available Qty</th>
                <th className="py-2 px-4 border text-right">Sold Qty</th>
                <th className="py-2 px-4 border text-right">Remaining Qty</th>
                <th className="py-2 px-4 border text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((s) => (
                <tr key={s._id} className="hover:bg-gray-50">
                  {editingId === s._id ? (
                    <>
                      <td className="py-2 px-4 border font-medium">{s.product?.productName || "N/A"}</td>
                      <td className="py-2 px-4 border">{s.product?.Category || "N/A"}</td>
                      <td className="py-2 px-4 border text-right">${s.product?.UnitPrice?.toFixed(2) || "0.00"}</td>
                      <td className="py-2 px-4 border"><input name="AvailableQuantity" type="number" value={editForm.AvailableQuantity} onChange={handleEditChange} className="border p-1 w-full rounded" min="0" /></td>
                      <td className="py-2 px-4 border"><input name="soldQuantity" type="number" value={editForm.soldQuantity} onChange={handleEditChange} className="border p-1 w-full rounded" min="0" /></td>
                      <td className="py-2 px-4 border text-right font-bold">{editForm.RemainingQuantity}</td>
                      <td className="py-2 px-4 border text-center">
                        <button onClick={() => saveEdit(s._id)} className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600">Save</button>
                        <button onClick={() => setEditingId(null)} className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600">Cancel</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-2 px-4 border font-medium">{s.product?.productName || "N/A"}</td>
                      <td className="py-2 px-4 border">{s.product?.Category || "N/A"}</td>
                      <td className="py-2 px-4 border text-right">${s.product?.UnitPrice?.toFixed(2) || "0.00"}</td>
                      <td className="py-2 px-4 border text-right">{s.AvailableQuantity}</td>
                      <td className="py-2 px-4 border text-right">{s.soldQuantity}</td>
                      <td className={`py-2 px-4 border text-right font-bold ${s.RemainingQuantity <= 5 ? "text-red-600" : "text-green-600"}`}>
                        {s.RemainingQuantity}
                      </td>
                      <td className="py-2 px-4 border text-center">
                        <button onClick={() => startEdit(s)} className="bg-green-700 text-white px-3 py-1 rounded mr-2 hover:bg-green-800">Edit</button>
                        <button onClick={() => deleteStock(s._id)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {stocks.length === 0 && (
                <tr><td colSpan="7" className="text-center py-4 text-gray-500">No stock records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default StockStatusList;
