import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  DollarSign, 
  Calendar, 
  Building2, 
  Trash2, 
  Eye, 
  ArrowRight,
  Sparkles,
  PackageCheck
} from './icons';
import type { PurchaseOrder, Product, Supplier, PurchaseOrderItem } from '../types';

interface PurchaseOrdersViewProps {
  orders: PurchaseOrder[];
  products: Product[];
  suppliers: Supplier[];
  onCreateOrder: (order: Omit<PurchaseOrder, 'id'>) => Promise<void>;
  onReceiveOrder: (order: PurchaseOrder) => Promise<void>;
  prefilledProduct?: Product | null;
  onClearPrefill?: () => void;
  selectedWarehouse: string;
}

export const PurchaseOrdersView: React.FC<PurchaseOrdersViewProps> = ({
  orders,
  products,
  suppliers,
  onCreateOrder,
  onReceiveOrder,
  prefilledProduct,
  onClearPrefill,
  selectedWarehouse,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(Boolean(prefilledProduct));
  const [selectedOrderForDetail, setSelectedOrderForDetail] = useState<PurchaseOrder | null>(null);
  const [receivingOrderId, setReceivingOrderId] = useState<string | null>(null);

  // New PO Form state
  const [supplierId, setSupplierId] = useState(
    prefilledProduct ? prefilledProduct.supplierId : (suppliers[0]?.id || '')
  );
  const [expectedDate, setExpectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return d.toISOString().split('T')[0];
  });
  const [warehouse, setWarehouse] = useState(selectedWarehouse || 'Warehouse 01');
  const [notes, setNotes] = useState('');

  // Line items
  const [lineItems, setLineItems] = useState<PurchaseOrderItem[]>(() => {
    if (prefilledProduct) {
      const qty = Math.max(25, (prefilledProduct.reorderPoint * 2) - prefilledProduct.quantityOnHand);
      return [{
        productId: prefilledProduct.id,
        productName: prefilledProduct.name,
        sku: prefilledProduct.sku,
        quantity: qty,
        unitCost: prefilledProduct.unitCost,
        totalCost: qty * prefilledProduct.unitCost,
      }];
    }
    const firstProd = products[0];
    if (firstProd) {
      return [{
        productId: firstProd.id,
        productName: firstProd.name,
        sku: firstProd.sku,
        quantity: 50,
        unitCost: firstProd.unitCost,
        totalCost: 50 * firstProd.unitCost,
      }];
    }
    return [];
  });

  const totalAmount = lineItems.reduce((acc, item) => acc + item.totalCost, 0);

  const handleAddLineItem = () => {
    const available = products.find(p => !lineItems.some(li => li.productId === p.id)) || products[0];
    if (available) {
      setLineItems(prev => [
        ...prev,
        {
          productId: available.id,
          productName: available.name,
          sku: available.sku,
          quantity: 25,
          unitCost: available.unitCost,
          totalCost: 25 * available.unitCost,
        }
      ]);
    }
  };

  const handleUpdateLineItem = (index: number, field: keyof PurchaseOrderItem, value: any) => {
    setLineItems(prev => {
      const copy = [...prev];
      const target = { ...copy[index] };
      if (field === 'productId') {
        const prod = products.find(p => p.id === value);
        if (prod) {
          target.productId = prod.id;
          target.productName = prod.name;
          target.sku = prod.sku;
          target.unitCost = prod.unitCost;
          target.totalCost = target.quantity * prod.unitCost;
        }
      } else if (field === 'quantity') {
        const qty = Math.max(1, parseInt(value, 10) || 1);
        target.quantity = qty;
        target.totalCost = qty * target.unitCost;
      } else if (field === 'unitCost') {
        const cost = Math.max(0, parseFloat(value) || 0);
        target.unitCost = cost;
        target.totalCost = target.quantity * cost;
      }
      copy[index] = target;
      return copy;
    });
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lineItems.length === 0) return;

    const sup = suppliers.find(s => s.id === supplierId) || suppliers[0];
    const poNum = `PO-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      await onCreateOrder({
        poNumber: poNum,
        supplierId: sup?.id || 'sup-1',
        supplierName: sup?.name || 'ToolForge Distribution',
        datePlaced: new Date().toISOString().split('T')[0],
        expectedDelivery: expectedDate,
        totalAmount,
        status: 'in_transit',
        warehouse,
        notes,
        createdAt: new Date().toISOString(),
        items: lineItems,
      });
      setShowCreateModal(false);
      if (onClearPrefill) onClearPrefill();
    } catch (err) {
      console.error('Error creating purchase order:', err);
    }
  };

  const handleReceiveOrderClick = async (order: PurchaseOrder) => {
    setReceivingOrderId(order.id);
    try {
      await onReceiveOrder(order);
    } catch (err) {
      console.error('Failed to receive order:', err);
    } finally {
      setReceivingOrderId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E5DE] rounded-xl p-4 shadow-sm">
        <div>
          <div className="font-display font-bold text-base text-[#14213D] flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#E8A33D]" />
            <span>Purchase Orders & Inbound Shipments</span>
          </div>
          <p className="text-xs text-[#5B6472] mt-0.5">
            {orders.filter(o => o.status === 'in_transit').length} shipments currently in transit to dock
          </p>
        </div>

        <button
          onClick={() => {
            setShowCreateModal(true);
            if (prefilledProduct) {
              setSupplierId(prefilledProduct.supplierId);
            }
          }}
          className="flex items-center gap-1.5 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create Purchase Order</span>
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E7E5DE] bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-[#5B6472]">
                <th className="py-3 px-5 font-semibold">PO Number</th>
                <th className="py-3 px-4 font-semibold">Supplier</th>
                <th className="py-3 px-4 font-semibold">Date Placed</th>
                <th className="py-3 px-4 font-semibold">Expected Arrival</th>
                <th className="py-3 px-4 font-semibold">Total Amount</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5DE]">
              {orders?.map((order) => {
                const isReceiving = receivingOrderId === order.id;
                return (
                  <tr key={order.id} className="hover:bg-[#FCFCFA] transition-colors">
                    {/* PO Number */}
                    <td className="py-3 px-5 font-mono font-bold text-[#14213D]">
                      <div 
                        className="cursor-pointer hover:text-[#3B6E91]"
                        onClick={() => setSelectedOrderForDetail(order)}
                      >
                        {order.poNumber}
                      </div>
                      <div className="text-[10.5px] font-sans text-[#8A93A3] font-normal">
                        {order.items?.length || 1} line items · {order.warehouse}
                      </div>
                    </td>

                    {/* Supplier */}
                    <td className="py-3 px-4 font-semibold text-[#14213D]">
                      {order.supplierName}
                    </td>

                    {/* Date Placed */}
                    <td className="py-3 px-4 font-mono text-[#5B6472]">
                      {order.datePlaced}
                    </td>

                    {/* Expected Arrival */}
                    <td className="py-3 px-4 font-mono text-[#14213D] font-medium">
                      {order.expectedDelivery}
                    </td>

                    {/* Total Amount */}
                    <td className="py-3 px-4 font-mono font-bold text-[#14213D]">
                      ${order.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {order.status === 'in_transit' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCF1DD] text-[#95661C]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E8A33D] animate-pulse" />
                          In transit
                        </span>
                      )}
                      {order.status === 'received' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E4F3EA] text-[#2F855A]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]" />
                          Received & Synced
                        </span>
                      )}
                      {order.status === 'delayed' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FBE8E8] text-[#C53030]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C53030]" />
                          Delayed
                        </span>
                      )}
                      {order.status === 'cancelled' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEEEEA] text-[#5B6472]">
                          Cancelled
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {order.status === 'in_transit' && (
                          <button
                            onClick={() => handleReceiveOrderClick(order)}
                            disabled={isReceiving}
                            className="px-2.5 py-1 rounded bg-[#E4F3EA] hover:bg-[#C8EAD5] text-[#2F855A] font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                            title="Accept shipment and automatically update inventory stock in Firestore"
                          >
                            <PackageCheck className="w-3.5 h-3.5" />
                            <span>{isReceiving ? 'Receiving...' : 'Receive Shipment'}</span>
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedOrderForDetail(order)}
                          className="px-2 py-1 rounded bg-[#FAFAF7] hover:bg-[#F2F2EE] border border-[#E7E5DE] text-xs font-semibold text-[#5B6472] transition-colors"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#5B6472]">
                    No purchase orders recorded yet. Create an order to begin tracking inbound shipments.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Purchase Order Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-2xl shadow-2xl p-6 text-xs space-y-5 my-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5DE]">
              <div>
                <h3 className="font-display font-bold text-base text-[#14213D]">
                  New Purchase Order
                </h3>
                <p className="text-xs text-[#5B6472] mt-0.5">
                  Order stock replenishments from authorized suppliers
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowCreateModal(false);
                  if (onClearPrefill) onClearPrefill();
                }}
                className="text-[#8A93A3] hover:text-[#14213D] text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#5B6472] mb-1">Supplier</label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D] cursor-pointer"
                  >
                    {suppliers?.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.leadTimeDays}d lead)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#5B6472] mb-1">Expected Delivery</label>
                  <input
                    type="date"
                    value={expectedDate}
                    onChange={(e) => setExpectedDate(e.target.value)}
                    className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#5B6472] mb-1">Destination Warehouse</label>
                  <select
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D] cursor-pointer"
                  >
                    <option value="Warehouse 01">Warehouse 01 (Chicago Central)</option>
                    <option value="Warehouse 02">Warehouse 02 (Midwest Logistics)</option>
                    <option value="Regional DC">Regional DC (O'Hare Cargo Hub)</option>
                  </select>
                </div>
              </div>

              {/* Line items section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-semibold text-[#14213D]">Order Line Items</label>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="text-xs text-[#3B6E91] font-semibold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add item
                  </button>
                </div>

                <div className="space-y-2 border border-[#E7E5DE] rounded-xl p-3 bg-[#FAFAF7] max-h-48 overflow-y-auto">
                  {lineItems?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-white p-2 rounded-lg border border-[#E7E5DE]">
                      <select
                        value={item.productId}
                        onChange={(e) => handleUpdateLineItem(idx, 'productId', e.target.value)}
                        className="flex-1 px-2 py-1 bg-transparent border-none text-xs font-semibold text-[#14213D] outline-none"
                      >
                        {products?.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.sku} — {p.name}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1">
                        <span className="text-[#5B6472] text-[11px]">Qty:</span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleUpdateLineItem(idx, 'quantity', e.target.value)}
                          className="w-16 px-1.5 py-1 font-mono text-center border border-[#E7E5DE] rounded text-xs"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="text-[#5B6472] text-[11px]">Cost:</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unitCost}
                          onChange={(e) => handleUpdateLineItem(idx, 'unitCost', e.target.value)}
                          className="w-16 px-1.5 py-1 font-mono text-center border border-[#E7E5DE] rounded text-xs"
                        />
                      </div>

                      <span className="w-20 text-right font-mono font-bold text-[#14213D]">
                        ${item.totalCost.toFixed(2)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRemoveLineItem(idx)}
                        className="p-1 text-[#8A93A3] hover:text-[#C53030]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {lineItems.length === 0 && (
                    <div className="py-4 text-center text-[#8A93A3]">
                      No line items. Click "+ Add item" to add products to order.
                    </div>
                  )}
                </div>
              </div>

              {/* Total Summary */}
              <div className="bg-white border border-[#E7E5DE] rounded-xl p-3 flex items-center justify-between font-mono">
                <span className="font-sans font-semibold text-[#5B6472]">Grand Total (USD):</span>
                <span className="font-display font-bold text-base text-[#14213D]">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-[#E7E5DE] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    if (onClearPrefill) onClearPrefill();
                  }}
                  className="px-4 py-2 bg-white border border-[#E7E5DE] text-[#5B6472] rounded-lg hover:bg-[#FAFAF7] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={lineItems.length === 0}
                  className="px-5 py-2 bg-[#E8A33D] hover:bg-[#DB9630] disabled:opacity-50 text-[#14213D] font-bold rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  Submit Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PO Detail View Modal */}
      {selectedOrderForDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-lg shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5DE]">
              <div>
                <h3 className="font-display font-bold text-base text-[#14213D]">
                  {selectedOrderForDetail.poNumber}
                </h3>
                <p className="text-xs text-[#5B6472] mt-0.5">
                  Vendor: {selectedOrderForDetail.supplierName}
                </p>
              </div>
              <button 
                onClick={() => setSelectedOrderForDetail(null)}
                className="text-[#8A93A3] hover:text-[#14213D] text-base"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 bg-[#FAFAF7] p-3 rounded-xl border border-[#E7E5DE]">
              <div className="flex justify-between">
                <span className="text-[#5B6472]">Status:</span>
                <span className="font-semibold uppercase font-mono">{selectedOrderForDetail.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6472]">Date Placed:</span>
                <span className="font-mono">{selectedOrderForDetail.datePlaced}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6472]">Expected Arrival:</span>
                <span className="font-mono">{selectedOrderForDetail.expectedDelivery}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6472]">Delivery Warehouse:</span>
                <span>{selectedOrderForDetail.warehouse}</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-[#14213D] mb-2">Line Items</h4>
              <div className="divide-y divide-[#E7E5DE] border border-[#E7E5DE] rounded-xl overflow-hidden">
                {(selectedOrderForDetail.items || [])?.map((item, i) => (
                  <div key={i} className="p-2.5 flex items-center justify-between bg-white">
                    <div>
                      <div className="font-semibold text-[#14213D]">{item.productName}</div>
                      <div className="font-mono text-[10.5px] text-[#5B6472]">{item.sku}</div>
                    </div>
                    <div className="text-right font-mono">
                      <div>{item.quantity} units @ ${item.unitCost?.toFixed(2)}</div>
                      <div className="font-bold text-[#14213D]">${item.totalCost?.toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between font-mono font-bold text-sm pt-2 border-t border-[#E7E5DE]">
              <span>Total:</span>
              <span>${selectedOrderForDetail.totalAmount.toFixed(2)}</span>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                onClick={() => setSelectedOrderForDetail(null)}
                className="px-4 py-1.5 bg-[#14213D] text-white rounded-lg font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
