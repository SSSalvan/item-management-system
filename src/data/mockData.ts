import type {
  Item,
  Category,
  Supplier,
  Transaction,
  User,
  AppNotification,
  CompanySettings,
} from "@/types";

const now = new Date();
const daysAgo = (n: number) =>
  new Date(now.getTime() - n * 86400000).toISOString();

export const seedUsers: User[] = [
  {
    id: "usr_1",
    name: "Admin User",
    email: "admin@stockflow.io",
    role: "admin",
    createdAt: daysAgo(120),
  },
  {
    id: "usr_2",
    name: "Sarah Manager",
    email: "sarah@stockflow.io",
    role: "manager",
    createdAt: daysAgo(90),
  },
  {
    id: "usr_3",
    name: "Steve Staff",
    email: "steve@stockflow.io",
    role: "staff",
    createdAt: daysAgo(30),
  },
];

export const seedCategories: Category[] = [
  { id: "cat_1", name: "Electronics", color: "#3b82f6", createdAt: daysAgo(100) },
  { id: "cat_2", name: "Clothing", color: "#8b5cf6", createdAt: daysAgo(100) },
  { id: "cat_3", name: "Food & Beverage", color: "#10b981", createdAt: daysAgo(100) },
  { id: "cat_4", name: "Home & Garden", color: "#f59e0b", createdAt: daysAgo(100) },
  { id: "cat_5", name: "Office Supplies", color: "#ec4899", createdAt: daysAgo(100) },
  { id: "cat_6", name: "Sports & Outdoors", color: "#06b6d4", createdAt: daysAgo(100) },
];

export const seedSuppliers: Supplier[] = [
  {
    id: "sup_1",
    name: "TechCore Distributors",
    email: "sales@techcore.com",
    phone: "+1-555-0101",
    address: "123 Industrial Pkwy, Austin, TX",
    contactPerson: "Mike Johnson",
    createdAt: daysAgo(100),
  },
  {
    id: "sup_2",
    name: "Global Threads Co.",
    email: "orders@globalthreads.com",
    phone: "+1-555-0102",
    address: "456 Fashion Ave, New York, NY",
    contactPerson: "Lisa Chen",
    createdAt: daysAgo(100),
  },
  {
    id: "sup_3",
    name: "FreshFoods Supply",
    email: "info@freshfoods.com",
    phone: "+1-555-0103",
    address: "789 Harvest Rd, Sacramento, CA",
    contactPerson: "Bob Williams",
    createdAt: daysAgo(100),
  },
  {
    id: "sup_4",
    name: "HomeBase Wholesale",
    email: "contact@homebase.com",
    phone: "+1-555-0104",
    address: "321 Garden St, Portland, OR",
    contactPerson: "Emma Davis",
    createdAt: daysAgo(100),
  },
  {
    id: "sup_5",
    name: "OfficePro Inc.",
    email: "sales@officepro.com",
    phone: "+1-555-0105",
    address: "654 Commerce Blvd, Chicago, IL",
    contactPerson: "David Lee",
    createdAt: daysAgo(100),
  },
];

const itemTemplates: Array<Partial<Item> & { name: string; categoryId: string; brand: string; supplierId: string }> = [
  { name: "Wireless Bluetooth Headphones", categoryId: "cat_1", brand: "AudioMax", supplierId: "sup_1" },
  { name: "USB-C Fast Charger 65W", categoryId: "cat_1", brand: "PowerUp", supplierId: "sup_1" },
  { name: "4K Monitor 27-inch", categoryId: "cat_1", brand: "ViewPro", supplierId: "sup_1" },
  { name: "Mechanical Keyboard RGB", categoryId: "cat_1", brand: "KeyCraft", supplierId: "sup_1" },
  { name: "Wireless Mouse", categoryId: "cat_1", brand: "ClickPro", supplierId: "sup_1" },
  { name: "Portable SSD 1TB", categoryId: "cat_1", brand: "DataStore", supplierId: "sup_1" },
  { name: "Smartphone Stand", categoryId: "cat_1", brand: "DeskGear", supplierId: "sup_1" },
  { name: "USB Hub 7-Port", categoryId: "cat_1", brand: "ConnectX", supplierId: "sup_1" },
  { name: "Cotton T-Shirt Premium", categoryId: "cat_2", brand: "ComfortWear", supplierId: "sup_2" },
  { name: "Denim Jacket Classic", categoryId: "cat_2", brand: "UrbanDenim", supplierId: "sup_2" },
  { name: "Running Shoes Pro", categoryId: "cat_2", brand: "StrideMax", supplierId: "sup_2" },
  { name: "Wool Sweater", categoryId: "cat_2", brand: "CozyKnit", supplierId: "sup_2" },
  { name: "Organic Coffee Beans 1kg", categoryId: "cat_3", brand: "BeanRoast", supplierId: "sup_3" },
  { name: "Green Tea Sampler", categoryId: "cat_3", brand: "LeafPure", supplierId: "sup_3" },
  { name: "Dark Chocolate Bar", categoryId: "cat_3", brand: "CocoaRich", supplierId: "sup_3" },
  { name: "Extra Virgin Olive Oil", categoryId: "cat_3", brand: "MedGold", supplierId: "sup_3" },
  { name: "Ceramic Plant Pot", categoryId: "cat_4", brand: "GardenHome", supplierId: "sup_4" },
  { name: "LED Desk Lamp", categoryId: "cat_4", brand: "BrightHome", supplierId: "sup_4" },
  { name: "Garden Hose 50ft", categoryId: "cat_4", brand: "FlowRight", supplierId: "sup_4" },
  { name: "Memory Foam Pillow", categoryId: "cat_4", brand: "RestWell", supplierId: "sup_4" },
  { name: "A4 Notebook 200pg", categoryId: "cat_5", brand: "WriteWell", supplierId: "sup_5" },
  { name: "Ballpoint Pens Pack 12", categoryId: "cat_5", brand: "InkFlow", supplierId: "sup_5" },
  { name: "Sticky Notes Assorted", categoryId: "cat_5", brand: "StickPro", supplierId: "sup_5" },
  { name: "Desk Organizer Set", categoryId: "cat_5", brand: "TidyDesk", supplierId: "sup_5" },
  { name: "Yoga Mat Premium", categoryId: "cat_6", brand: "FlexFit", supplierId: "sup_4" },
  { name: "Adjustable Dumbbells", categoryId: "cat_6", brand: "IronCore", supplierId: "sup_4" },
  { name: "Tennis Racket Pro", categoryId: "cat_6", brand: "SmashPro", supplierId: "sup_4" },
  { name: "Water Bottle Insulated", categoryId: "cat_6", brand: "HydraMax", supplierId: "sup_4" },
];

function generateBarcode(): string {
  return Array.from({ length: 13 }, () => Math.floor(Math.random() * 10)).join("");
}

export const seedItems: Item[] = itemTemplates.map((t, i) => {
  const costPrice = Math.round((10 + Math.random() * 490) * 100) / 100;
  const sellPrice = Math.round((costPrice * (1.3 + Math.random() * 0.7)) * 100) / 100;
  const quantity = Math.floor(Math.random() * 200);
  const reorderLevel = [10, 15, 20, 25, 50][Math.floor(Math.random() * 5)];
  const statusRoll = Math.random();
  let status: Item["status"] = "active";
  if (statusRoll > 0.92) status = "discontinued";
  else if (statusRoll > 0.85) status = "inactive";

  const locations = ["Warehouse A", "Warehouse B", "Store Front", "Back Room", "Storage C"];

  return {
    id: `itm_${i + 1}`,
    name: t.name,
    sku: `${t.name.slice(0, 3).toUpperCase()}-${String(i + 1000).slice(1)}`,
    barcode: generateBarcode(),
    categoryId: t.categoryId,
    brand: t.brand,
    costPrice,
    sellPrice,
    quantity,
    reorderLevel,
    supplierId: t.supplierId,
    location: locations[Math.floor(Math.random() * locations.length)],
    status,
    description: `${t.brand} ${t.name} — quality product for everyday use.`,
    createdAt: daysAgo(Math.floor(Math.random() * 90) + 10),
    updatedAt: daysAgo(Math.floor(Math.random() * 10)),
  };
});

export const seedTransactions: Transaction[] = [
  { id: "txn_1", itemId: "itm_1", itemName: "Wireless Bluetooth Headphones", type: "stock_in", quantity: 50, balanceAfter: 80, note: "Monthly restock", userId: "usr_2", userName: "Sarah Manager", createdAt: daysAgo(1) },
  { id: "txn_2", itemId: "itm_3", itemName: "4K Monitor 27-inch", type: "stock_out", quantity: 5, balanceAfter: 15, note: "Bulk order - Corp client", userId: "usr_3", userName: "Steve Staff", createdAt: daysAgo(1) },
  { id: "txn_3", itemId: "itm_9", itemName: "Cotton T-Shirt Premium", type: "adjustment", quantity: -3, balanceAfter: 47, note: "Damaged units removed", userId: "usr_2", userName: "Sarah Manager", createdAt: daysAgo(2) },
  { id: "txn_4", itemId: "itm_5", itemName: "Wireless Mouse", type: "stock_in", quantity: 100, balanceAfter: 150, note: "New shipment", userId: "usr_1", userName: "Admin User", createdAt: daysAgo(2) },
  { id: "txn_5", itemId: "itm_13", itemName: "Organic Coffee Beans 1kg", type: "stock_out", quantity: 12, balanceAfter: 8, note: "Cafe order", userId: "usr_3", userName: "Steve Staff", createdAt: daysAgo(3) },
  { id: "txn_6", itemId: "itm_2", itemName: "USB-C Fast Charger 65W", type: "stock_in", quantity: 75, balanceAfter: 125, userId: "usr_2", userName: "Sarah Manager", createdAt: daysAgo(3) },
  { id: "txn_7", itemId: "itm_17", itemName: "Ceramic Plant Pot", type: "stock_out", quantity: 8, balanceAfter: 22, note: "Garden center order", userId: "usr_3", userName: "Steve Staff", createdAt: daysAgo(4) },
  { id: "txn_8", itemId: "itm_10", itemName: "Denim Jacket Classic", type: "adjustment", quantity: 2, balanceAfter: 34, note: "Found misplaced stock", userId: "usr_2", userName: "Sarah Manager", createdAt: daysAgo(4) },
  { id: "txn_9", itemId: "itm_21", itemName: "A4 Notebook 200pg", type: "stock_in", quantity: 200, balanceAfter: 350, note: "Back-to-school prep", userId: "usr_1", userName: "Admin User", createdAt: daysAgo(5) },
  { id: "txn_10", itemId: "itm_6", itemName: "Portable SSD 1TB", type: "stock_out", quantity: 3, balanceAfter: 7, note: "Customer order", userId: "usr_3", userName: "Steve Staff", createdAt: daysAgo(5) },
  { id: "txn_11", itemId: "itm_14", itemName: "Green Tea Sampler", type: "stock_in", quantity: 40, balanceAfter: 60, userId: "usr_2", userName: "Sarah Manager", createdAt: daysAgo(6) },
  { id: "txn_12", itemId: "itm_25", itemName: "Yoga Mat Premium", type: "stock_out", quantity: 6, balanceAfter: 14, note: "Gym wholesale", userId: "usr_3", userName: "Steve Staff", createdAt: daysAgo(6) },
  { id: "txn_13", itemId: "itm_4", itemName: "Mechanical Keyboard RGB", type: "adjustment", quantity: -1, balanceAfter: 19, note: "Defective return", userId: "usr_2", userName: "Sarah Manager", createdAt: daysAgo(7) },
  { id: "txn_14", itemId: "itm_18", itemName: "LED Desk Lamp", type: "stock_in", quantity: 60, balanceAfter: 85, userId: "usr_1", userName: "Admin User", createdAt: daysAgo(7) },
  { id: "txn_15", itemId: "itm_15", itemName: "Dark Chocolate Bar", type: "stock_out", quantity: 30, balanceAfter: 5, note: "Retail orders", userId: "usr_3", userName: "Steve Staff", createdAt: daysAgo(8) },
];

export const seedNotifications: AppNotification[] = [
  { id: "ntf_1", type: "low_stock", title: "Low Stock Alert", message: "Organic Coffee Beans 1kg is running low (8 units)", read: false, createdAt: daysAgo(0) },
  { id: "ntf_2", type: "out_of_stock", title: "Out of Stock", message: "Dark Chocolate Bar is out of stock", read: false, createdAt: daysAgo(0) },
  { id: "ntf_3", type: "low_stock", title: "Low Stock Alert", message: "Portable SSD 1TB below reorder level", read: false, createdAt: daysAgo(1) },
  { id: "ntf_4", type: "info", title: "New Shipment", message: "200 units of A4 Notebook received", read: true, createdAt: daysAgo(5) },
];

export const defaultCompanySettings: CompanySettings = {
  name: "StockFlow Inc.",
  email: "info@stockflow.io",
  phone: "+1-555-0000",
  address: "100 Commerce Street, Suite 200, San Francisco, CA 94105",
  currency: "USD",
  currencySymbol: "$",
  taxRate: 8.5,
};
