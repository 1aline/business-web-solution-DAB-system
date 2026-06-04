import React, { useState } from "react";
import API from "../api/axios";

function DailySalesReport() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    setError("");
    try {
      const res = await API.get(`/reports/sales/daily?date=${date}`);
      setReport(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching report");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Daily Sales Report</h2>
      <div className="flex items-center space-x-4 mb-6">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border p-2 rounded"
        />
        <button
          onClick={fetchReport}
          className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-800 font-semibold"
        >
          Generate Report
        </button>
      </div>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      {report && (
        <>
          <div className="bg-green-50 p-4 rounded mb-4">
            <p className="text-lg font-semibold">Report Date: {report.date}</p>
            <p className="text-2xl font-bold text-green-800">
              Total Sales: ${report.totalSales.toFixed(2)}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="py-2 px-4 border text-left">Product</th>
                  <th className="py-2 px-4 border text-left">Category</th>
                  <th className="py-2 px-4 border text-right">Sold Qty</th>
                  <th className="py-2 px-4 border text-right">Unit Price</th>
                  <th className="py-2 px-4 border text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {report.sales.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border">{s.product?.productName}</td>
                    <td className="py-2 px-4 border">{s.product?.Category}</td>
                    <td className="py-2 px-4 border text-right">{s.SoldQuantity}</td>
                    <td className="py-2 px-4 border text-right">${s.soldUnitPrice.toFixed(2)}</td>
                    <td className="py-2 px-4 border text-right">${(s.SoldQuantity * s.soldUnitPrice).toFixed(2)}</td>
                  </tr>
                ))}
                {report.sales.length === 0 && (
                  <tr><td colSpan="5" className="text-center py-4 text-gray-500">No sales for this date</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default DailySalesReport;
