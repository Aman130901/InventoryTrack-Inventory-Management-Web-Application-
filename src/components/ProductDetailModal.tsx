import React, { useState } from 'react';
import { 
  X, 
  Edit, 
  Printer, 
  Truck, 
  PlusCircle, 
  MinusCircle, 
  MapPin, 
  ExternalLink, 
  Clock, 
  ShieldCheck,
  TrendingUp,
  Boxes,
  Barcode as BarcodeIcon,
  QrCode as QrCodeIcon
} from './icons';
import { QRCodeSVG } from 'qrcode.react';
import type { Product, Supplier } from '../types';
import { BarcodeVisual } from './BarcodeVisual';

interface ProductDetailModalProps {
  product: Product | null;
  supplier?: Supplier;
  onClose: () => void;
  onEdit: (product: Product) => void;
  onQuickAdjust: (product: Product, type: 'in' | 'out') => void;
  onCreatePO: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  supplier,
  onClose,
  onEdit,
  onQuickAdjust,
  onCreatePO,
}) => {
  const [showQrCode, setShowQrCode] = useState(false);

  if (!product) return null;

  const profitMarginDollar = product.sellPrice - product.unitCost;
  const profitMarginPercent = product.sellPrice > 0 
    ? ((profitMarginDollar / product.sellPrice) * 100).toFixed(1) 
    : '0.0';

  // Sample movement records
  const sampleMovements = [
    { date: 'Aug 19', type: 'in', qty: 40, ref: 'Inbound PO-2026-0842' },
    { date: 'Aug 12', type: 'out', qty: -8, ref: 'Dispatch order #9941' },
    { date: 'Aug 04', type: 'out', qty: -5, ref: 'Floor maintenance release' },
    { date: 'Jul 27', type: 'in', qty: 60, ref: 'Wholesale shipment dock #3' },
  ];

  const handlePrintLabel = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 pt-16 sm:pt-4 overflow-y-auto animate-fade">
      <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-4 sm:my-8">
        {/* Modal Topbar */}
        <div className="bg-[#14213D] text-white px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
            <div className="hidden sm:block flex-shrink-0">
              <BarcodeVisual code={product.sku} height={20} color="#E8A33D" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display font-bold text-base sm:text-lg leading-snug text-white break-words">
                {product.name}
              </h2>
              <div className="text-[11px] sm:text-xs text-[#B9C0D2] font-mono flex flex-wrap items-center gap-1.5 sm:gap-2 mt-0.5">
                <span>SKU: {product.sku}</span>
                <span>·</span>
                <span>{product.category}</span>
                <span>·</span>
                <span>{product.warehouse || 'Warehouse 01'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(product)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#8A93A3] hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Hero Row: Barcode/QR Box + Primary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Scannable Badge & Code Generator (4 cols) */}
            <div className="md:col-span-4 bg-[#FAFAF7] border border-[#E7E5DE] rounded-xl p-4 flex flex-col items-center justify-center text-center">
              <div className="flex items-center justify-center gap-2 mb-3 bg-white p-1 rounded-lg border border-[#E7E5DE] w-full">
                <button
                  onClick={() => setShowQrCode(false)}
                  className={`flex-1 py-1 text-[11px] font-semibold rounded ${
                    !showQrCode ? 'bg-[#14213D] text-white' : 'text-[#5B6472] hover:text-[#14213D]'
                  }`}
                >
                  Barcode
                </button>
                <button
                  onClick={() => setShowQrCode(true)}
                  className={`flex-1 py-1 text-[11px] font-semibold rounded ${
                    showQrCode ? 'bg-[#14213D] text-white' : 'text-[#5B6472] hover:text-[#14213D]'
                  }`}
                >
                  QR Code
                </button>
              </div>

              {/* Visual display */}
              <div className="w-full min-h-[140px] bg-white border border-[#E7E5DE] rounded-lg p-3 flex flex-col items-center justify-center shadow-xs">
                {showQrCode ? (
                  <QRCodeSVG 
                    value={JSON.stringify({ sku: product.sku, name: product.name, bin: product.binLocation })}
                    size={110}
                    level="M"
                  />
                ) : (
                  <div className="space-y-2 text-center">
                    <BarcodeVisual code={product.sku} height={40} color="#14213D" showText={true} />
                    <div className="font-mono text-[10px] text-[#5B6472]">
                      UPC: {product.barcode || '849201948201'}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2 w-full">
                <button
                  onClick={handlePrintLabel}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold bg-white border border-[#E7E5DE] hover:bg-[#F2F2EE] text-[#14213D] rounded-lg transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-[#5B6472]" />
                  <span>Print Shelf Label</span>
                </button>
              </div>
            </div>

            {/* Core Metrics Grid (8 cols) */}
            <div className="md:col-span-8 bg-white border border-[#E7E5DE] rounded-xl p-4 divide-y divide-[#E7E5DE] text-xs">
              <div className="pb-2.5 flex items-center justify-between">
                <span className="text-[#5B6472]">Quantity on Hand</span>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-bold text-[#14213D]">
                    {product.quantityOnHand} units
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onQuickAdjust(product, 'in')}
                      className="px-2 py-0.5 rounded bg-[#E4F3EA] text-[#2F855A] hover:bg-[#C8EAD5] font-semibold text-[11px] transition-colors"
                    >
                      + Stock In
                    </button>
                    <button
                      onClick={() => onQuickAdjust(product, 'out')}
                      className="px-2 py-0.5 rounded bg-[#FBE8E8] text-[#C53030] hover:bg-[#F6D0D0] font-semibold text-[11px] transition-colors"
                    >
                      - Stock Out
                    </button>
                  </div>
                </div>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5B6472]">Reorder Safety Threshold</span>
                <span className="font-mono font-semibold text-[#14213D]">
                  {product.reorderPoint} units (Minimum buffer)
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5B6472]">Storage Bin Location</span>
                <span className="font-mono font-bold text-xs bg-[#FAFAF7] px-2 py-0.5 rounded border border-[#E7E5DE] text-[#14213D]">
                  {product.binLocation}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5B6472]">Unit Cost / Sell Price</span>
                <div className="font-mono font-semibold text-[#14213D]">
                  ${product.unitCost.toFixed(2)} cost <span className="text-[#8A93A3]">/</span> ${product.sellPrice.toFixed(2)} retail
                </div>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5B6472]">Gross Profit Margin</span>
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="font-semibold text-[#2F855A]">+${profitMarginDollar.toFixed(2)}</span>
                  <span className="text-[#5B6472]">({profitMarginPercent}%)</span>
                </div>
              </div>

              <div className="pt-2.5 flex items-center justify-between">
                <span className="text-[#5B6472]">Current Stock Status</span>
                <div>
                  {product.status === 'in_stock' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E4F3EA] text-[#2F855A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]" />
                      Healthy / In stock
                    </span>
                  )}
                  {product.status === 'low_stock' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FCF1DD] text-[#95661C]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8A33D]" />
                      Low stock warning
                    </span>
                  )}
                  {product.status === 'out_of_stock' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FBE8E8] text-[#C53030]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C53030]" />
                      Out of stock
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Description & Supplier Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Description */}
            <div className="bg-[#FAFAF7] border border-[#E7E5DE] rounded-xl p-4 text-xs">
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#14213D] mb-2">
                Catalog Specifications
              </h4>
              <p className="text-[#5B6472] leading-relaxed">
                {product.description || 'Standard warehouse commercial grade catalog product.'}
              </p>
              <div className="mt-3 pt-3 border-t border-[#E7E5DE] flex items-center justify-between text-[11px] text-[#8A93A3] font-mono">
                <span>Created: {new Date(product.createdAt).toLocaleDateString()}</span>
                <span>Updated: {new Date(product.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Supplier Info */}
            <div className="bg-[#FAFAF7] border border-[#E7E5DE] rounded-xl p-4 text-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#14213D]">
                    Primary Supplier
                  </h4>
                  {supplier?.verifiedOnMaps && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                      <ShieldCheck className="w-3 h-3" /> Maps Verified
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="font-bold text-[#14213D] text-sm">
                    {product.supplierName || supplier?.name || 'Authorized Distributor'}
                  </div>
                  {supplier?.address && (
                    <div className="flex items-center gap-1.5 text-[#5B6472]">
                      <MapPin className="w-3.5 h-3.5 text-[#8A93A3] flex-shrink-0" />
                      <span className="truncate">{supplier.address}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-[#5B6472]">
                    <Clock className="w-3.5 h-3.5 text-[#8A93A3] flex-shrink-0" />
                    <span>Lead time: {supplier?.leadTimeDays || 5} business days</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[#E7E5DE]">
                <button
                  onClick={() => onCreatePO(product)}
                  className="w-full py-1.5 px-3 bg-[#14213D] hover:bg-[#1D2E52] text-white rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5 text-[#E8A33D]" />
                  <span>Generate Purchase Order for this item</span>
                </button>
              </div>
            </div>
          </div>

          {/* Movement History Table */}
          <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-[#FAFAF7] border-b border-[#E7E5DE] flex items-center justify-between">
              <h4 className="font-display font-bold text-xs text-[#14213D]">
                Recent Stock Ledger History
              </h4>
              <span className="text-[10.5px] text-[#5B6472] font-mono">
                Audit Trail
              </span>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7E5DE] text-[10.5px] uppercase tracking-wider text-[#5B6472]">
                  <th className="py-2 px-4">Date</th>
                  <th className="py-2 px-4">Type</th>
                  <th className="py-2 px-4">Quantity</th>
                  <th className="py-2 px-4">Reference / Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5DE]">
                {sampleMovements?.map((m, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAF7]">
                    <td className="py-2 px-4 font-mono text-[#5B6472]">{m.date}</td>
                    <td className="py-2 px-4">
                      {m.type === 'in' ? (
                        <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#E4F3EA] text-[#2F855A]">
                          Inbound
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#EEEEEA] text-[#5B6472]">
                          Outbound
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-4 font-mono font-semibold">
                      <span className={m.qty > 0 ? 'text-[#2F855A]' : 'text-[#5B6472]'}>
                        {m.qty > 0 ? `+${m.qty}` : m.qty}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-[#5B6472]">{m.ref}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#FAFAF7] border-t border-[#E7E5DE] px-6 py-3 flex items-center justify-between text-xs">
          <div className="font-mono text-[#8A93A3] text-[11px]">
            InventoryTrack Cloud Node · ID: {product.id}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white border border-[#E7E5DE] hover:bg-[#F2F2EE] font-semibold text-[#14213D] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
