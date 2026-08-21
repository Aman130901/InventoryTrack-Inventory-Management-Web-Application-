import React from 'react';
import { 
  LayoutGrid, 
  AlertTriangle, 
  BarChart3, 
  Layers, 
  PlusCircle, 
  Grid3X3, 
  Building2, 
  Truck, 
  Scan, 
  LogOut, 
  Smartphone, 
  Radio,
  MapPin
} from './icons';
import { BarcodeVisual } from './BarcodeVisual';
import type { UserProfile } from '../types';

export type PageView = 
  | 'dashboard' 
  | 'inventory' 
  | 'alerts' 
  | 'reports' 
  | 'addproduct' 
  | 'categories' 
  | 'suppliers' 
  | 'orders' 
  | 'scanner';

interface SidebarProps {
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  user: UserProfile | null;
  onSignOut: () => void;
  onOpenAuthModal?: () => void;
  isMobileSimulator: boolean;
  onToggleMobileSimulator: () => void;
  lowStockCount: number;
  pendingOrdersCount: number;
  isLiveSyncing: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen = false,
  onCloseMobile,
  currentPage,
  onNavigate,
  user,
  onSignOut,
  onOpenAuthModal,
  isMobileSimulator,
  onToggleMobileSimulator,
  lowStockCount,
  pendingOrdersCount,
  isLiveSyncing,
}) => {
  return (
    <>
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden animate-fade"
          onClick={onCloseMobile}
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[260px] md:w-[240px] flex-shrink-0 bg-[#14213D] text-[#EDEFF5] flex flex-col h-screen border-r border-white/5 select-none transform transition-transform duration-300 ease-in-out ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"} md:static md:translate-x-0`}>
      {/* Brand Header */}
      <div className="flex items-center justify-between p-5 border-b border-white/8">
        <div 
          className="flex items-center gap-2.5 cursor-pointer"
          onClick={() => { onNavigate('dashboard'); onCloseMobile?.(); }}
        >
          <BarcodeVisual code="INV-TRK" height={22} color="#E8A33D" />
          <div className="font-display font-bold text-base tracking-tight text-white">
            Inventory<span className="text-[#E8A33D]">Track</span>
          </div>
        </div>
        
        {/* Live sync pill */}
        <div 
          className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono ${
            isLiveSyncing ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-[#8A93A3]'
          }`}
          title="Firebase Firestore real-time synchronization active"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isLiveSyncing ? 'bg-emerald-400 animate-pulse' : 'bg-gray-400'}`} />
          <span>SYNC</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2.5 py-3 overflow-y-auto space-y-0.5">
        {/* OVERVIEW */}
        <div className="text-[10.5px] uppercase tracking-[0.12em] font-semibold text-[#8A93A3] px-3 pt-3 pb-1.5">
          Overview
        </div>
        
        <button
          onClick={() => { onNavigate('dashboard'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'dashboard'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <LayoutGrid className="w-4 h-4 text-[#8A93A3]" />
            <span>Dashboard</span>
          </div>
        </button>

        <button
          onClick={() => { onNavigate('alerts'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'alerts'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#E8A33D]" />
            <span>Stock Alerts</span>
          </div>
          {lowStockCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[11px] font-mono font-semibold bg-[#C53030]/30 text-[#F87171] border border-[#C53030]/40">
              {lowStockCount}
            </span>
          )}
        </button>

        <button
          onClick={() => { onNavigate('reports'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'reports'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-[#8A93A3]" />
            <span>Reports</span>
          </div>
        </button>

        {/* CATALOG */}
        <div className="text-[10.5px] uppercase tracking-[0.12em] font-semibold text-[#8A93A3] px-3 pt-4 pb-1.5">
          Catalog
        </div>

        <button
          onClick={() => { onNavigate('inventory'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'inventory'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 text-[#8A93A3]" />
            <span>Inventory</span>
          </div>
        </button>

        <button
          onClick={() => { onNavigate('addproduct'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'addproduct'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <PlusCircle className="w-4 h-4 text-[#E8A33D]" />
            <span>Add Product</span>
          </div>
        </button>

        <button
          onClick={() => { onNavigate('categories'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'categories'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Grid3X3 className="w-4 h-4 text-[#8A93A3]" />
            <span>Categories</span>
          </div>
        </button>

        {/* OPERATIONS */}
        <div className="text-[10.5px] uppercase tracking-[0.12em] font-semibold text-[#8A93A3] px-3 pt-4 pb-1.5">
          Operations
        </div>

        <button
          onClick={() => { onNavigate('suppliers'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'suppliers'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-[#8A93A3]" />
            <span>Suppliers</span>
          </div>
          <span className="flex items-center gap-1 text-[10px] font-mono text-[#E8A33D] bg-[#E8A33D]/10 px-1 rounded">
            <MapPin className="w-2.5 h-2.5" /> Maps
          </span>
        </button>

        <button
          onClick={() => { onNavigate('orders'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'orders'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#8A93A3]" />
            <span>Purchase Orders</span>
          </div>
          {pendingOrdersCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[11px] font-mono font-semibold bg-[#E8A33D]/20 text-[#E8A33D]">
              {pendingOrdersCount}
            </span>
          )}
        </button>

        <button
          onClick={() => { onNavigate('scanner'); onCloseMobile?.(); }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors ${
            currentPage === 'scanner'
              ? 'bg-[#1D2E52] text-white shadow-[inset_3px_0_0_#E8A33D]'
              : 'text-[#C9CEDB] hover:bg-white/5 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Scan className="w-4 h-4 text-[#E8A33D]" />
            <span>Barcode Scanner</span>
          </div>
          <span className="px-1 py-0.2 text-[9.5px] font-mono uppercase bg-white/10 rounded text-[#8A93A3]">
            CAM / LASER
          </span>
        </button>
      </nav>

      {/* Simulator Switch */}
      <div className="px-3 py-2 border-t border-white/8 bg-[#0F172A]/40">
        <button
          onClick={onToggleMobileSimulator}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors ${
            isMobileSimulator
              ? 'bg-[#E8A33D]/20 text-[#E8A33D] font-semibold border border-[#E8A33D]/30'
              : 'text-[#8A93A3] hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-2">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Handheld Scanner Mode</span>
          </div>
          <span className={`w-2 h-2 rounded-full ${isMobileSimulator ? 'bg-[#E8A33D]' : 'bg-gray-600'}`} />
        </button>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-white/8 bg-[#14213D]">
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <div 
              onClick={onOpenAuthModal}
              className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer hover:opacity-90 transition-opacity"
              title="Click to view profile or switch operator"
            >
              <div className="w-8 h-8 rounded-full bg-[#E8A33D] text-[#14213D] flex items-center justify-center font-bold text-xs flex-shrink-0">
                {user.avatarInitials || 'OP'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  {user.displayName}
                </div>
                <div className="text-[10.5px] text-[#8A93A3] truncate">
                  {user.role}
                </div>
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Sign out of warehouse terminal"
              className="p-1.5 text-[#8A93A3] hover:text-rose-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer flex-shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="w-full py-2 px-3 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            <span>Sign In to Terminal</span>
          </button>
        )}
      </div>
    </aside>
  
    </>
  );
};
