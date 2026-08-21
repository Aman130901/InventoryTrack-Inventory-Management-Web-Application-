import React from 'react';
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  PieChart, 
  Layers, 
  DollarSign,
  Package,
  Calendar
} from './icons';
import type { Product, Category, PurchaseOrder } from '../types';

interface ReportsViewProps {
  products: Product[];
  categories: Category[];
  orders: PurchaseOrder[];
  selectedWarehouse: string;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  products,
  categories,
  orders,
  selectedWarehouse,
}) => {
  const totalStockValue = products.reduce((acc, p) => acc + (p.quantityOnHand * p.sellPrice), 0);
  const totalCostBasis = products.reduce((acc, p) => acc + (p.quantityOnHand * p.unitCost), 0);
  const potentialProfit = totalStockValue - totalCostBasis;
  const overallMargin = totalStockValue > 0 ? ((potentialProfit / totalStockValue) * 100).toFixed(1) : '0';

  // Category values
  const catBreakdown = categories?.map(cat => {
    const prods = products.filter(p => p.category === cat.name);
    const value = prods.reduce((acc, p) => acc + (p.quantityOnHand * p.sellPrice), 0);
    const percent = totalStockValue > 0 ? Math.round((value / totalStockValue) * 100) : 0;
    return {
      name: cat.name,
      value,
      percent,
    };
  }).sort((a, b) => b.value - a.value);

  // Top moving products list
  const topMovers = [
    { name: 'Cordless Drill 18V Brushless', sku: 'INV-4471', unitsMoved: 128, revenue: 11392, trendPct: 14, isUp: true },
    { name: 'Safety Goggles UV-Shield', sku: 'INV-2210', unitsMoved: 310, revenue: 2015, trendPct: 9, isUp: true },
    { name: 'Zip Ties 200mm Heavy Duty', sku: 'INV-7741', unitsMoved: 540, revenue: 2565, trendPct: -3, isUp: false },
    { name: 'Packing Tape 48mm x 66m', sku: 'INV-3387', unitsMoved: 402, revenue: 1286, trendPct: 6, isUp: true },
  ];

  const handlePrintPDF = () => {
    window.print();
  };

  const handleExportSummaryCSV = () => {
    const headers = ['Category', 'Value ($)', 'Share (%)'];
    const rows = catBreakdown?.map(c => [
      `"${c.name}"`,
      c.value.toFixed(2),
      `${c.percent}%`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows?.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `inventory_analytics_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E5DE] rounded-xl p-4 shadow-sm">
        <div>
          <div className="font-display font-bold text-base text-[#14213D] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#E8A33D]" />
            <span>Warehouse Analytics & Financial Ledger</span>
          </div>
          <p className="text-xs text-[#5B6472] mt-0.5">
            Audit periods & stock turnover velocity for {selectedWarehouse}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportSummaryCSV}
            className="flex items-center gap-1.5 bg-[#FAFAF7] hover:bg-[#F2F2EE] border border-[#E7E5DE] text-[#14213D] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#5B6472]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-1.5 bg-[#14213D] hover:bg-[#1D2E52] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>Print Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E7E5DE] rounded-xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-[#5B6472] uppercase tracking-wider">
            Total Inventory Valuation (Sell)
          </span>
          <div className="font-display text-2xl font-bold text-[#14213D] mt-2 font-mono">
            ${totalStockValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-[#2F855A] font-medium mt-1">
            ▲ High liquidity assets
          </div>
        </div>

        <div className="bg-white border border-[#E7E5DE] rounded-xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-[#5B6472] uppercase tracking-wider">
            Wholesale Cost Basis
          </span>
          <div className="font-display text-2xl font-bold text-[#14213D] mt-2 font-mono">
            ${totalCostBasis.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-[#5B6472] font-medium mt-1">
            Capital deployed on floor
          </div>
        </div>

        <div className="bg-white border border-[#E7E5DE] rounded-xl p-4 shadow-sm">
          <span className="text-[11px] font-semibold text-[#5B6472] uppercase tracking-wider">
            Projected Unrealized Margin
          </span>
          <div className="font-display text-2xl font-bold text-[#2F855A] mt-2 font-mono">
            +${potentialProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({overallMargin}%)
          </div>
          <div className="text-xs text-[#5B6472] font-medium mt-1">
            Gross margin across {products.length} SKUs
          </div>
        </div>
      </div>

      {/* Charts Grid matching mockup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Trend Bars */}
        <div className="bg-white border border-[#E7E5DE] rounded-xl p-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-[#14213D] mb-4">
            Stock Valuation Trend (4-Week Rolling)
          </h3>
          <div className="h-44 flex items-end justify-between gap-6 px-4 border-b border-[#E7E5DE] pb-2">
            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full max-w-[38px] bg-[#1D2E52] rounded-t" style={{ height: '50%' }} />
              <span className="font-mono text-xs text-[#5B6472]">Wk 1</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full max-w-[38px] bg-[#1D2E52] rounded-t" style={{ height: '62%' }} />
              <span className="font-mono text-xs text-[#5B6472]">Wk 2</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full max-w-[38px] bg-[#E8A33D] rounded-t" style={{ height: '80%' }} />
              <span className="font-mono text-xs text-[#5B6472]">Wk 3</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full max-w-[38px] bg-[#1D2E52] rounded-t" style={{ height: '74%' }} />
              <span className="font-mono text-xs text-[#5B6472]">Wk 4</span>
            </div>
          </div>
          <div className="mt-3 text-xs text-[#5B6472] flex items-center justify-between">
            <span>Peak intake: Week 3 restock cycle</span>
            <span className="font-mono font-bold text-[#2F855A]">▲ +$28,400 net delta</span>
          </div>
        </div>

        {/* Value by Category Donut/Pie */}
        <div className="bg-white border border-[#E7E5DE] rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <h3 className="font-display font-bold text-sm text-[#14213D] mb-3">
            Valuation Distribution by Category
          </h3>
          <div className="flex items-center gap-6">
            
            {/* Visual Pie Donut */}
            <div 
              className="w-32 h-32 rounded-full flex-shrink-0 border-4 border-white shadow-md"
              style={{
                background: (() => {
                  if (!catBreakdown || catBreakdown.length === 0) return '#E7E5DE';
                  let gradient = 'conic-gradient(';
                  let currentPct = 0;
                  const colors = ['#1D2E52', '#E8A33D', '#2F855A', '#3B6E91', '#8A93A3', '#9B51E0', '#E28743'];
                  
                  catBreakdown.forEach((cat, idx) => {
                    const color = colors[idx % colors.length];
                    const isLast = idx === catBreakdown.length - 1;
                    const nextPct = isLast ? 100 : currentPct + cat.percent;
                    gradient += `${color} ${currentPct}% ${nextPct}%, `;
                    currentPct = nextPct;
                  });
                  // Clean up trailing comma
                  gradient = gradient.slice(0, -2) + ')';
                  return gradient;
                })()
              }}
            />
            {/* Legend */}
            <div className="space-y-1.5 text-xs flex-1 max-h-32 overflow-y-auto pr-2">
              {catBreakdown?.map((cat, idx) => {
                const colors = ['#1D2E52', '#E8A33D', '#2F855A', '#3B6E91', '#8A93A3', '#9B51E0', '#E28743'];
                const color = colors[idx % colors.length];
                return (
                  <div key={cat.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 overflow-hidden mr-2">
                      <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: color }} />
                      <span className="truncate" title={cat.name}>{cat.name}</span>
                    </div>
                    <span className="font-mono font-semibold text-[#14213D] flex-shrink-0">{cat.percent}%</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-[#E7E5DE] text-[11px] text-[#8A93A3] font-mono">
            Updated based on live Firestore unit balances
          </div>
        </div>
      </div>

      {/* Top Moving Products Table */}
      <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E7E5DE] flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#14213D]">
            Top Moving Inventory Items (30-Day Velocity)
          </h3>
          <span className="text-xs text-[#5B6472]">
            Warehouse 01 Fast Movers
          </span>
        </div>
        <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E7E5DE] bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-[#5B6472]">
              <th className="py-2.5 px-5 font-semibold">SKU / Product</th>
              <th className="py-2.5 px-4 font-semibold">Units Dispatched</th>
              <th className="py-2.5 px-4 font-semibold">Total Revenue</th>
              <th className="py-2.5 px-5 font-semibold text-right">Trend Velocity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E5DE]">
            {topMovers?.map((item, idx) => (
              <tr key={idx} className="hover:bg-[#FCFCFA] transition-colors">
                <td className="py-3 px-5 font-semibold text-[#14213D]">
                  <div>{item.name}</div>
                  <div className="font-mono text-[11px] text-[#5B6472] font-normal">{item.sku}</div>
                </td>
                <td className="py-3 px-4 font-mono font-medium text-[#14213D]">
                  {item.unitsMoved.toLocaleString()} units
                </td>
                <td className="py-3 px-4 font-mono font-bold text-[#14213D]">
                  ${item.revenue.toLocaleString()}
                </td>
                <td className="py-3 px-5 text-right whitespace-nowrap">
                  <span className={`inline-flex items-center gap-1 font-mono font-semibold ${
                    item.isUp ? 'text-[#2F855A]' : 'text-[#C53030]'
                  }`}>
                    {item.isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                    <span>{Math.abs(item.trendPct)}%</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
            </div>
      </div>
    </div>
  );
};
