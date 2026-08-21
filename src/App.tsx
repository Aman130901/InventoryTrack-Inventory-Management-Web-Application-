import { Chatbox } from './components/Chatbox';
import React, { useState, useEffect } from 'react';
import { 
  Sidebar,
  PageView
} from './components/Sidebar';
import { 
  TopBar 
} from './components/TopBar';
import { 
  DashboardView 
} from './components/DashboardView';
import { 
  InventoryView 
} from './components/InventoryView';
import { 
  StockAlertsView 
} from './components/StockAlertsView';
import { 
  SuppliersView 
} from './components/SuppliersView';
import { 
  PurchaseOrdersView 
} from './components/PurchaseOrdersView';
import { 
  CategoriesView 
} from './components/CategoriesView';
import { 
  ReportsView 
} from './components/ReportsView';
import { 
  ProductDetailModal 
} from './components/ProductDetailModal';
import { 
  ProductFormModal 
} from './components/ProductFormModal';
import { 
  StockAdjustModal 
} from './components/StockAdjustModal';
import { 
  BarcodeScannerModal 
} from './components/BarcodeScannerModal';
import { 
  AuthModal 
} from './components/AuthModal';
import {
  AuthPage
} from './components/AuthPage';

import {
  subscribeToProducts,
  subscribeToSuppliers,
  subscribeToCategories,
  subscribeToPurchaseOrders,
  subscribeToActivityLogs,
  subscribeToStockMovements,
  seedInitialDataIfEmpty,
  addProduct,
  updateProduct,
  deleteProduct,
  adjustProductStock,
  addSupplier,
  addCategory,
  createPurchaseOrder,
  receivePurchaseOrder,
  onAuthStateChanged,
  signOut,
  auth
} from './firebase';

import type { 
  Product, 
  Supplier, 
  Category, 
  PurchaseOrder, 
  ActivityLog, 
  StockMovement,
  UserProfile
} from './types';

function getPageTitle(page: PageView): string {
  switch (page) {
    case 'dashboard': return 'Operations Dashboard';
    case 'inventory': return 'Inventory Catalog';
    case 'alerts': return 'Stock Replenishment & Alerts';
    case 'suppliers': return 'Suppliers & Logistics Network';
    case 'orders': return 'Purchase Orders & Receiving';
    case 'categories': return 'Category Allocations';
    case 'reports': return 'Warehouse Valuation & Reports';
    default: return 'Inventory Operations';
  }
}

function getPageSubtitle(page: PageView): string {
  switch (page) {
    case 'dashboard': return 'Real-time warehouse telemetry, stock alerts & inbound freight';
    case 'inventory': return 'Comprehensive SKU ledger, stock balances & bin allocations';
    case 'alerts': return 'Active stockout risks, safety thresholds & reorder queues';
    case 'suppliers': return 'Authorized vendor directory with live Google Maps distributor search';
    case 'orders': return 'Inbound freight tracking, PO dispatch & dock intake';
    case 'categories': return 'Inventory distribution and valuation by commodity class';
    case 'reports': return 'Financial metrics, margins, intake velocity & printable ledgers';
    default: return 'InventoryTrack enterprise logistics';
  }
}

export default function App() {
  // Navigation & View State
  const [currentPage, setCurrentPage] = useState<PageView>('dashboard');
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMobileSimulator, setIsMobileSimulator] = useState<boolean>(false);

  // Real-time Firestore State
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // User Auth State - Default initialized from localStorage or demo profile
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('inventory_user_profile');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Could not read user profile from storage', e);
    }
    return {
      uid: 'demo-maya-reyes',
      email: 'maya.reyes@company.com',
      displayName: 'Maya Reyes',
      role: 'Warehouse Admin',
      avatarInitials: 'MR',
      isDemo: true,
    };
  });

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [productFormModal, setProductFormModal] = useState<{ isOpen: boolean; product: Product | null }>({
    isOpen: false,
    product: null,
  });
  const [stockAdjustModal, setStockAdjustModal] = useState<{
    isOpen: boolean;
    product: Product | null;
    type: 'in' | 'out';
  }>({
    isOpen: false,
    product: null,
    type: 'in',
  });
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [poPrefilledProduct, setPoPrefilledProduct] = useState<Product | null>(null);

  // Status Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Auth Handler: Login Success
  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('inventory_user_profile', JSON.stringify(user));
    } catch {}
    setIsAuthModalOpen(false);
    showToast(`Welcome back, ${user.displayName}! Signed into terminal.`);
  };

  // Auth Handler: Sign Out
  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Sign out notice:', err);
    }
    try {
      localStorage.removeItem('inventory_user_profile');
    } catch {}
    setCurrentUser(null);
    setIsAuthModalOpen(false);
    showToast('Signed out of warehouse terminal session');
  };

  // Navigation Handler
  const handleNavigate = (page: PageView) => {
    if (page === 'addproduct') {
      setProductFormModal({ isOpen: true, product: null });
      return;
    }
    if (page === 'scanner') {
      setIsScannerModalOpen(true);
      return;
    }
    setCurrentPage(page);
  };

  // Seed & Subscribe to Firestore on mount
  useEffect(() => {
    // Check and seed initial demo warehouse data if collection is empty
    seedInitialDataIfEmpty().catch(err => {
      console.warn('Initial seed check notice:', err);
    });

    // Real-time Firestore subscriptions
    const unsubProducts = subscribeToProducts((data) => {
      setProducts(data);
      setIsLoading(false);
    });

    const unsubSuppliers = subscribeToSuppliers((data) => {
      setSuppliers(data);
    });

    const unsubCategories = subscribeToCategories((data) => {
      setCategories(data);
    });

    const unsubOrders = subscribeToPurchaseOrders((data) => {
      setPurchaseOrders(data);
    });

    const unsubLogs = subscribeToActivityLogs((data) => {
      setActivityLogs(data);
    });

    const unsubMovements = subscribeToStockMovements((data) => {
      setStockMovements(data);
    });

    // Firebase Auth State Listener
    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const initials = (fbUser.displayName || fbUser.email || 'Admin')
          .split(' ')
          .filter(Boolean)
          ?.map(n => n[0])
          .join('')
          .substring(0, 2)
          .toUpperCase() || 'OP';

        const profile: UserProfile = {
          uid: fbUser.uid,
          email: fbUser.email || 'operator@company.com',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Authorized Operator',
          role: 'Warehouse Admin',
          avatarInitials: initials,
          avatarUrl: fbUser.photoURL || undefined,
          isDemo: false,
        };

        setCurrentUser(profile);
        try {
          localStorage.setItem('inventory_user_profile', JSON.stringify(profile));
        } catch {}
      }
    });

    return () => {
      unsubProducts();
      unsubSuppliers();
      unsubCategories();
      unsubOrders();
      unsubLogs();
      unsubMovements();
      unsubAuth();
    };
  }, []);

  // Compute Alert & Pending Counts
  const lowStockCount = products.filter(p => p.status === 'low_stock' || p.status === 'out_of_stock').length;
  const pendingOrdersCount = purchaseOrders.filter(o => o.status === 'placed' || o.status === 'in_transit').length;

  // Handlers for Products
  const handleSaveProduct = async (productData: Omit<Product, 'id'> | Partial<Product>) => {
    if (productFormModal.product) {
      await updateProduct(productFormModal.product.id, productData, currentUser || undefined);
      showToast(`Updated SKU ${productFormModal.product.sku}`);
    } else {
      await addProduct(productData as Omit<Product, 'id'>, currentUser || undefined);
      showToast(`Added new product SKU ${(productData as any).sku}`);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    await deleteProduct(id, currentUser || undefined);
    showToast(`Deleted ${name} from inventory catalog`);
    setDetailProduct(null);
  };

  const handleAdjustStockConfirm = async (
    productId: string, 
    qty: number, 
    type: 'in' | 'out', 
    reason: string
  ) => {
    const delta = type === 'in' ? qty : -qty;
    await adjustProductStock(productId, delta, reason, currentUser?.displayName || 'Warehouse Staff');
    const prod = products.find(p => p.id === productId);
    showToast(`${type === 'in' ? 'Received' : 'Dispatched'} ${qty} units of ${prod?.name || 'product'}`);
  };

  const handleQuickReorderFromDetailOrAlert = (prod: Product) => {
    setPoPrefilledProduct(prod);
    setCurrentPage('orders');
    showToast(`Loaded ${prod.sku} into Purchase Order workspace`);
  };

  const handleBatchReorderFromAlerts = (alertProducts: Product[]) => {
    if (alertProducts.length > 0) {
      setPoPrefilledProduct(alertProducts[0]);
    }
    setCurrentPage('orders');
    showToast(`Loaded ${alertProducts.length} low-stock items into Purchase Order workspace`);
  };

  const handleReceiveOrder = async (order: PurchaseOrder) => {
    await receivePurchaseOrder(order, currentUser || undefined);
    showToast(`Received ${order.poNumber}! Stock levels updated across all warehouse ledgers.`);
  };

  const handleCategorySelectFromGrid = (catName: string) => {
    setCurrentPage('inventory');
  };

  const touchStartX = React.useRef<number>(0);
  const touchStartY = React.useRef<number>(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = Math.abs(e.changedTouches[0].clientY - touchStartY.current);

    // Only open if the touch started near the left edge (e.g. within 50px) and swiped right
    if (touchStartX.current <= 50 && deltaX > 40 && deltaY < 100) {
      setIsMobileSidebarOpen(true);
    }
  };

  // If user is not authenticated (or has signed out), render the dedicated AuthPage
  if (!currentUser) {
    return (
      <>
        {toastMessage && (
          <div className="fixed top-6 right-6 z-50 bg-[#14213D] text-white px-4 py-3 rounded-xl shadow-2xl border border-white/10 flex items-center gap-3 animate-fade text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-[#E8A33D] animate-ping" />
            <span>{toastMessage}</span>
          </div>
        )}
        <AuthPage onLoginSuccess={handleLoginSuccess} initialMode="signin" />
      </>
    );
  }

  return (
    <div 
      className="flex h-screen bg-[#F2F2EE] text-[#14213D] font-sans antialiased overflow-hidden selection:bg-[#E8A33D] selection:text-[#14213D]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Left Sidebar Navigation */}
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        currentPage={currentPage}
        onNavigate={handleNavigate}
        user={currentUser}
        onSignOut={handleSignOut}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        isMobileSimulator={isMobileSimulator}
        onToggleMobileSimulator={() => setIsMobileSimulator(!isMobileSimulator)}
        lowStockCount={lowStockCount}
        pendingOrdersCount={pendingOrdersCount}
        isLiveSyncing={!isLoading}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Bar with Search, Warehouse Selector, Barcode trigger, Profile & Navigation */}
        <TopBar
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          title={getPageTitle(currentPage)}
          subtitle={getPageSubtitle(currentPage)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNewProduct={() => setProductFormModal({ isOpen: true, product: null })}
          onOpenScanner={() => setIsScannerModalOpen(true)}
          selectedWarehouse={selectedWarehouse}
          onWarehouseChange={setSelectedWarehouse}
          onNavigate={handleNavigate}
          isSyncing={!isLoading}
          user={currentUser}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onSignOut={handleSignOut}
        />

        {/* Dynamic Main Body per Navigation Tab */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          {/* Toast Notification */}
          {toastMessage && (
            <div className="fixed bottom-6 right-6 z-50 bg-[#14213D] text-white px-4 py-3 rounded-xl shadow-2xl border border-white/10 flex items-center gap-3 animate-fade text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-[#E8A33D] animate-ping" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Dashboard Tab */}
          {currentPage === 'dashboard' && (
            <DashboardView
              products={products}
              purchaseOrders={purchaseOrders}
              activityLogs={activityLogs}
              suppliers={suppliers}
              onNavigate={handleNavigate}
              onOpenProductDetail={setDetailProduct}
              onQuickReorder={handleQuickReorderFromDetailOrAlert}
              onOpenScanner={() => setIsScannerModalOpen(true)}
              onNewProduct={() => setProductFormModal({ isOpen: true, product: null })}
              selectedWarehouse={selectedWarehouse}
            />
          )}

          {/* Inventory Catalog Tab */}
          {currentPage === 'inventory' && (
            <InventoryView
              products={products}
              suppliers={suppliers}
              categories={categories}
              searchQuery={searchQuery}
              selectedWarehouse={selectedWarehouse}
              onOpenProductDetail={setDetailProduct}
              onEditProduct={(product) => setProductFormModal({ isOpen: true, product })}
              onDeleteProduct={(product) => handleDeleteProduct(product.id, product.name)}
              onQuickAdjust={(product, type) => setStockAdjustModal({ isOpen: true, product, type })}
              onNewProduct={() => setProductFormModal({ isOpen: true, product: null })}
              onOpenScanner={() => setIsScannerModalOpen(true)}
            />
          )}

          {/* Stock Alerts & Replenishment Tab */}
          {currentPage === 'alerts' && (
            <StockAlertsView
              products={products}
              suppliers={suppliers}
              selectedWarehouse={selectedWarehouse}
              onOpenProductDetail={setDetailProduct}
              onQuickReorder={handleQuickReorderFromDetailOrAlert}
              onBatchReorder={handleBatchReorderFromAlerts}
            />
          )}

          {/* Suppliers & Vendor Directory Tab */}
          {currentPage === 'suppliers' && (
            <SuppliersView
              suppliers={suppliers}
              onAddSupplier={async (sup) => {
                await addSupplier(sup);
                showToast(`Added supplier ${sup.name}`);
              }}
            />
          )}

          {/* Purchase Orders & Inbound Freight Tab */}
          {currentPage === 'orders' && (
            <PurchaseOrdersView
              orders={purchaseOrders}
              suppliers={suppliers}
              products={products}
              selectedWarehouse={selectedWarehouse}
              prefilledProduct={poPrefilledProduct}
              onCreateOrder={async (order) => {
                await createPurchaseOrder(order, currentUser || undefined);
                showToast(`Purchase order ${order.poNumber} created & placed`);
                setPoPrefilledProduct(null);
              }}
              onReceiveOrder={handleReceiveOrder}
              onClearPrefill={() => setPoPrefilledProduct(null)}
            />
          )}

          {/* Categories Tab */}
          {currentPage === 'categories' && (
            <CategoriesView
              categories={categories}
              products={products}
              onSelectCategory={handleCategorySelectFromGrid}
              onAddCategory={async (cat) => {
                await addCategory(cat);
                showToast(`Added category ${cat.name}`);
              }}
            />
          )}

          {/* Reports & Analytics Tab */}
          {currentPage === 'reports' && (
            <ReportsView
              products={products}
              categories={categories}
              orders={purchaseOrders}
              selectedWarehouse={selectedWarehouse}
            />
          )}
        </main>
      </div>

      {/* Product Detail Modal */}
      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          supplier={suppliers.find(s => s.id === detailProduct.supplierId)}
          onClose={() => setDetailProduct(null)}
          onEdit={(prod) => {
            setProductFormModal({ isOpen: true, product: prod });
            setDetailProduct(null);
          }}
          onQuickAdjust={(prod, type) => {
            setStockAdjustModal({ isOpen: true, product: prod, type });
            setDetailProduct(null);
          }}
          onCreatePO={(prod) => {
            setPoPrefilledProduct(prod);
            setCurrentPage('orders');
            setDetailProduct(null);
          }}
        />
      )}

      {/* Add / Edit Product Modal */}
      {productFormModal.isOpen && (
        <ProductFormModal
          product={productFormModal.product}
          suppliers={suppliers}
          categories={categories}
          selectedWarehouse={selectedWarehouse}
          onClose={() => setProductFormModal({ isOpen: false, product: null })}
          onSave={handleSaveProduct}
        />
      )}

      {/* Stock Adjustment Modal (+ / - with reason) */}
      {stockAdjustModal.isOpen && (
        <StockAdjustModal
          product={stockAdjustModal.product}
          initialType={stockAdjustModal.type}
          onClose={() => setStockAdjustModal({ isOpen: false, product: null, type: 'in' })}
          onConfirm={handleAdjustStockConfirm}
        />
      )}

      {/* Optical / Laser Barcode Scanner Terminal */}
      {isScannerModalOpen && (
        <BarcodeScannerModal
          products={products}
          onClose={() => setIsScannerModalOpen(false)}
          onAdjustStock={handleAdjustStockConfirm}
          currentUser={currentUser}
        />
      )}

      {/* User Sign-In / Role Profile Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onSignOut={handleSignOut}
      />
      {/* AI Chatbox Widget */}
      {currentUser && <Chatbox />}
    </div>
  );
}
