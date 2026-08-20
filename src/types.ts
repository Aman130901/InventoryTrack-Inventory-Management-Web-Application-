export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type OrderStatus = 'draft' | 'placed' | 'in_transit' | 'received' | 'delayed' | 'cancelled';
export type SupplierStatus = 'active' | 'delayed' | 'on_hold';
export type MovementType = 'in' | 'out' | 'adjustment';
export type UserRole = 'Warehouse Admin' | 'Logistics Manager' | 'Inventory Auditor' | 'Floor Staff';
export type NavigationTab = 'dashboard' | 'inventory' | 'stock_alerts' | 'suppliers' | 'purchase_orders' | 'categories' | 'reports';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  supplierId: string;
  supplierName: string;
  quantityOnHand: number;
  reorderPoint: number;
  binLocation: string;
  warehouse: string;
  unitCost: number;
  sellPrice: number;
  description: string;
  barcode: string;
  status: StockStatus;
  imageUrl?: string;
  lastRestockedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  productsSuppliedCount: number;
  leadTimeDays: number;
  rating: number;
  status: SupplierStatus;
  verifiedOnMaps?: boolean;
  categories: string[];
  notes?: string;
  website?: string;
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  datePlaced: string;
  expectedDelivery: string;
  totalAmount: number;
  status: OrderStatus;
  items: PurchaseOrderItem[];
  notes?: string;
  warehouse: string;
  createdAt: string;
  receivedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  description?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  timeFormatted: string;
  sku: string;
  itemName: string;
  action: 'stock_in' | 'stock_out' | 'product_created' | 'product_updated' | 'order_placed' | 'order_received' | 'reorder_due' | 'status_change';
  qtyChange?: number;
  userName: string;
  userEmail?: string;
  notes?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  date: string;
  type: MovementType;
  qty: number;
  reference: string;
  performedBy: string;
  timestamp: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  avatarInitials: string;
  avatarUrl?: string;
  isDemo?: boolean;
}

export interface WarehouseInfo {
  id: string;
  name: string;
  code: string;
  location: string;
  totalSqFt: number;
}
