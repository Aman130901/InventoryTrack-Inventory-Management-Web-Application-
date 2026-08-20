import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut, 
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  getDocs,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import type { 
  Product, 
  Supplier, 
  PurchaseOrder, 
  ActivityLog, 
  StockMovement, 
  Category,
  UserProfile,
  StockStatus
} from './types';

// Load config from firebase-applet-config.json
const firebaseConfig = {
  projectId: "conductive-climate-ppsvl",
  appId: "1:903121788455:web:0f41cb0fe20b33216a3802",
  apiKey: "AIzaSyDB2Qybf4o0Y2IN_wKSCwqgIkPKtGzo0UM",
  authDomain: "conductive-climate-ppsvl.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-a106831c-fa2f-4843-8af7-233ea7acfb94",
  storageBucket: "conductive-climate-ppsvl.firebasestorage.app",
  messagingSenderId: "903121788455",
};

// Initialize Firebase App
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
export { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
};

// Initialize Firestore with custom database ID
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Initial Seed Data for Instant Usability
export const INITIAL_PRODUCTS: Omit<Product, 'id'>[] = [
  {
    sku: 'INV-4471',
    name: 'Cordless Drill 18V',
    category: 'Power Tools',
    supplierId: 'sup-1',
    supplierName: 'ToolForge Distribution',
    quantityOnHand: 142,
    reorderPoint: 30,
    binLocation: 'A-14-03',
    warehouse: 'Warehouse 01',
    unitCost: 52.00,
    sellPrice: 89.00,
    description: '18V brushless cordless drill with two-speed gearbox, LED work light, and heavy-duty carry case. Includes 2.0Ah lithium-ion battery & rapid charger.',
    barcode: '849201948201',
    status: 'in_stock',
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    sku: 'INV-2210',
    name: 'Safety Goggles UV-Shield',
    category: 'Safety Gear',
    supplierId: 'sup-2',
    supplierName: 'SafeGuard Supply Co.',
    quantityOnHand: 65,
    reorderPoint: 40,
    binLocation: 'B-02-11',
    warehouse: 'Warehouse 01',
    unitCost: 3.20,
    sellPrice: 6.50,
    description: 'Anti-scratch and anti-fog wrap-around safety eye protection with ANSI Z87.1 certified impact rating.',
    barcode: '849201948202',
    status: 'in_stock',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    sku: 'INV-3387',
    name: 'Packing Tape 48mm x 66m',
    category: 'Packaging',
    supplierId: 'sup-3',
    supplierName: 'PackRight Ltd.',
    quantityOnHand: 28,
    reorderPoint: 35,
    binLocation: 'C-08-01',
    warehouse: 'Warehouse 01',
    unitCost: 1.45,
    sellPrice: 3.20,
    description: 'Heavy duty transparent acrylic packaging carton sealing tape. High tack adhesive for shipping cartons.',
    barcode: '849201948203',
    status: 'low_stock',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    sku: 'INV-5502',
    name: 'Steel Hex Bolt M8 x 40mm (Pack 50)',
    category: 'Hardware',
    supplierId: 'sup-4',
    supplierName: 'Bolt & Fastener Co.',
    quantityOnHand: 6,
    reorderPoint: 50,
    binLocation: 'D-01-04',
    warehouse: 'Warehouse 01',
    unitCost: 0.18,
    sellPrice: 0.45,
    description: 'Grade 8.8 high tensile zinc plated metric hexagon head bolts. Standard thread pitch.',
    barcode: '849201948204',
    status: 'low_stock',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    sku: 'INV-1190',
    name: 'Nitrile Gloves L (Box 100)',
    category: 'Safety Gear',
    supplierId: 'sup-2',
    supplierName: 'SafeGuard Supply Co.',
    quantityOnHand: 12,
    reorderPoint: 40,
    binLocation: 'B-04-09',
    warehouse: 'Warehouse 01',
    unitCost: 6.50,
    sellPrice: 11.90,
    description: 'Powder-free textured fingertip disposable blue nitrile examination and industrial gloves.',
    barcode: '849201948205',
    status: 'low_stock',
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    sku: 'INV-6620',
    name: 'Cardboard Box M (Medium Shipping)',
    category: 'Packaging',
    supplierId: 'sup-3',
    supplierName: 'PackRight Ltd.',
    quantityOnHand: 31,
    reorderPoint: 45,
    binLocation: 'C-12-02',
    warehouse: 'Warehouse 01',
    unitCost: 0.55,
    sellPrice: 1.10,
    description: 'Double-walled corrugated 350x250x200mm medium postal and warehouse dispatch box.',
    barcode: '849201948206',
    status: 'low_stock',
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    sku: 'INV-7741',
    name: 'Zip Ties 200mm Heavy Duty (Pack 100)',
    category: 'Hardware',
    supplierId: 'sup-4',
    supplierName: 'Bolt & Fastener Co.',
    quantityOnHand: 210,
    reorderPoint: 60,
    binLocation: 'D-03-08',
    warehouse: 'Warehouse 01',
    unitCost: 2.10,
    sellPrice: 4.75,
    description: 'Black UV resistant nylon 66 cable zip ties with 50lb tensile tensile rating.',
    barcode: '849201948207',
    status: 'in_stock',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    sku: 'INV-8802',
    name: 'Angle Grinder 750W 115mm',
    category: 'Power Tools',
    supplierId: 'sup-1',
    supplierName: 'ToolForge Distribution',
    quantityOnHand: 0,
    reorderPoint: 15,
    binLocation: 'A-08-01',
    warehouse: 'Warehouse 01',
    unitCost: 38.00,
    sellPrice: 64.00,
    description: 'Compact 750 watt disc grinder with burst-proof guard and side auxiliary handle.',
    barcode: '849201948208',
    status: 'out_of_stock',
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export const INITIAL_SUPPLIERS: Omit<Supplier, 'id'>[] = [
  {
    name: 'ToolForge Distribution',
    email: 'orders@toolforge.com',
    phone: '+1 (312) 555-0184',
    address: '1420 W Grand Ave, Chicago, IL 60642',
    productsSuppliedCount: 184,
    leadTimeDays: 6,
    rating: 4.8,
    status: 'active',
    verifiedOnMaps: true,
    categories: ['Power Tools', 'Hand Tools'],
    website: 'https://toolforge-dist.com'
  },
  {
    name: 'SafeGuard Supply Co.',
    email: 'hello@safeguard.io',
    phone: '+1 (312) 555-0231',
    address: '850 N Milwaukee Ave, Chicago, IL 60642',
    productsSuppliedCount: 231,
    leadTimeDays: 4,
    rating: 4.9,
    status: 'active',
    verifiedOnMaps: true,
    categories: ['Safety Gear', 'Workwear'],
    website: 'https://safeguardsupply.com'
  },
  {
    name: 'PackRight Ltd.',
    email: 'sales@packright.com',
    phone: '+1 (312) 555-0312',
    address: '2200 S Western Ave, Chicago, IL 60608',
    productsSuppliedCount: 312,
    leadTimeDays: 3,
    rating: 4.7,
    status: 'active',
    verifiedOnMaps: true,
    categories: ['Packaging', 'Shipping Supplies'],
    website: 'https://packright-logistics.com'
  },
  {
    name: 'Bolt & Fastener Co.',
    email: 'info@boltfast.com',
    phone: '+1 (312) 555-0402',
    address: '3400 S Cicero Ave, Cicero, IL 60804',
    productsSuppliedCount: 402,
    leadTimeDays: 9,
    rating: 4.3,
    status: 'delayed',
    verifiedOnMaps: true,
    categories: ['Hardware', 'Fasteners'],
    website: 'https://boltfasteners.com'
  },
  {
    name: 'Circuit Supply Ltd.',
    email: 'accounts@circuitsupply.com',
    phone: '+1 (312) 555-0571',
    address: '1100 W Cermak Rd, Chicago, IL 60608',
    productsSuppliedCount: 57,
    leadTimeDays: 12,
    rating: 4.1,
    status: 'on_hold',
    verifiedOnMaps: true,
    categories: ['Electrical', 'Wiring'],
    website: 'https://circuitsupply.io'
  }
];

export const INITIAL_ORDERS: Omit<PurchaseOrder, 'id'>[] = [
  {
    poNumber: 'PO-2026-0842',
    supplierId: 'sup-1',
    supplierName: 'ToolForge Distribution',
    datePlaced: '2026-08-15',
    expectedDelivery: '2026-08-21',
    totalAmount: 4280.00,
    status: 'in_transit',
    warehouse: 'Warehouse 01',
    createdAt: '2026-08-15T09:30:00Z',
    items: [
      { productId: 'mock-1', productName: 'Cordless Drill 18V', sku: 'INV-4471', quantity: 50, unitCost: 52.00, totalCost: 2600.00 },
      { productId: 'mock-8', productName: 'Angle Grinder 750W', sku: 'INV-8802', quantity: 44, unitCost: 38.00, totalCost: 1672.00 }
    ]
  },
  {
    poNumber: 'PO-2026-0841',
    supplierId: 'sup-4',
    supplierName: 'Bolt & Fastener Co.',
    datePlaced: '2026-08-14',
    expectedDelivery: '2026-08-23',
    totalAmount: 1120.50,
    status: 'in_transit',
    warehouse: 'Warehouse 01',
    createdAt: '2026-08-14T14:15:00Z',
    items: [
      { productId: 'mock-4', productName: 'Steel Hex Bolt M8', sku: 'INV-5502', quantity: 5000, unitCost: 0.18, totalCost: 900.00 },
      { productId: 'mock-7', productName: 'Zip Ties 200mm', sku: 'INV-7741', quantity: 105, unitCost: 2.10, totalCost: 220.50 }
    ]
  },
  {
    poNumber: 'PO-2026-0839',
    supplierId: 'sup-2',
    supplierName: 'SafeGuard Supply Co.',
    datePlaced: '2026-08-12',
    expectedDelivery: '2026-08-16',
    totalAmount: 2940.00,
    status: 'received',
    receivedAt: '2026-08-16T11:00:00Z',
    warehouse: 'Warehouse 01',
    createdAt: '2026-08-12T08:00:00Z',
    items: [
      { productId: 'mock-2', productName: 'Safety Goggles UV-Shield', sku: 'INV-2210', quantity: 200, unitCost: 3.20, totalCost: 640.00 },
      { productId: 'mock-5', productName: 'Nitrile Gloves L', sku: 'INV-1190', quantity: 350, unitCost: 6.50, totalCost: 2275.00 }
    ]
  },
  {
    poNumber: 'PO-2026-0836',
    supplierId: 'sup-3',
    supplierName: 'PackRight Ltd.',
    datePlaced: '2026-08-09',
    expectedDelivery: '2026-08-12',
    totalAmount: 680.00,
    status: 'received',
    receivedAt: '2026-08-12T15:20:00Z',
    warehouse: 'Warehouse 01',
    createdAt: '2026-08-09T10:00:00Z',
    items: [
      { productId: 'mock-3', productName: 'Packing Tape 48mm', sku: 'INV-3387', quantity: 200, unitCost: 1.45, totalCost: 290.00 },
      { productId: 'mock-6', productName: 'Cardboard Box M', sku: 'INV-6620', quantity: 700, unitCost: 0.55, totalCost: 385.00 }
    ]
  },
  {
    poNumber: 'PO-2026-0831',
    supplierId: 'sup-5',
    supplierName: 'Circuit Supply Ltd.',
    datePlaced: '2026-08-05',
    expectedDelivery: '2026-08-17',
    totalAmount: 5410.00,
    status: 'delayed',
    warehouse: 'Warehouse 01',
    createdAt: '2026-08-05T13:00:00Z',
    items: [
      { productId: 'mock-99', productName: 'Industrial Power Inverter 24V', sku: 'INV-9901', quantity: 15, unitCost: 360.00, totalCost: 5400.00 }
    ]
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Power Tools', icon: '🔧', description: 'Electric, cordless and pneumatic equipment' },
  { id: 'cat-2', name: 'Safety Gear', icon: '🦺', description: 'PPE, eye protection, ear defenders, gloves' },
  { id: 'cat-3', name: 'Packaging', icon: '📦', description: 'Cartons, strapping, tape, bubble wrap' },
  { id: 'cat-4', name: 'Hardware', icon: '🔩', description: 'Fasteners, bolts, washers, anchors, brackets' },
  { id: 'cat-5', name: 'Hand Tools', icon: '🧰', description: 'Wrenches, pliers, cutters, measuring gauges' },
  { id: 'cat-6', name: 'Electrical', icon: '⚡', description: 'Conduits, cable rolls, terminal blocks, breakers' },
];

export const INITIAL_ACTIVITY: Omit<ActivityLog, 'id'>[] = [
  {
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    timeFormatted: '09:42',
    sku: 'INV-4471',
    itemName: 'Cordless Drill 18V',
    action: 'stock_in',
    qtyChange: 40,
    userName: 'D. Coleman',
    notes: 'PO-2026-0842 partial shipment intake inspection pass',
  },
  {
    timestamp: new Date(Date.now() - 65 * 60000).toISOString(),
    timeFormatted: '09:10',
    sku: 'INV-2210',
    itemName: 'Safety Goggles UV-Shield',
    action: 'stock_out',
    qtyChange: -15,
    userName: 'POS Sync',
    notes: 'Warehouse retail counter dispatch #8819',
  },
  {
    timestamp: new Date(Date.now() - 95 * 60000).toISOString(),
    timeFormatted: '08:55',
    sku: 'INV-3387',
    itemName: 'Packing Tape 48mm x 66m',
    action: 'reorder_due',
    qtyChange: 0,
    userName: 'System Automated',
    notes: 'Stock level 28 reached threshold 35',
  },
  {
    timestamp: new Date(Date.now() - 140 * 60000).toISOString(),
    timeFormatted: '08:20',
    sku: 'INV-5502',
    itemName: 'Steel Hex Bolt M8 x 40mm',
    action: 'reorder_due',
    qtyChange: 0,
    userName: 'System Automated',
    notes: 'Critical low stock alert: 6 units remaining',
  }
];

// Helper to calculate stock status dynamically
export function calculateStatus(qty: number, reorderPoint: number): StockStatus {
  if (qty <= 0) return 'out_of_stock';
  if (qty <= reorderPoint) return 'low_stock';
  return 'in_stock';
}

// Auto-seed Firestore if collection is empty
export async function ensureFirestoreSeeded() {
  try {
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(query(productsRef, limit(1)));
    
    if (snapshot.empty) {
      console.log('Seeding initial Firestore database data...');
      const batch = writeBatch(db);

      // Seed categories
      for (const cat of INITIAL_CATEGORIES) {
        const docRef = doc(db, 'categories', cat.id);
        batch.set(docRef, cat);
      }

      // Seed suppliers
      const supplierDocIds: string[] = [];
      for (let i = 0; i < INITIAL_SUPPLIERS.length; i++) {
        const sup = INITIAL_SUPPLIERS[i];
        const docId = `sup-${i + 1}`;
        supplierDocIds.push(docId);
        const docRef = doc(db, 'suppliers', docId);
        batch.set(docRef, { ...sup, id: docId });
      }

      // Seed products
      for (let i = 0; i < INITIAL_PRODUCTS.length; i++) {
        const prod = INITIAL_PRODUCTS[i];
        const docId = `prod-${i + 1}`;
        const docRef = doc(db, 'products', docId);
        batch.set(docRef, { ...prod, id: docId });
      }

      // Seed Purchase Orders
      for (let i = 0; i < INITIAL_ORDERS.length; i++) {
        const order = INITIAL_ORDERS[i];
        const docId = `po-${i + 1}`;
        const docRef = doc(db, 'purchaseOrders', docId);
        batch.set(docRef, { ...order, id: docId });
      }

      // Seed Activity Logs
      for (let i = 0; i < INITIAL_ACTIVITY.length; i++) {
        const act = INITIAL_ACTIVITY[i];
        const docId = `act-${i + 1}`;
        const docRef = doc(db, 'activityLogs', docId);
        batch.set(docRef, { ...act, id: docId });
      }

      await batch.commit();
      console.log('Firestore seed completed successfully.');
    }
  } catch (err) {
    console.warn('Firestore seed check/commit error:', err);
  }
}

// Subscribe to Products
export function subscribeToProducts(callback: (products: Product[]) => void) {
  const q = query(collection(db, 'products'), orderBy('name', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const prods: Product[] = [];
    snapshot.forEach((doc) => {
      prods.push({ id: doc.id, ...doc.data() } as Product);
    });
    callback(prods);
  }, (err) => {
    console.warn('Products sync error:', err);
  });
}

// Subscribe to Suppliers
export function subscribeToSuppliers(callback: (suppliers: Supplier[]) => void) {
  const q = query(collection(db, 'suppliers'), orderBy('name', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const sups: Supplier[] = [];
    snapshot.forEach((doc) => {
      sups.push({ id: doc.id, ...doc.data() } as Supplier);
    });
    callback(sups);
  }, (err) => {
    console.warn('Suppliers sync error:', err);
  });
}

// Subscribe to Purchase Orders
export function subscribeToPurchaseOrders(callback: (orders: PurchaseOrder[]) => void) {
  const q = query(collection(db, 'purchaseOrders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const orders: PurchaseOrder[] = [];
    snapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() } as PurchaseOrder);
    });
    callback(orders);
  }, (err) => {
    console.warn('Orders sync error:', err);
  });
}

// Subscribe to Activity Logs
export function subscribeToActivityLogs(callback: (logs: ActivityLog[]) => void) {
  const q = query(collection(db, 'activityLogs'), orderBy('timestamp', 'desc'), limit(30));
  return onSnapshot(q, (snapshot) => {
    const logs: ActivityLog[] = [];
    snapshot.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() } as ActivityLog);
    });
    callback(logs);
  }, (err) => {
    console.warn('Activity sync error:', err);
  });
}

// Subscribe to Categories
export function subscribeToCategories(callback: (cats: Category[]) => void) {
  const q = query(collection(db, 'categories'), orderBy('name', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const cats: Category[] = [];
    snapshot.forEach((doc) => {
      cats.push({ id: doc.id, ...doc.data() } as Category);
    });
    callback(cats);
  }, (err) => {
    console.warn('Categories sync error:', err);
  });
}

// Subscribe to Stock Movements
export function subscribeToStockMovements(callback: (movements: StockMovement[]) => void) {
  const q = query(collection(db, 'stockMovements'), orderBy('timestamp', 'desc'), limit(100));
  return onSnapshot(q, (snapshot) => {
    const movements: StockMovement[] = [];
    snapshot.forEach((doc) => {
      movements.push({ id: doc.id, ...doc.data() } as StockMovement);
    });
    callback(movements);
  }, (err) => {
    console.warn('Movements sync error:', err);
  });
}

export const seedInitialDataIfEmpty = ensureFirestoreSeeded;

// Product CRUD & Operations
export async function addProduct(product: Omit<Product, 'id'>, currentUser?: UserProfile) {
  const status = calculateStatus(product.quantityOnHand, product.reorderPoint);
  const docRef = await addDoc(collection(db, 'products'), {
    ...product,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Log activity
  await addDoc(collection(db, 'activityLogs'), {
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sku: product.sku,
    itemName: product.name,
    action: 'product_created',
    qtyChange: product.quantityOnHand,
    userName: currentUser?.displayName || 'Admin',
    userEmail: currentUser?.email,
    notes: `Initial stock ${product.quantityOnHand} units added to ${product.binLocation}`,
  });

  return docRef.id;
}

export async function updateProduct(id: string, updates: Partial<Product>, currentUser?: UserProfile) {
  const docRef = doc(db, 'products', id);
  let status = updates.status;
  if (updates.quantityOnHand !== undefined && updates.reorderPoint !== undefined) {
    status = calculateStatus(updates.quantityOnHand, updates.reorderPoint);
  }

  await updateDoc(docRef, {
    ...updates,
    ...(status ? { status } : {}),
    updatedAt: new Date().toISOString(),
  });

  if (updates.name || updates.sku) {
    await addDoc(collection(db, 'activityLogs'), {
      timestamp: new Date().toISOString(),
      timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sku: updates.sku || 'SKU',
      itemName: updates.name || 'Product',
      action: 'product_updated',
      userName: currentUser?.displayName || 'Admin',
      userEmail: currentUser?.email,
      notes: 'Product details updated',
    });
  }
}

export async function deleteProduct(productOrId: Product | string, currentUser?: UserProfile) {
  const id = typeof productOrId === 'string' ? productOrId : productOrId.id;
  await deleteDoc(doc(db, 'products', id));
  
  await addDoc(collection(db, 'activityLogs'), {
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sku: typeof productOrId === 'string' ? 'ID: ' + id : productOrId.sku,
    itemName: typeof productOrId === 'string' ? 'Product item' : productOrId.name,
    action: 'status_change',
    userName: currentUser?.displayName || 'Admin',
    notes: 'Catalog item removed from inventory',
  });
}

export async function adjustProductStock(
  productId: string,
  delta: number,
  reason: string,
  performedBy = 'Warehouse Staff'
) {
  const snap = await getDocs(query(collection(db, 'products')));
  const matched = snap.docs.find(d => d.id === productId);
  if (!matched) return;
  const prod = { id: matched.id, ...matched.data() } as Product;
  await adjustStock(prod, delta, delta > 0 ? 'in' : 'out', reason, {
    uid: 'system',
    displayName: performedBy,
    email: '',
    role: 'Warehouse Admin',
    avatarInitials: 'WA',
  });
}

// Adjust Stock (Stock In, Stock Out, Count Correction)
export async function adjustStock(
  product: Product,
  delta: number,
  type: 'in' | 'out' | 'adjustment',
  reason: string,
  currentUser?: UserProfile
) {
  const newQty = Math.max(0, product.quantityOnHand + delta);
  const newStatus = calculateStatus(newQty, product.reorderPoint);

  await updateDoc(doc(db, 'products', product.id), {
    quantityOnHand: newQty,
    status: newStatus,
    updatedAt: new Date().toISOString(),
    ...(delta > 0 ? { lastRestockedAt: new Date().toISOString() } : {})
  });

  // Record Movement
  await addDoc(collection(db, 'stockMovements'), {
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    date: new Date().toISOString().split('T')[0],
    timestamp: new Date().toISOString(),
    type,
    qty: delta,
    reference: reason || (delta > 0 ? 'Manual Stock In' : 'Manual Dispatch'),
    performedBy: currentUser?.displayName || 'Warehouse Staff',
  });

  // Log activity
  await addDoc(collection(db, 'activityLogs'), {
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sku: product.sku,
    itemName: product.name,
    action: delta > 0 ? 'stock_in' : 'stock_out',
    qtyChange: delta,
    userName: currentUser?.displayName || 'Staff',
    userEmail: currentUser?.email,
    notes: reason || `${type === 'in' ? 'Stock received' : 'Stock dispatched'}: ${delta > 0 ? '+' : ''}${delta}`,
  });
}

// Create Purchase Order
export async function createPurchaseOrder(order: Omit<PurchaseOrder, 'id'>, currentUser?: UserProfile) {
  const docRef = await addDoc(collection(db, 'purchaseOrders'), {
    ...order,
    createdAt: new Date().toISOString(),
  });

  await addDoc(collection(db, 'activityLogs'), {
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sku: order.poNumber,
    itemName: `${order.supplierName} PO`,
    action: 'order_placed',
    userName: currentUser?.displayName || 'Purchasing',
    notes: `PO created with ${order.items.length} line items ($${order.totalAmount.toFixed(2)})`,
  });

  return docRef.id;
}

// Receive Purchase Order & Automatically Increment Inventory Stocks
export async function receivePurchaseOrder(order: PurchaseOrder, currentUser?: UserProfile) {
  const batch = writeBatch(db);

  // Update PO status
  const poRef = doc(db, 'purchaseOrders', order.id);
  batch.update(poRef, {
    status: 'received',
    receivedAt: new Date().toISOString(),
  });

  await batch.commit();

  // Increment item stocks
  for (const item of order.items) {
    if (item.productId) {
      try {
        const prodDoc = doc(db, 'products', item.productId);
        // fetch current
        const snap = await getDocs(query(collection(db, 'products')));
        const matched = snap.docs.find(d => d.id === item.productId || d.data().sku === item.sku);
        if (matched) {
          const currentData = matched.data() as Product;
          const newQty = currentData.quantityOnHand + item.quantity;
          const status = calculateStatus(newQty, currentData.reorderPoint);
          await updateDoc(doc(db, 'products', matched.id), {
            quantityOnHand: newQty,
            status,
            lastRestockedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      } catch (e) {
        console.warn('Error syncing received item stock:', e);
      }
    }
  }

  // Log activity
  await addDoc(collection(db, 'activityLogs'), {
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sku: order.poNumber,
    itemName: `Inbound PO Shipment`,
    action: 'order_received',
    userName: currentUser?.displayName || 'Receiving Dock',
    notes: `Shipment from ${order.supplierName} received & inventory balances updated`,
  });
}

// Supplier operations
export async function addSupplier(supplier: Omit<Supplier, 'id'>) {
  return await addDoc(collection(db, 'suppliers'), supplier);
}

export async function updateSupplier(id: string, updates: Partial<Supplier>) {
  return await updateDoc(doc(db, 'suppliers', id), updates);
}

// Category operations
export async function addCategory(category: Omit<Category, 'id'>) {
  return await addDoc(collection(db, 'categories'), category);
}
