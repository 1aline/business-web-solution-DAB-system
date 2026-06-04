import React, { useState, useEffect, useCallback } from "react";
import API from "../api/axios";

function ProductList() {
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchProducts = useCallback(async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const startEdit = (product) => {
    setEditingId(product._id);
    setEditForm({
      productName: product.productName,
      Category: product.Category,
      Quantity: product.Quantity,
      UnitPrice: product.UnitPrice,
      totalPrice: product.totalPrice,
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "Quantity" || name === "UnitPrice") {
        const qty = parseFloat(updated.Quantity) || 0;
        const price = parseFloat(updated.UnitPrice) || 0;
        updated.totalPrice = (qty * price).toFixed(2);
      }
      return updated;
    });
  };

  const saveEdit = async (id) => {
    try {
      const payload = {
        ...editForm,
        Quantity: parseFloat(editForm.Quantity),
        UnitPrice: parseFloat(editForm.UnitPrice),
        totalPrice: parseFloat(editForm.totalPrice),
      };
      await API.put(`/products/${id}`, payload);
      setEditingId(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await API.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Products</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border text-left">Name</th>
              <th className="py-2 px-4 border text-left">Category</th>
              <th className="py-2 px-4 border text-right">Quantity</th>
              <th className="py-2 px-4 border text-right">Unit Price</th>
              <th className="py-2 px-4 border text-right">Total Price</th>
              <th className="py-2 px-4 border text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-gray-50">
                {editingId === p._id ? (
                  <>
                    <td className="py-2 px-4 border"><input name="productName" value={editForm.productName} onChange={handleEditChange} className="border p-1 w-full rounded" /></td>
                    <td className="py-2 px-4 border"><input name="Category" value={editForm.Category} onChange={handleEditChange} className="border p-1 w-full rounded" /></td>
                    <td className="py-2 px-4 border"><input name="Quantity" type="number" value={editForm.Quantity} onChange={handleEditChange} className="border p-1 w-full rounded" /></td>
                    <td className="py-2 px-4 border"><input name="UnitPrice" type="number" step="0.01" value={editForm.UnitPrice} onChange={handleEditChange} className="border p-1 w-full rounded" /></td>
                    <td className="py-2 px-4 border"><input name="totalPrice" type="number" value={editForm.totalPrice} className="border p-1 w-full rounded bg-gray-50" readOnly /></td>
                    <td className="py-2 px-4 border text-center">
                      <button onClick={() => saveEdit(p._id)} className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600">Save</button>
                      <button onClick={() => setEditingId(null)} className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600">Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-2 px-4 border">{p.productName}</td>
                    <td className="py-2 px-4 border">{p.Category}</td>
                    <td className="py-2 px-4 border text-right">{p.Quantity}</td>
                    <td className="py-2 px-4 border text-right">${p.UnitPrice.toFixed(2)}</td>
                    <td className="py-2 px-4 border text-right">${p.totalPrice.toFixed(2)}</td>
                    <td className="py-2 px-4 border text-center">
                      <button onClick={() => startEdit(p)} className="bg-green-700 text-white px-3 py-1 rounded mr-2 hover:bg-green-800">Edit</button>
                      <button onClick={() => deleteProduct(p._id)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan="6" className="text-center py-4 text-gray-500">No products found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ProductList;
