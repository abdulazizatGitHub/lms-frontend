'use client';
import React, { useState, useEffect } from 'react';
import { getGeneratedToken } from '@/lib/api';
import MonthlySalesChart from '@/components/admin/MonthlySalesChart';
import PageLoader from '@/components/ui/PageLoader';

export default function MonthlyReportPage() {
  const [loading, setLoading] = useState(true);
  const [monthlySalesData, setMonthly] = useState([]);
  const [prevMonthData, setPrevMonth] = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const tokens = await getGeneratedToken(1, 1000);
        const today = new Date();
        const firstCurrent = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastCurrent = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        const firstPrev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastPrev = new Date(today.getFullYear(), today.getMonth(), 0);

        const filterAndFormat = (start, end) =>
          tokens
            .filter((t) => {
              const d = new Date(t.dateTime);
              return d >= start && d <= end;
            })
            .map((t) => ({ dateOfMonth: new Date(t.dateTime).getDate(), sales: t.grandTotal }));

        setMonthly(filterAndFormat(firstCurrent, lastCurrent));
        setPrevMonth(filterAndFormat(firstPrev, lastPrev));
      } catch {
        console.error('Failed to fetch monthly data');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const topSalesData = [
    { product: 'CBC Test', sales: 100 },
    { product: 'Urine Analysis', sales: 90 },
    { product: 'X-Ray Chest', sales: 85 },
    { product: 'Blood Sugar', sales: 80 },
    { product: 'Lipid Profile', sales: 75 },
  ];

  if (loading) return <PageLoader show />;

  return (
    <div className="flex flex-col gap-6">
      {/* Charts */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h2 className="text-base font-bold mb-4">Monthly Sales</h2>
          <div className="h-75">
            <MonthlySalesChart data={monthlySalesData} xAxisKey="dateOfMonth" />
          </div>
        </div>
        <div className="card">
          <h2 className="text-base font-bold mb-4">Comparison with Last Month</h2>
          <div className="h-75">
            <MonthlySalesChart data={prevMonthData} xAxisKey="dateOfMonth" />
          </div>
        </div>
      </div>

      {/* Top Sales */}
      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-base font-bold mb-4">Top Sales of the Month</h2>
          <div className="card p-0 overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Sales</th>
                </tr>
              </thead>
              <tbody>
                {topSalesData.map((item, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.product}</td>
                    <td>{item.sales}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
