import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import MenuBar from "./components/MenuBar";
import ProductForm from "./components/ProductForm";
import ProductList from "./components/ProductList";
import SalesForm from "./components/SalesForm";
import SalesList from "./components/SalesList";
import StockStatusList from "./components/StockStatusList";
import DailySalesReport from "./components/DailySalesReport";
import DailyStockReport from "./components/DailyStockReport";
import API from "./api/axios";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [productRefreshKey, setProductRefreshKey] = useState(0);
  const [saleRefreshKey, setSaleRefreshKey] = useState(0);
  const [stockRefreshKey, setStockRefreshKey] = useState(0);

  useEffect(() => {
    API.get("/auth/me")
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await API.post("/auth/logout");
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="*" element={<Login onLogin={setUser} />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <MenuBar username={user.username} onLogout={handleLogout} />
        <div className="p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/products" />} />
            <Route path="/products" element={<><ProductForm onProductAdded={() => setProductRefreshKey(k => k + 1)} /><ProductList key={productRefreshKey} /></>} />
            <Route path="/sales" element={<><SalesForm onSaleAdded={() => setSaleRefreshKey(k => k + 1)} /><SalesList key={saleRefreshKey} /></>} />
            <Route path="/stock-status" element={<StockStatusList key={stockRefreshKey} onStockAdded={() => setStockRefreshKey(k => k + 1)} />} />
            <Route path="/reports/sales" element={<DailySalesReport />} />
            <Route path="/reports/stock" element={<DailyStockReport />} />
            <Route path="*" element={<Navigate to="/products" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
