import React, { useState, useMemo, useCallback } from "react";
import {
  LayoutGrid, ArrowLeftRight, Fish, Boxes, ShoppingCart, Receipt,
  Users, Truck, FileBarChart, Settings as SettingsIcon, Menu, X,
  Plus, Search, ChevronRight, ArrowUpRight, ArrowDownRight,
  AlertTriangle, CheckCircle2, TrendingUp, TrendingDown, Wallet,
  Package, Droplets, Fuel, Wrench, PackageOpen, ClipboardList,
  Calendar, Phone, Mail, MapPin, Scale, RefreshCw, Trash2, Edit3, DollarSign
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

/* ---------------------------------------------------------------------- */
/* Design Tokens                                                           */
/* ---------------------------------------------------------------------- */

const T = {
  forest: "#173C2E",
  forestDeep: "#0E2A20",
  green: "#2F7A52",
  greenLight: "#E9F3EC",
  gold: "#B9832F",
  goldLight: "#F8EFDD",
  red: "#B3271E",
  redLight: "#FBEAE8",
  blue: "#2B5FA3",
  blueLight: "#E9F0FA",
  bg: "#F6F5F0",
  card: "#FFFFFF",
  border: "#E6E2D8",
  ink: "#20241F",
  inkSoft: "#5B6259",
  inkFaint: "#8A8F84",
};

const displayFont = "'Iowan Old Style', 'Palatino Linotype', Georgia, serif";
const bodyFont = "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";

function naira(n, opts = {}) {
  const v = Number(n) || 0;
  const s = v.toLocaleString("en-NG", {
    minimumFractionDigits: opts.decimals ? 2 : 0,
    maximumFractionDigits: opts.decimals ? 2 : 0,
  });
  return `₦${s}`;
}

function fmtDate(d) {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  return dt.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
}

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoISO(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

/* ---------------------------------------------------------------------- */
/* Seed Data — Mathematically Aligned & Verified                          */
/* ---------------------------------------------------------------------- */

const seedCustomers = [
  { id: "cus-001", name: "John Doe", phone: "0803 221 4471", email: "johndoe@gmail.com", address: "Ikorodu, Lagos", notes: "Buys twice monthly, prefers catfish." },
  { id: "cus-002", name: "Mama Ngozi Foods", phone: "0805 664 1120", email: "", address: "Mile 12, Lagos", notes: "Bulk buyer for restaurant." },
  { id: "cus-003", name: "Chidinma Okoro", phone: "0701 332 9981", email: "chidinma.o@yahoo.com", address: "Epe, Lagos", notes: "" },
  { id: "cus-004", name: "Emeka's Fresh Fish", phone: "0812 990 3345", email: "", address: "Ojota, Lagos", notes: "Reseller." },
];

const seedSuppliers = [
  { id: "sup-001", name: "Blue Crown Feed Mills", phone: "0802 114 5567", email: "sales@bluecrown.ng", address: "Agbara, Ogun", items: "Floating & Sinking Feed" },
  { id: "sup-002", name: "AquaVet Supplies", phone: "0906 442 8810", email: "", address: "Ikeja, Lagos", items: "Medication, Chemicals" },
  { id: "sup-003", name: "Delta Packaging Co.", phone: "0703 221 6690", email: "", address: "Apapa, Lagos", items: "Packaging materials" },
];

const seedInventory = [
  { id: "inv-001", name: "Floating Feed", category: "Fish Feed", unit: "bags", openingStock: 118, minQuantity: 30, costPerUnit: 35000, supplierId: "sup-001", lastPurchaseDate: daysAgoISO(3) },
  { id: "inv-002", name: "Sinking Feed", category: "Fish Feed", unit: "bags", openingStock: 35, minQuantity: 20, costPerUnit: 32000, supplierId: "sup-001", lastPurchaseDate: daysAgoISO(9) },
  { id: "inv-003", name: "Starter Feed", category: "Fish Feed", unit: "bags", openingStock: 12, minQuantity: 15, costPerUnit: 38000, supplierId: "sup-001", lastPurchaseDate: daysAgoISO(20) },
  { id: "inv-004", name: "Oxytetracycline", category: "Medication", unit: "bottles", openingStock: 0, minQuantity: 10, costPerUnit: 4500, supplierId: "sup-002", lastPurchaseDate: daysAgoISO(14) },
  { id: "inv-005", name: "Pond Disinfectant", category: "Chemicals", unit: "litres", openingStock: 6, minQuantity: 8, costPerUnit: 6200, supplierId: "sup-002", lastPurchaseDate: daysAgoISO(25) },
  { id: "inv-006", name: "Packaging Bags", category: "Packaging", unit: "units", openingStock: 0, minQuantity: 100, costPerUnit: 150, supplierId: "sup-003", lastPurchaseDate: daysAgoISO(6) },
  { id: "inv-007", name: "Generator Fuel", category: "Fuel", unit: "litres", openingStock: 40, minQuantity: 50, costPerUnit: 950, supplierId: null, lastPurchaseDate: daysAgoISO(2) },
];

const seedMovements = [
  { id: "mv-001", itemId: "inv-001", item: "Floating Feed", type: "in", quantity: 5, unit: "bags", date: daysAgoISO(1), reason: "Purchased from supplier", reference: "pu-001", recordedBy: "Mayowa", voided: false },
  { id: "mv-002", itemId: "inv-001", item: "Floating Feed", type: "out", quantity: 3, unit: "bags", date: daysAgoISO(1), reason: "Weekly feeding", reference: null, recordedBy: "Admin", voided: false },
  { id: "mv-003", itemId: "inv-002", item: "Sinking Feed", type: "in", quantity: 10, unit: "bags", date: daysAgoISO(10), reason: "Purchased from supplier", reference: "pu-003", recordedBy: "Mayowa", voided: false },
  { id: "mv-004", itemId: "inv-004", item: "Oxytetracycline", type: "in", quantity: 15, unit: "bottles", date: daysAgoISO(6), reason: "Purchased from supplier", reference: "pu-002", recordedBy: "Mayowa", voided: false },
  { id: "mv-005", itemId: "inv-003", item: "Starter Feed", type: "out", quantity: 4, unit: "bags", date: daysAgoISO(4), reason: "Fingerling feeding", reference: null, recordedBy: "Admin", voided: false },
  { id: "mv-006", itemId: "inv-006", item: "Packaging Bags", type: "in", quantity: 250, unit: "units", date: daysAgoISO(22), reason: "Purchased from supplier", reference: "pu-004", recordedBy: "Admin", voided: false },
];

const seedTransactions = [
  { id: "txn-001", date: daysAgoISO(1), direction: "in", category: "Fish Sale", description: "Fish Sale to John Doe — 150 catfish (300k payment)", amount: 300000, paymentMethod: "Bank Transfer", party: "John Doe", createdBy: "Mayowa", refType: "fishSale", refId: "fs-001", voided: false },
  { id: "txn-002", date: daysAgoISO(1), direction: "out", category: "Feed", description: "Purchase — 5 bags Floating Feed", amount: 175000, paymentMethod: "Bank Transfer", party: "Blue Crown Feed Mills", createdBy: "Mayowa", refType: "purchase", refId: "pu-001", voided: false },
  { id: "txn-003", date: daysAgoISO(2), direction: "out", category: "Transport", description: "Transport — feed delivery", amount: 35000, paymentMethod: "Cash", party: "Delivery Driver", createdBy: "Admin", refType: "expense", refId: "ex-001", voided: false },
  { id: "txn-004", date: daysAgoISO(3), direction: "in", category: "Customer Payment", description: "Customer Payment — Mama Ngozi Foods balance", amount: 100000, paymentMethod: "Cash", party: "Mama Ngozi Foods", createdBy: "Admin", refType: "payment", refId: "fs-002", voided: false },
  { id: "txn-005", date: daysAgoISO(4), direction: "in", category: "Fish Sale", description: "Fish Sale to Mama Ngozi Foods — 200kg", amount: 580000, paymentMethod: "Bank Transfer", party: "Mama Ngozi Foods", createdBy: "Mayowa", refType: "fishSale", refId: "fs-002", voided: false },
  { id: "txn-006", date: daysAgoISO(5), direction: "out", category: "Labour", description: "Weekly farm staff wages", amount: 120000, paymentMethod: "Cash", party: "Farm Staff", createdBy: "Admin", refType: "expense", refId: "ex-002", voided: false },
  { id: "txn-007", date: daysAgoISO(6), direction: "out", category: "Medication", description: "Purchase — Oxytetracycline restock", amount: 65000, paymentMethod: "Cash", party: "AquaVet Supplies", createdBy: "Mayowa", refType: "purchase", refId: "pu-002", voided: false },
  { id: "txn-008", date: daysAgoISO(7), direction: "in", category: "Fish Sale", description: "Fish Sale to Chidinma Okoro — 80kg", amount: 275000, paymentMethod: "Cash", party: "Chidinma Okoro", createdBy: "Admin", refType: "fishSale", refId: "fs-003", voided: false },
  { id: "txn-009", date: daysAgoISO(8), direction: "out", category: "Electricity", description: "August Electricity Bill", amount: 80000, paymentMethod: "Bank Transfer", party: "IKEDC", createdBy: "Admin", refType: "expense", refId: "ex-003", voided: false },
  { id: "txn-010", date: daysAgoISO(10), direction: "out", category: "Feed", description: "Purchase — 10 bags Sinking Feed", amount: 320000, paymentMethod: "Bank Transfer", party: "Blue Crown Feed Mills", createdBy: "Mayowa", refType: "purchase", refId: "pu-003", voided: false },
  { id: "txn-011", date: daysAgoISO(11), direction: "in", category: "Fish Sale", description: "Fish Sale to Emeka's Fresh Fish — 130kg", amount: 450000, paymentMethod: "Bank Transfer", party: "Emeka's Fresh Fish", createdBy: "Mayowa", refType: "fishSale", refId: "fs-004", voided: false },
  { id: "txn-012", date: daysAgoISO(13), direction: "out", category: "Fuel", description: "Generator fuel top-up", amount: 38000, paymentMethod: "Cash", party: "Fuel Station", createdBy: "Admin", refType: "expense", refId: "ex-004", voided: false },
  { id: "txn-013", date: daysAgoISO(15), direction: "out", category: "Maintenance", description: "Pond net repair & netting", amount: 42000, paymentMethod: "Cash", party: "Net Specialist", createdBy: "Admin", refType: "expense", refId: "ex-005", voided: false },
  { id: "txn-014", date: daysAgoISO(18), direction: "in", category: "Other Income", description: "Sale of surplus fingerlings", amount: 60000, paymentMethod: "Cash", party: "Local Farmer", createdBy: "Mayowa", refType: "income", refId: null, voided: false },
  { id: "txn-015", date: daysAgoISO(22), direction: "out", category: "Packaging", description: "Purchase — Packaging bags restock", amount: 37500, paymentMethod: "Cash", party: "Delta Packaging Co.", createdBy: "Admin", refType: "purchase", refId: "pu-004", voided: false },
];

const seedFishSales = [
  { id: "fs-001", date: daysAgoISO(1), customerId: "cus-001", customer: "John Doe", quantity: 150, unit: "fish", species: "Catfish", avgWeight: 0.8, totalWeight: 120, pricePerKg: 3500, total: 420000, paid: 300000, outstanding: 120000, paymentMethod: "Bank Transfer", notes: "₦120,000 balance pending", voided: false },
  { id: "fs-002", date: daysAgoISO(4), customerId: "cus-002", customer: "Mama Ngozi Foods", quantity: 240, unit: "fish", species: "Catfish", avgWeight: 0.83, totalWeight: 200, pricePerKg: 3400, total: 680000, paid: 680000, outstanding: 0, paymentMethod: "Bank Transfer", notes: "Fully paid in 2 installments", voided: false },
  { id: "fs-003", date: daysAgoISO(7), customerId: "cus-003", customer: "Chidinma Okoro", quantity: 95, unit: "fish", species: "Tilapia", avgWeight: 0.84, totalWeight: 80, pricePerKg: 3437.5, total: 275000, paid: 275000, outstanding: 0, paymentMethod: "Cash", notes: "", voided: false },
  { id: "fs-004", date: daysAgoISO(11), customerId: "cus-004", customer: "Emeka's Fresh Fish", quantity: 155, unit: "fish", species: "Catfish", avgWeight: 0.84, totalWeight: 130, pricePerKg: 3461.5, total: 450000, paid: 450000, outstanding: 0, paymentMethod: "Bank Transfer", notes: "", voided: false },
];

const seedPurchases = [
  { id: "pu-001", date: daysAgoISO(1), supplierId: "sup-001", supplier: "Blue Crown Feed Mills", item: "Floating Feed", category: "Fish Feed", quantity: 5, unit: "bags", unitPrice: 35000, total: 175000, paid: 175000, outstanding: 0, paymentMethod: "Bank Transfer", notes: "", voided: false },
  { id: "pu-002", date: daysAgoISO(6), supplierId: "sup-002", supplier: "AquaVet Supplies", item: "Oxytetracycline", category: "Medication", quantity: 15, unit: "bottles", unitPrice: 4333.33, total: 65000, paid: 65000, outstanding: 0, paymentMethod: "Cash", notes: "", voided: false },
  { id: "pu-003", date: daysAgoISO(10), supplierId: "sup-001", supplier: "Blue Crown Feed Mills", item: "Sinking Feed", category: "Fish Feed", quantity: 10, unit: "bags", unitPrice: 32000, total: 320000, paid: 320000, outstanding: 0, paymentMethod: "Bank Transfer", notes: "", voided: false },
  { id: "pu-004", date: daysAgoISO(22), supplierId: "sup-003", supplier: "Delta Packaging Co.", item: "Packaging Bags", category: "Packaging", quantity: 250, unit: "units", unitPrice: 150, total: 37500, paid: 37500, outstanding: 0, paymentMethod: "Cash", notes: "", voided: false },
];

const seedExpenses = [
  { id: "ex-001", date: daysAgoISO(2), category: "Transport", description: "Feed delivery transport", amount: 35000, paymentMethod: "Cash", payee: "Delivery Driver", notes: "", voided: false },
  { id: "ex-002", date: daysAgoISO(5), category: "Labour", description: "Weekly farm staff wages", amount: 120000, paymentMethod: "Cash", payee: "Farm Staff", notes: "", voided: false },
  { id: "ex-003", date: daysAgoISO(8), category: "Electricity", description: "August Electricity Bill", amount: 80000, paymentMethod: "Bank Transfer", payee: "IKEDC", notes: "", voided: false },
  { id: "ex-004", date: daysAgoISO(13), category: "Fuel", description: "Generator fuel top-up", amount: 38000, paymentMethod: "Cash", payee: "Fuel Station", notes: "", voided: false },
  { id: "ex-005", date: daysAgoISO(15), category: "Maintenance", description: "Pond net repair & netting", amount: 42000, paymentMethod: "Cash", payee: "Net Specialist", notes: "", voided: false },
];

const CATEGORY_UNITS = {
  "Fish Feed": "bags",
  "Medication": "bottles",
  "Chemicals": "litres",
  "Packaging": "units",
  "Fuel": "litres",
  "Equipment": "units",
  "Other Supplies": "units",
};

const CATEGORY_ICON = {
  "Fish Feed": Package, "Medication": Droplets, "Chemicals": Droplets,
  "Packaging": PackageOpen, "Fuel": Fuel, "Equipment": Wrench, "Other Supplies": Boxes,
};

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "fishsales", label: "Fish Sales", icon: Fish },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "purchases", label: "Purchases", icon: ShoppingCart },
  { id: "expenses", label: "Expenses", icon: Receipt },
  { id: "customers", label: "Customers", icon: Users },
  { id: "suppliers", label: "Suppliers", icon: Truck },
  { id: "reports", label: "Reports", icon: FileBarChart },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

/* ---------------------------------------------------------------------- */
/* UI Components                                                           */
/* ---------------------------------------------------------------------- */

function Badge({ tone = "neutral", children }) {
  const tones = {
    healthy: { bg: T.greenLight, fg: T.green },
    low: { bg: T.goldLight, fg: T.gold },
    critical: { bg: T.redLight, fg: T.red },
    neutral: { bg: "#EFEDE6", fg: T.inkSoft },
    blue: { bg: T.blueLight, fg: T.blue },
  };
  const s = tones[tone] || tones.neutral;
  return (
    <span style={{
      background: s.bg, color: s.fg, fontSize: 12, fontWeight: 600,
      padding: "3px 9px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 4,
      whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}

function Card({ children, style, padded = true, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: T.card, border: `1px solid ${T.border}`, borderRadius: 14,
        boxShadow: "0 1px 2px rgba(23,60,46,0.04)", padding: padded ? "20px" : 0,
        cursor: onClick ? "pointer" : "default", transition: "box-shadow 0.15s, transform 0.15s",
        ...style,
      }}
      onMouseEnter={(e) => onClick && (e.currentTarget.style.boxShadow = "0 4px 12px rgba(23,60,46,0.08)")}
      onMouseLeave={(e) => onClick && (e.currentTarget.style.boxShadow = "0 1px 2px rgba(23,60,46,0.04)")}
    >
      {children}
    </div>
  );
}

function SectionTitle({ children, action }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <h3 style={{ margin: 0, fontFamily: displayFont, fontSize: 17, fontWeight: 600, color: T.forest }}>{children}</h3>
      {action}
    </div>
  );
}

function Button({ children, onClick, variant = "primary", icon: Icon, size = "md", style, type = "button", disabled = false }) {
  const variants = {
    primary: { background: T.forest, color: "#fff", border: `1px solid ${T.forest}` },
    ghost: { background: "transparent", color: T.forest, border: `1px solid ${T.border}` },
    subtle: { background: T.greenLight, color: T.green, border: `1px solid transparent` },
    danger: { background: T.redLight, color: T.red, border: `1px solid transparent` },
  };
  const sizes = { md: { padding: "9px 14px", fontSize: 13.5 }, sm: { padding: "6px 10px", fontSize: 12.5 } };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variants[variant], ...sizes[size],
        borderRadius: 9, fontWeight: 600, fontFamily: bodyFont, cursor: disabled ? "not-allowed" : "pointer",
        display: "inline-flex", alignItems: "center", gap: 6, opacity: disabled ? 0.5 : 1, transition: "opacity .15s", ...style,
      }}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

function Field({ label, children, hint }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: T.inkSoft, marginBottom: 6 }}>{label}</span>
      {children}
      {hint && <span style={{ display: "block", fontSize: 11.5, color: T.inkFaint, marginTop: 4 }}>{hint}</span>}
    </label>
  );
}

const inputStyle = {
  width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${T.border}`,
  fontSize: 13.5, fontFamily: bodyFont, color: T.ink, background: "#FCFBF8", boxSizing: "border-box",
};

function Input(props) {
  return <input {...props} style={{ ...inputStyle, ...(props.style || {}) }} />;
}
function Select({ children, ...props }) {
  return <select {...props} style={{ ...inputStyle, ...(props.style || {}) }}>{children}</select>;
}
function TextArea(props) {
  return <textarea {...props} rows={props.rows || 2} style={{ ...inputStyle, resize: "vertical", ...(props.style || {}) }} />;
}

function EmptyState({ title, subtitle, ctaLabel, onCta, icon: Icon = ClipboardList }) {
  return (
    <div style={{ textAlign: "center", padding: "48px 20px", color: T.inkSoft }}>
      <div style={{
        width: 52, height: 52, borderRadius: 14, background: T.greenLight, color: T.green,
        display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px",
      }}>
        <Icon size={24} />
      </div>
      <div style={{ fontWeight: 600, color: T.ink, fontSize: 15, marginBottom: 4 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 13, marginBottom: 16 }}>{subtitle}</div>}
      {ctaLabel && (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Button icon={Plus} onClick={onCta}>{ctaLabel}</Button>
        </div>
      )}
    </div>
  );
}

function Modal({ open, onClose, title, children, width = 560 }) {
  if (!open) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,25,20,0.45)", zIndex: 100,
      display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "40px 16px", overflowY: "auto",
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: T.card, borderRadius: 16, width: "100%", maxWidth: width,
          boxShadow: "0 20px 60px rgba(15,25,20,0.25)", overflow: "hidden", marginTop: 10,
        }}
      >
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 20px", borderBottom: `1px solid ${T.border}`,
        }}>
          <h3 style={{ margin: 0, fontFamily: displayFont, fontSize: 17, color: T.forest, fontWeight: 600 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: T.inkSoft, padding: 4 }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: 20, maxHeight: "75vh", overflowY: "auto" }}>{children}</div>
      </div>
    </div>
  );
}

function Toast({ message, onDone }) {
  React.useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [message]);
  if (!message) return null;
  return (
    <div style={{
      position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)", zIndex: 200,
      background: T.forest, color: "#fff", padding: "11px 18px", borderRadius: 10, fontSize: 13.5,
      display: "flex", alignItems: "center", gap: 8, boxShadow: "0 10px 30px rgba(0,0,0,0.25)", fontFamily: bodyFont,
    }}>
      <CheckCircle2 size={16} color="#8FE3B3" />
      {message}
    </div>
  );
}

function KpiCard({ label, value, subtext, tone, icon: Icon, onClick }) {
  const tones = {
    green: { fg: T.green, bg: T.greenLight },
    red: { fg: T.red, bg: T.redLight },
    forest: { fg: T.forest, bg: "#EDEFE9" },
    blue: { fg: T.blue, bg: T.blueLight },
    gold: { fg: T.gold, bg: T.goldLight },
  };
  const s = tones[tone] || tones.forest;
  return (
    <Card onClick={onClick} style={{ flex: "1 1 200px", minWidth: 190 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, letterSpacing: 0.2 }}>{label}</span>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: s.bg, color: s.fg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={16} />
        </div>
      </div>
      <div style={{ fontFamily: displayFont, fontSize: 24, fontWeight: 700, color: T.forest, marginTop: 10 }}>{value}</div>
      {subtext && (
        <div style={{ fontSize: 12, fontWeight: 500, color: T.inkSoft, marginTop: 6 }}>
          {subtext}
        </div>
      )}
    </Card>
  );
}

/* ---------------------------------------------------------------------- */
/* Main Application                                                        */
/* ---------------------------------------------------------------------- */

export default function EplentiFarms() {
  const [view, setView] = useState("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [range, setRange] = useState(30);

  const [transactions, setTransactions] = useState(seedTransactions);
  const [fishSales, setFishSales] = useState(seedFishSales);
  const [purchases, setPurchases] = useState(seedPurchases);
  const [expenses, setExpenses] = useState(seedExpenses);
  const [inventory, setInventory] = useState(seedInventory);
  const [movements, setMovements] = useState(seedMovements);
  const [customers, setCustomers] = useState(seedCustomers);
  const [suppliers, setSuppliers] = useState(seedSuppliers);

  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [payModalCustomer, setPayModalCustomer] = useState(null);
  const [payModalSupplier, setPayModalSupplier] = useState(null);

  const notify = useCallback((msg) => setToast(msg), []);

  /* ----------------------------- Inventory Single Source of Truth ----------------------------- */

  // Stock calculation: Opening Stock + Stock In Movements - Stock Out Movements (excluding voided)
  const getStock = useCallback((itemId) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return 0;
    const moves = movements.filter((m) => m.itemId === itemId && !m.voided);
    const net = moves.reduce((s, m) => s + (m.type === "in" ? Number(m.quantity) : -Number(m.quantity)), 0);
    return Math.max(0, (item.openingStock || 0) + net);
  }, [inventory, movements]);

  // Inventory value based on derived current stock
  const inventoryValue = useMemo(() => {
    return inventory.reduce((sum, item) => sum + getStock(item.id) * item.costPerUnit, 0);
  }, [inventory, getStock]);

  const lowStockItems = useMemo(() => {
    return inventory.filter((item) => getStock(item.id) <= item.minQuantity);
  }, [inventory, getStock]);

  /* ----------------------------- Financial & Accounting Model ----------------------------- */

  const withinRange = useCallback((dateStr, days) => {
    if (!dateStr) return true;
    const d = new Date(dateStr);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return d >= cutoff;
  }, []);

  const activeTxns = useMemo(() => transactions.filter((t) => !t.voided && withinRange(t.date, range)), [transactions, range, withinRange]);
  const activeSales = useMemo(() => fishSales.filter((s) => !s.voided && withinRange(s.date, range)), [fishSales, range, withinRange]);
  const activePurchases = useMemo(() => purchases.filter((p) => !p.voided && withinRange(p.date, range)), [purchases, range, withinRange]);
  const activeExpenses = useMemo(() => expenses.filter((e) => !e.voided && withinRange(e.date, range)), [expenses, range, withinRange]);

  // Financial Totals: Accrual Revenue & Expenses vs Cash Flow
  const totals = useMemo(() => {
    const totalFishSalesRevenue = activeSales.reduce((s, x) => s + x.total, 0);
    const totalOtherIncome = activeTxns.filter((t) => t.direction === "in" && t.category !== "Fish Sale" && t.category !== "Customer Payment").reduce((s, t) => s + t.amount, 0);

    // Total Revenue (Accrual)
    const revenue = totalFishSalesRevenue + totalOtherIncome;

    // Total Cash Received
    const cashIn = activeTxns.filter((t) => t.direction === "in").reduce((s, t) => s + t.amount, 0);

    // Expenses (Accrual)
    const purchasesTotal = activePurchases.reduce((s, p) => s + p.total, 0);
    const operatingExpenses = activeExpenses.reduce((s, e) => s + e.amount, 0);
    const totalExpenses = purchasesTotal + operatingExpenses;

    // Total Cash Paid
    const cashOut = activeTxns.filter((t) => t.direction === "out").reduce((s, t) => s + t.amount, 0);

    return {
      revenue,
      cashIn,
      fishRevenue: totalFishSalesRevenue,
      totalExpenses,
      cashOut,
      netCash: cashIn - cashOut,
      netProfit: revenue - totalExpenses,
    };
  }, [activeSales, activeTxns, activePurchases, activeExpenses]);

  // Customer Balances: Derived from active sales & payments
  const customerBalances = useMemo(() => {
    return customers.map((c) => {
      const sales = fishSales.filter((s) => s.customerId === c.id && !s.voided);
      const totalPurchases = sales.reduce((s, x) => s + x.total, 0);
      const paid = sales.reduce((s, x) => s + x.paid, 0);
      const payments = transactions.filter((t) => t.party === c.name && t.category === "Customer Payment" && !t.voided).reduce((s, t) => s + t.amount, 0);
      const totalPaid = paid + payments;
      const outstanding = Math.max(0, totalPurchases - totalPaid);
      const lastPurchase = sales.length ? sales.reduce((a, b) => (new Date(a.date) > new Date(b.date) ? a : b)).date : null;
      return { ...c, totalPurchases, paid: totalPaid, outstanding, lastPurchase, salesCount: sales.length };
    });
  }, [customers, fishSales, transactions]);

  // Supplier Balances: Derived from active purchases & payments
  const supplierBalances = useMemo(() => {
    return suppliers.map((s) => {
      const pos = purchases.filter((p) => p.supplierId === s.id && !p.voided);
      const total = pos.reduce((sum, p) => sum + p.total, 0);
      const paid = pos.reduce((sum, p) => sum + p.paid, 0);
      const payments = transactions.filter((t) => t.party === s.name && t.category === "Supplier Payment" && !t.voided).reduce((sum, t) => sum + t.amount, 0);
      const totalPaid = paid + payments;
      const outstanding = Math.max(0, total - totalPaid);
      const lastPurchase = pos.length ? pos.reduce((a, b) => (new Date(a.date) > new Date(b.date) ? a : b)).date : null;
      return { ...s, totalPurchases: total, paid: totalPaid, outstanding, lastPurchase, purchaseCount: pos.length };
    });
  }, [suppliers, purchases, transactions]);

  // Total Customer Outstanding Across Farm
  const totalCustomerOutstanding = useMemo(() => {
    return customerBalances.reduce((sum, c) => sum + c.outstanding, 0);
  }, [customerBalances]);

  // Cash flow chart series
  const cashFlowSeries = useMemo(() => {
    const buckets = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-NG", { day: "2-digit", month: "short" });
      buckets[key] = { label, Income: 0, Expenses: 0 };
    }
    transactions.filter((t) => !t.voided && withinRange(t.date, 30)).forEach((t) => {
      const key = t.date;
      if (buckets[key]) {
        buckets[key][t.direction === "in" ? "Income" : "Expenses"] += t.amount;
      }
    });
    return Object.values(buckets);
  }, [transactions, withinRange]);

  const activityFeed = useMemo(() => {
    const items = [
      ...transactions.filter((t) => !t.voided).map((t) => ({
        id: t.id, date: t.date, kind: t.category, amountLabel: naira(t.amount),
        direction: t.direction, desc: t.description, by: t.createdBy, voided: t.voided,
      })),
      ...movements.filter((m) => !m.voided).map((m) => ({
        id: m.id, date: m.date, kind: m.type === "in" ? "Stock In" : "Stock Out",
        amountLabel: `${m.type === "in" ? "+" : "-"}${m.quantity} ${m.unit}`,
        direction: m.type === "in" ? "in" : "adjust", desc: `${m.item} — ${m.reason}`, by: m.recordedBy, voided: m.voided,
      })),
    ];
    return items.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 9);
  }, [transactions, movements]);

  const expenseByCategory = useMemo(() => {
    const map = {};
    expenses.filter((e) => !e.voided).forEach((e) => { map[e.category] = (map[e.category] || 0) + e.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [expenses]);

  const PIE_COLORS = [T.forest, T.green, T.gold, T.blue, T.red, "#7A8C6E", "#C7A76B"];

  /* ----------------------------- Action Handlers ------------------------------ */

  function addTransaction(tx) {
    setTransactions((prev) => [{ id: uid("txn"), date: todayISO(), createdBy: "Mayowa", voided: false, ...tx }, ...prev]);
  }

  function recordMoneyIn(form) {
    addTransaction({
      date: form.date, direction: "in", category: form.category, description: form.description,
      amount: Number(form.amount), paymentMethod: form.paymentMethod, party: form.party, notes: form.notes,
      refType: "income", refId: null,
    });
    notify("Income recorded successfully.");
  }

  function recordMoneyOut(form) {
    const amount = Number(form.amount);
    addTransaction({
      date: form.date, direction: "out", category: form.category, description: form.description,
      amount, paymentMethod: form.paymentMethod, party: form.party, notes: form.notes,
      refType: "expense", refId: null,
    });
    setExpenses((prev) => [{ id: uid("ex"), date: form.date, category: form.category, description: form.description, amount, paymentMethod: form.paymentMethod, payee: form.party, notes: form.notes, voided: false }, ...prev]);
    notify("Expense recorded successfully.");
  }

  function recordFishSale(form) {
    const id = uid("fs");
    const total = Number(form.totalSaleValue);
    const paid = Math.min(Number(form.paid) || 0, total);
    const outstanding = Math.max(0, total - paid);
    const customer = customers.find((c) => c.id === form.customerId);

    const newSale = {
      id, date: form.date, customerId: form.customerId, customer: customer ? customer.name : form.party,
      quantity: Number(form.quantity), unit: "fish", species: form.species, avgWeight: Number(form.avgWeight),
      totalWeight: Number(form.totalWeight), pricePerKg: Number(form.pricePerKg), total, paid, outstanding,
      paymentMethod: form.paymentMethod, notes: form.notes, voided: false,
    };
    setFishSales((prev) => [newSale, ...prev]);

    if (paid > 0) {
      addTransaction({
        date: form.date, direction: "in", category: "Fish Sale",
        description: `Fish Sale to ${customer ? customer.name : form.party} (${form.quantity} fish, ${form.totalWeight}kg)`,
        amount: paid, paymentMethod: form.paymentMethod, party: customer ? customer.name : form.party,
        notes: form.notes, refType: "fishSale", refId: id,
      });
    }
    notify(`Fish sale recorded (₦${total.toLocaleString()}).`);
  }

  function recordPurchase(form) {
    const id = uid("pu");
    const total = Number(form.total);
    const paid = Math.min(Number(form.paid) || 0, total);
    const outstanding = Math.max(0, total - paid);
    const supplier = suppliers.find((s) => s.id === form.supplierId);

    // Find or create item
    let existing = inventory.find((i) => i.name.toLowerCase() === form.item.toLowerCase());
    const itemId = existing ? existing.id : uid("inv");
    if (!existing) {
      existing = { id: itemId, name: form.item, category: form.category || "Fish Feed", unit: form.unit || "bags", openingStock: 0, minQuantity: 10, costPerUnit: Number(form.unitPrice), supplierId: form.supplierId };
      setInventory((prev) => [...prev, existing]);
    }

    setPurchases((prev) => [{
      id, date: form.date, supplierId: form.supplierId, supplier: supplier ? supplier.name : form.party,
      item: form.item, category: form.category, quantity: Number(form.quantity), unit: form.unit, unitPrice: Number(form.unitPrice),
      total, paid, outstanding, paymentMethod: form.paymentMethod, notes: form.notes, voided: false,
    }, ...prev]);

    // Record Stock In movement
    setMovements((prev) => [{
      id: uid("mv"), itemId, item: form.item, type: "in",
      quantity: Number(form.quantity), unit: form.unit, date: form.date, reason: "Purchased from supplier",
      reference: id, recordedBy: "Mayowa", voided: false,
    }, ...prev]);

    if (paid > 0) {
      addTransaction({
        date: form.date, direction: "out", category: form.category || "Feed",
        description: `Purchase — ${form.quantity} ${form.unit} ${form.item}`, amount: paid,
        paymentMethod: form.paymentMethod, party: supplier ? supplier.name : form.party, notes: form.notes,
        refType: "purchase", refId: id,
      });
    }
    notify(`Purchase recorded (+${form.quantity} ${form.unit}).`);
  }

  function recordInventoryMove(form) {
    const item = inventory.find((i) => i.id === form.itemId);
    if (!item) return;
    const qty = Number(form.quantity);
    const currentStock = getStock(item.id);

    if (form.type === "out" && qty > currentStock) {
      notify(`Insufficient stock! Only ${currentStock} ${item.unit} available.`);
      return false;
    }

    setMovements((prev) => [{
      id: uid("mv"), itemId: item.id, item: item.name, type: form.type, quantity: qty, unit: item.unit,
      date: form.date, reason: form.reason, reference: null, recordedBy: "Mayowa", voided: false,
    }, ...prev]);
    notify(`Stock ${form.type === "in" ? "increase" : "decrease"} recorded (${qty} ${item.unit}).`);
    return true;
  }

  function recordCustomerPayment(customerId, amount, paymentMethod, notes) {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer || !amount) return;
    const amt = Number(amount);

    addTransaction({
      date: todayISO(), direction: "in", category: "Customer Payment",
      description: `Payment from ${customer.name}`, amount: amt,
      paymentMethod: paymentMethod || "Cash", party: customer.name, notes: notes || "",
      refType: "customerPayment", refId: customerId,
    });

    // Allocate payment to unpaid sales
    let remaining = amt;
    setFishSales((prev) => prev.map((s) => {
      if (s.customerId === customerId && s.outstanding > 0 && remaining > 0 && !s.voided) {
        const apply = Math.min(s.outstanding, remaining);
        remaining -= apply;
        return { ...s, paid: s.paid + apply, outstanding: s.outstanding - apply };
      }
      return s;
    }));

    notify(`Recorded ₦${amt.toLocaleString()} payment from ${customer.name}.`);
    setPayModalCustomer(null);
  }

  function recordSupplierPayment(supplierId, amount, paymentMethod, notes) {
    const supplier = suppliers.find((s) => s.id === supplierId);
    if (!supplier || !amount) return;
    const amt = Number(amount);

    addTransaction({
      date: todayISO(), direction: "out", category: "Supplier Payment",
      description: `Payment to ${supplier.name}`, amount: amt,
      paymentMethod: paymentMethod || "Bank Transfer", party: supplier.name, notes: notes || "",
      refType: "supplierPayment", refId: supplierId,
    });

    let remaining = amt;
    setPurchases((prev) => prev.map((p) => {
      if (p.supplierId === supplierId && p.outstanding > 0 && remaining > 0 && !p.voided) {
        const apply = Math.min(p.outstanding, remaining);
        remaining -= apply;
        return { ...p, paid: p.paid + apply, outstanding: p.outstanding - apply };
      }
      return p;
    }));

    notify(`Recorded ₦${amt.toLocaleString()} payment to ${supplier.name}.`);
    setPayModalSupplier(null);
  }

  function voidTransaction(id, type) {
    if (type === "fishsale") {
      setFishSales((prev) => prev.map((s) => s.id === id ? { ...s, voided: true } : s));
      setTransactions((prev) => prev.map((t) => t.refId === id ? { ...t, voided: true } : t));
      notify("Fish sale voided.");
    } else if (type === "purchase") {
      setPurchases((prev) => prev.map((p) => p.id === id ? { ...p, voided: true } : p));
      setMovements((prev) => prev.map((m) => m.reference === id ? { ...m, voided: true } : m));
      setTransactions((prev) => prev.map((t) => t.refId === id ? { ...t, voided: true } : t));
      notify("Purchase voided.");
    } else if (type === "expense") {
      setExpenses((prev) => prev.map((e) => e.id === id ? { ...e, voided: true } : e));
      setTransactions((prev) => prev.map((t) => t.refId === id ? { ...t, voided: true } : t));
      notify("Expense voided.");
    } else if (type === "movement") {
      setMovements((prev) => prev.map((m) => m.id === id ? { ...m, voided: true } : m));
      notify("Stock movement voided.");
    } else if (type === "transaction") {
      setTransactions((prev) => prev.map((t) => t.id === id ? { ...t, voided: true } : t));
      notify("Transaction voided.");
    }
  }

  /* ----------------------------------------------------------------------- */

  const activeCustomer = selectedCustomerId ? customerBalances.find((c) => c.id === selectedCustomerId) : null;
  const activeSupplier = selectedSupplierId ? supplierBalances.find((s) => s.id === selectedSupplierId) : null;

  return (
    <div style={{ fontFamily: bodyFont, background: T.bg, minHeight: "100vh", color: T.ink, display: "flex" }}>
      <style>{`
        * { box-sizing: border-box; }
        ::placeholder { color: ${T.inkFaint}; }
        table { border-collapse: collapse; width: 100%; }
        th { text-align: left; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.4px; color: ${T.inkFaint}; padding: 10px; border-bottom: 1px solid ${T.border}; font-weight: 600; }
        td { padding: 12px 10px; border-bottom: 1px solid ${T.border}; font-size: 13.5px; }
        tr:last-child td { border-bottom: none; }
        tr:hover td { background: #FBFAF6; }
        @media (max-width: 860px) {
          .fl-sidebar { display: none !important; }
          .fl-main { padding: 16px !important; }
        }
      `}</style>

      {/* Desktop Sidebar */}
      <div className="fl-sidebar" style={{
        width: 224, background: T.forestDeep, color: "#EFEDE4", flexShrink: 0,
        display: "flex", flexDirection: "column", padding: "20px 14px", position: "sticky", top: 0, height: "100vh",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 8px 22px" }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: T.gold, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Fish size={18} color={T.forestDeep} />
          </div>
          <div>
            <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 16.5, color: "#fff", lineHeight: 1.1 }}>EplentiFarms</div>
            <div style={{ fontSize: 10.5, color: "#9FB0A2", letterSpacing: 0.3 }}>Fish Farm Operating System</div>
          </div>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV.map((n) => {
            const active = view === n.id;
            const Icon = n.icon;
            return (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "9px 11px", borderRadius: 8,
                  background: active ? "rgba(255,255,255,0.1)" : "transparent",
                  color: active ? "#fff" : "#B7C4B7", border: "none", cursor: "pointer",
                  fontSize: 13.5, fontWeight: active ? 600 : 500, textAlign: "left", fontFamily: bodyFont,
                }}
              >
                <Icon size={16} />
                {n.label}
              </button>
            );
          })}
        </nav>
        <div style={{ marginTop: "auto", padding: "12px 10px", borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 11.5, color: "#8CA090" }}>
          Signed in as <strong style={{ color: "#DCE6DC" }}>Mayowa</strong><br />Farm Owner / Admin
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {/* Mobile Header */}
        <div className="fl-mobile-header" style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 16px", background: T.forestDeep, color: "#fff", position: "sticky", top: 0, zIndex: 40,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: 7, background: T.gold, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Fish size={14} color={T.forestDeep} />
            </div>
            <span style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 15 }}>EplentiFarms</span>
          </div>
          <button onClick={() => setMobileNavOpen(true)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
            <Menu size={22} />
          </button>
        </div>
        <style>{`
          @media (min-width: 861px) { .fl-mobile-header { display: none !important; } }
        `}</style>

        {mobileNavOpen && (
          <div style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(0,0,0,0.4)" }} onClick={() => setMobileNavOpen(false)}>
            <div onClick={(e) => e.stopPropagation()} style={{
              width: 240, height: "100%", background: T.forestDeep, color: "#EFEDE4", padding: "18px 14px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontFamily: displayFont, fontWeight: 700, color: "#fff" }}>Navigation</span>
                <button onClick={() => setMobileNavOpen(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}><X size={20} /></button>
              </div>
              {NAV.map((n) => {
                const Icon = n.icon;
                const active = view === n.id;
                return (
                  <button key={n.id} onClick={() => { setView(n.id); setMobileNavOpen(false); }} style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "10px 11px", borderRadius: 8, width: "100%",
                    background: active ? "rgba(255,255,255,0.1)" : "transparent", color: active ? "#fff" : "#B7C4B7",
                    border: "none", cursor: "pointer", fontSize: 14, marginBottom: 2, textAlign: "left",
                  }}>
                    <Icon size={16} />{n.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="fl-main" style={{ padding: "26px 30px 60px", maxWidth: 1180, margin: "0 auto", width: "100%" }}>
          {view === "dashboard" && (
            <Dashboard
              totals={totals} range={range} setRange={setRange} cashFlowSeries={cashFlowSeries}
              inventory={inventory} getStock={getStock} lowStockItems={lowStockItems}
              activityFeed={activityFeed} onQuickAction={(mode) => setRecordModalOpen(mode)}
              inventoryValue={inventoryValue} totalCustomerOutstanding={totalCustomerOutstanding}
              onNavigate={(target) => setView(target)}
            />
          )}
          {view === "transactions" && <TransactionsView transactions={transactions} onVoid={(id) => voidTransaction(id, "transaction")} />}
          {view === "fishsales" && (
            <FishSalesView fishSales={fishSales} onAdd={() => setRecordModalOpen("fishsale")} onVoid={(id) => voidTransaction(id, "fishsale")} />
          )}
          {view === "inventory" && (
            <InventoryView inventory={inventory} getStock={getStock} movements={movements} suppliers={suppliers}
              onAddMove={() => setRecordModalOpen("inventory")} onAddPurchase={() => setRecordModalOpen("purchase")}
              onVoidMove={(id) => voidTransaction(id, "movement")} />
          )}
          {view === "purchases" && <PurchasesView purchases={purchases} onAdd={() => setRecordModalOpen("purchase")} onVoid={(id) => voidTransaction(id, "purchase")} />}
          {view === "expenses" && <ExpensesView expenses={expenses} expenseByCategory={expenseByCategory} pieColors={PIE_COLORS} onAdd={() => setRecordModalOpen("moneyout")} onVoid={(id) => voidTransaction(id, "expense")} />}
          {view === "customers" && (
            <CustomersView customers={customerBalances} onSelect={setSelectedCustomerId} onPay={(c) => setPayModalCustomer(c)} />
          )}
          {view === "suppliers" && (
            <SuppliersView suppliers={supplierBalances} onSelect={setSelectedSupplierId} onPay={(s) => setPayModalSupplier(s)} />
          )}
          {view === "reports" && <ReportsView totals={totals} cashFlowSeries={cashFlowSeries} expenseByCategory={expenseByCategory} pieColors={PIE_COLORS} fishSales={fishSales} range={range} setRange={setRange} />}
          {view === "settings" && <SettingsView />}
        </div>
      </div>

      <RecordModal
        mode={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        customers={customers}
        suppliers={suppliers}
        inventory={inventory}
        getStock={getStock}
        onMoneyIn={recordMoneyIn}
        onMoneyOut={recordMoneyOut}
        onFishSale={recordFishSale}
        onPurchase={recordPurchase}
        onInventoryMove={recordInventoryMove}
      />

      {/* Customer Payment Modal */}
      {payModalCustomer && (
        <Modal open={true} onClose={() => setPayModalCustomer(null)} title={`Record Payment from ${payModalCustomer.name}`}>
          <PaymentForm
            partyName={payModalCustomer.name}
            outstanding={payModalCustomer.outstanding}
            onSubmit={(amt, method, notes) => recordCustomerPayment(payModalCustomer.id, amt, method, notes)}
            onCancel={() => setPayModalCustomer(null)}
          />
        </Modal>
      )}

      {/* Supplier Payment Modal */}
      {payModalSupplier && (
        <Modal open={true} onClose={() => setPayModalSupplier(null)} title={`Record Payment to ${payModalSupplier.name}`}>
          <PaymentForm
            partyName={payModalSupplier.name}
            outstanding={payModalSupplier.outstanding}
            onSubmit={(amt, method, notes) => recordSupplierPayment(payModalSupplier.id, amt, method, notes)}
            onCancel={() => setPayModalSupplier(null)}
          />
        </Modal>
      )}

      <CustomerDetailModal customer={activeCustomer} onClose={() => setSelectedCustomerId(null)} fishSales={fishSales} onPay={(c) => setPayModalCustomer(c)} />
      <SupplierDetailModal supplier={activeSupplier} onClose={() => setSelectedSupplierId(null)} purchases={purchases} onPay={(s) => setPayModalSupplier(s)} />

      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}

function PaymentForm({ partyName, outstanding, onSubmit, onCancel }) {
  const [amt, setAmt] = useState(outstanding || "");
  const [method, setMethod] = useState("Bank Transfer");
  const [notes, setNotes] = useState("");

  return (
    <div>
      <div style={{ background: T.goldLight, padding: 12, borderRadius: 10, marginBottom: 14, fontSize: 13, color: T.gold }}>
        Current Outstanding Balance: <strong>{naira(outstanding)}</strong>
      </div>
      <Field label="Payment Amount (₦)">
        <Input type="number" value={amt} onChange={(e) => setAmt(e.target.value)} max={outstanding} />
      </Field>
      <Field label="Payment Method">
        <Select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option>Bank Transfer</option><option>Cash</option><option>POS</option>
        </Select>
      </Field>
      <Field label="Notes">
        <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Settlement of invoice #FS-001" />
      </Field>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSubmit(amt, method, notes)} disabled={!amt || Number(amt) <= 0}>Submit Payment</Button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Dashboard                                                               */
/* ---------------------------------------------------------------------- */

function Dashboard({ totals, range, setRange, cashFlowSeries, inventory, getStock, lowStockItems, activityFeed, onQuickAction, inventoryValue, totalCustomerOutstanding, onNavigate }) {
  const feedItems = inventory.filter((i) => i.category === "Fish Feed");
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 22 }}>
        <div>
          <h1 style={{ margin: 0, fontFamily: displayFont, fontSize: 27, color: T.forest, fontWeight: 700 }}>{greeting}, Mayowa 👋</h1>
          <p style={{ margin: "4px 0 0", color: T.inkSoft, fontSize: 14 }}>Real-time operations & financial overview of your fish farm.</p>
        </div>
        <Select value={range} onChange={(e) => setRange(Number(e.target.value))} style={{ width: 160 }}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 3 months</option>
          <option value={182}>Last 6 months</option>
          <option value={365}>Last 1 year</option>
        </Select>
      </div>

      {/* Synchronized KPI Cards */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 20 }}>
        <KpiCard label="Fish Sales Revenue" value={naira(totals.fishRevenue)} subtext="Total fish sold in period" tone="blue" icon={Fish} onClick={() => onNavigate("fishsales")} />
        <KpiCard label="Total Cash In" value={naira(totals.cashIn)} subtext="Actual money collected" tone="green" icon={ArrowUpRight} onClick={() => onNavigate("transactions")} />
        <KpiCard label="Total Cash Out" value={naira(totals.cashOut)} subtext="Actual money spent" tone="red" icon={ArrowDownRight} onClick={() => onNavigate("expenses")} />
        <KpiCard label="Farm Net Cash" value={naira(totals.netCash)} subtext="Cash In minus Cash Out" tone="forest" icon={Wallet} onClick={() => onNavigate("reports")} />
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
        <Card style={{ flex: 2, minWidth: 320 }}>
          <SectionTitle action={<Button size="sm" variant="ghost" onClick={() => onNavigate("reports")}>View Report</Button>}>
            Cash Flow Trend
          </SectionTitle>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={cashFlowSeries} margin={{ left: -14, top: 6 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={T.green} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={T.green} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={T.red} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={T.red} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: T.inkFaint }} axisLine={{ stroke: T.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: T.inkFaint }} axisLine={false} tickLine={false} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} width={54} />
                <Tooltip formatter={(v) => naira(v)} contentStyle={{ fontSize: 12.5, borderRadius: 8, border: `1px solid ${T.border}` }} />
                <Area type="monotone" dataKey="Income" stroke={T.green} fill="url(#incomeGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="Expenses" stroke={T.red} fill="url(#expenseGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card style={{ flex: 1, minWidth: 260 }}>
          <SectionTitle action={<Button size="sm" variant="ghost" onClick={() => onNavigate("inventory")}>Manage</Button>}>
            Inventory Status
          </SectionTitle>
          <div style={{ fontSize: 12, color: T.inkSoft, marginBottom: 12 }}>
            Total Asset Value: <strong style={{ color: T.forest }}>{naira(inventoryValue)}</strong>
          </div>
          {feedItems.map((f) => {
            const qty = getStock(f.id);
            const status = qty <= f.minQuantity ? (qty === 0 ? "critical" : "low") : "healthy";
            return (
              <div key={f.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.border}` }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{f.name}</div>
                  <div style={{ fontSize: 12, color: T.inkSoft }}>{qty} {f.unit}</div>
                </div>
                <Badge tone={status}>{status === "healthy" ? "Healthy" : status === "low" ? "Low Stock" : "Out of Stock"}</Badge>
              </div>
            );
          })}
          <div style={{ marginTop: 12, fontSize: 12.5, fontWeight: 600, color: T.inkSoft }}>Other Supplies</div>
          {inventory.filter((i) => i.category !== "Fish Feed").slice(0, 3).map((f) => {
            const qty = getStock(f.id);
            const status = qty <= f.minQuantity ? (qty === 0 ? "critical" : "low") : "healthy";
            return (
              <div key={f.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.border}` }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{f.name}</div>
                  <div style={{ fontSize: 12, color: T.inkSoft }}>{qty} {f.unit}</div>
                </div>
                <Badge tone={status}>{status === "healthy" ? "Healthy" : status === "low" ? "Low Stock" : "Out of Stock"}</Badge>
              </div>
            );
          })}
        </Card>
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Card style={{ flex: 1.4, minWidth: 320 }}>
          <SectionTitle>Recent Farm Activity</SectionTitle>
          {activityFeed.length === 0 ? (
            <EmptyState title="No activity yet" subtitle="Record your first transaction to see it here." />
          ) : activityFeed.map((a) => (
            <div key={a.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 0", borderBottom: `1px solid ${T.border}` }}>
              <span style={{ fontSize: 15, lineHeight: "20px" }}>{a.direction === "in" ? "🟢" : a.direction === "out" ? "🔴" : "🟠"}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{a.kind}</div>
                <div style={{ fontSize: 12.5, color: T.inkSoft }}>{a.desc}</div>
                <div style={{ fontSize: 11, color: T.inkFaint, marginTop: 2 }}>{fmtDate(a.date)} · {a.by}</div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: a.direction === "in" ? T.green : a.direction === "out" ? T.red : T.gold }}>{a.amountLabel}</div>
            </div>
          ))}
        </Card>

        <Card style={{ flex: 1, minWidth: 240 }}>
          <SectionTitle>Quick Actions</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Button icon={Fish} onClick={() => onQuickAction("fishsale")} style={{ justifyContent: "flex-start" }}>Record Fish Sale</Button>
            <Button icon={Plus} variant="ghost" onClick={() => onQuickAction("moneyin")} style={{ justifyContent: "flex-start" }}>Record Income</Button>
            <Button icon={Plus} variant="ghost" onClick={() => onQuickAction("moneyout")} style={{ justifyContent: "flex-start" }}>Record Expense</Button>
            <Button icon={ShoppingCart} variant="subtle" onClick={() => onQuickAction("purchase")} style={{ justifyContent: "flex-start" }}>Add Purchase</Button>
            <Button icon={Boxes} variant="ghost" onClick={() => onQuickAction("inventory")} style={{ justifyContent: "flex-start" }}>Record Stock Used / Adjust</Button>
          </div>

          {totalCustomerOutstanding > 0 && (
            <div style={{ marginTop: 16, background: T.blueLight, borderRadius: 10, padding: 12 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: T.blue, fontWeight: 700, fontSize: 12.5, marginBottom: 4 }}>
                <span>Receivables Pending</span>
                <Button size="sm" variant="ghost" onClick={() => onNavigate("customers")}>View</Button>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.forest }}>{naira(totalCustomerOutstanding)}</div>
              <div style={{ fontSize: 11.5, color: T.inkSoft }}>Outstanding customer balances</div>
            </div>
          )}

          {lowStockItems.length > 0 && (
            <div style={{ marginTop: 12, background: T.goldLight, borderRadius: 10, padding: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: T.gold, fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>
                <AlertTriangle size={14} /> Low Stock Alerts
              </div>
              {lowStockItems.slice(0, 3).map((i) => (
                <div key={i.id} style={{ fontSize: 12.5, color: T.inkSoft, padding: "3px 0" }}>
                  {i.name} ({getStock(i.id)} {i.unit} remaining).
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Transactions                                                            */
/* ---------------------------------------------------------------------- */

function TransactionsView({ transactions, onVoid }) {
  const [q, setQ] = useState("");
  const [dir, setDir] = useState("all");

  const filtered = transactions.filter((t) => {
    const matchQ = !q || t.description.toLowerCase().includes(q.toLowerCase()) || t.category.toLowerCase().includes(q.toLowerCase()) || (t.party || "").toLowerCase().includes(q.toLowerCase());
    const matchDir = dir === "all" || t.direction === dir;
    return matchQ && matchDir;
  });

  return (
    <div>
      <PageHeader title="Transactions Ledger" subtitle="Complete record of all farm money movements in and out." />
      <Card padded={false}>
        <div style={{ display: "flex", gap: 10, padding: 16, borderBottom: `1px solid ${T.border}`, flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: T.inkFaint }} />
            <Input placeholder="Search transactions..." value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 32 }} />
          </div>
          <Select value={dir} onChange={(e) => setDir(e.target.value)} style={{ width: 160 }}>
            <option value="all">All Movements</option>
            <option value="in">Cash In</option>
            <option value="out">Cash Out</option>
          </Select>
        </div>
        {filtered.length === 0 ? <EmptyState title="No transactions found" subtitle="Try adjusting your search or filters." /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Party</th><th>Method</th><th style={{ textAlign: "right" }}>Amount</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} style={{ opacity: t.voided ? 0.5 : 1 }}>
                    <td style={{ color: T.inkSoft, whiteSpace: "nowrap" }}>{fmtDate(t.date)}</td>
                    <td>{t.category}</td>
                    <td style={{ color: T.inkSoft }}>
                      {t.description}
                      {t.voided && <span style={{ marginLeft: 6, color: T.red, fontWeight: 700, fontSize: 11 }}>[VOIDED]</span>}
                    </td>
                    <td>{t.party || "—"}</td>
                    <td><Badge tone="neutral">{t.paymentMethod}</Badge></td>
                    <td style={{ textAlign: "right", fontWeight: 700, color: t.voided ? T.inkFaint : t.direction === "in" ? T.green : T.red, whiteSpace: "nowrap" }}>
                      {t.direction === "in" ? "+" : "-"}{naira(t.amount)}
                    </td>
                    <td>
                      {!t.voided && (
                        <button onClick={() => onVoid(t.id)} title="Void Transaction" style={{ background: "none", border: "none", color: T.inkFaint, cursor: "pointer" }}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Fish Sales                                                              */
/* ---------------------------------------------------------------------- */

function FishSalesView({ fishSales, onAdd, onVoid }) {
  const [q, setQ] = useState("");
  const filtered = fishSales.filter((s) => !q || s.customer.toLowerCase().includes(q.toLowerCase()) || s.species.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHeader title="Fish Sales" subtitle="Track every harvest sale, weights, pricing, and balances." action={<Button icon={Plus} onClick={onAdd}>Record Fish Sale</Button>} />
      <Card padded={false}>
        <div style={{ padding: 16, borderBottom: `1px solid ${T.border}` }}>
          <div style={{ position: "relative", maxWidth: 320 }}>
            <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: T.inkFaint }} />
            <Input placeholder="Search by customer or species..." value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 32 }} />
          </div>
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="No fish sales recorded yet." ctaLabel="Record Fish Sale" onCta={onAdd} icon={Fish} />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Date</th><th>Customer</th><th>Species</th><th>Qty</th><th>Total Weight</th><th>Price/kg</th><th style={{ textAlign: "right" }}>Total Sale</th><th style={{ textAlign: "right" }}>Status</th><th></th></tr></thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} style={{ opacity: s.voided ? 0.5 : 1 }}>
                    <td style={{ whiteSpace: "nowrap", color: T.inkSoft }}>{fmtDate(s.date)}</td>
                    <td style={{ fontWeight: 600 }}>{s.customer}</td>
                    <td>{s.species}</td>
                    <td>{s.quantity} fish</td>
                    <td>{s.totalWeight} kg ({s.avgWeight ? s.avgWeight.toFixed(2) : 0}kg avg)</td>
                    <td>{naira(s.pricePerKg)}</td>
                    <td style={{ textAlign: "right", fontWeight: 700 }}>{naira(s.total)}</td>
                    <td style={{ textAlign: "right" }}>
                      {s.voided ? <Badge tone="critical">Voided</Badge> : s.outstanding > 0 ? <Badge tone="low">Owes {naira(s.outstanding)}</Badge> : <Badge tone="healthy">Paid</Badge>}
                    </td>
                    <td>
                      {!s.voided && (
                        <button onClick={() => onVoid(s.id)} title="Void Sale" style={{ background: "none", border: "none", color: T.inkFaint, cursor: "pointer" }}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Inventory                                                               */
/* ---------------------------------------------------------------------- */

function InventoryView({ inventory, getStock, movements, suppliers, onAddMove, onAddPurchase, onVoidMove }) {
  const [tab, setTab] = useState("stock");
  return (
    <div>
      <PageHeader title="Inventory & Stock" subtitle="Calculated dynamically from stock movements and purchases." action={
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="ghost" icon={Plus} onClick={onAddMove}>Record Stock Used / Adjust</Button>
          <Button icon={Plus} onClick={onAddPurchase}>Add Purchase</Button>
        </div>
      } />
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        <TabButton active={tab === "stock"} onClick={() => setTab("stock")}>Current Stock</TabButton>
        <TabButton active={tab === "movements"} onClick={() => setTab("movements")}>Stock Movement History</TabButton>
      </div>

      {tab === "stock" && (
        inventory.length === 0 ? <EmptyState title="Your inventory is empty." ctaLabel="Add Purchase" onCta={onAddPurchase} icon={Boxes} /> : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
            {inventory.map((i) => {
              const Icon = CATEGORY_ICON[i.category] || Boxes;
              const qty = getStock(i.id);
              const status = qty <= i.minQuantity ? (qty === 0 ? "critical" : "low") : "healthy";
              const supplier = suppliers.find((s) => s.id === i.supplierId);
              return (
                <Card key={i.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: T.greenLight, color: T.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={16} />
                    </div>
                    <Badge tone={status}>{status === "healthy" ? "Healthy" : status === "low" ? "Low Stock" : "Out of Stock"}</Badge>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginTop: 12 }}>{i.name}</div>
                  <div style={{ fontSize: 12, color: T.inkFaint, marginBottom: 8 }}>{i.category}</div>
                  <div style={{ fontFamily: displayFont, fontSize: 22, fontWeight: 700, color: T.forest }}>
                    {qty} <span style={{ fontSize: 13, fontWeight: 500, color: T.inkSoft }}>{i.unit}</span>
                  </div>
                  <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 6 }}>Value: <strong style={{ color: T.ink }}>{naira(qty * i.costPerUnit)}</strong></div>
                  <div style={{ fontSize: 12, color: T.inkSoft }}>Minimum threshold: {i.minQuantity} {i.unit}</div>
                  {supplier && <div style={{ fontSize: 11.5, color: T.inkFaint, marginTop: 6 }}>Supplier: {supplier.name}</div>}
                </Card>
              );
            })}
          </div>
        )
      )}

      {tab === "movements" && (
        <Card padded={false}>
          {movements.length === 0 ? <EmptyState title="No stock movements yet." /> : (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead><tr><th>Date</th><th>Item</th><th>Type</th><th>Quantity</th><th>Reason</th><th>Recorded By</th><th></th></tr></thead>
                <tbody>
                  {movements.map((m) => (
                    <tr key={m.id} style={{ opacity: m.voided ? 0.5 : 1 }}>
                      <td style={{ whiteSpace: "nowrap", color: T.inkSoft }}>{fmtDate(m.date)}</td>
                      <td style={{ fontWeight: 600 }}>{m.item}</td>
                      <td>{m.voided ? <Badge tone="critical">Voided</Badge> : m.type === "in" ? <Badge tone="healthy">Stock In</Badge> : <Badge tone="low">Stock Out</Badge>}</td>
                      <td style={{ fontWeight: 700 }}>{m.type === "in" ? "+" : "-"}{m.quantity} {m.unit}</td>
                      <td style={{ color: T.inkSoft }}>{m.reason}</td>
                      <td>{m.recordedBy}</td>
                      <td>
                        {!m.voided && (
                          <button onClick={() => onVoidMove(m.id)} title="Void Movement" style={{ background: "none", border: "none", color: T.inkFaint, cursor: "pointer" }}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "8px 14px", borderRadius: 8, border: `1px solid ${active ? T.forest : T.border}`,
      background: active ? T.forest : "#fff", color: active ? "#fff" : T.inkSoft, fontWeight: 600, fontSize: 13,
      cursor: "pointer", fontFamily: bodyFont,
    }}>
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------------- */
/* Purchases                                                               */
/* ---------------------------------------------------------------------- */

function PurchasesView({ purchases, onAdd, onVoid }) {
  return (
    <div>
      <PageHeader title="Purchases" subtitle="Resource purchases and automated stock additions." action={<Button icon={Plus} onClick={onAdd}>Add Purchase</Button>} />
      <Card padded={false}>
        {purchases.length === 0 ? <EmptyState title="No purchases recorded yet." ctaLabel="Add Purchase" onCta={onAdd} icon={ShoppingCart} /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Date</th><th>Supplier</th><th>Item</th><th>Qty</th><th>Unit Price</th><th style={{ textAlign: "right" }}>Total</th><th style={{ textAlign: "right" }}>Status</th><th></th></tr></thead>
              <tbody>
                {purchases.map((p) => (
                  <tr key={p.id} style={{ opacity: p.voided ? 0.5 : 1 }}>
                    <td style={{ whiteSpace: "nowrap", color: T.inkSoft }}>{fmtDate(p.date)}</td>
                    <td style={{ fontWeight: 600 }}>{p.supplier}</td>
                    <td>{p.item}</td>
                    <td>{p.quantity} {p.unit}</td>
                    <td>{naira(p.unitPrice)}</td>
                    <td style={{ textAlign: "right", fontWeight: 700 }}>{naira(p.total)}</td>
                    <td style={{ textAlign: "right" }}>
                      {p.voided ? <Badge tone="critical">Voided</Badge> : p.outstanding > 0 ? <Badge tone="low">Owes {naira(p.outstanding)}</Badge> : <Badge tone="healthy">Paid</Badge>}
                    </td>
                    <td>
                      {!p.voided && (
                        <button onClick={() => onVoid(p.id)} title="Void Purchase" style={{ background: "none", border: "none", color: T.inkFaint, cursor: "pointer" }}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Expenses                                                                */
/* ---------------------------------------------------------------------- */

function ExpensesView({ expenses, expenseByCategory, pieColors, onAdd, onVoid }) {
  return (
    <div>
      <PageHeader title="Operating Expenses" subtitle="Track all non-inventory operational costs." action={<Button icon={Plus} onClick={onAdd}>Record Expense</Button>} />
      <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
        <Card style={{ flex: 1, minWidth: 240 }}>
          <SectionTitle>Expenses by Category</SectionTitle>
          <div style={{ width: "100%", height: 210 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={expenseByCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2}>
                  {expenseByCategory.map((entry, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => naira(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {expenseByCategory.map((c, i) => (
            <div key={c.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "4px 0" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: pieColors[i % pieColors.length] }} />{c.name}</span>
              <strong>{naira(c.value)}</strong>
            </div>
          ))}
        </Card>
        <Card style={{ flex: 2, minWidth: 300 }} padded={false}>
          {expenses.length === 0 ? <div style={{ padding: 20 }}><EmptyState title="No expenses recorded yet." ctaLabel="Record Expense" onCta={onAdd} icon={Receipt} /></div> : (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Payee</th><th>Method</th><th style={{ textAlign: "right" }}>Amount</th><th></th></tr></thead>
                <tbody>
                  {expenses.map((e) => (
                    <tr key={e.id} style={{ opacity: e.voided ? 0.5 : 1 }}>
                      <td style={{ whiteSpace: "nowrap", color: T.inkSoft }}>{fmtDate(e.date)}</td>
                      <td>{e.category}</td>
                      <td style={{ color: T.inkSoft }}>{e.description}</td>
                      <td>{e.payee || "—"}</td>
                      <td><Badge tone="neutral">{e.paymentMethod}</Badge></td>
                      <td style={{ textAlign: "right", fontWeight: 700, color: T.red }}>-{naira(e.amount)}</td>
                      <td>
                        {!e.voided && (
                          <button onClick={() => onVoid(e.id)} title="Void Expense" style={{ background: "none", border: "none", color: T.inkFaint, cursor: "pointer" }}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Customers / Suppliers                                                   */
/* ---------------------------------------------------------------------- */

function CustomersView({ customers, onSelect, onPay }) {
  return (
    <div>
      <PageHeader title="Customer Directory" subtitle="Manage accounts receivable and sales history." />
      <Card padded={false}>
        {customers.length === 0 ? <EmptyState title="No customers yet." icon={Users} /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Name</th><th>Phone</th><th>Total Purchases</th><th>Paid</th><th>Outstanding</th><th>Action</th><th></th></tr></thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600, cursor: "pointer" }} onClick={() => onSelect(c.id)}>{c.name}</td>
                    <td style={{ color: T.inkSoft }}>{c.phone}</td>
                    <td>{naira(c.totalPurchases)}</td>
                    <td style={{ color: T.green, fontWeight: 600 }}>{naira(c.paid)}</td>
                    <td>{c.outstanding > 0 ? <Badge tone="low">{naira(c.outstanding)}</Badge> : <Badge tone="healthy">Settled</Badge>}</td>
                    <td>
                      {c.outstanding > 0 && (
                        <Button size="sm" variant="subtle" onClick={() => onPay(c)}>Record Payment</Button>
                      )}
                    </td>
                    <td style={{ cursor: "pointer" }} onClick={() => onSelect(c.id)}><ChevronRight size={15} color={T.inkFaint} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function SuppliersView({ suppliers, onSelect, onPay }) {
  return (
    <div>
      <PageHeader title="Supplier Directory" subtitle="Manage accounts payable and supply orders." />
      <Card padded={false}>
        {suppliers.length === 0 ? <EmptyState title="No suppliers yet." icon={Truck} /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Name</th><th>Phone</th><th>Items Supplied</th><th>Total Orders</th><th>Outstanding</th><th>Action</th><th></th></tr></thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600, cursor: "pointer" }} onClick={() => onSelect(s.id)}>{s.name}</td>
                    <td style={{ color: T.inkSoft }}>{s.phone}</td>
                    <td style={{ color: T.inkSoft }}>{s.items}</td>
                    <td>{naira(s.totalPurchases)}</td>
                    <td>{s.outstanding > 0 ? <Badge tone="low">{naira(s.outstanding)}</Badge> : <Badge tone="healthy">Settled</Badge>}</td>
                    <td>
                      {s.outstanding > 0 && (
                        <Button size="sm" variant="subtle" onClick={() => onPay(s)}>Record Payment</Button>
                      )}
                    </td>
                    <td style={{ cursor: "pointer" }} onClick={() => onSelect(s.id)}><ChevronRight size={15} color={T.inkFaint} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function CustomerDetailModal({ customer, onClose, fishSales, onPay }) {
  if (!customer) return null;
  const sales = fishSales.filter((s) => s.customerId === customer.id && !s.voided);
  return (
    <Modal open={!!customer} onClose={onClose} title={customer.name} width={620}>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 16, fontSize: 12.5, color: T.inkSoft }}>
        {customer.phone && <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Phone size={13} />{customer.phone}</span>}
        {customer.email && <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Mail size={13} />{customer.email}</span>}
        {customer.address && <span style={{ display: "flex", alignItems: "center", gap: 5 }}><MapPin size={13} />{customer.address}</span>}
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <StatPill label="Total Sales Value" value={naira(customer.totalPurchases)} />
        <StatPill label="Total Paid" value={naira(customer.paid)} tone="green" />
        <StatPill label="Outstanding Balance" value={naira(customer.outstanding)} tone={customer.outstanding > 0 ? "gold" : "green"} />
      </div>
      {customer.outstanding > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Button icon={DollarSign} onClick={() => { onClose(); onPay(customer); }}>Record Payment Received</Button>
        </div>
      )}
      <SectionTitle>Harvest Purchase History</SectionTitle>
      {sales.length === 0 ? <div style={{ fontSize: 13, color: T.inkSoft }}>No sales recorded yet.</div> : sales.map((s) => (
        <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${T.border}`, fontSize: 13 }}>
          <div>
            <div style={{ fontWeight: 600 }}>{s.species} — {s.quantity} fish ({s.totalWeight}kg)</div>
            <div style={{ color: T.inkFaint, fontSize: 11.5 }}>{fmtDate(s.date)}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 700 }}>{naira(s.total)}</div>
            {s.outstanding > 0 ? <div style={{ fontSize: 11.5, color: T.gold }}>Owes {naira(s.outstanding)}</div> : <div style={{ fontSize: 11.5, color: T.green }}>Paid</div>}
          </div>
        </div>
      ))}
    </Modal>
  );
}

function SupplierDetailModal({ supplier, onClose, purchases, onPay }) {
  if (!supplier) return null;
  const pos = purchases.filter((p) => p.supplierId === supplier.id && !p.voided);
  return (
    <Modal open={!!supplier} onClose={onClose} title={supplier.name} width={620}>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 16, fontSize: 12.5, color: T.inkSoft }}>
        {supplier.phone && <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Phone size={13} />{supplier.phone}</span>}
        {supplier.address && <span style={{ display: "flex", alignItems: "center", gap: 5 }}><MapPin size={13} />{supplier.address}</span>}
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <StatPill label="Total Orders" value={naira(supplier.totalPurchases)} />
        <StatPill label="Total Paid" value={naira(supplier.paid)} tone="green" />
        <StatPill label="Outstanding Payable" value={naira(supplier.outstanding)} tone={supplier.outstanding > 0 ? "gold" : "green"} />
      </div>
      {supplier.outstanding > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Button icon={DollarSign} onClick={() => { onClose(); onPay(supplier); }}>Record Payment Sent</Button>
        </div>
      )}
      <SectionTitle>Supply Order History</SectionTitle>
      {pos.length === 0 ? <div style={{ fontSize: 13, color: T.inkSoft }}>No orders recorded yet.</div> : pos.map((p) => (
        <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${T.border}`, fontSize: 13 }}>
          <div>
            <div style={{ fontWeight: 600 }}>{p.item} — {p.quantity} {p.unit}</div>
            <div style={{ color: T.inkFaint, fontSize: 11.5 }}>{fmtDate(p.date)}</div>
          </div>
          <div style={{ fontWeight: 700 }}>{naira(p.total)}</div>
        </div>
      ))}
    </Modal>
  );
}

function StatPill({ label, value, tone }) {
  const colors = { green: T.green, gold: T.gold, default: T.forest };
  return (
    <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 14px", flex: 1, minWidth: 140 }}>
      <div style={{ fontSize: 11.5, color: T.inkSoft, marginBottom: 3 }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: 15, color: colors[tone] || colors.default }}>{value}</div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Reports                                                                 */
/* ---------------------------------------------------------------------- */

function ReportsView({ totals, cashFlowSeries, expenseByCategory, pieColors, fishSales, range, setRange }) {
  const salesTrend = useMemo(() => {
    const map = {};
    fishSales.filter((s) => !s.voided).forEach((s) => {
      const key = fmtDate(s.date);
      map[key] = (map[key] || 0) + s.total;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value })).reverse();
  }, [fishSales]);

  return (
    <div>
      <PageHeader title="Financial & Operational Performance" subtitle="Accrual Accounting vs Cash Flow Analysis." action={
        <Select value={range} onChange={(e) => setRange(Number(e.target.value))} style={{ width: 160 }}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 3 months</option>
          <option value={182}>Last 6 months</option>
          <option value={365}>Last 1 year</option>
        </Select>
      } />

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 18 }}>
        <KpiCard label="Accrual Revenue" value={naira(totals.revenue)} subtext="Total Sales Value" tone="green" icon={ArrowUpRight} />
        <KpiCard label="Total Operating Costs" value={naira(totals.totalExpenses)} subtext="Purchases + Expenses" tone="red" icon={ArrowDownRight} />
        <KpiCard label="Net Operating Margin" value={naira(totals.netProfit)} subtext="Revenue minus Total Costs" tone="forest" icon={Wallet} />
        <KpiCard label="Net Cash Balance" value={naira(totals.netCash)} subtext="Cash In minus Cash Out" tone="blue" icon={Fish} />
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
        <Card style={{ flex: 1.4, minWidth: 320 }}>
          <SectionTitle>Cash Inflows vs Outflows</SectionTitle>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={cashFlowSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: T.inkFaint }} axisLine={{ stroke: T.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: T.inkFaint }} axisLine={false} tickLine={false} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} width={54} />
                <Tooltip formatter={(v) => naira(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Income" fill={T.green} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expenses" fill={T.red} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card style={{ flex: 1, minWidth: 260 }}>
          <SectionTitle>Expense Breakdown</SectionTitle>
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={expenseByCategory} dataKey="value" nameKey="name" innerRadius={44} outerRadius={74} paddingAngle={2}>
                  {expenseByCategory.map((entry, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => naira(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <SectionTitle>Fish Harvest Sales Trend</SectionTitle>
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <LineChart data={salesTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: T.inkFaint }} axisLine={{ stroke: T.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: T.inkFaint }} axisLine={false} tickLine={false} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} width={54} />
              <Tooltip formatter={(v) => naira(v)} />
              <Line type="monotone" dataKey="value" name="Fish Sales" stroke={T.blue} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Settings                                                                */
/* ---------------------------------------------------------------------- */

function SettingsView() {
  return (
    <div>
      <PageHeader title="Farm Settings" subtitle="Farm profile, team access, and system configurations." />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Card style={{ flex: 1, minWidth: 260 }}>
          <SectionTitle>Farm Profile</SectionTitle>
          <Field label="Farm Name"><Input defaultValue="Adewale Fish Farm Enterprise" /></Field>
          <Field label="Location"><Input defaultValue="Epe, Lagos State, Nigeria" /></Field>
          <Field label="Currency"><Select defaultValue="NGN"><option value="NGN">Nigerian Naira (₦)</option></Select></Field>
          <Button>Save Changes</Button>
        </Card>
        <Card style={{ flex: 1, minWidth: 260 }}>
          <SectionTitle>Users & Access Roles</SectionTitle>
          {[{ name: "Mayowa", role: "Farm Owner / Admin" }, { name: "Admin Staff", role: "Farm Manager" }].map((u) => (
            <div key={u.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${T.border}` }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{u.name}</div>
                <div style={{ fontSize: 12, color: T.inkSoft }}>{u.role}</div>
              </div>
              <Badge tone={u.role.includes("Owner") ? "healthy" : "blue"}>{u.role.includes("Owner") ? "Admin" : "Staff"}</Badge>
            </div>
          ))}
          <div style={{ marginTop: 14 }}><Button variant="ghost" icon={Plus}>Invite Farm Worker</Button></div>
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Page Header                                                             */
/* ---------------------------------------------------------------------- */

function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
      <div>
        <h1 style={{ margin: 0, fontFamily: displayFont, fontSize: 23, color: T.forest, fontWeight: 700 }}>{title}</h1>
        {subtitle && <p style={{ margin: "4px 0 0", color: T.inkSoft, fontSize: 13.5 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/* Unified Smart Form Modal (Real-time Calculations & Scenario Engines)     */
/* ---------------------------------------------------------------------- */

function RecordModal({ mode, onClose, customers, suppliers, inventory, getStock, onMoneyIn, onMoneyOut, onFishSale, onPurchase, onInventoryMove }) {
  const open = !!mode;
  const [step, setStep] = useState(mode || null);
  React.useEffect(() => { setStep(mode || null); }, [mode]);

  const [form, setForm] = useState({});

  // Reset form when step changes
  React.useEffect(() => {
    if (open) {
      setForm({
        date: todayISO(),
        paymentMethod: "Cash",
        weightMode: "avgWeight", // Default scenario mode
        quantity: "",
        weightPerFish: "",
        avgWeight: "",
        totalWeight: "",
        pricePerKg: "",
        paid: "",
      });
    }
  }, [open, step]);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  /* --- Fish Sale Real-time Calculation Engine (Req 4, 5, 19) --- */
  const fishSaleCalc = useMemo(() => {
    const qty = Number(form.quantity) || 0;
    const pKg = Number(form.pricePerKg) || 0;
    const paidAmt = Number(form.paid) || 0;
    let totWeight = 0;
    let avgW = 0;

    if (form.weightMode === "sameWeight") {
      const singleW = Number(form.weightPerFish) || 0;
      totWeight = qty * singleW;
      avgW = singleW;
    } else if (form.weightMode === "avgWeight") {
      const avgInput = Number(form.avgWeight) || 0;
      totWeight = qty * avgInput;
      avgW = avgInput;
    } else if (form.weightMode === "directTotal") {
      totWeight = Number(form.totalWeight) || 0;
      avgW = qty > 0 ? totWeight / qty : 0;
    }

    const totalSaleValue = totWeight * pKg;
    const outstanding = Math.max(0, totalSaleValue - paidAmt);

    return { totalWeight: totWeight, avgWeight: avgW, totalSaleValue, outstanding };
  }, [form.quantity, form.weightPerFish, form.avgWeight, form.totalWeight, form.weightMode, form.pricePerKg, form.paid]);

  /* --- Purchase Real-time Calculation Engine (Req 9, 19) --- */
  const purchaseCalc = useMemo(() => {
    const qty = Number(form.quantity) || 0;
    const uPrice = Number(form.unitPrice) || 0;
    const paidAmt = Number(form.paid) || 0;
    const total = qty * uPrice;
    const outstanding = Math.max(0, total - paidAmt);
    return { total, outstanding };
  }, [form.quantity, form.unitPrice, form.paid]);

  function submit(kind) {
    if (kind === "moneyin") onMoneyIn(form);
    if (kind === "moneyout") onMoneyOut(form);
    if (kind === "fishsale") {
      onFishSale({
        ...form,
        totalWeight: fishSaleCalc.totalWeight,
        avgWeight: fishSaleCalc.avgWeight,
        totalSaleValue: fishSaleCalc.totalSaleValue,
      });
    }
    if (kind === "purchase") {
      onPurchase({
        ...form,
        total: purchaseCalc.total,
      });
    }
    if (kind === "inventory") {
      const ok = onInventoryMove(form);
      if (!ok) return; // Blocked due to insufficient stock
    }
    onClose();
  }

  const titles = {
    moneyin: "Record Income", moneyout: "Record Operating Expense", fishsale: "Record Fish Sale",
    purchase: "Add Resource Purchase", inventory: "Record Stock Usage / Adjustment", picker: "What event are you recording?",
  };

  return (
    <Modal open={open} onClose={onClose} title={titles[step] || "Record Farm Event"} width={580}>
      {!step || step === "picker" ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { id: "fishsale", label: "Record Fish Sale", desc: "Harvest sale to customer", icon: Fish },
            { id: "purchase", label: "Add Purchase", desc: "Feed, medicine, equipment", icon: ShoppingCart },
            { id: "inventory", label: "Record Stock Used", desc: "Feeding, medication, adjustment", icon: Boxes },
            { id: "moneyout", label: "Record Expense", desc: "Labour, fuel, utilities", icon: ArrowDownRight },
            { id: "moneyin", label: "Record Income", desc: "Other farm revenue", icon: ArrowUpRight },
          ].map((o) => (
            <button key={o.id} onClick={() => setStep(o.id)} style={{
              display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8, padding: 16,
              borderRadius: 12, border: `1px solid ${T.border}`, background: "#FCFBF8", cursor: "pointer", textAlign: "left",
              transition: "border-color 0.15s",
            }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = T.forest)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = T.border)}
            >
              <o.icon size={20} color={T.green} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{o.label}</div>
                <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>{o.desc}</div>
              </div>
            </button>
          ))}
        </div>
      ) : step === "fishsale" ? (
        <div>
          <Field label="Sale Date"><Input type="date" value={form.date || ""} onChange={(e) => set("date", e.target.value)} /></Field>
          <Field label="Customer">
            <Select value={form.customerId || ""} onChange={(e) => set("customerId", e.target.value)}>
              <option value="">Select customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Fish Species">
            <Select value={form.species || "Catfish"} onChange={(e) => set("species", e.target.value)}>
              <option>Catfish</option><option>Tilapia</option><option>Other</option>
            </Select>
          </Field>

          {/* Weight Calculation Scenario Modes (Req 5) */}
          <Field label="Weight Calculation Mode">
            <Select value={form.weightMode || "avgWeight"} onChange={(e) => set("weightMode", e.target.value)}>
              <option value="avgWeight">Scenario B: Average Weight per Fish</option>
              <option value="sameWeight">Scenario A: Same Exact Weight per Fish</option>
              <option value="directTotal">Scenario C: Direct Total Weight (Batch Weighing)</option>
            </Select>
          </Field>

          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <Field label="Fish Quantity (pieces)"><Input type="number" min="1" value={form.quantity || ""} onChange={(e) => set("quantity", e.target.value)} placeholder="e.g. 150" /></Field>
            </div>

            {form.weightMode === "sameWeight" && (
              <div style={{ flex: 1 }}>
                <Field label="Weight per Fish (kg)"><Input type="number" step="0.01" value={form.weightPerFish || ""} onChange={(e) => set("weightPerFish", e.target.value)} placeholder="e.g. 1.0" /></Field>
              </div>
            )}
            {form.weightMode === "avgWeight" && (
              <div style={{ flex: 1 }}>
                <Field label="Average Weight (kg)"><Input type="number" step="0.01" value={form.avgWeight || ""} onChange={(e) => set("avgWeight", e.target.value)} placeholder="e.g. 0.85" /></Field>
              </div>
            )}
            {form.weightMode === "directTotal" && (
              <div style={{ flex: 1 }}>
                <Field label="Total Weight (kg)"><Input type="number" step="0.1" value={form.totalWeight || ""} onChange={(e) => set("totalWeight", e.target.value)} placeholder="e.g. 120" /></Field>
              </div>
            )}
          </div>

          <Field label="Price per KG (₦)">
            <Input type="number" value={form.pricePerKg || ""} onChange={(e) => set("pricePerKg", e.target.value)} placeholder="e.g. 3500" />
          </Field>

          {/* Real-time Calculation Panel */}
          {fishSaleCalc.totalWeight > 0 && fishSaleCalc.totalSaleValue > 0 && (
            <div style={{ background: T.greenLight, borderRadius: 10, padding: "12px 16px", marginBottom: 14, fontSize: 13, color: T.green }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span>Total Calculated Weight:</span>
                <strong>{fishSaleCalc.totalWeight.toFixed(1)} kg</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700 }}>
                <span>Total Sale Value:</span>
                <span>{naira(fishSaleCalc.totalSaleValue)}</span>
              </div>
            </div>
          )}

          <Field label="Amount Paid Now (₦)">
            <Input type="number" value={form.paid || ""} onChange={(e) => set("paid", e.target.value)} placeholder="Leave blank if unpaid" />
          </Field>
          {fishSaleCalc.outstanding > 0 && Number(form.paid) > 0 && (
            <div style={{ fontSize: 12, color: T.gold, marginBottom: 12, fontWeight: 600 }}>
              Balance Outstanding: {naira(fishSaleCalc.outstanding)}
            </div>
          )}
          <Field label="Payment Method">
            <Select value={form.paymentMethod || "Bank Transfer"} onChange={(e) => set("paymentMethod", e.target.value)}>
              <option>Bank Transfer</option><option>Cash</option><option>POS</option>
            </Select>
          </Field>
          <Field label="Notes"><TextArea value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} placeholder="Optional details..." /></Field>
          <ModalFooter onCancel={() => setStep("picker")} onSubmit={() => submit("fishsale")} disabled={!form.customerId || fishSaleCalc.totalSaleValue <= 0} />
        </div>
      ) : step === "purchase" ? (
        <div>
          <Field label="Purchase Date"><Input type="date" value={form.date || ""} onChange={(e) => set("date", e.target.value)} /></Field>
          <Field label="Supplier">
            <Select value={form.supplierId || ""} onChange={(e) => set("supplierId", e.target.value)}>
              <option value="">Select supplier</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </Field>
          <Field label="Item Name"><Input value={form.item || ""} onChange={(e) => set("item", e.target.value)} placeholder="e.g. Floating Feed 2mm" /></Field>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <Field label="Category">
                <Select value={form.category || "Fish Feed"} onChange={(e) => { set("category", e.target.value); set("unit", CATEGORY_UNITS[e.target.value] || "units"); }}>
                  {Object.keys(CATEGORY_UNITS).map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
            </div>
            <div style={{ flex: 1 }}>
              <Field label="Unit of Measurement">
                <Select value={form.unit || "bags"} onChange={(e) => set("unit", e.target.value)}>
                  <option>bags</option><option>bottles</option><option>litres</option><option>units</option><option>packs</option><option>kg</option>
                </Select>
              </Field>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}><Field label="Quantity"><Input type="number" min="1" value={form.quantity || ""} onChange={(e) => set("quantity", e.target.value)} /></Field></div>
            <div style={{ flex: 1 }}><Field label="Unit Price (₦)"><Input type="number" value={form.unitPrice || ""} onChange={(e) => set("unitPrice", e.target.value)} /></Field></div>
          </div>

          {purchaseCalc.total > 0 && (
            <div style={{ background: T.greenLight, borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 14, color: T.green, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
              <span>Total Purchase Cost:</span>
              <span>{naira(purchaseCalc.total)}</span>
            </div>
          )}

          <Field label="Amount Paid Now (₦)"><Input type="number" value={form.paid || ""} onChange={(e) => set("paid", e.target.value)} /></Field>
          <Field label="Payment Method">
            <Select value={form.paymentMethod || "Bank Transfer"} onChange={(e) => set("paymentMethod", e.target.value)}>
              <option>Bank Transfer</option><option>Cash</option><option>POS</option>
            </Select>
          </Field>
          <Field label="Notes"><TextArea value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} /></Field>
          <ModalFooter onCancel={() => setStep("picker")} onSubmit={() => submit("purchase")} disabled={!form.item || !form.quantity || !form.unitPrice} />
        </div>
      ) : step === "inventory" ? (
        <div>
          <Field label="Movement Date"><Input type="date" value={form.date || ""} onChange={(e) => set("date", e.target.value)} /></Field>
          <Field label="Select Inventory Item">
            <Select value={form.itemId || ""} onChange={(e) => set("itemId", e.target.value)}>
              <option value="">Select item</option>
              {inventory.map((i) => <option key={i.id} value={i.id}>{i.name} ({getStock(i.id)} {i.unit} in stock)</option>)}
            </Select>
          </Field>

          {form.itemId && (
            <div style={{ fontSize: 12.5, color: T.forest, background: T.greenLight, padding: "8px 12px", borderRadius: 8, marginBottom: 12 }}>
              Current Available Stock: <strong>{getStock(form.itemId)} {inventory.find((i) => i.id === form.itemId)?.unit}</strong>
            </div>
          )}

          <Field label="Movement Type">
            <Select value={form.type || "out"} onChange={(e) => set("type", e.target.value)}>
              <option value="out">Stock Out (Usage / Feeding / Damaged)</option>
              <option value="in">Stock In (Manual Adjustment / Return)</option>
            </Select>
          </Field>
          <Field label="Quantity">
            <Input type="number" min="1" value={form.quantity || ""} onChange={(e) => set("quantity", e.target.value)} />
          </Field>
          <Field label="Reason / Usage Notes">
            <Input value={form.reason || ""} onChange={(e) => set("reason", e.target.value)} placeholder="e.g. Morning feeding pond A & B" />
          </Field>
          <ModalFooter onCancel={() => setStep("picker")} onSubmit={() => submit("inventory")} disabled={!form.itemId || !form.quantity || !form.reason} />
        </div>
      ) : step === "moneyout" ? (
        <div>
          <Field label="Expense Date"><Input type="date" value={form.date || ""} onChange={(e) => set("date", e.target.value)} /></Field>
          <Field label="Category">
            <Select value={form.category || "Labour"} onChange={(e) => set("category", e.target.value)}>
              {["Labour", "Transport", "Electricity", "Water", "Fuel", "Medication", "Maintenance", "Equipment", "Packaging", "Rent", "Other"].map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Description"><Input value={form.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="e.g. Weekly staff wages" /></Field>
          <Field label="Amount (₦)"><Input type="number" value={form.amount || ""} onChange={(e) => set("amount", e.target.value)} /></Field>
          <Field label="Payee / Recipient"><Input value={form.party || ""} onChange={(e) => set("party", e.target.value)} placeholder="e.g. Staff / Contractor" /></Field>
          <Field label="Payment Method">
            <Select value={form.paymentMethod || "Cash"} onChange={(e) => set("paymentMethod", e.target.value)}>
              <option>Cash</option><option>Bank Transfer</option><option>POS</option>
            </Select>
          </Field>
          <Field label="Notes"><TextArea value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} /></Field>
          <ModalFooter onCancel={() => setStep("picker")} onSubmit={() => submit("moneyout")} disabled={!form.category || !form.amount} />
        </div>
      ) : step === "moneyin" ? (
        <div>
          <Field label="Income Date"><Input type="date" value={form.date || ""} onChange={(e) => set("date", e.target.value)} /></Field>
          <Field label="Category">
            <Select value={form.category || "Other Income"} onChange={(e) => set("category", e.target.value)}>
              <option>Other Income</option><option>Capital Introduced</option><option>Cooperative Loan</option><option>Asset Sale</option>
            </Select>
          </Field>
          <Field label="Description"><Input value={form.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="e.g. Surplus fingerling sale" /></Field>
          <Field label="Amount (₦)"><Input type="number" value={form.amount || ""} onChange={(e) => set("amount", e.target.value)} /></Field>
          <Field label="Payer / Source"><Input value={form.party || ""} onChange={(e) => set("party", e.target.value)} /></Field>
          <Field label="Payment Method">
            <Select value={form.paymentMethod || "Cash"} onChange={(e) => set("paymentMethod", e.target.value)}>
              <option>Cash</option><option>Bank Transfer</option><option>POS</option>
            </Select>
          </Field>
          <Field label="Notes"><TextArea value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} /></Field>
          <ModalFooter onCancel={() => setStep("picker")} onSubmit={() => submit("moneyin")} disabled={!form.category || !form.amount} />
        </div>
      ) : null}
    </Modal>
  );
}

function ModalFooter({ onCancel, onSubmit, disabled }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, paddingTop: 10, borderTop: `1px solid ${T.border}` }}>
      <Button variant="ghost" onClick={onCancel}>Back</Button>
      <Button onClick={onSubmit} disabled={disabled}>Save Event</Button>
    </div>
  );
}
