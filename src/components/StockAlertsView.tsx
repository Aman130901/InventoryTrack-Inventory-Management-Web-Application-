import React, { useState } from 'react';
import { 
  AlertTriangle, 
  AlertOctagon, 
  Truck, 
  Download, 
  Sparkles, 
  CheckCircle, 
  Boxes, 
  Clock, 
  ArrowRight,
  Plus
} from './icons';
import type { Product, Supplier } from '../types';

interface StockAlertsViewProps {
  products: Product[];
  suppliers: Supplier[];
  onOpenProductDetail: (product: Product) => void;
  onQuickReorder: (product: Product) => void;
  onBatchReorder: (products: Product[]) => void;
  selectedWarehouse: string;
}

export const StockAlertsView: React.FC<StockAlertsViewProps> = ({
  products,
  suppliers,
  onOpenProductDetail,
  onQuickReorder,
  onBatchReorder,
  selectedWarehouse,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'low' | 'out'>('all');

  // Low stock products
  const alertProducts = products.filter(p => {
    if (selectedWarehouse !== 'All' && p.warehouse && p.warehouse !== selectedWarehouse) return false;
    if (p.status === 'out_of_stock') return filterSeverity === 'all' || filterSeverity === 'critical' || filterSeverity === 'out';
    if (p.quantityOnHand <= (p.reorderPoint / 2)) return filterSeverity === 'all' || filterSeverity === 'critical';
    if (p.status === 'low_stock' || p.quantityOnHand <= p.reorderPoint) return filterSeverity === 'all' || filterSeverity === 'low';
    return false;
  }).sort((a, b) => {
    // Sort critical first
    const aUrgency = a.quantityOnHand <= 0 ? 0 : a.quantityOnHand / a.reorderPoint;
    const bUrgency = b.quantityOnHand <= 0 ? 0 : b.quantityOnHand / b.reorderPoint;
    return aUrgency - bUrgency;
  });

  const criticalCount = products.filter(p => p.status === 'out_of_stock' || p.quantityOnHand <= (p.reorderPoint / 2)).length;
  const warningCount = products.filter(p => p.status === 'low_stock' && p.quantityOnHand > (p.reorderPoint / 2)).length;

  const handleExportReorderList = () => {
    const headers = ['SKU', 'Product Name', 'Category', 'Current Qty', 'Reorder Point', 'Suggested Reorder Qty', 'Supplier', 'Estimated Cost'];
    const rows = alertProducts?.map(p => {
      const suggestedQty = Math.max(20, (p.reorderPoint * 2) - p.quantityOnHand);
      const estCost = (suggestedQty * p.unitCost).toFixed(2);
      return [
        `"${p.sku}"`,
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.category}"`,
        p.quantityOnHand,
        p.reorderPoint,
        suggestedQty,
        `"${p.supplierName}"`,
        `$${estCost}`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows?.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reorder_alerts_list_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E5DE] rounded-xl p-4 shadow-sm">
        <div>
          <div className="font-display font-bold text-base text-[#14213D] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#E8A33D]" />
            <span>Stock Alerts & Replenishment Queue</span>
          </div>
          <p className="text-xs text-[#5B6472] mt-0.5">
            {alertProducts.length} items currently at or below safety stock threshold in {selectedWarehouse}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {alertProducts.length > 0 && (
            <button
              onClick={() => onBatchReorder(alertProducts)}
              className="flex items-center gap-1.5 bg-[#14213D] hover:bg-[#1D2E52] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-sm"
            >
              <Truck className="w-3.5 h-3.5 text-[#E8A33D]" />
              <span>Batch Reorder All ({alertProducts.length})</span>
            </button>
          )}

          <button
            onClick={handleExportReorderList}
            className="flex items-center gap-1.5 bg-[#FAFAF7] hover:bg-[#F2F2EE] border border-[#E7E5DE] text-[#14213D] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#5B6472]" />
            <span>Export Reorder List</span>
          </button>
        </div>
      </div>

      {/* Severity Filter Tabs */}
      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={() => setFilterSeverity('all')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            filterSeverity === 'all'
              ? 'bg-[#14213D] text-white'
              : 'bg-white border border-[#E7E5DE] text-[#5B6472] hover:text-[#14213D]'
          }`}
        >
          All Alerts ({criticalCount + warningCount})
        </button>

        <button
          onClick={() => setFilterSeverity('critical')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            filterSeverity === 'critical'
              ? 'bg-[#C53030] text-white'
              : 'bg-white border border-[#E7E5DE] text-[#C53030] hover:bg-[#FBE8E8]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#C53030]" />
          <span>Critical Stock ({criticalCount})</span>
        </button>

        <button
          onClick={() => setFilterSeverity('low')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            filterSeverity === 'low'
              ? 'bg-[#E8A33D] text-[#14213D]'
              : 'bg-white border border-[#E7E5DE] text-[#95661C] hover:bg-[#FCF1DD]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#E8A33D]" />
          <span>Low Buffer ({warningCount})</span>
        </button>
      </div>

      {/* Alerts List matching mockup aesthetic */}
      <div className="space-y-2.5">
        {alertProducts?.map((product) => {
          const isCritical = product.status === 'out_of_stock' || product.quantityOnHand <= (product.reorderPoint / 2);
          const isOutOfStock = product.quantityOnHand <= 0;
          const supplier = suppliers.find(s => s.id === product.supplierId);
          const suggestedReorder = Math.max(25, (product.reorderPoint * 2) - product.quantityOnHand);
          const estCost = (suggestedReorder * product.unitCost).toFixed(2);

          return (
            <div
              key={product.id}
              className="bg-white border border-[#E7E5DE] hover:border-[#14213D] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-xs"
            >
              {/* Left Bar & Info */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-1.5 h-10 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: isOutOfStock 
                      ? '#8A93A3' 
                      : isCritical 
                      ? '#C53030' 
                      : '#E8A33D',
                  }}
                />
                <div className="min-w-0">
                  <div 
                    onClick={() => onOpenProductDetail(product)}
                    className="font-semibold text-sm text-[#14213D] hover:text-[#3B6E91] cursor-pointer truncate"
                  >
                    {product.name}
                  </div>
                  <div className="font-mono text-xs text-[#5B6472] flex flex-wrap items-center gap-2 mt-0.5">
                    <span>{product.sku}</span>
                    <span>·</span>
                    <span className="font-bold text-[#14213D]">{product.quantityOnHand} units left</span>
                    <span>·</span>
                    <span>Reorder threshold: {product.reorderPoint}</span>
                    <span>·</span>
                    <span>Bin: {product.binLocation}</span>
                  </div>
                </div>
              </div>

              {/* Right Reorder Actions */}
              <div className="flex items-center gap-3 flex-shrink-0 text-xs">
                <div className="text-right hidden md:block">
                  <div className="font-mono font-semibold text-[#14213D]">
                    Suggested: +{suggestedReorder} units (~${estCost})
                  </div>
                  <div className="text-[11px] text-[#5B6472]">
                    Vendor: {product.supplierName} ({supplier?.leadTimeDays || 4}d lead)
                  </div>
                </div>

                <button
                  onClick={() => onQuickReorder(product)}
                  className="px-3.5 py-2 bg-[#FAFAF7] hover:bg-[#E8A33D] hover:text-[#14213D] border border-[#E7E5DE] font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5 text-[#5B6472]" />
                  <span>Reorder</span>
                </button>
              </div>
            </div>
          );
        })}

        {alertProducts.length === 0 && (
          <div className="bg-white border border-[#E7E5DE] rounded-xl p-12 text-center text-[#5B6472]">
            <CheckCircle className="w-10 h-10 text-[#2F855A] mx-auto mb-3" />
            <h3 className="font-display font-bold text-base text-[#14213D]">
              All Inventory Levels Healthy
            </h3>
            <p className="text-xs max-w-md mx-auto mt-1 text-[#5B6472]">
              No products are currently at or below minimum safety stock reorder thresholds.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
