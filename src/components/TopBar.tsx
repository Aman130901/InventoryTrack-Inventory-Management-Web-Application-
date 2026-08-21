import React, { useState } from 'react';
import {
  Menu, 
  Search, 
  Plus, 
  Scan, 
  Building, 
  RefreshCw, 
  User, 
  LogOut, 
  ChevronDown, 
  ShieldCheck, 
  LogIn 
} from './icons';
import type { PageView } from './Sidebar';
import type { UserProfile } from '../types';

interface TopBarProps {
  onToggleMobileSidebar?: () => void;
  title: string;
  subtitle?: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNewProduct: () => void;
  onOpenScanner: () => void;
  selectedWarehouse: string;
  onWarehouseChange: (wh: string) => void;
  onNavigate?: (page: PageView) => void;
  isSyncing?: boolean;
  user?: UserProfile | null;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onToggleMobileSidebar,
  title,
  subtitle,
  searchQuery,
  onSearchChange,
  onNewProduct,
  onOpenScanner,
  selectedWarehouse,
  onWarehouseChange,
  onNavigate,
  isSyncing = false,
  user,
  onOpenAuthModal,
  onSignOut,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-[#E7E5DE] px-4 sm:px-7 py-3 flex items-center justify-between gap-3 select-none">
      {/* Mobile Sidebar Toggle */}
      <button
        onClick={onToggleMobileSidebar}
        className="md:hidden p-2 text-[#14213D] hover:bg-[#FAFAF7] rounded-lg border border-[#E7E5DE] flex-shrink-0 cursor-pointer"
        title="Toggle mobile menu"
      >
        <Menu className="w-5 h-5 text-[#14213D]" />
      </button>

      {/* Page Title & Subtitle */}
      <div className="min-w-0">
        <h1 className="font-display text-lg sm:text-xl font-bold text-[#14213D] leading-tight truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-[#5B6472] mt-0.5 flex items-center gap-1.5 truncate">
            <span className="truncate">{subtitle}</span>
            {isSyncing && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-emerald-600 font-mono flex-shrink-0">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Synced
              </span>
            )}
          </p>
        )}
      </div>

      {/* Center/Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        {/* Warehouse Selector */}
        <div className="hidden md:flex items-center gap-1.5 bg-[#FAFAF7] border border-[#E7E5DE] rounded-lg px-2.5 py-1.5 text-xs text-[#5B6472]">
          <Building className="w-3.5 h-3.5 text-[#8A93A3]" />
          <select
            value={selectedWarehouse}
            onChange={(e) => onWarehouseChange(e.target.value)}
            className="bg-transparent border-none outline-none font-medium text-[#14213D] cursor-pointer pr-1"
          >
            <option value="All">All Warehouses (Global)</option>
            <option value="Warehouse 01">Warehouse 01 (Chicago Central)</option>
            <option value="Warehouse 02">Warehouse 02 (Midwest Logistics)</option>
            <option value="Regional DC">Regional DC (O'Hare Cargo Hub)</option>
          </select>
        </div>

        {/* Global Search Bar */}
        <div className="relative hidden sm:block">
          <Search className="w-3.5 h-3.5 text-[#8A93A3] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search SKU, product, barcode…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 pr-3 py-1.5 w-44 lg:w-56 bg-[#FAFAF7] border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] placeholder-[#8A93A3] focus:outline-none focus:border-[#14213D] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-mono text-[#8A93A3] hover:text-[#14213D] cursor-pointer"
            >
              ESC
            </button>
          )}
        </div>

        {/* Barcode Scanner Quick Launch */}
        <button
          onClick={onOpenScanner}
          className="flex items-center gap-1.5 bg-[#FAFAF7] hover:bg-[#F2F2EE] border border-[#E7E5DE] text-[#14213D] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          title="Scan barcode with camera or laser"
        >
          <Scan className="w-3.5 h-3.5 text-[#E8A33D]" />
          <span className="hidden sm:inline">Scan</span>
        </button>

        {/* New Product Trigger */}
        <button
          onClick={onNewProduct}
          className="flex items-center gap-1.5 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-2xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Product</span>
        </button>

        {/* User Account / Profile Menu */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1 bg-[#FAFAF7] hover:bg-[#F2F2EE] border border-[#E7E5DE] rounded-lg text-xs transition-all cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-[#14213D] text-[#E8A33D] font-bold text-[10px] flex items-center justify-center">
                {user.avatarInitials || 'OP'}
              </div>
              <span className="font-semibold text-[#14213D] hidden lg:inline max-w-[100px] truncate">
                {user.displayName}
              </span>
              <ChevronDown className="w-3 h-3 text-[#8A93A3]" />
            </button>

            {/* Dropdown Menu */}
            {isUserMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-20"
                  onClick={() => setIsUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E7E5DE] rounded-xl shadow-xl z-30 p-2 text-xs animate-fade">
                  <div className="p-2 border-b border-[#E7E5DE] mb-1">
                    <div className="font-bold text-[#14213D] truncate">{user.displayName}</div>
                    <div className="text-[10.5px] text-[#8A93A3] truncate">{user.email}</div>
                    <span className="inline-block mt-1 text-[9.5px] font-semibold px-2 py-0.2 rounded-full bg-[#14213D] text-white">
                      {user.role}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onOpenAuthModal?.();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#FAFAF7] rounded-lg text-[#14213D] font-medium transition-colors text-left cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#8A93A3]" />
                    <span>Switch Operator / Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onSignOut?.();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-rose-50 text-rose-600 rounded-lg font-medium transition-colors text-left cursor-pointer mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="flex items-center gap-1.5 bg-[#14213D] hover:bg-[#1D2E52] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-[#E8A33D]" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
