import React, { useState } from "react";
import API from "../api/axios";

function DailyStockReport() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    setError("");
    try {
      const res = await API.get("/reports/stock/daily");
      setReport(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching report");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Daily Stock Status Report</h2>
      <button
        onClick={fetchReport}
        className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-800 font-semibold mb-6"
      >
        Generate Report
      </button>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      {report && (
        <>
          <div className="bg-green-50 p-4 rounded mb-4">
            <p className="text-lg font-semibold">Report Date: {report.date}</p>
          </div>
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
                </tr>
              </thead>
              <tbody>
                {report.report.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border font-medium">{item.productName}</td>
                    <td className="py-2 px-4 border">{item.Category}</td>
                    <td className="py-2 px-4 border text-right">${item.UnitPrice?.toFixed(2)}</td>
                    <td className="py-2 px-4 border text-right">{item.AvailableQuantity}</td>
                    <td className="py-2 px-4 border text-right">{item.soldQuantity}</td>
                    <td className={`py-2 px-4 border text-right font-bold ${item.RemainingQuantity <= 5 ? "text-red-600" : "text-green-600"}`}>
                      {item.RemainingQuantity}
                    </td>
                  </tr>
                ))}
                {report.report.length === 0 && (
                  <tr><td colSpan="6" className="text-center py-4 text-gray-500">No stock data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default DailyStockReport;
