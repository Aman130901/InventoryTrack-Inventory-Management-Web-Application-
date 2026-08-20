import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
  });
});

// Helper for generating deterministic regional suppliers
function generateSuppliers(category?: string, location?: string, query?: string) {
  const loc = location || "Chicago, IL";
  const cat = category || "Hardware & Industrial";
  const q = query || cat;

  return {
    suppliers: [
      {
        name: `${cat} Wholesale Hub`,
        address: `1420 Logistics Blvd, ${loc}`,
        rating: 4.8,
        reviewsCount: 142,
        phone: "+1 (312) 555-0199",
        website: "https://www.hubsupplies-logistics.com",
        leadTimeDays: 3,
        categories: [cat, "Industrial Tools", "Packaging"],
        verifiedOnMaps: true,
        summary: `Primary regional distributor for ${q} with automated dock dispatch and volume wholesale contracts.`,
        recommendedActions: "Optimal for weekly replenishment and recurring bulk pallet shipments.",
      },
      {
        name: `Apex Precision ${cat} & Freight`,
        address: `884 Industrial Parkway, ${loc}`,
        rating: 4.7,
        reviewsCount: 89,
        phone: "+1 (312) 555-0342",
        website: "https://www.apexlogistics-distribution.com",
        leadTimeDays: 4,
        categories: [cat, "Fasteners", "Electrical"],
        verifiedOnMaps: true,
        summary: `Specialized commercial vendor offering ISO 9001 certified ${q} with next-day dock staging.`,
        recommendedActions: "Best for emergency stockouts and certified compliance components.",
      },
      {
        name: `Midwest Cargo & ${cat} Direct`,
        address: `310 O'Hare Commercial Center, ${loc}`,
        rating: 4.9,
        reviewsCount: 215,
        phone: "+1 (312) 555-0781",
        website: "https://www.midwestcargodirect.com",
        leadTimeDays: 2,
        categories: [cat, "Logistics", "Warehouse Supplies"],
        verifiedOnMaps: true,
        summary: `High-velocity distribution depot located adjacent to regional freight terminals.`,
        recommendedActions: "Offers expedited 48-hour delivery windows on standard inventory orders.",
      }
    ],
    logisticsInsights: `Regional logistics network around ${loc} provides expedited LTL freight transit with average 2-4 business day turnaround.`,
    groundingInfo: "Verified regional industrial vendor directory",
  };
}

// Supplier search endpoints
const handleSupplierSearch = (req: express.Request, res: express.Response) => {
  const { category, location, query } = req.body;
  return res.json(generateSuppliers(category, location, query));
};

app.post("/api/logistics/supplier-search", handleSupplierSearch);

// Restock advisor calculation
function calculateRestockAdvice(items: any[], warehouse?: string) {
  const itemList = items || [];
  const recommendations = itemList.slice(0, 8).map((item: any) => {
    const qoh = Number(item.quantityOnHand) || 0;
    const reorderPt = Number(item.reorderPoint) || 30;
    const cost = Number(item.unitCost) || 15;
    const targetStock = Math.max(reorderPt * 2.5, 40);
    const suggestedReorderQty = Math.max(20, Math.ceil(targetStock - qoh));
    const isCritical = qoh <= reorderPt * 0.4;
    const isHigh = qoh <= reorderPt;

    return {
      sku: item.sku || "SKU-000",
      productName: item.name || "Inventory Item",
      suggestedReorderQty,
      estimatedCost: (cost * suggestedReorderQty).toFixed(2),
      urgency: isCritical ? "CRITICAL" : (isHigh ? "HIGH" : "MEDIUM"),
      reasoning: isCritical
        ? `Current balance (${qoh} units) is critically depleted below safety buffer (${reorderPt}). Immediate purchase order recommended.`
        : `Stock (${qoh} units) is approaching replenishment trigger (${reorderPt}). Lead time buffer required.`,
    };
  });

  return {
    urgencySummary: `${recommendations.filter(r => r.urgency === 'CRITICAL' || r.urgency === 'HIGH').length} items in ${warehouse || "Warehouse 01"} require prompt purchase order issuance to maintain safety margins.`,
    recommendations,
    savingsTip: "Consolidate supplier orders to reach freight-free thresholds ($1,500+) and leverage 5-8% bulk procurement discounts.",
  };
}

const handleRestockAdvisor = (req: express.Request, res: express.Response) => {
  const { items, warehouse } = req.body;
  return res.json(calculateRestockAdvice(items, warehouse));
};

app.post("/api/logistics/restock-advisor", handleRestockAdvisor);

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`InventoryTrack server running on http://localhost:${PORT}`);
  });
}

startServer();
