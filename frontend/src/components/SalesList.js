import React, { useState, useEffect, useCallback } from "react";
import API from "../api/axios";

function SalesList() {
  const [sales, setSales] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchSales = useCallback(async () => {
    try {
      const res = await API.get("/sales");
      setSales(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => { fetchSales(); }, [fetchSales]);

  const startEdit = (sale) => {
    setEditingId(sale._id);
    setEditForm({
      SoldQuantity: sale.SoldQuantity,
      soldUnitPrice: sale.soldUnitPrice,
      SalesDate: new Date(sale.SalesDate).toISOString().split("T")[0],
    });
  };

  const handleEditChange = (e) => {
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveEdit = async (id) => {
    try {
      const payload = {
        ...editForm,
        SoldQuantity: parseFloat(editForm.SoldQuantity),
        soldUnitPrice: parseFloat(editForm.soldUnitPrice),
      };
      await API.put(`/sales/${id}`, payload);
      setEditingId(null);
      fetchSales();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSale = async (id) => {
    if (!window.confirm("Are you sure you want to delete this sale?")) return;
    try {
      await API.delete(`/sales/${id}`);
      fetchSales();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Sales Records</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border text-left">Product</th>
              <th className="py-2 px-4 border text-left">Category</th>
              <th className="py-2 px-4 border text-right">Sold Qty</th>
              <th className="py-2 px-4 border text-right">Unit Price</th>
              <th className="py-2 px-4 border text-right">Total</th>
              <th className="py-2 px-4 border text-left">Date</th>
              <th className="py-2 px-4 border text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s._id} className="hover:bg-gray-50">
                {editingId === s._id ? (
                  <>
                    <td className="py-2 px-4 border">{s.product?.productName}</td>
                    <td className="py-2 px-4 border">{s.product?.Category}</td>
                    <td className="py-2 px-4 border"><input name="SoldQuantity" type="number" value={editForm.SoldQuantity} onChange={handleEditChange} className="border p-1 w-full rounded" /></td>
                    <td className="py-2 px-4 border"><input name="soldUnitPrice" type="number" step="0.01" value={editForm.soldUnitPrice} onChange={handleEditChange} className="border p-1 w-full rounded" /></td>
                    <td className="py-2 px-4 border text-right">${(parseFloat(editForm.SoldQuantity || 0) * parseFloat(editForm.soldUnitPrice || 0)).toFixed(2)}</td>
                    <td className="py-2 px-4 border"><input name="SalesDate" type="date" value={editForm.SalesDate} onChange={handleEditChange} className="border p-1 w-full rounded" /></td>
                    <td className="py-2 px-4 border text-center">
                      <button onClick={() => saveEdit(s._id)} className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600">Save</button>
                      <button onClick={() => setEditingId(null)} className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600">Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-2 px-4 border">{s.product?.productName}</td>
                    <td className="py-2 px-4 border">{s.product?.Category}</td>
                    <td className="py-2 px-4 border text-right">{s.SoldQuantity}</td>
                    <td className="py-2 px-4 border text-right">${s.soldUnitPrice.toFixed(2)}</td>
                    <td className="py-2 px-4 border text-right">${(s.SoldQuantity * s.soldUnitPrice).toFixed(2)}</td>
                    <td className="py-2 px-4 border">{new Date(s.SalesDate).toLocaleDateString()}</td>
                    <td className="py-2 px-4 border text-center">
                      <button onClick={() => startEdit(s)} className="bg-green-700 text-white px-3 py-1 rounded mr-2 hover:bg-green-800">Edit</button>
                      <button onClick={() => deleteSale(s._id)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {sales.length === 0 && (
              <tr><td colSpan="7" className="text-center py-4 text-gray-500">No sales records found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SalesList;
