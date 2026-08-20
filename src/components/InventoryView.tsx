import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Download, 
  Filter, 
  SlidersHorizontal, 
  ArrowUpDown, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2, 
  PlusCircle, 
  MinusCircle, 
  CheckSquare, 
  Square,
  QrCode,
  Tag,
  Boxes,
  ArrowRight
} from './icons';
import type { Product, Category, StockStatus } from '../types';
import { BarcodeVisual } from './BarcodeVisual';

interface InventoryViewProps {
  products: Product[];
  categories: Category[];
  searchQuery: string;
  onOpenProductDetail: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (product: Product) => void;
  onNewProduct: () => void;
  onQuickAdjust: (product: Product, type: 'in' | 'out') => void;
  onBatchReorder?: (products: Product[]) => void;
  selectedWarehouse: string;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  categories,
  searchQuery,
  onOpenProductDetail,
  onEditProduct,
  onDeleteProduct,
  onNewProduct,
  onQuickAdjust,
  onBatchReorder,
  selectedWarehouse,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'qty_asc' | 'qty_desc' | 'value_desc' | 'sku'>('name');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filter & Search Logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Warehouse filter
      if (selectedWarehouse !== 'All' && p.warehouse && p.warehouse !== selectedWarehouse) {
        return false;
      }
      // Category filter
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      // Status filter
      if (selectedStatus !== 'All') {
        if (selectedStatus === 'in_stock' && p.status !== 'in_stock') return false;
        if (selectedStatus === 'low_stock' && p.status !== 'low_stock') return false;
        if (selectedStatus === 'out_of_stock' && p.status !== 'out_of_stock') return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSku = p.sku.toLowerCase().includes(query);
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesCategory = p.category.toLowerCase().includes(query);
        const matchesSupplier = p.supplierName.toLowerCase().includes(query);
        const matchesBin = p.binLocation.toLowerCase().includes(query);
        const matchesBarcode = p.barcode.includes(query);
        return matchesSku || matchesName || matchesCategory || matchesSupplier || matchesBin || matchesBarcode;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'sku') return a.sku.localeCompare(b.sku);
      if (sortBy === 'qty_asc') return a.quantityOnHand - b.quantityOnHand;
      if (sortBy === 'qty_desc') return b.quantityOnHand - a.quantityOnHand;
      if (sortBy === 'value_desc') return (b.quantityOnHand * b.sellPrice) - (a.quantityOnHand * a.sellPrice);
      return 0;
    });
  }, [products, selectedWarehouse, selectedCategory, selectedStatus, searchQuery, sortBy]);

  // Selection toggle
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredProducts?.map(p => p.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  // CSV Export
  const handleExportCSV = () => {
    const itemsToExport = selectedIds.size > 0 
      ? filteredProducts.filter(p => selectedIds.has(p.id))
      : filteredProducts;

    const headers = ['SKU', 'Product Name', 'Category', 'Quantity on Hand', 'Reorder Point', 'Unit Cost', 'Sell Price', 'Bin Location', 'Warehouse', 'Supplier', 'Status', 'Barcode'];
    const rows = itemsToExport?.map(p => [
      `"${p.sku}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      p.quantityOnHand,
      p.reorderPoint,
      p.unitCost.toFixed(2),
      p.sellPrice.toFixed(2),
      `"${p.binLocation}"`,
      `"${p.warehouse}"`,
      `"${p.supplierName}"`,
      `"${p.status}"`,
      `"${p.barcode}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows?.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar / Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E5DE] rounded-xl p-3.5 shadow-sm">
        <div>
          <div className="font-display font-bold text-sm text-[#14213D] flex items-center gap-2">
            <span>Inventory Catalog</span>
            <span className="text-xs font-mono font-semibold bg-[#FAFAF7] border border-[#E7E5DE] px-2 py-0.5 rounded text-[#5B6472]">
              {filteredProducts.length} items
            </span>
          </div>
          <p className="text-xs text-[#5B6472] mt-0.5">
            Real-time multi-warehouse stock levels and bin locations
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && onBatchReorder && (
            <button
              onClick={() => onBatchReorder(filteredProducts.filter(p => selectedIds.has(p.id)))}
              className="flex items-center gap-1.5 bg-[#14213D] hover:bg-[#1D2E52] text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Batch Reorder ({selectedIds.size})</span>
            </button>
          )}

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 bg-[#FAFAF7] hover:bg-[#F2F2EE] border border-[#E7E5DE] text-[#14213D] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#5B6472]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onNewProduct}
            className="flex items-center gap-1.5 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Filter and Sorting Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAFAF7] border border-[#E7E5DE] rounded-xl p-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Category filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border border-[#E7E5DE] rounded-lg px-2.5 py-1.5 text-xs text-[#14213D] font-medium outline-none cursor-pointer focus:border-[#14213D]"
          >
            <option value="All">All Categories</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-white border border-[#E7E5DE] rounded-lg px-2.5 py-1.5 text-xs text-[#14213D] font-medium outline-none cursor-pointer focus:border-[#14213D]"
          >
            <option value="All">All Stock Statuses</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock / Warning</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>

          {/* Sort selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white border border-[#E7E5DE] rounded-lg px-2.5 py-1.5 text-xs text-[#14213D] font-medium outline-none cursor-pointer focus:border-[#14213D]"
          >
            <option value="name">Sort: Product Name A–Z</option>
            <option value="sku">Sort: SKU Code</option>
            <option value="qty_asc">Sort: Lowest Quantity First</option>
            <option value="qty_desc">Sort: Highest Quantity First</option>
            <option value="value_desc">Sort: Highest Total Value</option>
          </select>
        </div>

        {/* Clear selection info */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 text-[#5B6472]">
            <span>{selectedIds.size} of {filteredProducts.length} selected</span>
            <button
              onClick={() => setSelectedIds(new Set())}
              className="text-[#3B6E91] font-semibold hover:underline"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Main Inventory Table */}
      <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E7E5DE] bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-[#5B6472]">
                <th className="py-3 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === filteredProducts.length && filteredProducts.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-[#E7E5DE] text-[#14213D] cursor-pointer"
                  />
                </th>
                <th className="py-3 px-4 font-semibold">SKU</th>
                <th className="py-3 px-4 font-semibold">Product Name</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Bin Location</th>
                <th className="py-3 px-4 font-semibold">Qty on Hand</th>
                <th className="py-3 px-4 font-semibold">Unit Price</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5DE]">
              {filteredProducts?.map((product) => {
                const isSelected = selectedIds.has(product.id);
                return (
                  <tr 
                    key={product.id} 
                    className={`hover:bg-[#FCFCFA] transition-colors ${isSelected ? 'bg-amber-50/40' : ''}`}
                  >
                    {/* Checkbox */}
                    <td className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(product.id)}
                        className="rounded border-[#E7E5DE] text-[#14213D] cursor-pointer"
                      />
                    </td>

                    {/* SKU */}
                    <td 
                      className="py-3 px-4 font-mono font-bold text-[#14213D] cursor-pointer hover:text-[#3B6E91]"
                      onClick={() => onOpenProductDetail(product)}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{product.sku}</span>
                      </div>
                    </td>

                    {/* Product Name & Supplier */}
                    <td 
                      className="py-3 px-4 cursor-pointer"
                      onClick={() => onOpenProductDetail(product)}
                    >
                      <div className="font-semibold text-[#14213D] hover:text-[#3B6E91] line-clamp-1">
                        {product.name}
                      </div>
                      <div className="text-[11px] text-[#5B6472] truncate mt-0.5">
                        Supplier: {product.supplierName}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#FAFAF7] border border-[#E7E5DE] text-[#5B6472]">
                        {product.category}
                      </span>
                    </td>

                    {/* Bin Location */}
                    <td className="py-3 px-4 font-mono text-[#5B6472] whitespace-nowrap">
                      <span className="bg-[#FAFAF7] px-1.5 py-0.5 rounded border border-[#E7E5DE] font-semibold text-[#14213D]">
                        {product.binLocation || 'A-00-00'}
                      </span>
                    </td>

                    {/* Qty on Hand with reorder threshold warning */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#14213D]">
                          {product.quantityOnHand}
                        </span>
                        <span className="text-[11px] text-[#8A93A3] font-mono">
                          / {product.reorderPoint} min
                        </span>
                      </div>
                    </td>

                    {/* Unit Price */}
                    <td className="py-3 px-4 font-mono text-[#14213D] font-semibold whitespace-nowrap">
                      ${product.sellPrice.toFixed(2)}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {product.status === 'in_stock' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E4F3EA] text-[#2F855A]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]" />
                          In stock
                        </span>
                      )}
                      {product.status === 'low_stock' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCF1DD] text-[#95661C]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E8A33D]" />
                          Low stock
                        </span>
                      )}
                      {product.status === 'out_of_stock' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FBE8E8] text-[#C53030]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C53030]" />
                          Out of stock
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Quick Stock In / Out buttons */}
                        <button
                          onClick={() => onQuickAdjust(product, 'in')}
                          title="Quick stock in (+)"
                          className="p-1 text-[#2F855A] hover:bg-[#E4F3EA] rounded transition-colors"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onQuickAdjust(product, 'out')}
                          title="Quick stock out (-)"
                          className="p-1 text-[#C53030] hover:bg-[#FBE8E8] rounded transition-colors"
                        >
                          <MinusCircle className="w-3.5 h-3.5" />
                        </button>

                        <span className="text-[#E7E5DE]">|</span>

                        <button
                          onClick={() => onOpenProductDetail(product)}
                          className="text-xs font-semibold text-[#3B6E91] hover:underline px-1.5 py-1"
                        >
                          View
                        </button>

                        <button
                          onClick={() => onEditProduct(product)}
                          title="Edit product"
                          className="p-1 text-[#5B6472] hover:text-[#14213D] hover:bg-[#FAFAF7] rounded transition-colors"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDeleteProduct(product)}
                          title="Delete item"
                          className="p-1 text-[#8A93A3] hover:text-[#C53030] hover:bg-rose-50 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#5B6472]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Boxes className="w-8 h-8 text-[#8A93A3]" />
                      <div className="font-semibold text-sm text-[#14213D]">No items found</div>
                      <p className="text-xs max-w-sm text-[#5B6472]">
                        No catalog products match your search or filter criteria.
                      </p>
                    </div>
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
