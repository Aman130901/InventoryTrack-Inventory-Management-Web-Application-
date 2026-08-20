import React, { useState } from 'react';
import { 
  Grid3X3, 
  Plus, 
  Layers, 
  ArrowRight, 
  DollarSign, 
  Wrench, 
  Shield, 
  Package, 
  Bolt, 
  Hammer, 
  Zap 
} from './icons';
import type { Category, Product } from '../types';

interface CategoriesViewProps {
  categories: Category[];
  products: Product[];
  onSelectCategory: (categoryName: string) => void;
  onAddCategory: (category: Omit<Category, 'id'>) => Promise<void>;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  products,
  onSelectCategory,
  onAddCategory,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('📦');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Compute category stats dynamically from actual inventory
  const categoryStats = categories?.map((cat) => {
    const catProducts = products.filter(p => p.category === cat.name);
    const count = catProducts.length;
    const totalValue = catProducts.reduce((acc, p) => acc + (p.quantityOnHand * p.sellPrice), 0);
    return {
      ...cat,
      count,
      totalValue,
    };
  });

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setIsSaving(true);
    try {
      await onAddCategory({
        name: newCatName.trim(),
        icon: newCatIcon || '📦',
        description: newCatDesc.trim(),
      });
      setShowAddModal(false);
      setNewCatName('');
      setNewCatDesc('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E5DE] rounded-xl p-4 shadow-sm">
        <div>
          <div className="font-display font-bold text-base text-[#14213D] flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-[#E8A33D]" />
            <span>Product Categories ({categories.length})</span>
          </div>
          <p className="text-xs text-[#5B6472] mt-0.5">
            Organizing {products.length} products across warehouse catalog divisions
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categoryStats?.map((cat) => (
          <div
            key={cat.id}
            onClick={() => onSelectCategory(cat.name)}
            className="bg-white border border-[#E7E5DE] hover:border-[#14213D] rounded-xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#FCF1DD] text-lg flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                {cat.icon}
              </div>
              <h3 className="font-display font-bold text-sm text-[#14213D] group-hover:text-[#3B6E91] transition-colors">
                {cat.name}
              </h3>
              {cat.description && (
                <p className="text-[11.5px] text-[#5B6472] mt-1 line-clamp-2">
                  {cat.description}
                </p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-[#E7E5DE] flex items-center justify-between text-xs">
              <div className="font-mono text-[#5B6472]">
                <span className="font-bold text-[#14213D]">{cat.count} products</span>
                <span className="text-[#8A93A3]"> · </span>
                <span className="text-[#2F855A] font-semibold">${cat.totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })} value</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#8A93A3] group-hover:text-[#14213D] group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>
        ))}
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-md shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5DE]">
              <h3 className="font-display font-bold text-base text-[#14213D]">
                Add Catalog Category
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#8A93A3] hover:text-[#14213D] text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pneumatic Equipment"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Icon Emoji</label>
                <input
                  type="text"
                  maxLength={2}
                  value={newCatIcon}
                  onChange={(e) => setNewCatIcon(e.target.value)}
                  className="w-20 px-3 py-2 text-center text-base bg-white border border-[#E7E5DE] rounded-lg text-[#14213D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Items included in this classification..."
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#E7E5DE] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 bg-white border border-[#E7E5DE] text-[#5B6472] rounded-lg hover:bg-[#FAFAF7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-1.5 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] font-bold rounded-lg transition-colors cursor-pointer"
                >
                  {isSaving ? 'Creating...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
