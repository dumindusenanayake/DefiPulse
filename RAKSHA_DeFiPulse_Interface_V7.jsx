import { useState, useEffect, useMemo } from "react";

// ═══════════════════════════════════════════════
// RAKSHA DESIGN SYSTEM (shared with platform)
// RAKSHA DEFI PULSE — V7
// ═══════════════════════════════════════════════
const C = {
  bg: "#0A0E17", surface: "#111827", border: "#1E293B", text: "#F1F5F9",
  sub: "#94A3B8", muted: "#64748B", dim: "#475569",
  critical: "#EF4444", high: "#F97316", medium: "#EAB308", low: "#3B82F6",
  ok: "#22C55E", brand: "#14B8A6",
};
const MONO = "'JetBrains Mono', monospace";
const SANS = "'DM Sans', system-ui, sans-serif";

const band = (s) =>
  s >= 85 ? { label: "LOW RISK", color: C.brand } :
  s >= 70 ? { label: "MODERATE", color: C.low } :
  s >= 50 ? { label: "ELEVATED", color: C.medium } :
  s >= 30 ? { label: "HIGH", color: C.high } :
            { label: "CRITICAL", color: C.critical };

const SEVC = { CRITICAL: C.critical, HIGH: C.high, WARNING: C.medium, MEDIUM: C.medium, INFO: C.low };
const NETWORKS = ["All", "Ethereum", "Base", "Arbitrum", "Optimism", "BSC"];
const CHAIN_GLYPH = { Ethereum: "Ξ", Base: "◆", Arbitrum: "▲", Optimism: "●", BSC: "◈" };
const FILTER_CATEGORIES = ["Lending", "DEX", "Staking", "Stablecoin Depegs", "Bridge Health"];
// per-category: which filters are turned off
const CATEGORY_DISABLED = { "Stablecoin Depegs": ["protocol"], "Bridge Health": ["asset"] };

// Plans: 3 free · 10 @ $4.99 · 20 @ $9.99 · 50 @ $29.99 (+history) · Enterprise
const planFor = (n) =>
  n <= 3 ? { name: "FREE", price: 0, cap: 3 } :
  n <= 10 ? { name: "BASIC", price: 4.99, cap: 10 } :
  n <= 20 ? { name: "PLUS", price: 9.99, cap: 20 } :
  n <= 50 ? { name: "PRO", price: 29.99, cap: 50 } :
            { name: "ENTERPRISE", price: null, cap: Infinity };

// ═══════════════════════════════════════════════
// MOCK DATA — pools
// ═══════════════════════════════════════════════
const POOLS = [
  { id: "aave-eth-usdc", asset: "USDC", protocol: "Aave v3", chain: "Ethereum", baseApy: 4.21, rewardApy: 0.0, tvl: 612.4, util: 81.2, score: 93, delta: 0, alerts: 0 },
  { id: "aave-eth-weth", asset: "WETH", protocol: "Aave v3", chain: "Ethereum", baseApy: 2.14, rewardApy: 0.0, tvl: 1480.2, util: 76.4, score: 93, delta: 0, alerts: 0 },
  { id: "morpho-eth-steak", asset: "USDC", protocol: "Morpho · Steakhouse", chain: "Ethereum", baseApy: 5.86, rewardApy: 0.42, tvl: 318.7, util: 88.1, score: 88, delta: -2, alerts: 1 },
  { id: "spark-eth-dai", asset: "DAI", protocol: "Spark", chain: "Ethereum", baseApy: 5.12, rewardApy: 0.0, tvl: 905.3, util: 72.8, score: 90, delta: 0, alerts: 0 },
  { id: "comp-eth-usdc", asset: "USDC", protocol: "Compound v3", chain: "Ethereum", baseApy: 3.92, rewardApy: 0.61, tvl: 388.1, util: 79.5, score: 91, delta: 0, alerts: 0 },
  { id: "euler-eth-usdc", asset: "USDC", protocol: "Euler v2", chain: "Ethereum", baseApy: 6.34, rewardApy: 1.10, tvl: 142.6, util: 84.7, score: 81, delta: 0, alerts: 0 },
  { id: "fluid-eth-usdt", asset: "USDT", protocol: "Fluid", chain: "Ethereum", baseApy: 6.91, rewardApy: 0.0, tvl: 230.9, util: 86.3, score: 84, delta: 0, alerts: 0 },
  { id: "morpho-base-mwf", asset: "USDC", protocol: "Morpho · Moonwell Flagship", chain: "Base", baseApy: 6.45, rewardApy: 1.32, tvl: 196.2, util: 90.4, score: 84, delta: -6, alerts: 1 },
  { id: "aave-base-usdc", asset: "USDC", protocol: "Aave v3", chain: "Base", baseApy: 4.88, rewardApy: 0.0, tvl: 174.5, util: 83.9, score: 92, delta: 0, alerts: 0 },
  { id: "moonwell-base-usdc", asset: "USDC", protocol: "Moonwell", chain: "Base", baseApy: 5.61, rewardApy: 2.04, tvl: 88.3, util: 81.0, score: 85, delta: 0, alerts: 0 },
  { id: "comp-base-usdc", asset: "USDC", protocol: "Compound v3", chain: "Base", baseApy: 4.40, rewardApy: 0.92, tvl: 96.7, util: 77.2, score: 90, delta: 0, alerts: 0 },
  { id: "fluid-base-wsteth", asset: "wstETH", protocol: "Fluid", chain: "Base", baseApy: 1.84, rewardApy: 0.0, tvl: 64.1, util: 58.6, score: 83, delta: 0, alerts: 0 },
  { id: "aave-arb-usdc", asset: "USDC", protocol: "Aave v3", chain: "Arbitrum", baseApy: 4.96, rewardApy: 0.0, tvl: 241.8, util: 82.6, score: 92, delta: 0, alerts: 0 },
  { id: "comp-arb-usdce", asset: "USDC.e", protocol: "Compound v3", chain: "Arbitrum", baseApy: 4.05, rewardApy: 0.55, tvl: 71.4, util: 74.9, score: 89, delta: 0, alerts: 0 },
  { id: "radiant-arb-usdc", asset: "USDC", protocol: "Radiant", chain: "Arbitrum", baseApy: 9.84, rewardApy: 4.21, tvl: 18.2, util: 71.3, score: 41, delta: -22, alerts: 1 },
  { id: "dolomite-arb-usdc", asset: "USDC", protocol: "Dolomite", chain: "Arbitrum", baseApy: 7.12, rewardApy: 1.85, tvl: 42.7, util: 85.5, score: 72, delta: 0, alerts: 0 },
  { id: "fluid-arb-usdt", asset: "USDT", protocol: "Fluid", chain: "Arbitrum", baseApy: 6.20, rewardApy: 0.0, tvl: 58.9, util: 80.1, score: 84, delta: 0, alerts: 0 },
  { id: "aave-op-usdc", asset: "USDC", protocol: "Aave v3", chain: "Optimism", baseApy: 4.31, rewardApy: 0.38, tvl: 102.6, util: 78.8, score: 91, delta: 0, alerts: 0 },
  { id: "moonwell-op-usdc", asset: "USDC", protocol: "Moonwell", chain: "Optimism", baseApy: 5.02, rewardApy: 1.66, tvl: 31.5, util: 75.3, score: 84, delta: 0, alerts: 0 },
  { id: "exactly-op-usdc", asset: "USDC", protocol: "Exactly", chain: "Optimism", baseApy: 6.73, rewardApy: 2.10, tvl: 12.8, util: 83.4, score: 66, delta: 0, alerts: 0 },
  { id: "venus-bsc-usdt", asset: "USDT", protocol: "Venus", chain: "BSC", baseApy: 8.42, rewardApy: 0.74, tvl: 284.6, util: 96.8, score: 58, delta: -9, alerts: 1 },
  { id: "venus-bsc-usdc", asset: "USDC", protocol: "Venus", chain: "BSC", baseApy: 6.18, rewardApy: 0.52, tvl: 167.3, util: 84.2, score: 76, delta: 0, alerts: 0 },
  { id: "kinza-bsc-usdt", asset: "USDT", protocol: "Kinza", chain: "BSC", baseApy: 7.95, rewardApy: 1.40, tvl: 44.9, util: 88.7, score: 63, delta: 0, alerts: 0 },
  { id: "avalon-bsc-btcb", asset: "BTCB", protocol: "Avalon", chain: "BSC", baseApy: 3.10, rewardApy: 2.85, tvl: 96.4, util: 69.0, score: 55, delta: 0, alerts: 0 },
];
const PROTOCOL_NAMES = [...new Set(POOLS.map((p) => p.protocol))];
const ASSET_NAMES = [...new Set(POOLS.map((p) => p.asset))];

// Peg monitor (Stablecoin Depegs category)
const PEGS = [
  { asset: "USDC", price: 0.9996, dev: 0.04, sources: "5/5", score: 96, status: "STABLE" },
  { asset: "USDT", price: 1.0002, dev: 0.02, sources: "5/5", score: 94, status: "STABLE" },
  { asset: "DAI", price: 0.9991, dev: 0.09, sources: "5/5", score: 92, status: "STABLE" },
  { asset: "USDe", price: 0.9978, dev: 0.22, sources: "4/5", score: 78, status: "WATCH" },
  { asset: "FRAX", price: 0.9984, dev: 0.16, sources: "4/5", score: 81, status: "STABLE" },
];

const LIVE_ALERTS = [
  { id: "A-9214", sev: "CRITICAL", type: "ADMIN UNKNOWN CALLER", protocol: "Radiant", chain: "Arbitrum", poolId: "radiant-arb-usdc", msg: "setFeeDistribution() called by non-whitelisted address 0x7c4f…a2e1", impact: "-22 score", time: "6m ago", tsMin: 6, cat: "Lending" },
  { id: "A-9213", sev: "WARNING", type: "HIGH UTILIZATION", protocol: "Venus", chain: "BSC", poolId: "venus-bsc-usdt", msg: "USDT pool utilization 96.8% — above 95% threshold for 24 min", impact: "-9 score", time: "24m ago", tsMin: 24, cat: "Lending" },
  { id: "A-9211", sev: "WARNING", type: "VAULT PERMISSION CHANGE", protocol: "Morpho · Moonwell Flagship", chain: "Base", poolId: "morpho-base-mwf", msg: "SubmitGuardian detected — pending guardian change, timelock 4d 12h", impact: "-6 score", time: "1h ago", tsMin: 60, cat: "Lending" },
  { id: "A-9209", sev: "INFO", type: "MARKET REALLOCATION", protocol: "Morpho · Steakhouse", chain: "Ethereum", poolId: "morpho-eth-steak", msg: "supplyQueue() updated — new market cbBTC/USDC added to allocation", impact: "-2 score", time: "3h ago", tsMin: 180, cat: "Lending" },
  { id: "A-9205", sev: "INFO", type: "DEPEG RESOLVED", protocol: "Stablecoin Watch", chain: "Base", poolId: null, asset: "USDC", msg: "USDC restored to $0.9996 — deviation below 0.5% for 60 min", impact: "score restored", time: "5h ago", tsMin: 300, cat: "Stablecoin Depegs" },
  { id: "A-9201", sev: "WARNING", type: "TVL DROP", protocol: "Exactly", chain: "Optimism", poolId: "exactly-op-usdc", msg: "TVL -11.4% in 6h — within watch band, below 20% critical threshold", impact: "monitoring", time: "8h ago", tsMin: 480, cat: "Lending" },
  { id: "A-9198", sev: "INFO", type: "ORACLE STALENESS", protocol: "Avalon", chain: "BSC", poolId: "avalon-bsc-btcb", msg: "Chainlink BTCB feed heartbeat 41 min — above 30 min watch threshold", impact: "monitoring", time: "11h ago", tsMin: 660, cat: "Lending" },
  { id: "A-9196", sev: "WARNING", type: "HIGH UTILIZATION", protocol: "Kinza", chain: "BSC", poolId: "kinza-bsc-usdt", msg: "USDT utilization peaked 91.2% — resolved after 38 min below 88%", impact: "resolved", time: "14h ago", tsMin: 840, cat: "Lending" },
  { id: "A-9193", sev: "INFO", type: "SEQUENCER UPTIME", protocol: "Base Network", chain: "Base", poolId: null, msg: "Safe-head lag normalized after 4 min degradation — no outage declared", impact: "resolved", time: "18h ago", tsMin: 1080, cat: "Lending" },
];

// ═══════════════════════════════════════════════
// ALERT LIBRARY DEFINITIONS
// ═══════════════════════════════════════════════
const ALERT_LIBRARY = [
  {
    id: "high-utilization", cat: "LIQUIDITY", name: "High Utilization", scope: ["network", "protocol", "asset"],
    logic: "Monitors pool utilization every block. Fires MEDIUM when utilization holds above your medium threshold for the sustained window, escalating to HIGH and CRITICAL as higher thresholds are crossed. Auto-resolves once utilization stays below the resolution band for 10 consecutive blocks, with a resolution notification to your channels.",
    thresholds: [
      { k: "medium", label: "MEDIUM ABOVE", def: "90", unit: "%" },
      { k: "high", label: "HIGH ABOVE", def: "95", unit: "%" },
      { k: "critical", label: "CRITICAL ABOVE", def: "98", unit: "%" },
      { k: "sustain", label: "SUSTAINED FOR", def: "15", unit: "min" },
    ],
  },
  {
    id: "tvl-drop", cat: "LIQUIDITY", name: "Protocol TVL Drop", scope: ["network", "protocol"],
    logic: "Two detection windows run in parallel: a fast window that catches exploits and rapid drains, and a slow window that catches sustained bank-runs staying under the fast threshold. Severity escalates with drop velocity. Markets below the minimum TVL floor are excluded from monitoring.",
    thresholds: [
      { k: "fast", label: "FAST DROP", def: "20", unit: "%" },
      { k: "fastWin", label: "FAST WINDOW", def: "10", unit: "min" },
      { k: "slow", label: "SLOW DRAIN", def: "35", unit: "%" },
      { k: "slowWin", label: "SLOW WINDOW", def: "60", unit: "min" },
    ],
  },
  {
    id: "stablecoin-depeg", cat: "DEPEG", name: "Stablecoin Depeg", scope: ["asset"],
    logic: "Tracks the asset price across CEX feeds first, with Chainlink and Pyth oracle confirmation in parallel. Fires when deviation from peg exceeds your thresholds with the minimum number of healthy sources agreeing. Resolution requires the price back inside the band for the resolution window. Network selection is not relevant — the peg is monitored globally across venues.",
    thresholds: [
      { k: "medium", label: "MEDIUM DEVIATION", def: "0.5", unit: "%" },
      { k: "high", label: "HIGH DEVIATION", def: "1.0", unit: "%" },
      { k: "critical", label: "CRITICAL DEVIATION", def: "5.0", unit: "%" },
    ],
  },
  {
    id: "score-drop", cat: "RISK SCORES", name: "RAKSHA Score Drop", scope: ["network", "protocol"],
    logic: "Fires when the live RAKSHA score for the scoped deployment falls below your floor, or drops by more than your delta within 24 hours. Score moves are always tied to the detector events that caused them — the triggering surveillance alert is attached to the notification.",
    thresholds: [
      { k: "floor", label: "SCORE FALLS BELOW", def: "70", unit: "pts" },
      { k: "delta", label: "OR DROPS BY (24H)", def: "10", unit: "pts" },
    ],
  },
  {
    id: "permission-change", cat: "RISK SCORES", name: "Permission / Admin Change", scope: ["network", "protocol"],
    logic: "Watches owner, guardian, and role-holder changes on the protocol's admin surface. Timelocked changes fire twice: WARNING on submission and CONFIRMED on acceptance. Calls from addresses outside the known admin set escalate to CRITICAL immediately. No thresholds — this alert fires on the event itself.",
    thresholds: [],
  },
  {
    id: "yield-above", cat: "YIELD", name: "Yield Opportunity", scope: ["network", "protocol", "asset"],
    logic: "Fires when the supply APY (base plus rewards) of matching pools crosses above your target and holds for the confirmation window. Catches rate spikes and incentive program launches across every pool in your scope.",
    thresholds: [
      { k: "target", label: "APY RISES ABOVE", def: "6.0", unit: "%" },
      { k: "confirm", label: "HELD FOR", def: "30", unit: "min" },
    ],
  },
  {
    id: "yield-drop", cat: "YIELD", name: "Yield Drop", scope: ["network", "protocol", "asset"],
    logic: "Fires when supply APY falls below your floor, or decays by more than your delta within 24 hours — an early signal to rotate out of a fading position before the crowd does.",
    thresholds: [
      { k: "floor", label: "APY FALLS BELOW", def: "3.0", unit: "%" },
      { k: "delta", label: "OR DROPS BY (24H)", def: "150", unit: "bps" },
    ],
  },
  {
    id: "oracle-staleness", cat: "ORACLE", name: "Oracle Staleness", scope: ["network", "protocol"],
    logic: "Monitors the heartbeat of the price feeds the scoped protocol depends on. Fires when a feed exceeds its expected update interval by your margin. Stale oracles precede bad liquidations — this is the canary.",
    thresholds: [{ k: "margin", label: "HEARTBEAT EXCEEDED BY", def: "30", unit: "min" }],
  },
];
const CATEGORIES = ["LIQUIDITY", "DEPEG", "RISK SCORES", "YIELD", "ORACLE"];

const INITIAL_SUBS = [
  { sid: "S-001", alertId: "high-utilization", name: "High Utilization", cat: "LIQUIDITY", scope: { network: "BSC", protocol: "Venus", asset: "USDT" }, thresholds: { medium: "90", high: "95", critical: "98", sustain: "15" }, channels: ["email"], enabled: true },
  { sid: "S-002", alertId: "yield-above", name: "Yield Opportunity", cat: "YIELD", scope: { network: "Base", protocol: "Any", asset: "USDC" }, thresholds: { target: "6.0", confirm: "30" }, channels: ["email", "telegram"], enabled: true },
];

const TRIGGERED = [
  { ts: 24, time: "24m ago", alert: "High Utilization", network: "BSC", protocol: "Venus", asset: "USDT", sev: "WARNING", msg: "Utilization 96.8% — above 95% threshold for 24 min" },
  { ts: 2880, time: "2d ago", alert: "Yield Opportunity", network: "Base", protocol: "Morpho · Moonwell Flagship", asset: "USDC", sev: "INFO", msg: "Supply APY 7.77% crossed above 6.0% target — held 30 min" },
  { ts: 4320, time: "3d ago", alert: "High Utilization", network: "BSC", protocol: "Venus", asset: "USDT", sev: "HIGH", msg: "Utilization peaked 97.4% — resolved after 52 min" },
  { ts: 9360, time: "6d ago", alert: "High Utilization", network: "BSC", protocol: "Venus", asset: "USDT", sev: "MEDIUM", msg: "Utilization 91.2% sustained 18 min — auto-resolved" },
  { ts: 12960, time: "9d ago", alert: "Yield Opportunity", network: "Base", protocol: "Moonwell", asset: "USDC", sev: "INFO", msg: "Supply APY 7.12% crossed above 6.0% target" },
];

// ═══════════════════════════════════════════════
// RISK PROFILES — pool 6-axis + protocol framework 5-axis
// ═══════════════════════════════════════════════
const AXES = ["SECURITY", "GOVERNANCE", "LIQUIDITY", "MARKET", "ASSET", "ORACLE"];
const RISK_OVERRIDES = {
  "venus-bsc-usdt": { SECURITY: 72, GOVERNANCE: 58, LIQUIDITY: 52, MARKET: 31, ASSET: 86, ORACLE: 74 },
  "radiant-arb-usdc": { SECURITY: 44, GOVERNANCE: 22, LIQUIDITY: 46, MARKET: 58, ASSET: 90, ORACLE: 63 },
  "morpho-base-mwf": { SECURITY: 88, GOVERNANCE: 70, LIQUIDITY: 79, MARKET: 55, ASSET: 92, ORACLE: 90 },
  "morpho-eth-steak": { SECURITY: 90, GOVERNANCE: 83, LIQUIDITY: 85, MARKET: 62, ASSET: 92, ORACLE: 90 },
};
const clamp = (v) => Math.max(12, Math.min(98, Math.round(v)));
const hashOf = (s) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
const riskProfile = (p) => {
  if (RISK_OVERRIDES[p.id]) return RISK_OVERRIDES[p.id];
  const h = hashOf(p.id);
  const j = (k, base) => clamp(base + ((h >> k) % 13) - 6);
  return {
    SECURITY: j(1, p.score + 2), GOVERNANCE: j(3, p.score - 4),
    LIQUIDITY: j(5, p.score - 2), MARKET: clamp(100 - Math.max(0, p.util - 45) * 1.3 + ((h >> 7) % 9) - 4),
    ASSET: j(9, p.score + 4), ORACLE: j(11, p.score),
  };
};
const FRAMEWORK = ["ORACLE", "COLLATERAL", "ACCESS CONTROL", "LIQUIDITY", "CODE"];
const FW_WEIGHTS = { ORACLE: 30, COLLATERAL: 25, "ACCESS CONTROL": 20, LIQUIDITY: 15, CODE: 10 };
const FW_OVERRIDES = {
  "Radiant|Arbitrum": { ORACLE: 63, COLLATERAL: 55, "ACCESS CONTROL": 12, LIQUIDITY: 46, CODE: 44 },
  "Venus|BSC": { ORACLE: 74, COLLATERAL: 60, "ACCESS CONTROL": 58, LIQUIDITY: 50, CODE: 72 },
  "Morpho · Moonwell Flagship|Base": { ORACLE: 90, COLLATERAL: 82, "ACCESS CONTROL": 71, LIQUIDITY: 80, CODE: 92 },
};
const fwProfile = (dep) => {
  const key = `${dep.name}|${dep.chain}`;
  if (FW_OVERRIDES[key]) return FW_OVERRIDES[key];
  const h = hashOf(key);
  const j = (k, off) => clamp(dep.poolScore + off + ((h >> k) % 11) - 5);
  return { ORACLE: j(1, 2), COLLATERAL: j(3, 0), "ACCESS CONTROL": j(5, -4), LIQUIDITY: j(7, -2), CODE: j(9, 3) };
};
const fwComposite = (profile) => Math.round(FRAMEWORK.reduce((s, a) => s + profile[a] * FW_WEIGHTS[a], 0) / 100);
const avgOver = (axes, profiles) => {
  const out = {};
  axes.forEach((a) => { out[a] = Math.round(profiles.reduce((s, pr) => s + pr[a], 0) / profiles.length); });
  return out;
};
const POOL_MEDIAN = avgOver(AXES, POOLS.map(riskProfile));
const fmtTvl = (m) => (m >= 1000 ? `$${(m / 1000).toFixed(2)}B` : `$${m.toFixed(1)}M`);

// ═══════════════════════════════════════════════
// SMALL PARTS
// ═══════════════════════════════════════════════
const Pulse = ({ color }) => (
  <span style={{ position: "relative", display: "inline-block", width: 8, height: 8, flexShrink: 0 }}>
    <span style={{ position: "absolute", inset: 0, borderRadius: 99, background: color, animation: "rkPing 1.6s ease-out infinite" }} />
    <span style={{ position: "absolute", inset: 0, borderRadius: 99, background: color }} />
  </span>
);
const Chip = ({ children, color }) => (
  <span style={{ fontFamily: MONO, fontSize: 10, fontWeight: 700, letterSpacing: 0.5, color, background: color + "1A", border: `1px solid ${color}55`, borderRadius: 4, padding: "2px 6px", whiteSpace: "nowrap" }}>{children}</span>
);
const SmallBtn = ({ children, onClick, active, color = C.brand }) => (
  <button onClick={onClick} style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 0.8, padding: "5px 11px", borderRadius: 5, cursor: "pointer", background: active ? color + "22" : "transparent", color: active ? color : C.muted, border: `1px solid ${active ? color + "66" : C.border}` }}>{children}</button>
);
const Sel = ({ value, onChange, options, width = 130, disabled }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
    style={{ fontFamily: MONO, fontSize: 10.5, padding: "7px 8px", borderRadius: 6, background: disabled ? C.surface : C.bg, color: disabled ? C.dim : C.text, border: `1px solid ${C.border}`, minWidth: width, opacity: disabled ? 0.55 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>
    {options.map((o) => <option key={o}>{o}</option>)}
  </select>
);
const ScoreCell = ({ score, delta, hasAlert, flash }) => {
  const b = band(score);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
      {hasAlert && <Pulse color={b.color} />}
      <span style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, color: b.color, textShadow: flash ? `0 0 14px ${b.color}` : "none" }}>{score}</span>
      {delta !== 0 && <span style={{ fontFamily: MONO, fontSize: 10, color: delta < 0 ? C.critical : C.ok }}>{delta < 0 ? "▼" : "▲"}{Math.abs(delta)}</span>}
      <Chip color={b.color}>{b.label}</Chip>
    </div>
  );
};

// ═══════════════════════════════════════════════
// FILTER BAR — category-aware dropdowns + search-everything
// ═══════════════════════════════════════════════
function FilterBar({ f, setF }) {
  const off = CATEGORY_DISABLED[f.cat] || [];
  const set = (k, v) => setF({ ...f, [k]: v });
  const Field = ({ label, children }) => (
    <div>
      <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1.2, color: C.dim, marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px" }}>
      <Field label="CATEGORY"><Sel value={f.cat} onChange={(v) => set("cat", v)} options={FILTER_CATEGORIES} width={150} /></Field>
      <Field label="NETWORK"><Sel value={f.net} onChange={(v) => set("net", v)} options={NETWORKS} width={120} disabled={off.includes("network")} /></Field>
      <Field label="PROTOCOL"><Sel value={off.includes("protocol") ? "—" : f.proto} onChange={(v) => set("proto", v)} options={off.includes("protocol") ? ["—"] : ["All", ...PROTOCOL_NAMES]} width={180} disabled={off.includes("protocol")} /></Field>
      <Field label="ASSET"><Sel value={off.includes("asset") ? "—" : f.asset} onChange={(v) => set("asset", v)} options={off.includes("asset") ? ["—"] : ["All", ...ASSET_NAMES]} width={110} disabled={off.includes("asset")} /></Field>
      <div style={{ marginLeft: "auto", flex: "0 1 260px", minWidth: 180 }}>
        <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1.2, color: C.dim, marginBottom: 4 }}>SEARCH EVERYTHING</div>
        <input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder="Asset, protocol, network, alert…"
          style={{ fontFamily: MONO, fontSize: 11, padding: "7px 12px", borderRadius: 6, background: C.bg, color: C.text, border: `1px solid ${C.border}`, outline: "none", width: "100%", boxSizing: "border-box" }} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// RADAR + RISK PANEL
// ═══════════════════════════════════════════════
function RadarChart({ axes, profile, color = C.brand, size = 250, compare, weights }) {
  const cx = size / 2, cy = size / 2, r = size / 2 - 44, n = axes.length;
  const pt = (i, v) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + Math.cos(a) * r * (v / 100), cy + Math.sin(a) * r * (v / 100)];
  };
  const poly = (vals) => axes.map((ax, i) => pt(i, vals[ax]).join(",")).join(" ");
  const ringPoly = (v) => axes.map((_, i) => pt(i, v).join(",")).join(" ");
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      {[25, 50, 75, 100].map((v) => <polygon key={v} points={ringPoly(v)} fill="none" stroke={C.border} strokeWidth="1" />)}
      {axes.map((_, i) => { const [x, y] = pt(i, 100); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={C.border} strokeWidth="1" />; })}
      {compare && <polygon points={poly(compare)} fill="none" stroke={C.muted} strokeWidth="1.2" strokeDasharray="4 4" />}
      <polygon points={poly(profile)} fill={color + "26"} stroke={color} strokeWidth="2" />
      {axes.map((ax, i) => { const [x, y] = pt(i, profile[ax]); return <circle key={ax} cx={x} cy={y} r="3" fill={color} />; })}
      {axes.map((ax, i) => {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const lx = cx + Math.cos(a) * (r + 26), ly = cy + Math.sin(a) * (r + 18);
        const anchor = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
        return (
          <text key={ax} x={lx} y={ly} textAnchor={anchor} style={{ fontFamily: MONO, fontSize: 8, letterSpacing: 0.6, fill: C.muted }}>
            <tspan>{ax}{weights ? ` ${weights[ax]}%` : ""}</tspan>
            <tspan x={lx} dy="11" style={{ fill: profile[ax] < 50 ? band(profile[ax]).color : C.sub, fontWeight: 700, fontSize: 10 }}>{profile[ax]}</tspan>
          </text>
        );
      })}
    </svg>
  );
}

function RiskPanel({ name, axes, profile, score, penalty, alerts, apiPath, subLabel, goLibrary, weights, compare, caption, compact }) {
  const [aux, setAux] = useState(null);
  const apiJson = `{
  "subject": "${name}",
  "raksha_score": ${score},
  "score_band": "${band(score).label}",
  "live_alert_penalty": ${penalty},
  "${weights ? "framework_scores" : "risk_profile"}": { ${axes.map((a) => `"${a.toLowerCase().replace(/ /g, "_")}": ${profile[a]}`).join(", ")} },
  "active_alerts": ${alerts.length},
  "as_of": "2026-06-10T14:07:11Z"
}`;
  return (
    <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
        <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted }}>RISK PROFILE — {name.toUpperCase()}</span>
        <span style={{ fontFamily: MONO, fontSize: 9, color: C.dim }}>— solid: this {subLabel} · dashed: lending median</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <SmallBtn active={aux === "api"} onClick={() => setAux(aux === "api" ? null : "api")}>VIEW AS API</SmallBtn>
          <SmallBtn onClick={goLibrary}>SUBSCRIBE IN ALERT LIBRARY →</SmallBtn>
        </div>
      </div>
      {caption && <div style={{ fontFamily: SANS, fontSize: 10.5, color: C.dim, marginBottom: 8 }}>{caption}</div>}

      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "flex-start" }}>
        <RadarChart axes={axes} profile={profile} color={band(score).color} compare={compare} weights={weights} />
        <div style={{ flex: "1 1 230px", minWidth: 230, display: "flex", flexDirection: "column", gap: 8, paddingTop: 6 }}>
          {axes.map((ax) => (
            <div key={ax}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: C.muted }}>{ax}{weights ? ` · W ${weights[ax]}%` : ""}</span>
                <span style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, color: band(profile[ax]).color }}>
                  {profile[ax]}{weights ? <span style={{ color: C.dim, fontWeight: 400 }}>{`  →  ${(profile[ax] * weights[ax] / 100).toFixed(1)} pts`}</span> : null}
                </span>
              </div>
              <div style={{ height: 4, background: C.border, borderRadius: 99 }}>
                <div style={{ width: `${profile[ax]}%`, height: "100%", borderRadius: 99, background: band(profile[ax]).color }} />
              </div>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, paddingTop: 8, borderTop: `1px dashed ${C.border}` }}>
            <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: penalty < 0 ? C.critical : C.muted }}>LIVE ALERT PENALTY</span>
            <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, color: penalty < 0 ? C.critical : C.sub }}>{penalty}</span>
          </div>
          {weights && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: C.brand }}>WEIGHTED COMPOSITE</span>
              <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, color: band(score).color }}>{score} / 100</span>
            </div>
          )}
        </div>
        {!compact && (
          <div style={{ flex: "1.4 1 320px", minWidth: 300 }}>
            <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: C.muted, marginBottom: 8 }}>RELATED ALERTS ({alerts.length})</div>
            {alerts.length === 0 ? (
              <div style={{ fontFamily: SANS, fontSize: 12, color: C.muted, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 6, padding: 12 }}>
                No active alerts. The score above reflects the base risk assessment with no live penalty applied.
              </div>
            ) : alerts.map((a) => (
              <div key={a.id} style={{ display: "flex", gap: 9, alignItems: "center", background: C.surface, border: `1px solid ${C.border}`, borderLeft: `3px solid ${SEVC[a.sev]}`, borderRadius: 6, padding: "9px 11px", marginBottom: 6 }}>
                <Chip color={SEVC[a.sev]}>{a.sev}</Chip>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, color: C.text }}>{a.type}</div>
                  <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, lineHeight: 1.4 }}>{a.msg}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Chip color={a.impact.includes("-") ? C.high : C.brand}>{a.impact}</Chip>
                  <div style={{ fontFamily: MONO, fontSize: 9.5, color: C.muted, marginTop: 3 }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {aux === "api" && (
        <pre style={{ fontFamily: MONO, fontSize: 11, lineHeight: 1.6, color: C.brand, background: "#0D1320", border: `1px solid ${C.border}`, borderRadius: 6, padding: 14, margin: "12px 0 0", overflowX: "auto" }}>
{`GET ${apiPath}\n\n${apiJson}`}</pre>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// ALERT RAIL — context-aware incl. category + asset
// ═══════════════════════════════════════════════
function AlertRail({ net, scope, asset, cat }) {
  const [dir, setDir] = useState("newest");
  const counts = { CRITICAL: 0, WARNING: 0, INFO: 0 };
  LIVE_ALERTS.forEach((a) => counts[a.sev]++);
  const poolAsset = (pid) => { const p = POOLS.find((x) => x.id === pid); return p ? p.asset : null; };
  const filtered = useMemo(() => {
    let r = LIVE_ALERTS.filter((a) =>
      (net === "All" || !net || a.chain === net) &&
      (!cat || cat === "Lending" ? a.cat !== "x" : a.cat === cat) &&
      (!asset || asset === "All" || a.asset === asset || poolAsset(a.poolId) === asset) &&
      (!scope || a.poolId === scope.poolId || (scope.protocol && a.protocol === scope.protocol && (!scope.chain || a.chain === scope.chain)))
    );
    return [...r].sort((a, b) => (dir === "newest" ? a.tsMin - b.tsMin : b.tsMin - a.tsMin));
  }, [net, scope, asset, cat, dir]);
  const scopeLabel = scope ? scope.label : net && net !== "All" ? net.toUpperCase() : cat && cat !== "Lending" ? cat.toUpperCase() : "ALL NETWORKS";

  return (
    <div style={{ width: 300, flexShrink: 0, position: "sticky", top: 64, height: "calc(100vh - 88px)", display: "flex", flexDirection: "column", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
      <div style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Pulse color={C.medium} />
          <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.text, fontWeight: 700 }}>ACTIVE ALERTS</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: C.muted }}>{filtered.length} IN SCOPE</span>
        </div>
        <div style={{ display: "flex", gap: 5, marginBottom: 8 }}>
          {Object.entries(counts).map(([s, n]) => (
            <span key={s} style={{ flex: 1, textAlign: "center", fontFamily: MONO, fontSize: 9.5, color: SEVC[s], background: SEVC[s] + "14", border: `1px solid ${SEVC[s]}44`, borderRadius: 5, padding: "3px 0" }}>{n} {s}</span>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Chip color={C.brand}>SCOPE: {scopeLabel}</Chip>
          <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
            <SmallBtn active={dir === "newest"} onClick={() => setDir("newest")}>NEW ↓</SmallBtn>
            <SmallBtn active={dir === "oldest"} onClick={() => setDir("oldest")}>OLD ↑</SmallBtn>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto" }}>
        {filtered.length === 0 && (
          <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.muted, padding: 14 }}>No alerts in this scope over the last 24 hours.</div>
        )}
        {filtered.map((a) => (
          <div key={a.id} style={{ padding: "9px 12px", borderBottom: `1px solid ${C.border}`, borderLeft: `3px solid ${SEVC[a.sev]}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
              <Chip color={SEVC[a.sev]}>{a.sev}</Chip>
              <span style={{ fontFamily: MONO, fontSize: 9.5, fontWeight: 700, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.type}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, color: C.muted, whiteSpace: "nowrap" }}>{a.time}</span>
            </div>
            <div style={{ fontFamily: SANS, fontSize: 11, color: C.sub, lineHeight: 1.4 }}>
              <span style={{ color: C.text, fontWeight: 600 }}>{a.protocol}</span> · {CHAIN_GLYPH[a.chain] || ""} {a.chain} — {a.msg}
            </div>
            <div style={{ marginTop: 4 }}><Chip color={a.impact.includes("-") ? C.high : C.brand}>{a.impact}</Chip></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatStrip() {
  const stats = [
    ["TVL MONITORED", "$5.68B"], ["POOLS TRACKED", "247"], ["PROTOCOLS", "38"],
    ["TOP MOVER · 24H", "Radiant ▼22", C.critical],
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 1, background: C.border, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden", height: "fit-content" }}>
      {stats.map(([k, v, col]) => (
        <div key={k} style={{ background: C.surface, padding: "10px 16px" }}>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: C.muted, marginBottom: 4 }}>{k}</div>
          <div style={{ fontFamily: MONO, fontSize: 17, fontWeight: 700, color: col || C.text }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

const ComingSoon = ({ cat }) => (
  <div style={{ background: C.surface, border: `1px dashed ${C.brand}55`, borderRadius: 8, padding: "34px 20px", textAlign: "center" }}>
    <div style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: C.brand, letterSpacing: 1.5, marginBottom: 6 }}>{cat.toUpperCase()} — COMING SOON</div>
    <div style={{ fontFamily: SANS, fontSize: 12, color: C.sub }}>Lending and Stablecoin Depegs are live today. {cat} monitoring is on the roadmap — same engine, same scores, more categories.</div>
  </div>
);

// ═══════════════════════════════════════════════
// MARKETS (HOME) — static: menu/description/stats · dynamic: filters/monitor/alerts
// ═══════════════════════════════════════════════
function Markets({ goLibrary }) {
  const [f, setF] = useState({ cat: "Lending", net: "All", proto: "All", asset: "All", q: "" });
  const [sort, setSort] = useState({ key: "tvl", dir: -1 });
  const [open, setOpen] = useState(null);
  const [flashId, setFlashId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => { setFlashId("venus-bsc-usdt"); setTimeout(() => setFlashId(null), 1400); }, 5000);
    return () => clearTimeout(t);
  }, []);

  const rows = useMemo(() => {
    let r = POOLS.filter((p) =>
      (f.net === "All" || p.chain === f.net) &&
      (f.proto === "All" || p.protocol === f.proto) &&
      (f.asset === "All" || p.asset === f.asset) &&
      (f.q === "" || (p.asset + p.protocol + p.chain).toLowerCase().includes(f.q.toLowerCase()))
    );
    const v = (p) => (sort.key === "apy" ? p.baseApy + p.rewardApy : p[sort.key]);
    return [...r].sort((a, b) => (v(a) - v(b)) * sort.dir);
  }, [f, sort]);

  const pegs = useMemo(() => PEGS.filter((p) =>
    (f.asset === "All" || f.asset === "—" || p.asset === f.asset) &&
    (f.q === "" || p.asset.toLowerCase().includes(f.q.toLowerCase()))
  ), [f]);

  const openPool = POOLS.find((p) => p.id === open);
  const railScope = openPool ? { poolId: openPool.id, protocol: openPool.protocol, chain: openPool.chain, label: `${openPool.asset} · ${openPool.protocol}`.toUpperCase() } :
    f.proto !== "All" && f.proto !== "—" ? { protocol: f.proto, label: f.proto.toUpperCase() } : null;

  const TH = ({ k, label, align }) => (
    <th onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? -s.dir : -1 }))}
      style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: sort.key === k ? C.brand : C.muted, textAlign: align || "right", padding: "10px 12px", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}>
      {label} {sort.key === k ? (sort.dir === -1 ? "↓" : "↑") : ""}
    </th>
  );

  return (
    <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>

        {/* ── DYNAMIC: filters */}
        <FilterBar f={f} setF={(nf) => { setF(nf); setOpen(null); }} />

        {/* ── DYNAMIC: metrics monitoring window */}
        {f.cat === "Lending" && (
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  <TH k="asset" label="POOL" align="left" />
                  <TH k="chain" label="CHAIN" align="left" />
                  <TH k="apy" label="SUPPLY APY" />
                  <TH k="tvl" label="TVL" />
                  <TH k="util" label="UTILIZATION" />
                  <TH k="score" label="RAKSHA SCORE" />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <>
                    <tr key={p.id} onClick={() => setOpen(open === p.id ? null : p.id)}
                      style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer", background: open === p.id ? C.bg : "transparent" }}>
                      <td style={{ padding: "11px 12px" }}>
                        <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: C.text }}>{p.asset}</div>
                        <div style={{ fontFamily: SANS, fontSize: 11, color: C.sub }}>{p.protocol}</div>
                      </td>
                      <td style={{ padding: "11px 12px", fontFamily: MONO, fontSize: 11, color: C.sub, whiteSpace: "nowrap" }}>{CHAIN_GLYPH[p.chain]} {p.chain}</td>
                      <td style={{ padding: "11px 12px", textAlign: "right", whiteSpace: "nowrap" }}>
                        <span style={{ fontFamily: MONO, fontSize: 14, fontWeight: 700, color: C.text }}>{(p.baseApy + p.rewardApy).toFixed(2)}%</span>
                        {p.rewardApy > 0 && <div style={{ fontFamily: MONO, fontSize: 9, color: C.brand }}>{p.baseApy.toFixed(2)} base + {p.rewardApy.toFixed(2)} rwd</div>}
                      </td>
                      <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: MONO, fontSize: 13, color: C.text }}>{fmtTvl(p.tvl)}</td>
                      <td style={{ padding: "11px 12px", textAlign: "right" }}>
                        <span style={{ fontFamily: MONO, fontSize: 12, color: p.util > 95 ? C.critical : p.util > 90 ? C.medium : C.sub }}>{p.util.toFixed(1)}%</span>
                        <div style={{ width: 64, height: 3, background: C.border, borderRadius: 99, marginLeft: "auto", marginTop: 4 }}>
                          <div style={{ width: `${p.util}%`, height: "100%", borderRadius: 99, background: p.util > 95 ? C.critical : p.util > 90 ? C.medium : C.brand }} />
                        </div>
                      </td>
                      <td style={{ padding: "11px 12px" }}>
                        <ScoreCell score={flashId === p.id ? p.score - 2 : p.score} delta={p.delta} hasAlert={p.alerts > 0} flash={flashId === p.id} />
                      </td>
                    </tr>
                    {open === p.id && (
                      <tr key={p.id + "-d"}>
                        <td colSpan={6} style={{ padding: "4px 12px 10px" }}>
                          <RiskPanel
                            name={`${p.asset} · ${p.protocol} · ${p.chain}`}
                            axes={AXES} compare={POOL_MEDIAN}
                            profile={riskProfile(p)} score={p.score}
                            penalty={p.delta < 0 ? p.delta : 0}
                            alerts={LIVE_ALERTS.filter((a) => a.poolId === p.id)}
                            apiPath={`/v1/pools/${p.id}/detail`} subLabel="pool" goLibrary={goLibrary}
                          />
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", borderTop: `1px solid ${C.border}` }}>
              <span style={{ fontFamily: MONO, fontSize: 10, color: C.muted }}>{rows.length} POOLS · LENDING · CLICK ROW FOR RISK PROFILE</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: C.dim }}>3 ALERTS FREE · API ON EVERY PLAN</span>
            </div>
          </div>
        )}

        {f.cat === "Stablecoin Depegs" && (
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1.2fr 1.2fr 1.4fr 1fr", padding: "10px 14px", borderBottom: `1px solid ${C.border}` }}>
              {["ASSET", "PRICE", "PEG DEVIATION", "SOURCES AGREEING", "RAKSHA SCORE", "STATUS"].map((h) => (
                <span key={h} style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: C.muted }}>{h}</span>
              ))}
            </div>
            {pegs.map((p) => {
              const b = band(p.score);
              return (
                <div key={p.asset} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1.2fr 1.2fr 1.4fr 1fr", padding: "11px 14px", borderBottom: `1px solid ${C.border}`, alignItems: "center" }}>
                  <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: C.text }}>{p.asset}</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, color: C.text }}>${p.price.toFixed(4)}</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, color: p.dev > 0.2 ? C.medium : C.sub }}>{p.dev.toFixed(2)}%</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, color: C.sub }}>{p.sources}</span>
                  <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: b.color }}>{p.score}</span>
                  <Chip color={p.status === "STABLE" ? C.ok : C.medium}>{p.status}</Chip>
                </div>
              );
            })}
            <div style={{ padding: "8px 14px", fontFamily: MONO, fontSize: 10, color: C.dim }}>
              PEGS MONITORED GLOBALLY ACROSS VENUES — PROTOCOL FILTER NOT APPLICABLE FOR THIS CATEGORY
            </div>
          </div>
        )}

        {!["Lending", "Stablecoin Depegs"].includes(f.cat) && <ComingSoon cat={f.cat} />}
      </div>

      {/* ── DYNAMIC: alert window */}
      <AlertRail net={f.net} scope={railScope} asset={f.asset} cat={f.cat} />
    </div>
  );
}

// ═══════════════════════════════════════════════
// PROTOCOLS — left navigator · middle radar + pools · right rail
// ═══════════════════════════════════════════════
function Protocols({ goLibrary }) {
  const [net, setNet] = useState("All");
  const [cat, setCat] = useState("Lending");
  const [q, setQ] = useState("");

  const deployments = useMemo(() => {
    const map = {};
    POOLS.forEach((p) => {
      const key = `${p.protocol}|${p.chain}`;
      if (!map[key]) map[key] = { key, name: p.protocol, chain: p.chain, pools: [], tvl: 0, alerts: 0 };
      map[key].pools.push(p); map[key].tvl += p.tvl; map[key].alerts += p.alerts;
    });
    return Object.values(map)
      .map((m) => {
        const poolScore = Math.round(m.pools.reduce((s, p) => s + p.score * p.tvl, 0) / m.tvl);
        const profile = fwProfile({ ...m, poolScore });
        return { ...m, poolScore, profile, score: fwComposite(profile) };
      })
      .filter((m) => (net === "All" || m.chain === net) && (q === "" || m.name.toLowerCase().includes(q.toLowerCase())))
      .sort((a, b) => b.tvl - a.tvl);
  }, [net, q]);

  const [sel, setSel] = useState(null);
  const selected = deployments.find((m) => m.key === sel) || deployments[0];
  const fwMedian = useMemo(() => avgOver(FRAMEWORK, deployments.length ? deployments.map((d) => d.profile) : [{ ORACLE: 70, COLLATERAL: 70, "ACCESS CONTROL": 70, LIQUIDITY: 70, CODE: 70 }]), [deployments]);
  const railScope = selected ? { protocol: selected.name, chain: selected.chain, label: `${selected.name} · ${selected.chain}`.toUpperCase() } : null;

  return (
    <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>

      {/* LEFT — protocol navigator, full height */}
      <div style={{ width: 248, flexShrink: 0, position: "sticky", top: 64, height: "calc(100vh - 88px)", display: "flex", flexDirection: "column", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
        <div style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}`, display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.text, fontWeight: 700 }}>PROTOCOLS · {deployments.length}</span>
          <input value={q} onChange={(e) => { setQ(e.target.value); setSel(null); }} placeholder="Filter protocols"
            style={{ fontFamily: MONO, fontSize: 11, padding: "6px 10px", borderRadius: 6, background: C.bg, color: C.text, border: `1px solid ${C.border}`, outline: "none", width: "100%", boxSizing: "border-box" }} />
          <div style={{ display: "flex", gap: 6 }}>
            <Sel value={cat} onChange={setCat} options={FILTER_CATEGORIES} width={110} />
            <Sel value={net} onChange={(v) => { setNet(v); setSel(null); }} options={NETWORKS} width={92} />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {cat === "Lending" ? deployments.map((m) => {
            const b = band(m.score);
            const active = selected && selected.key === m.key;
            return (
              <div key={m.key} onClick={() => setSel(m.key)}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderBottom: `1px solid ${C.border}`, cursor: "pointer", background: active ? C.brand + "14" : "transparent", borderLeft: `3px solid ${active ? C.brand : "transparent"}` }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 700, color: active ? C.brand : C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.name}</div>
                  <div style={{ fontFamily: MONO, fontSize: 9.5, color: C.muted }}>{CHAIN_GLYPH[m.chain]} {m.chain.toUpperCase()} · {m.pools.length}P · {fmtTvl(m.tvl)}</div>
                </div>
                {m.alerts > 0 && <Pulse color={b.color} />}
                <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: b.color }}>{m.score}</span>
              </div>
            );
          }) : <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.muted, padding: 14 }}>{cat} protocols — coming soon.</div>}
          {cat === "Lending" && deployments.length === 0 && <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.muted, padding: 14 }}>No protocols match.</div>}
        </div>
      </div>

      {/* MIDDLE — framework radar + pools */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {cat !== "Lending" ? <ComingSoon cat={cat} /> : selected ? (
          <>
            <RiskPanel
              name={`${selected.name} · ${selected.chain}`}
              axes={FRAMEWORK} weights={FW_WEIGHTS} compare={fwMedian} compact
              caption="RAKSHA Lending Risk Scoring Framework — composite = 30% oracle + 25% collateral + 20% access control + 15% liquidity + 10% code."
              profile={selected.profile} score={selected.score}
              penalty={Math.min(0, selected.pools.reduce((s, p) => s + Math.min(0, p.delta), 0))}
              alerts={LIVE_ALERTS.filter((a) => a.protocol === selected.name && a.chain === selected.chain)}
              apiPath={`/v1/protocols/${selected.chain.toLowerCase()}/${selected.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}/score`} subLabel="deployment" goLibrary={goLibrary}
            />

            {LIVE_ALERTS.filter((a) => a.protocol === selected.name && a.chain === selected.chain).map((a) => (
              <div key={a.id} style={{ display: "flex", gap: 10, alignItems: "center", background: C.surface, border: `1px solid ${C.border}`, borderLeft: `3px solid ${SEVC[a.sev]}`, borderRadius: 6, padding: "9px 12px" }}>
                <Chip color={SEVC[a.sev]}>{a.sev}</Chip>
                <span style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, color: C.text }}>{a.type}</span>
                <span style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, flex: 1 }}>{a.msg}</span>
                <Chip color={a.impact.includes("-") ? C.high : C.brand}>{a.impact}</Chip>
                <span style={{ fontFamily: MONO, fontSize: 9.5, color: C.muted }}>{a.time}</span>
              </div>
            ))}

            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
              <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted, padding: "10px 14px", borderBottom: `1px solid ${C.border}` }}>
                {selected.name.toUpperCase()} ON {selected.chain.toUpperCase()} — POOLS
              </div>
              {selected.pools.map((p) => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 14px", borderBottom: `1px solid ${C.border}`, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: C.text, width: 70 }}>{p.asset}</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, color: C.text, width: 100, textAlign: "right" }}>{(p.baseApy + p.rewardApy).toFixed(2)}% APY</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, color: C.sub, width: 90, textAlign: "right" }}>{fmtTvl(p.tvl)}</span>
                  <span style={{ fontFamily: MONO, fontSize: 11, color: p.util > 95 ? C.critical : C.sub, width: 80, textAlign: "right" }}>{p.util.toFixed(1)}% util</span>
                  <div style={{ marginLeft: "auto" }}>
                    <ScoreCell score={p.score} delta={p.delta} hasAlert={p.alerts > 0} />
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ fontFamily: SANS, fontSize: 12, color: C.muted, padding: 20, textAlign: "center" }}>Select a protocol from the list.</div>
        )}
      </div>

      <AlertRail net={net} scope={railScope} />
    </div>
  );
}

// ═══════════════════════════════════════════════
// CONFIGURATOR
// ═══════════════════════════════════════════════
function Configurator({ alert, channels, setChannels, onAdd, onCancel, initial }) {
  const [scope, setScope] = useState(initial?.scope || Object.fromEntries(alert.scope.map((s) => [s, "Any"])));
  const [vals, setVals] = useState(initial?.thresholds || Object.fromEntries(alert.thresholds.map((t) => [t.k, t.def])));
  const [useEmail, setUseEmail] = useState(initial ? initial.channels.includes("email") : true);
  const [useTg, setUseTg] = useState(initial ? initial.channels.includes("telegram") : false);

  const scopeOpts = {
    network: ["Any", ...NETWORKS.slice(1)],
    protocol: ["Any", ...PROTOCOL_NAMES],
    asset: ["Any", ...ASSET_NAMES],
  };
  const Section = ({ n, title, children, note }) => (
    <div style={{ borderTop: `1px solid ${C.border}`, padding: "12px 0" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 }}>
        <span style={{ fontFamily: MONO, fontSize: 10, fontWeight: 700, color: C.brand }}>{n}</span>
        <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.text, fontWeight: 700 }}>{title}</span>
        {note && <span style={{ fontFamily: SANS, fontSize: 10.5, color: C.dim }}>{note}</span>}
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ background: C.bg, border: `1px solid ${C.brand}44`, borderRadius: 8, padding: "4px 16px 14px", marginTop: 8 }}>
      <Section n="1" title="SCOPE" note={`only parameters relevant to ${alert.name} are shown`}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {alert.scope.map((s) => (
            <div key={s}>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: C.muted, marginBottom: 4 }}>{s.toUpperCase()}</div>
              <Sel value={scope[s]} onChange={(v) => setScope({ ...scope, [s]: v })} options={scopeOpts[s]} />
            </div>
          ))}
        </div>
      </Section>

      <Section n="2" title="CONDITIONS" note="defaults shown — adjust to your tolerance">
        {alert.thresholds.length === 0 ? (
          <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub }}>No thresholds — this alert fires on the event itself; severity is assigned by the detector.</div>
        ) : (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {alert.thresholds.map((t) => (
              <div key={t.k}>
                <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: C.muted, marginBottom: 4 }}>{t.label}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <input value={vals[t.k]} onChange={(e) => setVals({ ...vals, [t.k]: e.target.value })}
                    style={{ fontFamily: MONO, fontSize: 12, padding: "6px 8px", borderRadius: 6, background: C.surface, color: C.brand, border: `1px solid ${C.border}`, width: 70, outline: "none", textAlign: "right" }} />
                  <span style={{ fontFamily: MONO, fontSize: 10, color: C.muted }}>{t.unit}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section n="3" title="DELIVERY" note="email and Telegram are the preferred channels — verified once at confirmation">
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={useEmail} onChange={(e) => setUseEmail(e.target.checked)} />
            <span style={{ fontFamily: MONO, fontSize: 10, color: C.text }}>EMAIL</span>
            <input value={channels.email} onChange={(e) => setChannels({ ...channels, email: e.target.value, emailVerified: false })} placeholder="you@fund.xyz"
              style={{ fontFamily: MONO, fontSize: 11, padding: "6px 10px", borderRadius: 6, background: C.surface, color: C.text, border: `1px solid ${C.border}`, width: 180, outline: "none" }} />
            {channels.emailVerified && <Chip color={C.ok}>VERIFIED</Chip>}
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={useTg} onChange={(e) => setUseTg(e.target.checked)} />
            <span style={{ fontFamily: MONO, fontSize: 10, color: C.text }}>TELEGRAM</span>
            <input value={channels.telegram} onChange={(e) => setChannels({ ...channels, telegram: e.target.value, tgVerified: false })} placeholder="@handle"
              style={{ fontFamily: MONO, fontSize: 11, padding: "6px 10px", borderRadius: 6, background: C.surface, color: C.text, border: `1px solid ${C.border}`, width: 140, outline: "none" }} />
            {channels.tgVerified && <Chip color={C.ok}>VERIFIED</Chip>}
          </label>
        </div>
      </Section>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", paddingTop: 4 }}>
        <SmallBtn onClick={onCancel}>CANCEL</SmallBtn>
        <button
          onClick={() => {
            const ch = [...(useEmail ? ["email"] : []), ...(useTg ? ["telegram"] : [])];
            if (ch.length === 0) return;
            onAdd({ alertId: alert.id, name: alert.name, cat: alert.cat, scope, thresholds: vals, channels: ch, enabled: true });
          }}
          style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, padding: "7px 16px", borderRadius: 6, cursor: "pointer", background: (useEmail || useTg) ? C.brand : C.border, color: (useEmail || useTg) ? C.bg : C.muted, border: "none", fontWeight: 700 }}>
          {initial ? "SAVE CHANGES" : "ADD TO CART →"}
        </button>
      </div>
    </div>
  );
}

const scopeText = (scope) => Object.entries(scope).map(([k, v]) => `${k}: ${v}`).join(" · ");

// ═══════════════════════════════════════════════
// ALERT LIBRARY
// ═══════════════════════════════════════════════
function Library({ subs, setSubs, channels, setChannels }) {
  const [openLogic, setOpenLogic] = useState(null);
  const [configuring, setConfiguring] = useState(null);
  const [cart, setCart] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [done, setDone] = useState(false);

  const currentPlan = planFor(subs.length);
  const afterPlan = planFor(subs.length + cart.length);
  const upgrade = afterPlan.price !== null && afterPlan.price > (currentPlan.price || 0);
  const cartNeedsEmail = cart.some((c) => c.channels.includes("email"));
  const cartNeedsTg = cart.some((c) => c.channels.includes("telegram"));
  const allVerified = (!cartNeedsEmail || channels.emailVerified) && (!cartNeedsTg || channels.tgVerified);

  const confirmAll = () => {
    setSubs([...subs, ...cart.map((c, i) => ({ ...c, sid: `S-${String(subs.length + i + 1).padStart(3, "0")}` }))]);
    setCart([]); setConfirming(false); setDone(true);
    setTimeout(() => setDone(false), 5000);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 980 }}>
      <div>
        <h2 style={{ fontFamily: SANS, fontSize: 18, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>Alert Library</h2>
        <p style={{ fontFamily: SANS, fontSize: 12.5, color: C.sub, margin: 0, lineHeight: 1.5 }}>
          Every detector below runs on the RAKSHA surveillance engine. Pick an alert, scope it, set your conditions, choose delivery — done on this page, no wizard.
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.brand + "12", border: `1px solid ${C.brand}44`, borderRadius: 8, padding: "10px 14px", flexWrap: "wrap" }}>
        <Chip color={C.brand}>ANY 3 ALERTS FREE</Chip>
        <span style={{ fontFamily: SANS, fontSize: 12, color: C.text }}>$4.99/mo for 10 · $9.99 for 20 · $29.99 for 50 — every plan includes API access.</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: C.muted }}>
          PLAN: {currentPlan.name}{currentPlan.price ? ` $${currentPlan.price}/MO` : ""} · {subs.length}/{currentPlan.cap} USED
        </span>
      </div>

      {cart.length > 0 && (
        <div style={{ background: C.surface, border: `1px solid ${C.brand}`, borderRadius: 8, padding: "12px 14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, color: C.text, letterSpacing: 1 }}>CART · {cart.length}</span>
            <span style={{ fontFamily: MONO, fontSize: 10.5, color: C.muted }}>
              after confirm: {subs.length + cart.length} alerts → {afterPlan.name}{afterPlan.price ? ` $${afterPlan.price}/mo` : afterPlan.price === 0 ? " $0" : " — talk to us"}
            </span>
            <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <SmallBtn onClick={() => setCart([])}>CLEAR</SmallBtn>
              <button onClick={() => setConfirming(!confirming)} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, padding: "7px 16px", borderRadius: 6, cursor: "pointer", background: C.brand, color: C.bg, border: "none", fontWeight: 700 }}>
                CONFIRM SUBSCRIPTION →
              </button>
            </div>
          </div>
          {cart.map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, borderTop: `1px solid ${C.border}`, marginTop: 8, paddingTop: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, color: C.text }}>{c.name}</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: C.muted }}>{scopeText(c.scope)}</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: C.brand }}>{c.channels.join(" + ")}</span>
              <button onClick={() => setCart(cart.filter((_, j) => j !== i))} style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: C.critical, background: "none", border: "none", cursor: "pointer" }}>✕</button>
            </div>
          ))}

          {confirming && (
            <div style={{ borderTop: `1px dashed ${C.border}`, marginTop: 10, paddingTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted }}>VERIFY DELIVERY CHANNELS — once, reused for all future alerts</span>
              {cartNeedsEmail && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: MONO, fontSize: 10.5, color: C.text, width: 80 }}>EMAIL</span>
                  <span style={{ fontFamily: MONO, fontSize: 11, color: C.sub }}>{channels.email || "—"}</span>
                  {channels.emailVerified ? <Chip color={C.ok}>VERIFIED</Chip> : (
                    <>
                      <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="6-digit code"
                        style={{ fontFamily: MONO, fontSize: 11, padding: "5px 10px", borderRadius: 6, background: C.bg, color: C.text, border: `1px solid ${C.border}`, width: 110, outline: "none" }} />
                      <SmallBtn onClick={() => codeInput.length >= 4 && setChannels({ ...channels, emailVerified: true })}>VERIFY</SmallBtn>
                      <span style={{ fontFamily: SANS, fontSize: 10.5, color: C.dim }}>code sent to your inbox</span>
                    </>
                  )}
                </div>
              )}
              {cartNeedsTg && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: MONO, fontSize: 10.5, color: C.text, width: 80 }}>TELEGRAM</span>
                  <span style={{ fontFamily: MONO, fontSize: 11, color: C.sub }}>{channels.telegram || "—"}</span>
                  {channels.tgVerified ? <Chip color={C.ok}>VERIFIED</Chip> : (
                    <>
                      <SmallBtn onClick={() => setChannels({ ...channels, tgVerified: true })}>OPEN @RAKSHAPULSEBOT →</SmallBtn>
                      <span style={{ fontFamily: SANS, fontSize: 10.5, color: C.dim }}>tap /start in the bot to link this handle</span>
                    </>
                  )}
                </div>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {upgrade ? (
                  <>
                    <span style={{ fontFamily: MONO, fontSize: 10.5, color: C.text }}>PLAN: {afterPlan.name} · ${afterPlan.price}/MO</span>
                    <button disabled={!allVerified} onClick={confirmAll} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.8, padding: "7px 14px", borderRadius: 6, cursor: allVerified ? "pointer" : "default", background: allVerified ? C.brand : C.border, color: allVerified ? C.bg : C.muted, border: "none", fontWeight: 700 }}>PAY ${afterPlan.price}/MO · USDC</button>
                    <button disabled={!allVerified} onClick={confirmAll} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.8, padding: "7px 14px", borderRadius: 6, cursor: allVerified ? "pointer" : "default", background: "transparent", color: allVerified ? C.brand : C.muted, border: `1px solid ${allVerified ? C.brand : C.border}`, fontWeight: 700 }}>PAY ${afterPlan.price}/MO · CARD</button>
                  </>
                ) : (
                  <button disabled={!allVerified} onClick={confirmAll} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.8, padding: "7px 16px", borderRadius: 6, cursor: allVerified ? "pointer" : "default", background: allVerified ? C.brand : C.border, color: allVerified ? C.bg : C.muted, border: "none", fontWeight: 700 }}>
                    CONFIRM — NO CHARGE
                  </button>
                )}
                {!allVerified && <span style={{ fontFamily: SANS, fontSize: 10.5, color: C.medium }}>verify channels above to continue</span>}
              </div>
            </div>
          )}
        </div>
      )}
      {done && (
        <div style={{ fontFamily: MONO, fontSize: 11, color: C.ok, background: C.ok + "12", border: `1px solid ${C.ok}44`, borderRadius: 8, padding: "10px 14px" }}>
          ✓ SUBSCRIPTION CONFIRMED — your alerts are live. See them under MY ALERTS (top right).
        </div>
      )}

      {CATEGORIES.map((cat) => (
        <div key={cat}>
          <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.5, color: C.brand, fontWeight: 700, margin: "6px 0 8px" }}>{cat}</div>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            {ALERT_LIBRARY.filter((a) => a.cat === cat).map((a) => (
              <div key={a.id} style={{ borderBottom: `1px solid ${C.border}`, padding: "11px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 700, color: C.text }}>{a.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: 9.5, color: C.dim }}>scope: {a.scope.join(" · ") || "global"}</span>
                  <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                    <SmallBtn active={openLogic === a.id} onClick={() => setOpenLogic(openLogic === a.id ? null : a.id)}>VIEW ALERT LOGIC</SmallBtn>
                    <button onClick={() => { setConfiguring(configuring === a.id ? null : a.id); setOpenLogic(null); }}
                      style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 0.8, padding: "5px 13px", borderRadius: 5, cursor: "pointer", background: configuring === a.id ? C.brand : C.brand + "22", color: configuring === a.id ? C.bg : C.brand, border: `1px solid ${C.brand}66`, fontWeight: 700 }}>
                      SUBSCRIBE
                    </button>
                  </div>
                </div>
                {openLogic === a.id && (
                  <div style={{ fontFamily: SANS, fontSize: 12, color: C.sub, lineHeight: 1.55, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 6, padding: "10px 12px", marginTop: 8 }}>
                    {a.logic}
                  </div>
                )}
                {configuring === a.id && (
                  <Configurator alert={a} channels={channels} setChannels={setChannels}
                    onCancel={() => setConfiguring(null)}
                    onAdd={(item) => { setCart([...cart, item]); setConfiguring(null); }} />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════
// MY ALERTS — subscriptions + API keys + tier + triggered history
// ═══════════════════════════════════════════════
function MyAlerts({ subs, setSubs, channels, setChannels, goPricing }) {
  const [editing, setEditing] = useState(null);
  const [keys, setKeys] = useState([{ k: "rkp_live_8f3a••••••••d21c", label: "DEFAULT", created: "2026-05-02" }]);
  const [fNet, setFNet] = useState("All");
  const [fProto, setFProto] = useState("All");
  const [fAsset, setFAsset] = useState("All");
  const [fRange, setFRange] = useState("ALL");
  const RANGES = { "24H": 1440, "7D": 10080, "30D": 43200, "ALL": Infinity };
  const plan = planFor(subs.length);

  const newKey = () => {
    const rand = Math.random().toString(16).slice(2, 6);
    setKeys([...keys, { k: `rkp_live_${rand}••••••••${Math.random().toString(16).slice(2, 6)}`, label: `KEY-${keys.length + 1}`, created: "2026-06-12" }]);
  };

  const trigProtos = ["All", ...new Set(TRIGGERED.map((t) => t.protocol))];
  const trigAssets = ["All", ...new Set(TRIGGERED.map((t) => t.asset))];
  const rows = TRIGGERED.filter((t) =>
    (fNet === "All" || t.network === fNet) &&
    (fProto === "All" || t.protocol === fProto) &&
    (fAsset === "All" || t.asset === fAsset) &&
    t.ts <= RANGES[fRange]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 980 }}>
      <div>
        <h2 style={{ fontFamily: SANS, fontSize: 18, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>My Alerts</h2>
        <p style={{ fontFamily: SANS, fontSize: 12.5, color: C.sub, margin: 0 }}>
          {subs.length} subscription{subs.length !== 1 ? "s" : ""} · channels: {channels.email || "no email"}{channels.emailVerified ? " ✓" : ""} / {channels.telegram || "no telegram"}{channels.tgVerified ? " ✓" : ""}
        </p>
      </div>

      {/* PLAN + API KEYS */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 260px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: 16 }}>
          <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.2, color: C.muted, marginBottom: 8 }}>CURRENT TIER</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
            <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 700, color: C.brand }}>{plan.name}</span>
            <span style={{ fontFamily: MONO, fontSize: 12, color: C.text }}>{plan.price ? `$${plan.price}/mo` : plan.price === 0 ? "$0" : "custom"}</span>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 11, color: C.sub, marginBottom: 4 }}>{subs.length} / {plan.cap === Infinity ? "∞" : plan.cap} alerts used</div>
          <div style={{ height: 4, background: C.border, borderRadius: 99, marginBottom: 12 }}>
            <div style={{ width: `${plan.cap === Infinity ? 10 : Math.min(100, (subs.length / plan.cap) * 100)}%`, height: "100%", borderRadius: 99, background: C.brand }} />
          </div>
          <button onClick={goPricing} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, padding: "8px 16px", borderRadius: 6, cursor: "pointer", background: C.brand, color: C.bg, border: "none", fontWeight: 700 }}>UPGRADE PLAN →</button>
        </div>

        <div style={{ flex: "2 1 420px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.2, color: C.muted }}>API KEYS</span>
            <span style={{ fontFamily: SANS, fontSize: 10.5, color: C.dim, marginLeft: 10 }}>rate limit follows your tier — same key for REST and stream</span>
            <button onClick={newKey} style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, letterSpacing: 0.8, padding: "6px 13px", borderRadius: 5, cursor: "pointer", background: C.brand + "22", color: C.brand, border: `1px solid ${C.brand}66`, fontWeight: 700 }}>+ CREATE NEW KEY</button>
          </div>
          {keys.map((key, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderTop: `1px solid ${C.border}` }}>
              <span style={{ fontFamily: MONO, fontSize: 10, color: C.dim, width: 60 }}>{key.label}</span>
              <span style={{ fontFamily: MONO, fontSize: 12, color: C.text, flex: 1 }}>{key.k}</span>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: C.muted }}>created {key.created}</span>
              <SmallBtn>COPY</SmallBtn>
              {keys.length > 1 && <SmallBtn color={C.critical} onClick={() => setKeys(keys.filter((_, j) => j !== i))}>REVOKE</SmallBtn>}
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
        <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted, padding: "10px 14px", borderBottom: `1px solid ${C.border}` }}>SUBSCRIBED ALERTS</div>
        {subs.length === 0 && <div style={{ fontFamily: SANS, fontSize: 12, color: C.muted, padding: 14 }}>No subscriptions yet — open the Alert Library to add your first 3 for free.</div>}
        {subs.map((s) => {
          const def = ALERT_LIBRARY.find((a) => a.id === s.alertId);
          return (
            <div key={s.sid} style={{ borderBottom: `1px solid ${C.border}`, padding: "11px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontFamily: MONO, fontSize: 10, color: C.dim }}>{s.sid}</span>
                <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: s.enabled ? C.text : C.muted }}>{s.name}</span>
                <Chip color={s.enabled ? C.ok : C.muted}>{s.enabled ? "ENABLED" : "DISABLED"}</Chip>
                <span style={{ fontFamily: MONO, fontSize: 10, color: C.muted }}>{scopeText(s.scope)}</span>
                <span style={{ fontFamily: MONO, fontSize: 10, color: C.brand }}>{s.channels.join(" + ")}</span>
                <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                  <SmallBtn onClick={() => setSubs(subs.map((x) => x.sid === s.sid ? { ...x, enabled: !x.enabled } : x))}>
                    {s.enabled ? "DISABLE" : "ENABLE"}
                  </SmallBtn>
                  <SmallBtn active={editing === s.sid} onClick={() => setEditing(editing === s.sid ? null : s.sid)}>MODIFY</SmallBtn>
                </div>
              </div>
              <div style={{ fontFamily: MONO, fontSize: 10, color: C.dim, marginTop: 4 }}>
                {Object.entries(s.thresholds).map(([k, v]) => `${k}: ${v}`).join(" · ") || "event-driven, no thresholds"}
              </div>
              {editing === s.sid && def && (
                <Configurator alert={def} channels={channels} setChannels={setChannels} initial={s}
                  onCancel={() => setEditing(null)}
                  onAdd={(item) => { setSubs(subs.map((x) => x.sid === s.sid ? { ...x, ...item } : x)); setEditing(null); }} />
              )}
            </div>
          );
        })}
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderBottom: `1px solid ${C.border}`, flexWrap: "wrap" }}>
          <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted }}>TRIGGERED ALERTS</span>
          <span style={{ fontFamily: MONO, fontSize: 10, color: C.dim }}>{rows.length} shown</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <Sel value={fNet} onChange={setFNet} options={NETWORKS} width={100} />
            <Sel value={fProto} onChange={setFProto} options={trigProtos} width={130} />
            <Sel value={fAsset} onChange={setFAsset} options={trigAssets} width={90} />
            {Object.keys(RANGES).map((r) => <SmallBtn key={r} active={fRange === r} onClick={() => setFRange(r)}>{r}</SmallBtn>)}
          </div>
        </div>
        {rows.length === 0 && <div style={{ fontFamily: SANS, fontSize: 12, color: C.muted, padding: 14 }}>No triggers match these filters.</div>}
        {rows.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 14px", borderBottom: `1px solid ${C.border}`, borderLeft: `3px solid ${SEVC[t.sev]}` }}>
            <Chip color={SEVC[t.sev]}>{t.sev}</Chip>
            <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, color: C.text, whiteSpace: "nowrap" }}>{t.alert}</span>
            <span style={{ fontFamily: SANS, fontSize: 12, color: C.sub, flex: 1, minWidth: 200 }}>
              {t.protocol} · {CHAIN_GLYPH[t.network]} {t.network} · {t.asset} — {t.msg}
            </span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: C.muted, whiteSpace: "nowrap" }}>{t.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// PRICING — SCALE removed
// ═══════════════════════════════════════════════
function Pricing({ goLibrary }) {
  const tiers = [
    { name: "FREE", price: "$0", tag: "3 alerts", feats: ["3 alert subscriptions", "API queries — very low rate limit", "Email + Telegram delivery", "Full public dashboard"] },
    { name: "BASIC", price: "$4.99", per: "/mo", tag: "10 alerts", feats: ["10 alert subscriptions", "API queries — standard rate limit", "Email + Telegram delivery", "Threshold configuration"] },
    { name: "PLUS", price: "$9.99", per: "/mo", tag: "20 alerts", hi: true, feats: ["20 alert subscriptions", "API queries — higher rate limit", "Email + Telegram delivery", "All alert categories incl. yield"] },
    { name: "PRO", price: "$29.99", per: "/mo", tag: "50 alerts + history", feats: ["50 alert subscriptions", "API queries — high rate limit", "Historical data endpoints", "Score + alert history"] },
    { name: "ENTERPRISE", price: "Custom", tag: "Unlimited", feats: ["Unlimited alert subscriptions", "Unlimited queries + history", "Custom new alert types", "Bridge to the RAKSHA platform"] },
  ];
  const x402 = [
    ["GET /v1/scores/{chain}/{protocol}", "$0.001"],
    ["GET /v1/yields/top", "$0.002"],
    ["GET /v1/pools/{chain}/{protocol}", "$0.002"],
    ["GET /v1/pools/{id}/detail", "$0.005"],
    ["GET /v1/alerts/active", "$0.005"],
    ["GET /v1/alerts/history", "$0.010"],
  ];
  const packs = [["$10", "12,500 credits", "~$0.0008/call"], ["$50", "75,000 credits", "~$0.00067/call"], ["$100", "175,000 credits", "~$0.00057/call"]];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1180 }}>
      <div>
        <h2 style={{ fontFamily: SANS, fontSize: 18, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>Pricing</h2>
        <p style={{ fontFamily: SANS, fontSize: 12.5, color: C.sub, margin: 0 }}>
          Every plan — including Free — has API access; rate limits scale with the plan. Pay in USDC on Base or by credit card, same price either way.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: 10 }}>
        {tiers.map((t) => (
          <div key={t.name} style={{ background: C.surface, border: `1px solid ${t.hi ? C.brand : C.border}`, borderRadius: 10, padding: 16, position: "relative" }}>
            {t.hi && <span style={{ position: "absolute", top: -9, left: 14, fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: C.bg, background: C.brand, borderRadius: 4, padding: "2px 8px", fontWeight: 700 }}>POPULAR</span>}
            <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1.2, color: t.hi ? C.brand : C.muted, fontWeight: 700 }}>{t.name}</div>
            <div style={{ margin: "7px 0 2px" }}>
              <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 700, color: C.text }}>{t.price}</span>
              {t.per && <span style={{ fontFamily: MONO, fontSize: 10.5, color: C.muted }}> {t.per}</span>}
            </div>
            <div style={{ fontFamily: SANS, fontSize: 10.5, color: C.sub, marginBottom: 10 }}>{t.tag}</div>
            {t.feats.map((f) => (
              <div key={f} style={{ display: "flex", gap: 6, alignItems: "baseline", marginBottom: 6 }}>
                <span style={{ fontFamily: MONO, fontSize: 9.5, color: C.brand }}>›</span>
                <span style={{ fontFamily: SANS, fontSize: 11, color: C.text, lineHeight: 1.4 }}>{f}</span>
              </div>
            ))}
            <button onClick={t.name === "ENTERPRISE" ? undefined : goLibrary} style={{ width: "100%", marginTop: 8, fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, padding: "8px 0", borderRadius: 6, cursor: "pointer", background: t.hi ? C.brand : "transparent", color: t.hi ? C.bg : C.brand, border: `1px solid ${C.brand}`, fontWeight: 700 }}>
              {t.name === "ENTERPRISE" ? "CONTACT US" : t.name === "FREE" ? "START FREE" : "CHOOSE PLAN"}
            </button>
          </div>
        ))}
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
          <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 700, color: C.brand, letterSpacing: 1 }}>AGENTS · PAY PER REQUEST</span>
          <Chip color={C.brand}>x402 · NO SIGNUP</Chip>
          <span style={{ fontFamily: MONO, fontSize: 10, color: C.muted, marginLeft: "auto" }}>free rate-limited tier applies to keyless callers too</span>
        </div>
        <p style={{ fontFamily: SANS, fontSize: 12, color: C.sub, margin: "0 0 12px", maxWidth: 760, lineHeight: 1.5 }}>
          Agents can use the same free rate-limited access as everyone else, pay per call via x402, or subscribe to any plan above. For steady consumption, credit packs (bought with a wallet, USDC on Base) remove per-call payment latency and lower the effective rate.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 8, marginBottom: 14 }}>
          {x402.map(([ep, pr]) => (
            <div key={ep} style={{ display: "flex", justifyContent: "space-between", background: "#0D1320", border: `1px solid ${C.border}`, borderRadius: 6, padding: "9px 12px" }}>
              <span style={{ fontFamily: MONO, fontSize: 11, color: C.text }}>{ep}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: C.brand, fontWeight: 700 }}>{pr}</span>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted, marginBottom: 8 }}>CREDIT PACKS — PURCHASED VIA WALLET</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 8 }}>
          {packs.map(([price, credits, rate]) => (
            <div key={price} style={{ display: "flex", flexDirection: "column", gap: 3, background: "#0D1320", border: `1px solid ${C.border}`, borderRadius: 6, padding: "10px 12px" }}>
              <span style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, color: C.text }}>{price} <span style={{ fontSize: 10, color: C.muted, fontWeight: 400 }}>USDC</span></span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: C.brand }}>{credits}</span>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: C.muted }}>{rate}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// API PAGE
// ═══════════════════════════════════════════════
function ApiPage() {
  const groups = [
    {
      title: "MARKET & YIELD DATA", eps: [
        ["GET", "/v1/markets", "All pools with APY, TVL, utilization, score — the screener as JSON"],
        ["GET", "/v1/pools/{chain}/{protocol}", "Pools for one protocol deployment"],
        ["GET", "/v1/pools/{id}/detail", "Pool detail incl. six-axis risk profile"],
        ["GET", "/v1/yields/top", "Top yields filtered by chain, asset, min score"],
      ],
    },
    {
      title: "RISK SCORES", eps: [
        ["GET", "/v1/protocols", "All monitored protocol deployments with latest composite scores"],
        ["GET", "/v1/protocols/{chain}/{id}/score", "Composite + framework sub-scores + per-factor explanations"],
        ["GET", "/v1/protocols/{chain}/{id}/score/history", "Score history with the alerts that moved it (PRO+)"],
        ["GET", "/v1/chains/{chain}/leaderboard", "Protocols ranked by risk score per chain"],
      ],
    },
    {
      title: "ALERTS", eps: [
        ["GET", "/v1/alerts/active", "Active alerts, filterable by chain / protocol / severity"],
        ["GET", "/v1/alerts/history", "Triggered alert history (PRO+)"],
        ["POST", "/v1/alerts", "Create an alert subscription programmatically (same model as the Alert Library)"],
        ["PATCH", "/v1/alerts/{id}", "Enable / disable / re-threshold a subscription"],
        ["POST", "/v1/alerts/webhook", "Register a webhook for real-time delivery (HMAC-signed)"],
        ["GET", "/v1/alerts/stream", "Server-sent events stream of alerts + score deltas"],
      ],
    },
  ];
  const webhook = `POST https://your-endpoint.xyz/raksha     X-Raksha-Signature: hmac-sha256=…
{
  "alert_id": "A-9213",
  "type": "HIGH_UTILIZATION",
  "severity": "WARNING",
  "chain": "bsc", "protocol": "venus", "asset": "USDT",
  "message": "Utilization 96.8% — above 95% threshold for 24 min",
  "score_impact": -9,
  "decay": { "window_hours": 48, "resolves_on": "utilization < 88% for 10 blocks" },
  "triggered_at": "2026-06-10T13:43:07Z"
}`;
  const x402 = `$ curl https://pulse.raksha.ai/v1/pools/venus-bsc-usdt/detail
← 402 Payment Required
  { "maxAmountRequired": "5000", "asset": "USDC (Base)",
    "payTo": "0xRAK…5A1", "scheme": "exact" }

$ # agent signs USDC payment, retries with X-PAYMENT header
← 200 OK  { "pool_id": "venus-bsc-usdt", "raksha_score": 58, … }`;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 980 }}>
      <div>
        <h2 style={{ fontFamily: SANS, fontSize: 18, fontWeight: 700, color: C.text, margin: "0 0 4px" }}>API</h2>
        <p style={{ fontFamily: SANS, fontSize: 12.5, color: C.sub, margin: 0, lineHeight: 1.55 }}>
          Everything on this dashboard is a rendering of these endpoints — same data, same freshness. Every plan including Free has API access (rate limits scale with plan). Agents can stay keyless with x402 or credit packs.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        {[
          ["CONSUME ALERTS", "Register a webhook and receive every triggered alert in real time, HMAC-signed, with score impact attached. Or poll /v1/alerts/active, or hold the SSE stream open."],
          ["CONSUME SCORES", "Poll a composite score, fetch its framework sub-scores with explanations, or stream score deltas — each delta arrives with the surveillance alert that caused it."],
          ["FOR AGENTS", "/.well-known/x402 and /llms.txt for discovery, OpenAPI 3.1 for schemas. Pay per call in USDC on Base, or pre-buy credits with a wallet — no keys either way."],
        ].map(([t, d]) => (
          <div key={t} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: 14 }}>
            <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.2, color: C.brand, fontWeight: 700, marginBottom: 6 }}>{t}</div>
            <div style={{ fontFamily: SANS, fontSize: 12, color: C.sub, lineHeight: 1.5 }}>{d}</div>
          </div>
        ))}
      </div>

      {groups.map((g) => (
        <div key={g.title}>
          <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.5, color: C.brand, fontWeight: 700, marginBottom: 8 }}>{g.title}</div>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            {g.eps.map(([m, ep, d]) => (
              <div key={ep + m} style={{ display: "flex", alignItems: "baseline", gap: 12, padding: "9px 14px", borderBottom: `1px solid ${C.border}`, flexWrap: "wrap" }}>
                <span style={{ fontFamily: MONO, fontSize: 10, fontWeight: 700, color: m === "GET" ? C.brand : C.medium, width: 44 }}>{m}</span>
                <span style={{ fontFamily: MONO, fontSize: 11.5, color: C.text, minWidth: 280 }}>{ep}</span>
                <span style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, flex: 1 }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div>
        <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted, marginBottom: 6 }}>WEBHOOK DELIVERY PAYLOAD</div>
        <pre style={{ fontFamily: MONO, fontSize: 11, lineHeight: 1.65, color: C.text, background: "#0D1320", border: `1px solid ${C.border}`, borderRadius: 8, padding: 16, margin: 0, overflowX: "auto" }}>{webhook}</pre>
      </div>
      <div>
        <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: C.muted, marginBottom: 6 }}>AGENTS — THE x402 FLOW</div>
        <pre style={{ fontFamily: MONO, fontSize: 11, lineHeight: 1.65, color: C.text, background: "#0D1320", border: `1px solid ${C.border}`, borderRadius: 8, padding: 16, margin: 0, overflowX: "auto" }}>{x402}</pre>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// TEAM PAGE — Raksha Labs intro · 4 profiles · contact form with anti-bot
// ═══════════════════════════════════════════════
function Team() {
  const team = [
    { initials: "DS", name: "Dumindu Senanayake", role: "Co-Founder & CEO", bio: "Spent 8 years building Millennium Surveillance at LSEG MillenniumIT — the trade surveillance platform protecting major global exchanges — then Supra Oracles. Leads product, market structure, and the scoring framework behind DeFi Pulse." },
    { initials: "SR", name: "Sanjaya Rajamanthree", role: "Co-Founder & CTO", bio: "Ex-LSEG, ex-Binance engineer specialising in AI/ML and exchange-scale infrastructure. Designs the Rust detection engine, the DSL rule evaluator, and the real-time pipeline behind every score and alert. Based in Gothenburg, Sweden." },
    { initials: "GR", name: "Gihan Rathnayake", role: "Founding Engineer", bio: "Owns the product surfaces of the RAKSHA line — dashboards, widgets, and delivery channels — turning raw detector output into interfaces people and agents can act on in seconds." },
    { initials: "+", name: "Team member 4", role: "Placeholder slot", bio: "Drop a photo and a 300-character bio here before publishing. This slot is reserved so the layout holds with four profiles.", placeholder: true },
  ];
  const [form, setForm] = useState({ name: "", email: "", msg: "", captcha: "" });
  const [sent, setSent] = useState(false);
  const captchaOk = form.captcha.trim() === "12";
  const canSend = captchaOk && form.name && form.email.includes("@") && form.msg.length > 5;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 980 }}>
      <div>
        <h2 style={{ fontFamily: SANS, fontSize: 18, fontWeight: 700, color: C.text, margin: "0 0 6px" }}>Team</h2>
        <p style={{ fontFamily: SANS, fontSize: 12.5, color: C.sub, margin: 0, lineHeight: 1.6, maxWidth: 760 }}>
          DeFi Pulse is being developed by <a href="https://www.rakshalabs.io" target="_blank" rel="noreferrer" style={{ color: C.brand, textDecoration: "none", fontWeight: 700 }}>Raksha Labs</a> — a team applying the surveillance discipline that protects regulated stock exchanges to on-chain markets. The same detection engine behind this site powers our institutional platform. Learn more at <a href="https://www.rakshalabs.io" target="_blank" rel="noreferrer" style={{ color: C.brand, textDecoration: "none" }}>www.rakshalabs.io</a>.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {team.map((m) => (
          <div key={m.name} style={{ background: C.surface, border: `1px ${m.placeholder ? "dashed" : "solid"} ${m.placeholder ? C.brand + "55" : C.border}`, borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ width: "100%", aspectRatio: "1.4", borderRadius: 8, background: C.bg, border: `1px ${m.placeholder ? "dashed" : "solid"} ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 4 }}>
              <span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.brand }}>{m.initials}</span>
              <span style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: 1, color: C.dim }}>PHOTO</span>
            </div>
            <div>
              <div style={{ fontFamily: SANS, fontSize: 13.5, fontWeight: 700, color: C.text }}>{m.name}</div>
              <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: C.brand, marginTop: 2 }}>{m.role.toUpperCase()}</div>
            </div>
            <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, lineHeight: 1.55 }}>{m.bio}</div>
          </div>
        ))}
      </div>

      {/* Contact form with anti-bot check */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 18, maxWidth: 640 }}>
        <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.5, color: C.brand, fontWeight: 700, marginBottom: 10 }}>CONTACT US</div>
        {sent ? (
          <div style={{ fontFamily: MONO, fontSize: 11, color: C.ok, background: C.ok + "12", border: `1px solid ${C.ok}44`, borderRadius: 8, padding: "12px 14px" }}>
            ✓ MESSAGE SENT — we read everything and reply to most things.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name"
                style={{ flex: 1, minWidth: 160, fontFamily: MONO, fontSize: 11.5, padding: "9px 12px", borderRadius: 6, background: C.bg, color: C.text, border: `1px solid ${C.border}`, outline: "none" }} />
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.xyz"
                style={{ flex: 1, minWidth: 180, fontFamily: MONO, fontSize: 11.5, padding: "9px 12px", borderRadius: 6, background: C.bg, color: C.text, border: `1px solid ${C.border}`, outline: "none" }} />
            </div>
            <textarea value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} placeholder="Your message" rows={4}
              style={{ fontFamily: SANS, fontSize: 12, padding: "9px 12px", borderRadius: 6, background: C.bg, color: C.text, border: `1px solid ${C.border}`, outline: "none", resize: "vertical" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.8, color: C.muted }}>ANTI-BOT CHECK: WHAT IS 7 + 5?</span>
              <input value={form.captcha} onChange={(e) => setForm({ ...form, captcha: e.target.value })} placeholder="?"
                style={{ width: 56, fontFamily: MONO, fontSize: 11.5, padding: "7px 10px", borderRadius: 6, background: C.bg, color: captchaOk ? C.ok : C.text, border: `1px solid ${captchaOk ? C.ok : C.border}`, outline: "none", textAlign: "center" }} />
              {captchaOk && <Chip color={C.ok}>HUMAN ✓</Chip>}
              <button disabled={!canSend} onClick={() => setSent(true)}
                style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, letterSpacing: 1, padding: "9px 20px", borderRadius: 6, cursor: canSend ? "pointer" : "default", background: canSend ? C.brand : C.border, color: canSend ? C.bg : C.muted, border: "none", fontWeight: 700 }}>
                SEND MESSAGE
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
// FOOTER
// ═══════════════════════════════════════════════
function Footer({ goView }) {
  return (
    <footer style={{ borderTop: `1px solid ${C.border}`, background: C.surface, marginTop: 40 }}>
      <div style={{ display: "flex", gap: 30, flexWrap: "wrap", padding: "26px 22px 18px", maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ flex: "2 1 320px", minWidth: 280 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 }}>
            <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: C.text, letterSpacing: 1 }}>RAKSHA</span>
            <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: C.brand, letterSpacing: 1 }}>DEFI PULSE</span>
          </div>
          <p style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, lineHeight: 1.6, margin: 0, maxWidth: 420 }}>
            Developed by Raksha Labs — institutional-grade, real-time risk surveillance for DeFi, applying the discipline that protects regulated stock exchanges to on-chain markets. Learn more at www.rakshalabs.io.
          </p>
        </div>
        <div style={{ flex: "1 1 130px" }}>
          <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1.2, color: C.muted, marginBottom: 8 }}>PRODUCT</div>
          {[["markets", "Markets"], ["protocols", "Protocols"], ["library", "Alert Library"], ["api", "API"], ["pricing", "Pricing"]].map(([k, l]) => (
            <div key={k} onClick={() => goView(k)} style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, marginBottom: 6, cursor: "pointer" }}>{l}</div>
          ))}
        </div>
        <div style={{ flex: "1 1 150px" }}>
          <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1.2, color: C.muted, marginBottom: 8 }}>COMPANY</div>
          <div onClick={() => goView("team")} style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, marginBottom: 6, cursor: "pointer" }}>Team & Contact</div>
          <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, marginBottom: 6 }}>www.rakshalabs.io</div>
          <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.sub, marginBottom: 6 }}>Colombo · Gothenburg</div>
        </div>
        <div style={{ flex: "1 1 150px" }}>
          <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1.2, color: C.muted, marginBottom: 8 }}>SOCIAL</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["X", "TELEGRAM", "GITHUB", "LINKEDIN"].map((s) => <SmallBtn key={s}>{s}</SmallBtn>)}
          </div>
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${C.border}`, padding: "12px 22px", display: "flex", gap: 12, flexWrap: "wrap", maxWidth: 1280, margin: "0 auto" }}>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: C.dim }}>© 2026 RAKSHA LABS · ALL RIGHTS RESERVED</span>
        <span style={{ fontFamily: SANS, fontSize: 9.5, color: C.dim, marginLeft: "auto" }}>Risk scores and alerts are informational only and not financial advice.</span>
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════════
// SHELL — static: top menu · description · stats bar
// ═══════════════════════════════════════════════
export default function RakshaDefiPulse() {
  const [view, setView] = useState("markets");
  const [subs, setSubs] = useState(INITIAL_SUBS);
  const [channels, setChannels] = useState({ email: "you@fund.xyz", telegram: "@yourhandle", emailVerified: true, tgVerified: true });
  const [auth, setAuth] = useState({ type: "wallet", id: "0x4A2F…9C1E" });
  const [signinOpen, setSigninOpen] = useState(false);
  const NAV = [["markets", "MARKETS"], ["protocols", "PROTOCOLS"], ["library", "ALERT LIBRARY"], ["api", "API"], ["pricing", "PRICING"], ["team", "TEAM"]];
  const isStatPage = view === "markets" || view === "protocols";

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=DM+Sans:wght@400;500;700&display=swap');
        @keyframes rkPing { 0% { transform: scale(1); opacity: .8 } 100% { transform: scale(2.6); opacity: 0 } }
        button:hover { filter: brightness(1.18); }
        tr:hover td { background: rgba(20,184,166,0.03); }
        ::selection { background: #14B8A655; }
      `}</style>

      {/* ── STATIC: top menu */}
      <header style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 22px", borderBottom: `1px solid ${C.border}`, background: C.surface, position: "sticky", top: 0, zIndex: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, cursor: "pointer" }} onClick={() => setView("markets")}>
          <span style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: 1 }}>RAKSHA</span>
          <span style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, color: C.brand, letterSpacing: 1 }}>DEFI PULSE</span>
        </div>
        <nav style={{ display: "flex", gap: 2, marginLeft: 8, flexWrap: "wrap" }}>
          {NAV.map(([k, l]) => (
            <button key={k} onClick={() => setView(k)} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, padding: "7px 11px", borderRadius: 6, cursor: "pointer", background: view === k ? C.brand + "1E" : "transparent", color: view === k ? C.brand : C.muted, border: `1px solid ${view === k ? C.brand + "55" : "transparent"}` }}>{l}</button>
          ))}
        </nav>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
          {auth && (
            <button onClick={() => setView("myalerts")} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.8, padding: "6px 13px", borderRadius: 6, cursor: "pointer", background: view === "myalerts" ? C.brand + "1E" : "transparent", color: C.brand, border: `1px solid ${C.brand}55` }}>
              MY ALERTS ({subs.length})
            </button>
          )}
          {auth ? (
            <button onClick={() => setAuth(null)} title="Sign out" style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.8, padding: "6px 13px", borderRadius: 6, cursor: "pointer", background: C.brand + "14", color: C.text, border: `1px solid ${C.border}` }}>
              {auth.type === "wallet" ? "◈ " : "✉ "}{auth.id}
            </button>
          ) : (
            <>
              <button onClick={() => setSigninOpen(!signinOpen)} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.8, padding: "6px 14px", borderRadius: 6, cursor: "pointer", background: C.brand, color: C.bg, border: "none", fontWeight: 700 }}>
                SIGN IN
              </button>
              {signinOpen && (
                <div style={{ position: "absolute", top: 38, right: 0, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, display: "flex", flexDirection: "column", gap: 6, zIndex: 20, width: 220 }}>
                  <button onClick={() => { setAuth({ type: "wallet", id: "0x4A2F…9C1E" }); setSigninOpen(false); }}
                    style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 0.6, padding: "9px 12px", borderRadius: 6, cursor: "pointer", background: C.brand + "1E", color: C.brand, border: `1px solid ${C.brand}55`, textAlign: "left", fontWeight: 700 }}>
                    ◈ CONNECT WALLET
                  </button>
                  <button onClick={() => { setAuth({ type: "email", id: "you@fund.xyz" }); setSigninOpen(false); }}
                    style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 0.6, padding: "9px 12px", borderRadius: 6, cursor: "pointer", background: "transparent", color: C.text, border: `1px solid ${C.border}`, textAlign: "left" }}>
                    ✉ CONTINUE WITH EMAIL
                  </button>
                  <span style={{ fontFamily: SANS, fontSize: 9.5, color: C.dim, padding: "0 2px" }}>Either works — wallet enables USDC payments, email enables card.</span>
                </div>
              )}
            </>
          )}
        </div>
      </header>

      {/* ── STATIC: description + stats bar (stat pages) */}
      {isStatPage && (
        <div style={{ padding: "16px 22px 0", display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: SANS, fontSize: 21, fontWeight: 700, color: C.text, margin: 0 }}>
              DeFi risk, yield, and <span style={{ color: C.brand }}>everything in between</span>.
            </h1>
            <p style={{ fontFamily: SANS, fontSize: 12.5, color: C.sub, margin: "4px 0 0", maxWidth: 760 }}>
              Everything your strategy should know before jumping into someone's next shiny thing. Live surveillance-grade scores and alerts — with a generous free tier for AI agents and humans alike.
            </p>
          </div>
          <StatStrip />
        </div>
      )}

      <main style={{ padding: "14px 22px 16px", flex: 1 }}>
        {view === "markets" && <Markets goLibrary={() => setView("library")} />}
        {view === "protocols" && <Protocols goLibrary={() => setView("library")} />}
        {view === "library" && <Library subs={subs} setSubs={setSubs} channels={channels} setChannels={setChannels} />}
        {view === "myalerts" && <MyAlerts subs={subs} setSubs={setSubs} channels={channels} setChannels={setChannels} goPricing={() => setView("pricing")} />}
        {view === "api" && <ApiPage />}
        {view === "pricing" && <Pricing goLibrary={() => setView("library")} />}
        {view === "team" && <Team />}
      </main>

      <Footer goView={setView} />
    </div>
  );
}
