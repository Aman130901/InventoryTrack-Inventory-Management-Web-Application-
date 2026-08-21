import React, { useState } from 'react';
import { X, Plus, Minus, Check, AlertCircle, Package } from './icons';
import type { Product } from '../types';

interface StockAdjustModalProps {
  product: Product | null;
  initialType?: 'in' | 'out';
  onClose: () => void;
  onConfirm: (product: Product, delta: number, type: 'in' | 'out', reason: string) => Promise<void>;
}

export const StockAdjustModal: React.FC<StockAdjustModalProps> = ({
  product,
  initialType = 'in',
  onClose,
  onConfirm,
}) => {
  const [type, setType] = useState<'in' | 'out'>(initialType);
  const [amount, setAmount] = useState('10');
  const [reason, setReason] = useState(initialType === 'in' ? 'Inbound Supplier Delivery' : 'Outbound Customer Dispatch');
  const [customNote, setCustomNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!product) return null;

  const parsedAmount = parseInt(amount, 10) || 0;
  const newStock = type === 'in' 
    ? product.quantityOnHand + parsedAmount 
    : Math.max(0, product.quantityOnHand - parsedAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) {
      setErrorMsg('Please enter a valid quantity greater than 0.');
      return;
    }
    if (type === 'out' && parsedAmount > product.quantityOnHand) {
      setErrorMsg(`Cannot dispatch more than current stock on hand (${product.quantityOnHand} units).`);
      return;
    }

    setIsSubmitting(true);
    try {
      const fullReason = customNote ? `${reason} (${customNote})` : reason;
      const delta = type === 'in' ? parsedAmount : -parsedAmount;
      await onConfirm(product, delta, type, fullReason);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update stock');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 pt-16 sm:pt-4 overflow-y-auto">
      <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-md shadow-2xl p-6 text-xs space-y-4 my-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E5DE]">
          <div>
            <h3 className="font-display font-bold text-base text-[#14213D]">
              {type === 'in' ? 'Stock In (Intake)' : 'Stock Out (Dispatch)'}
            </h3>
            <p className="text-xs text-[#5B6472] font-mono mt-0.5">
              {product.sku} · {product.name}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-[#8A93A3] hover:text-[#14213D] text-base"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="bg-[#FBE8E8] border border-[#C53030]/30 text-[#C53030] p-2.5 rounded-lg">
              {errorMsg}
            </div>
          )}

          {/* Type Toggle */}
          <div className="flex bg-[#FAFAF7] p-1 rounded-xl border border-[#E7E5DE]">
            <button
              type="button"
              onClick={() => {
                setType('in');
                setReason('Inbound Supplier Delivery');
              }}
              className={`flex-1 py-1.5 font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                type === 'in' ? 'bg-[#2F855A] text-white shadow-xs' : 'text-[#5B6472] hover:text-[#14213D]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Stock In (+)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('out');
                setReason('Outbound Customer Dispatch');
              }}
              className={`flex-1 py-1.5 font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                type === 'out' ? 'bg-[#C53030] text-white shadow-xs' : 'text-[#5B6472] hover:text-[#14213D]'
              }`}
            >
              <Minus className="w-3.5 h-3.5" />
              <span>Stock Out (-)</span>
            </button>
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block font-semibold text-[#5B6472] mb-1">
              Quantity ({type === 'in' ? 'To Add' : 'To Remove'})
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="flex-1 px-3 py-2 font-mono text-base font-bold bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
              <div className="flex gap-1">
                {[5, 10, 25, 50]?.map((quickQty) => (
                  <button
                    key={quickQty}
                    type="button"
                    onClick={() => setAmount(String(quickQty))}
                    className="px-2 py-1.5 bg-[#FAFAF7] hover:bg-[#E8A33D] hover:text-[#14213D] border border-[#E7E5DE] rounded font-mono font-semibold text-[11px]"
                  >
                    +{quickQty}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reason Select */}
          <div>
            <label className="block font-semibold text-[#5B6472] mb-1">
              Ledger Reason / Reference
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D] cursor-pointer"
            >
              {type === 'in' ? (
                <>
                  <option value="Inbound Supplier Delivery">Inbound Supplier Delivery</option>
                  <option value="Customer Return Restock">Customer Return / Restock</option>
                  <option value="Cycle Count Upward Correction">Cycle Count Upward Correction</option>
                  <option value="Inter-Warehouse Transfer Intake">Inter-Warehouse Transfer Intake</option>
                </>
              ) : (
                <>
                  <option value="Outbound Customer Dispatch">Outbound Customer Dispatch</option>
                  <option value="Internal Floor Consumption">Internal Floor Consumption</option>
                  <option value="Damaged / Scrap Write-Off">Damaged / Scrap Write-Off</option>
                  <option value="Cycle Count Downward Adjustment">Cycle Count Downward Adjustment</option>
                </>
              )}
            </select>
          </div>

          {/* Optional Note */}
          <div>
            <label className="block font-semibold text-[#5B6472] mb-1">
              Optional PO # / Bill of Lading / Note
            </label>
            <input
              type="text"
              placeholder="e.g. Reference #PO-8821 or Shelf A-14 rebalance"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
            />
          </div>

          {/* Preview result */}
          <div className="bg-[#FAFAF7] border border-[#E7E5DE] rounded-xl p-3 flex items-center justify-between text-xs font-mono">
            <span className="text-[#5B6472]">Balance Calculation:</span>
            <div className="flex items-center gap-1.5 font-bold">
              <span>{product.quantityOnHand}</span>
              <span>→</span>
              <span className={type === 'in' ? 'text-[#2F855A]' : 'text-[#C53030]'}>
                {newStock} units
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-[#E7E5DE] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white border border-[#E7E5DE] text-[#5B6472] rounded-lg hover:bg-[#FAFAF7] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-2 text-white font-bold rounded-lg transition-colors cursor-pointer shadow-sm ${
                type === 'in' ? 'bg-[#2F855A] hover:bg-[#276F4B]' : 'bg-[#C53030] hover:bg-[#A82828]'
              }`}
            >
              {isSubmitting ? 'Updating...' : `Confirm ${type === 'in' ? 'Stock In' : 'Stock Out'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
