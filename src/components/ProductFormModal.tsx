import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Building2, 
  Tag, 
  DollarSign, 
  Layers, 
  BarcodeIcon,
  MapPin
} from './icons';
import type { Product, Supplier, Category } from '../types';

interface ProductFormModalProps {
  product: Product | null; // If null, adding new product; if set, editing
  suppliers: Supplier[];
  categories: Category[];
  selectedWarehouse: string;
  onClose: () => void;
  onSave: (productData: Omit<Product, 'id'> | Partial<Product>) => Promise<void>;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  suppliers,
  categories,
  selectedWarehouse,
  onClose,
  onSave,
}) => {
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name || '');
  const [sku, setSku] = useState(product?.sku || '');
  const [category, setCategory] = useState(product?.category || (categories[0]?.name || 'Power Tools'));
  const [supplierId, setSupplierId] = useState(product?.supplierId || (suppliers[0]?.id || ''));
  const [unitCost, setUnitCost] = useState(product ? String(product.unitCost) : '25.00');
  const [sellPrice, setSellPrice] = useState(product ? String(product.sellPrice) : '45.00');
  const [quantityOnHand, setQuantityOnHand] = useState(product ? String(product.quantityOnHand) : '50');
  const [reorderPoint, setReorderPoint] = useState(product ? String(product.reorderPoint) : '25');
  const [binLocation, setBinLocation] = useState(product?.binLocation || 'A-01-01');
  const [warehouse, setWarehouse] = useState(product?.warehouse || selectedWarehouse || 'Warehouse 01');
  const [description, setDescription] = useState(product?.description || '');
  const [barcode, setBarcode] = useState(product?.barcode || '');
  
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Generate random SKU if empty on open
  useEffect(() => {
    if (!isEditing && !sku) {
      setSku(`INV-${Math.floor(1000 + Math.random() * 9000)}`);
    }
    if (!isEditing && !barcode) {
      setBarcode(`849${Math.floor(100000000 + Math.random() * 900000000)}`);
    }
  }, [isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Product name is required');
      return;
    }
    if (!sku.trim()) {
      setErrorMsg('SKU code is required');
      return;
    }

    const selectedSupplier = suppliers.find(s => s.id === supplierId) || suppliers[0];

    const parsedCost = parseFloat(unitCost) || 0;
    const parsedPrice = parseFloat(sellPrice) || 0;
    const parsedQty = parseInt(quantityOnHand, 10) || 0;
    const parsedReorder = parseInt(reorderPoint, 10) || 0;

    setIsSaving(true);
    try {
      if (isEditing && product) {
        await onSave({
          name: name.trim(),
          sku: sku.trim(),
          category,
          supplierId: selectedSupplier?.id || '',
          supplierName: selectedSupplier?.name || 'Standard Vendor',
          unitCost: parsedCost,
          sellPrice: parsedPrice,
          quantityOnHand: parsedQty,
          reorderPoint: parsedReorder,
          binLocation: binLocation.trim(),
          warehouse,
          description: description.trim(),
          barcode: barcode.trim() || `849${Math.floor(100000000 + Math.random() * 900000000)}`,
        });
      } else {
        await onSave({
          name: name.trim(),
          sku: sku.trim(),
          category,
          supplierId: selectedSupplier?.id || '',
          supplierName: selectedSupplier?.name || 'Standard Vendor',
          unitCost: parsedCost,
          sellPrice: parsedPrice,
          quantityOnHand: parsedQty,
          reorderPoint: parsedReorder,
          binLocation: binLocation.trim(),
          warehouse,
          description: description.trim(),
          barcode: barcode.trim() || `849${Math.floor(100000000 + Math.random() * 900000000)}`,
          status: 'in_stock',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as Omit<Product, 'id'>);
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save product');
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 pt-16 sm:pt-4 overflow-y-auto animate-fade">
      <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-4 sm:my-8">
        {/* Modal Topbar */}
        <div className="bg-[#14213D] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg leading-tight text-white">
              {isEditing ? 'Edit Catalog Product' : 'Add New Product'}
            </h2>
            <p className="text-xs text-[#B9C0D2] mt-0.5">
              {isEditing ? `Editing ${product?.sku}` : 'Register item into Firestore catalog & inventory ledger'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8A93A3] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="bg-[#FBE8E8] border border-[#C53030]/30 text-[#C53030] p-2.5 rounded-lg font-medium">
              {errorMsg}
            </div>
          )}

          {/* Primary Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product Name */}
            <div className="md:col-span-2">
              <label className="block font-semibold text-[#5B6472] mb-1">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Cordless Drill 18V Brushless"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {/* SKU */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                SKU (Stock Keeping Unit) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="INV-4471"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  required
                  className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
                />
                <button
                  type="button"
                  onClick={() => setSku(`INV-${Math.floor(1000 + Math.random() * 9000)}`)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[#8A93A3] hover:text-[#14213D]"
                >
                  Gen
                </button>
              </div>
            </div>

            {/* Barcode / UPC */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Barcode / UPC Code
              </label>
              <input
                type="text"
                placeholder="849201948201"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D] cursor-pointer"
              >
                {categories?.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Supplier */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Primary Supplier
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D] cursor-pointer"
              >
                {suppliers?.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.leadTimeDays}d lead)</option>
                ))}
              </select>
            </div>

            {/* Unit Cost */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Wholesale Unit Cost ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {/* Sell Price */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Retail / Sell Price ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {/* Quantity on Hand */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Initial Quantity on Hand
              </label>
              <input
                type="number"
                min="0"
                value={quantityOnHand}
                onChange={(e) => setQuantityOnHand(e.target.value)}
                className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {/* Reorder Point */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Reorder Threshold (Safety Stock)
              </label>
              <input
                type="number"
                min="1"
                value={reorderPoint}
                onChange={(e) => setReorderPoint(e.target.value)}
                className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {/* Bin Location */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Warehouse Storage Bin (e.g. A-14-03)
              </label>
              <input
                type="text"
                placeholder="A-14-03"
                value={binLocation}
                onChange={(e) => setBinLocation(e.target.value)}
                className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {/* Warehouse */}
            <div>
              <label className="block font-semibold text-[#5B6472] mb-1">
                Facility / Warehouse
              </label>
              <select
                value={warehouse}
                onChange={(e) => setWarehouse(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D] cursor-pointer"
              >
                <option value="Warehouse 01">Warehouse 01 (Chicago Central)</option>
                <option value="Warehouse 02">Warehouse 02 (Midwest Logistics)</option>
                <option value="Regional DC">Regional DC (O'Hare Cargo Hub)</option>
              </select>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block font-semibold text-[#5B6472] mb-1">
                Item Description & Handling Notes
              </label>
              <textarea
                rows={3}
                placeholder="Specifications, packaging details, and safety handling instructions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D] resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[#E7E5DE] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-[#FAFAF7] border border-[#E7E5DE] text-[#5B6472] rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 bg-[#E8A33D] hover:bg-[#DB9630] disabled:opacity-50 text-[#14213D] rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
