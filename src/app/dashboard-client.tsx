"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Trade = {
  id: string;
  asset: string;
  type: "Long" | "Short";
  entry: number;
  exit: number;
  quantity: number;
  fees: number;
  pnl: number;
  date: string;
};

const money = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTradeId, setEditingTradeId] = useState<string | null>(null);
  const [asset, setAsset] = useState("");
  const [type, setType] = useState<"Long" | "Short">("Long");
  const [entry, setEntry] = useState("");
  const [exit, setExit] = useState("");
  const [quantity, setQuantity] = useState("");
  const [fees, setFees] = useState("0");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [searchAsset, setSearchAsset] = useState("");
const [filterType, setFilterType] = useState("All");
const [filterResult, setFilterResult] = useState("All");

  useEffect(() => {
  setDate(new Date().toISOString().slice(0, 10));

  async function loadTrades() {
    const { data, error } = await supabase
      .from("trades")
      .select(
        "id, asset, direction, entry_price, exit_price, quantity, fees, pnl, trade_date"
      )
      .order("trade_date", { ascending: false });

    if (error) {
      console.error("Erreur chargement trades:", error.message);
      return;
    }

    const formattedTrades: Trade[] = (data ?? []).map((trade) => ({
      id: trade.id,
      asset: trade.asset,
      type: trade.direction,
      entry: Number(trade.entry_price),
      exit: Number(trade.exit_price),
      quantity: Number(trade.quantity),
      fees: Number(trade.fees),
      pnl: Number(trade.pnl),
      date: trade.trade_date,
    }));

    setTrades(formattedTrades);
  }

  loadTrades();
}, []);

  const totalPnl = trades.reduce((sum, trade) => sum + trade.pnl, 0);
  const winners = trades.filter((trade) => trade.pnl > 0).length;
  const winRate = trades.length ? (winners / trades.length) * 100 : 0;
  const losers = trades.length - winners;
const filteredTrades = trades.filter((trade) => {
  const matchesAsset = trade.asset
    .toLowerCase()
    .includes(searchAsset.toLowerCase());

  const matchesType =
    filterType === "All" || trade.type === filterType;

  const matchesResult =
    filterResult === "All" ||
    (filterResult === "Winning" && trade.pnl > 0) ||
    (filterResult === "Losing" && trade.pnl < 0);

  return matchesAsset && matchesType && matchesResult;
});
  const menu = [
    "Dashboard",
    "Trade journal",
    "Calendar",
    "Statistics",
    "Plans & pricing",
  ];

  

async function addTrade(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setError("");

  const entryPrice = Number(entry);
  const exitPrice = Number(exit);
  const qty = Number(quantity);
  const feeAmount = Number(fees);

  if (
    !asset.trim() ||
    !entry ||
    !exit ||
    !quantity ||
    entryPrice <= 0 ||
    exitPrice <= 0 ||
    qty <= 0 ||
    feeAmount < 0 ||
    !Number.isFinite(entryPrice) ||
    !Number.isFinite(exitPrice) ||
    !Number.isFinite(qty) ||
    !Number.isFinite(feeAmount)
  ) {
    setError("Please enter valid trade details.");
    return;
  }

  const gross =
    type === "Long"
      ? (exitPrice - entryPrice) * qty
      : (entryPrice - exitPrice) * qty;

  const tradeValues = {
    asset: asset.trim().toUpperCase(),
    direction: type,
    entry_price: entryPrice,
    exit_price: exitPrice,
    quantity: qty,
    fees: feeAmount,
    pnl: gross - feeAmount,
    trade_date: date,
  };

  const result = editingTradeId
    ? await supabase
        .from("trades")
        .update(tradeValues)
        .eq("id", editingTradeId)
        .select(
          "id, asset, direction, entry_price, exit_price, quantity, fees, pnl, trade_date"
        )
        .single()
    : await supabase
        .from("trades")
        .insert(tradeValues)
        .select(
          "id, asset, direction, entry_price, exit_price, quantity, fees, pnl, trade_date"
        )
        .single();

  const { data, error } = result;

  if (error) {
    setError(error.message);
    return;
  }

  const savedTrade: Trade = {
    id: data.id,
    asset: data.asset,
    type: data.direction,
    entry: Number(data.entry_price),
    exit: Number(data.exit_price),
    quantity: Number(data.quantity),
    fees: Number(data.fees),
    pnl: Number(data.pnl),
    date: data.trade_date,
  };

  if (editingTradeId) {
    setTrades((previous) =>
      previous.map((trade) =>
        trade.id === savedTrade.id ? savedTrade : trade
      )
    );
  } else {
    setTrades((previous) => [savedTrade, ...previous]);
  }

  setEditingTradeId(null);
  setAsset("");
  setEntry("");
  setExit("");
  setQuantity("");
  setFees("0");
  setDate(new Date().toISOString().slice(0, 10));
  setError("");
  setShowForm(false);
  setActive("Trade journal");
}


async function deleteTrade(id: string) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this trade?"
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("trades")
    .delete()
    .eq("id", id);

  if (error) {
    setError(error.message);
    return;
  }

  setTrades((previous) =>
    previous.filter((trade) => trade.id !== id)
  );
}
function editTrade(trade: Trade) {
  setEditingTradeId(trade.id);
  setAsset(trade.asset);
  setType(trade.type);
  setEntry(String(trade.entry));
  setExit(String(trade.exit));
  setQuantity(String(trade.quantity));
  setFees(String(trade.fees));
  setDate(trade.date);
  setError("");
  setShowForm(true);
}

  return (
    <main className="min-h-screen bg-[#080d16] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 border-r border-white/10 bg-[#0c1421] p-6 md:block">
          <div className="mb-12 text-2xl font-bold">
            Trade<span className="text-emerald-400">Book.</span>
          </div>

          <p className="mb-4 text-xs uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {menu.map((item) => (
              <button
                key={item}
                onClick={() => setActive(item)}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
                  active === item
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="mt-16 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4">
            <p className="text-sm font-semibold">Improve every day.</p>
            <p className="mt-2 text-xs text-slate-400">
              Track your trades. Understand your edge.
            </p>
          </div>
        </aside>

        <section className="min-w-0 flex-1 p-5 md:p-10">
          <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400">Welcome back</p>
              <h1 className="mt-1 text-3xl font-bold">{active}</h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full border border-white/10 px-4 py-2 text-xs text-slate-300">
                EUR €
              </span>
              <a
  href="/profile"
  className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/10"
>
  Mon profil
</a>
              <button
  onClick={async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    window.location.href = "/login";
  }}
  className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/10"
>
  Log out
</button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/15 font-bold text-emerald-300">
                T
              </div>
            </div>
          </header>

    <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Net profit",
                value: money(totalPnl),
                note: "All recorded trades",
                color: totalPnl >= 0 ? "text-emerald-400" : "text-rose-400",
              },
              {
                label: "Win rate",
                value: `${winRate.toFixed(1)}%`,
                note: "Winning trades",
                color: "text-white",
              },
              {
                label: "Total trades",
                value: String(trades.length),
                note: "Recorded trades",
                color: "text-white",
              },
              {
                label: "Winning trades",
                value: String(winners),
                note: `${losers} losing trades`,
                color: "text-white",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-[#111c2c] p-5"
              >
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className={`mt-4 text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
                <p className="mt-2 text-xs text-slate-500">{stat.note}</p>
              </div>
            ))}
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Trading activity</h2>
              <p className="mt-1 text-sm text-slate-400">
                Manage and analyze your trades
              </p>
            </div>

            <button
              onClick={() => {
                setError("");
                setShowForm(true);
              }}
              className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-[#07120f] transition hover:bg-emerald-300"
            >
              + Add a trade
            </button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111c2c] p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Trade journal</h2>
              <p className="mt-1 text-sm text-slate-400">
                {trades.length} recorded trades
              </p>
            </div>

            
<div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
  <input
    type="text"
    placeholder="Search asset..."
    value={searchAsset}
    onChange={(e) => setSearchAsset(e.target.value)}
    className="rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-white outline-none"
  />

  <select
    value={filterType}
    onChange={(e) => setFilterType(e.target.value)}
    className="rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-white"
  >
    <option value="All">All positions</option>
    <option value="Long">Long</option>
    <option value="Short">Short</option>
  </select>

  <select
    value={filterResult}
    onChange={(e) => setFilterResult(e.target.value)}
    className="rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-white"
  >
    <option value="All">All results</option>
    <option value="Winning">Winning trades</option>
    <option value="Losing">Losing trades</option>
  </select>
</div>

{trades.length === 0 ? (
  <p className="py-12 text-center text-slate-400">
    No trades yet. Add your first trade!
  </p>
) : filteredTrades.length === 0 ? (
  <p className="py-12 text-center text-slate-400">
    No trades match your filters.
  </p>
) : (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="text-xs text-slate-500">
        <tr className="border-b border-white/10">
          <th className="pb-4 pr-4">Date</th>
          <th className="pb-4 pr-4">Asset</th>
          <th className="pb-4 pr-4">Type</th>
          <th className="pb-4 pr-4">Entry</th>
          <th className="pb-4 pr-4">Exit</th>
          <th className="pb-4 text-right">Net P&amp;L</th>
          <th className="pb-4 pl-4 text-right">Action</th>
        </tr>
      </thead>
      <tbody>
        {filteredTrades.map((trade) => (
          <tr key={trade.id} className="border-b border-white/5">
            <td className="py-5 pr-4 text-slate-400">{trade.date}</td>
            <td className="py-5 pr-4 font-semibold">{trade.asset}</td>
            <td className="py-5 pr-4 text-slate-400">{trade.type}</td>
            <td className="py-5 pr-4 text-slate-400">{trade.entry}</td>
            <td className="py-5 pr-4 text-slate-400">{trade.exit}</td>
            <td className={`py-5 text-right font-semibold ${trade.pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {money(trade.pnl)}
            </td>
            <td className="py-5 pl-4 text-right">
              <button
                onClick={() => editTrade(trade)}
                className="mr-3 text-emerald-400 hover:text-emerald-300"
              >
                Edit
              </button>
              <button
                onClick={() => deleteTrade(trade.id)}
                className="text-rose-400 hover:text-rose-300"
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
          </div>

          <footer className="mt-10 text-center text-xs text-slate-600">
            TradeBook · Track. Analyze. Improve.
          </footer>
        </section>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl border border-white/10 bg-[#111c2c] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
  {editingTradeId ? "Edit trade" : "Add a trade"}
</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Enter your trading details
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg px-3 py-2 text-slate-400 hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={addTrade} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Asset
                </label>
                <input
                  required
                  value={asset}
                  onChange={(e) => setAsset(e.target.value)}
                  placeholder="e.g. BTCUSDT"
                  className="w-full rounded-xl border border-white/10 bg-[#080d16] p-3 text-white outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Position type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as "Long" | "Short")}
                  className="w-full rounded-xl border border-white/10 bg-[#080d16] p-3 text-white outline-none focus:border-emerald-400"
                >
                  <option value="Long">Long</option>
                  <option value="Short">Short</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Entry price
                  </label>
                  <input
                    required
                    type="number"
                    min="0.00000001"
                    step="any"
                    value={entry}
                    onChange={(e) => setEntry(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-white/10 bg-[#080d16] p-3 text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Exit price
                  </label>
                  <input
                    required
                    type="number"
                    min="0.00000001"
                    step="any"
                    value={exit}
                    onChange={(e) => setExit(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-white/10 bg-[#080d16] p-3 text-white outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min="0.00000001"
                    step="any"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-white/10 bg-[#080d16] p-3 text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Fees (€)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={fees}
                    onChange={(e) => setFees(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-white/10 bg-[#080d16] p-3 text-white outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Trade date
                </label>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080d16] p-3 text-white outline-none focus:border-emerald-400"
                />
              </div>

              {entry && exit && quantity && (
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
                  <p className="text-xs text-slate-400">Estimated net P&L</p>
                  <p className="mt-1 text-xl font-bold text-emerald-400">
                    {money(
                      (type === "Long"
                        ? (Number(exit) - Number(entry))
                        : (Number(entry) - Number(exit))) *
                        Number(quantity) -
                        Number(fees || 0)
                    )}
                  </p>
                </div>
              )}

              {error && (
                <p className="text-sm text-rose-400">{error}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-[#07120f] hover:bg-emerald-300"
                >
                  Save trade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
