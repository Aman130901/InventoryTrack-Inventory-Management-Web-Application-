import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertCircle, 
  Truck, 
  Package, 
  DollarSign, 
  Sparkles, 
  ArrowRight, 
  Scan,
  RefreshCw,
  TrendingUp,
  Clock,
  Plus
} from './icons';
import type { Product, PurchaseOrder, ActivityLog, Supplier } from '../types';
import type { PageView } from './Sidebar';
import { getRestockAdvice, RestockAdvisorResult } from '../services/logisticsService';

interface DashboardViewProps {
  products: Product[];
  purchaseOrders: PurchaseOrder[];
  activityLogs: ActivityLog[];
  suppliers: Supplier[];
  onNavigate: (page: PageView) => void;
  onOpenProductDetail: (product: Product) => void;
  onQuickReorder: (product: Product) => void;
  onOpenScanner: () => void;
  onNewProduct: () => void;
  selectedWarehouse: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  products,
  purchaseOrders,
  activityLogs,
  suppliers,
  onNavigate,
  onOpenProductDetail,
  onQuickReorder,
  onOpenScanner,
  onNewProduct,
  selectedWarehouse,
}) => {
  const [isAnalyzingAI, setIsAnalyzingAI] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<RestockAdvisorResult | null>(null);

  // Filter products by selected warehouse if applicable
  const warehouseProducts = products.filter(p => !p.warehouse || p.warehouse === selectedWarehouse || selectedWarehouse === 'All');
  
  // Calculate top metrics
  const totalSkus = warehouseProducts.length;
  const totalStockValue = warehouseProducts.reduce((acc, p) => acc + (p.quantityOnHand * p.sellPrice), 0);
  const lowStockItems = warehouseProducts.filter(p => p.status === 'low_stock' || p.status === 'out_of_stock');
  const criticalItems = warehouseProducts.filter(p => p.status === 'out_of_stock' || p.quantityOnHand <= (p.reorderPoint / 2));
  
  const pendingOrders = purchaseOrders.filter(o => o.status === 'placed' || o.status === 'in_transit');
  const arrivingToday = purchaseOrders.filter(o => o.status === 'in_transit');

  // Handle AI analysis
  const handleRunAIAnalysis = async () => {
    setIsAnalyzingAI(true);
    try {
      const result = await getRestockAdvice(lowStockItems, selectedWarehouse);
      setAiAdvice(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingAI(false);
    }
  };

  // 7-day movement mock distribution data with dynamic heights
  const movementDays = [
    { day: 'Mon', inQty: 120, outQty: 85, heightPct: 70, isPeak: false },
    { day: 'Tue', inQty: 60, outQty: 95, heightPct: 45, isPeak: false },
    { day: 'Wed', inQty: 240, outQty: 110, heightPct: 88, isPeak: true },
    { day: 'Thu', inQty: 80, outQty: 70, heightPct: 55, isPeak: false },
    { day: 'Fri', inQty: 140, outQty: 120, heightPct: 64, isPeak: false },
    { day: 'Sat', inQty: 30, outQty: 40, heightPct: 30, isPeak: false },
    { day: 'Sun', inQty: 190, outQty: 80, heightPct: 75, isPeak: true },
  ];

  return (
    <div className="space-y-6">
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total SKUs */}
        <div 
          onClick={() => onNavigate('inventory')}
          className="bg-white border border-[#E7E5DE] rounded-xl p-4.5 shadow-sm hover:border-[#14213D] cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#5B6472] uppercase tracking-wider">
              Total SKUs
            </span>
            <Package className="w-4 h-4 text-[#8A93A3] group-hover:text-[#14213D] transition-colors" />
          </div>
          <div className="font-display text-2xl font-bold text-[#14213D] mt-2">
            {totalSkus.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 text-xs text-[#2F855A] font-medium mt-1.5">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>3.2% vs last month</span>
          </div>
        </div>

        {/* Stock Value */}
        <div 
          onClick={() => onNavigate('reports')}
          className="bg-white border border-[#E7E5DE] rounded-xl p-4.5 shadow-sm hover:border-[#14213D] cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#5B6472] uppercase tracking-wider">
              Stock Value
            </span>
            <DollarSign className="w-4 h-4 text-[#8A93A3] group-hover:text-[#14213D] transition-colors" />
          </div>
          <div className="font-display text-2xl font-bold text-[#14213D] mt-2 font-mono">
            ${totalStockValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1 text-xs text-[#2F855A] font-medium mt-1.5">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>1.8% vs last month</span>
          </div>
        </div>

        {/* Low Stock Items */}
        <div 
          onClick={() => onNavigate('alerts')}
          className="bg-white border border-[#E7E5DE] rounded-xl p-4.5 shadow-sm hover:border-[#E8A33D] cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#5B6472] uppercase tracking-wider">
              Low Stock Items
            </span>
            <AlertCircle className="w-4 h-4 text-[#E8A33D] group-hover:scale-110 transition-transform" />
          </div>
          <div className="font-display text-2xl font-bold text-[#14213D] mt-2 flex items-baseline gap-2">
            <span>{lowStockItems.length}</span>
            {criticalItems.length > 0 && (
              <span className="text-xs font-mono font-semibold text-[#C53030] bg-[#FBE8E8] px-1.5 py-0.5 rounded">
                {criticalItems.length} critical
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-[#C53030] font-medium mt-1.5">
            <span>Requires restocking review</span>
          </div>
        </div>

        {/* Pending Orders */}
        <div 
          onClick={() => onNavigate('orders')}
          className="bg-white border border-[#E7E5DE] rounded-xl p-4.5 shadow-sm hover:border-[#14213D] cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#5B6472] uppercase tracking-wider">
              Pending Orders
            </span>
            <Truck className="w-4 h-4 text-[#8A93A3] group-hover:text-[#14213D] transition-colors" />
          </div>
          <div className="font-display text-2xl font-bold text-[#14213D] mt-2">
            {pendingOrders.length}
          </div>
          <div className="text-xs text-[#5B6472] font-medium mt-1.5">
            {arrivingToday.length} in transit this week
          </div>
        </div>
      </div>

      {/* AI Intelligence Banner */}
      <div className="bg-[#14213D] text-white rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#1D2E52] shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E8A33D]/20 text-[#E8A33D] flex items-center justify-center flex-shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="font-display font-bold text-sm tracking-tight flex items-center gap-2">
              <span>Inventory & Restock Intelligence</span>
              <span className="text-[10px] font-mono uppercase bg-[#E8A33D] text-[#14213D] px-1.5 py-0.2 rounded font-bold">
                Smart Engine
              </span>
            </div>
            <p className="text-xs text-[#B9C0D2] mt-0.5 max-w-2xl">
              {aiAdvice 
                ? aiAdvice.urgencySummary 
                : "Analyze current stock burn velocity against supplier lead times to optimize safety buffers."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            onClick={handleRunAIAnalysis}
            disabled={isAnalyzingAI}
            className="flex items-center gap-1.5 bg-[#E8A33D] hover:bg-[#DB9630] disabled:opacity-50 text-[#14213D] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzingAI ? 'animate-spin' : ''}`} />
            <span>{isAnalyzingAI ? 'Analyzing...' : 'Run Restock Advisor'}</span>
          </button>
          <button
            onClick={() => onNavigate('suppliers')}
            className="flex items-center gap-1 bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          >
            <span>Find Suppliers (Maps)</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* AI Advice Modal/Card if generated */}
      {aiAdvice && (
        <div className="bg-[#FCF1DD] border border-[#E8A33D]/40 rounded-xl p-4 text-[#14213D]">
          <div className="flex items-center justify-between mb-2.5">
            <div className="font-display font-bold text-sm text-[#14213D] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E8A33D]" />
              <span>Recommended Replenishment Schedule</span>
            </div>
            <button 
              onClick={() => setAiAdvice(null)}
              className="text-xs text-[#5B6472] hover:text-[#14213D] font-mono"
            >
              ✕ Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mb-3">
            {aiAdvice.recommendations?.map((rec, idx) => (
              <div key={idx} className="bg-white rounded-lg p-3 border border-[#E7E5DE]">
                <div className="flex items-center justify-between font-bold">
                  <span className="font-mono text-[#5B6472]">{rec.sku}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                    rec.urgency === 'CRITICAL' ? 'bg-[#FBE8E8] text-[#C53030]' : 'bg-[#FCF1DD] text-[#95661C]'
                  }`}>
                    {rec.urgency}
                  </span>
                </div>
                <div className="font-semibold text-sm mt-1 text-[#14213D]">{rec.productName}</div>
                <div className="text-[#5B6472] mt-1 text-[11.5px]">{rec.reasoning}</div>
                <div className="mt-2 pt-2 border-t border-[#E7E5DE] flex items-center justify-between font-mono font-semibold text-[#14213D]">
                  <span>Order +{rec.suggestedReorderQty} units</span>
                  <span>~${rec.estimatedCost}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="text-[11.5px] text-[#5B6472] italic bg-white/60 p-2 rounded border border-[#E7E5DE]">
            💡 <strong>Logistics Tip:</strong> {aiAdvice.savingsTip}
          </div>
        </div>
      )}

      {/* Grid 2: Movement Chart & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Stock Movement - 7 Days (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#E7E5DE] rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-sm font-bold text-[#14213D]">
                Stock Movement — Last 7 Days
              </h3>
              <p className="text-xs text-[#5B6472] mt-0.5">
                Inbound dock receipts vs outbound order shipments
              </p>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-[#3B6E91] hover:underline flex items-center gap-1"
            >
              <span>View report</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Bar Chart Representation */}
          <div className="h-44 flex items-end justify-between gap-3 pt-6 px-2 border-b border-[#E7E5DE] pb-2">
            {movementDays?.map((item, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -translate-y-16 bg-[#14213D] text-white text-[10px] font-mono px-2 py-1 rounded shadow-lg pointer-events-none z-10">
                  <div>In: +{item.inQty}</div>
                  <div>Out: -{item.outQty}</div>
                </div>
                {/* Bar */}
                <div className="w-full flex items-end justify-center h-32">
                  <div
                    className={`w-full max-w-[28px] rounded-t transition-all group-hover:opacity-90 ${
                      item.isPeak ? 'bg-[#E8A33D]' : 'bg-[#1D2E52]'
                    }`}
                    style={{ height: `${item.heightPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#5B6472] font-mono">
                  {item.day}
                </span>
              </div>
            ))}
          </div>

          {/* Chart Legend */}
          <div className="flex items-center justify-center gap-6 mt-3 text-xs text-[#5B6472]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-[#1D2E52]" />
              <span>Standard Volume</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-[#E8A33D]" />
              <span>Peak Intake Dispatch</span>
            </div>
          </div>
        </div>

        {/* Low Stock Quick List (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#E7E5DE] rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-display text-sm font-bold text-[#14213D]">
                Low Stock Thresholds
              </h3>
              <p className="text-xs text-[#5B6472] mt-0.5">
                Items requiring immediate purchase order
              </p>
            </div>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs font-semibold text-[#3B6E91] hover:underline"
            >
              View all ({lowStockItems.length})
            </button>
          </div>

          {/* List items */}
          <div className="divide-y divide-[#E7E5DE] flex-1">
            {lowStockItems.slice(0, 5)?.map((item) => (
              <div 
                key={item.id}
                className="py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-[#FAFAF7] px-1 rounded transition-colors"
              >
                <div 
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => onOpenProductDetail(item)}
                >
                  <div className="font-semibold text-[#14213D] truncate hover:text-[#3B6E91]">
                    {item.name}
                  </div>
                  <div className="font-mono text-[11px] text-[#5B6472] flex items-center gap-2">
                    <span>{item.sku}</span>
                    <span>·</span>
                    <span>Bin {item.binLocation}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold font-mono ${
                    item.quantityOnHand <= (item.reorderPoint / 2)
                      ? 'bg-[#FBE8E8] text-[#C53030]'
                      : 'bg-[#FCF1DD] text-[#95661C]'
                  }`}>
                    {item.quantityOnHand} left
                  </span>
                  <button
                    onClick={() => onQuickReorder(item)}
                    className="px-2 py-1 rounded bg-[#FAFAF7] hover:bg-[#E8A33D] hover:text-[#14213D] border border-[#E7E5DE] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Reorder
                  </button>
                </div>
              </div>
            ))}

            {lowStockItems.length === 0 && (
              <div className="py-8 text-center text-xs text-[#5B6472]">
                ✓ All inventory items are above safety stock reorder thresholds.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Recent Activity Table */}
      <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E7E5DE] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#8A93A3]" />
            <h3 className="font-display text-sm font-bold text-[#14213D]">
              Real-time Activity Stream
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[#5B6472] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Firestore Sync
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E7E5DE] bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-[#5B6472]">
                <th className="py-2.5 px-5 font-semibold">Time</th>
                <th className="py-2.5 px-4 font-semibold">SKU / Ref</th>
                <th className="py-2.5 px-4 font-semibold">Item / Description</th>
                <th className="py-2.5 px-4 font-semibold">Action</th>
                <th className="py-2.5 px-4 font-semibold">Qty</th>
                <th className="py-2.5 px-5 font-semibold">User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5DE]">
              {activityLogs.slice(0, 7)?.map((log) => (
                <tr key={log.id} className="hover:bg-[#FCFCFA] transition-colors">
                  <td className="py-3 px-5 font-mono text-[#5B6472] whitespace-nowrap">
                    {log.timeFormatted || new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-[#14213D]">
                    {log.sku}
                  </td>
                  <td className="py-3 px-4 text-[#14213D] font-medium">
                    <div>{log.itemName}</div>
                    {log.notes && <div className="text-[11px] text-[#5B6472]">{log.notes}</div>}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {log.action === 'stock_in' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E4F3EA] text-[#2F855A]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]" />
                        Stock in
                      </span>
                    )}
                    {log.action === 'stock_out' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEEEEA] text-[#5B6472]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5B6472]" />
                        Stock out
                      </span>
                    )}
                    {log.action === 'reorder_due' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FBE8E8] text-[#C53030]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C53030]" />
                        Reorder due
                      </span>
                    )}
                    {log.action === 'order_placed' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCF1DD] text-[#95661C]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E8A33D]" />
                        PO Placed
                      </span>
                    )}
                    {log.action === 'order_received' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E4F3EA] text-[#2F855A]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]" />
                        Shipment In
                      </span>
                    )}
                    {log.action === 'product_created' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E7E5DE] text-[#14213D]">
                        Created
                      </span>
                    )}
                    {log.action === 'product_updated' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAFAF7] text-[#5B6472] border border-[#E7E5DE]">
                        Updated
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold">
                    {log.qtyChange !== undefined && log.qtyChange !== 0 ? (
                      <span className={log.qtyChange > 0 ? 'text-[#2F855A]' : 'text-[#5B6472]'}>
                        {log.qtyChange > 0 ? `+${log.qtyChange}` : log.qtyChange}
                      </span>
                    ) : (
                      <span className="text-[#8A93A3]">-</span>
                    )}
                  </td>
                  <td className="py-3 px-5 text-[#5B6472] whitespace-nowrap">
                    {log.userName}
                  </td>
                </tr>
              ))}

              {activityLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#5B6472]">
                    No activity logs recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
