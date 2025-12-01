import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function LotSizeCalculator() {
  const [equity, setEquity] = useState(5670);
  const [riskPct, setRiskPct] = useState(1);
  const [pips, setPips] = useState(2.5);
  const [pair, setPair] = useState("GBPUSD");
  const [useCustom, setUseCustom] = useState(false);
  const [pipMode, setPipMode] = useState("value"); // "value" | "size"
  const [customPipValue, setCustomPipValue] = useState(10);
  const [tickSize, setTickSize] = useState(1); // for indices

  const defaultPipValues = {
    GBPUSD: 10,
    EURUSD: 10,
    USDJPY: 9.13,
    XAUUSD: 1,
    US100: 1, // default placeholder
    US30: 1,
    GER40: 1,
    US500: 1,
    DE40: 1,
    JP225: 1,
  };

  const indexPairs = ["US100", "US30", "US500", "DE40", "JP225"];

  // Auto-update pip value when tick size changes for indices
  useEffect(() => {
    if (indexPairs.includes(pair)) {
      setCustomPipValue(1 / tickSize); // assume tick value = 1, pipValue = 1/tickSize
    }
  }, [tickSize, pair]);

  // compute pip value
  let computedPipValue = useCustom ? Number(customPipValue) : (defaultPipValues[pair] ?? 0);

  // If pip mode is pip size, convert to USD per pip
  if (pipMode === "size") {
    computedPipValue = Number(customPipValue) * 100000;
  }

  const pipValue = computedPipValue;

  function calc() {
    const eq = Number(equity);
    const r = Number(riskPct) / 100;
    const pipDist = Number(pips);

    if (!eq || !pipDist || pipDist <= 0) return null;
    if (!pipValue || pipValue <= 0) return null;

    const riskAmount = eq * r;
    const dollarPerPip = riskAmount / pipDist;
    const lotSize = dollarPerPip / pipValue;

    return {
      riskAmount,
      dollarPerPip,
      lotSize,
      rounded: (Math.round(lotSize * 100) / 100).toFixed(2),
    };
  }

  const result = calc();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-black p-6 flex justify-center items-start">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-xl bg-blue-950/50 backdrop-blur-xl border border-blue-700/40 shadow-2xl shadow-blue-900/40 rounded-2xl p-6"
      >
        <h1 className="text-3xl font-bold text-blue-200 drop-shadow mb-6 text-center">
          AI Lot Size Calculator
        </h1>

        <div className="grid gap-4">
          <label className="flex flex-col text-blue-200">Equity (USD)
            <input type="number" value={equity} onChange={(e) => setEquity(e.target.value)} className="mt-1 p-2 bg-blue-950/60 border border-blue-700 rounded-lg text-blue-100" />
          </label>

          <label className="flex flex-col text-blue-200">Risk (%)
            <input type="number" value={riskPct} onChange={(e) => setRiskPct(e.target.value)} className="mt-1 p-2 bg-blue-950/60 border border-blue-700 rounded-lg text-blue-100" />
          </label>

          <label className="flex flex-col text-blue-200">Stop-loss (pips)
            <input type="number" value={pips} onChange={(e) => setPips(e.target.value)} className="mt-1 p-2 bg-blue-950/60 border border-blue-700 rounded-lg text-blue-100" />
          </label>

          <label className="flex flex-col text-blue-200">Pair / Instrument
            <select value={pair} onChange={(e) => setPair(e.target.value)} className="mt-1 p-2 bg-blue-950/60 border border-blue-700 rounded-lg text-blue-100">
              <option value="GBPUSD">GBPUSD</option>
              <option value="EURUSD">EURUSD</option>
              <option value="USDJPY">USDJPY</option>
              <option value="XAUUSD">XAUUSD (Gold)</option>
              <option value="US100">US100 (index)</option>
              <option value="US30">US30 (index)</option>
              <option value="US500">US500 (index)</option>
              <option value="DE40">DE40 (index)</option>
              <option value="JP225">JP225 (index)</option>
            </select>
          </label>

          {indexPairs.includes(pair) && (
            <label className="flex flex-col text-blue-200">Index Tick Size (from broker)
              <input type="number" step="0.01" value={tickSize} onChange={(e) => setTickSize(e.target.value)} className="mt-1 p-2 bg-blue-950/60 border border-blue-700 rounded-lg text-blue-100" />
            </label>
          )}

          <label className="flex flex-col text-blue-200">Pip Input Type
            <select value={pipMode} onChange={(e) => setPipMode(e.target.value)} className="mt-1 p-2 bg-blue-950/60 border border-blue-700 rounded-lg text-blue-100">
              <option value="value">USD per pip</option>
              <option value="size">Pip size (0.0001 etc.)</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-blue-200 mt-2">
            <input type="checkbox" checked={useCustom} onChange={(e) => setUseCustom(e.target.checked)} /> Use custom pip value
          </label>

          {useCustom && (
            <label className="flex flex-col text-blue-200">Custom value ({pipMode === "value" ? "USD per pip" : "pip size"})
              <input type="number" step="0.0001" value={customPipValue} onChange={(e) => setCustomPipValue(e.target.value)} className="mt-1 p-2 bg-blue-950/60 border border-blue-700 rounded-lg text-blue-100" />
            </label>
          )}

          <div className="mt-6 p-4 bg-blue-900/40 border border-blue-700 rounded-xl text-blue-100">
            <h2 className="text-xl font-semibold text-blue-200 mb-3">Results</h2>
            {!result && <p className="text-blue-300">Enter values to see results.</p>}
            {result && (
              <div className="space-y-2 text-blue-200">
                <div className="flex justify-between"><span>Risk amount:</span> <span>${result.riskAmount.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Dollar per pip:</span> <span>${result.dollarPerPip.toFixed(4)}</span></div>
                <div className="flex justify-between"><span>Pip value used:</span> <span>${pipValue.toFixed(6)}</span></div>
                <div className="flex justify-between"><span>Exact lot size:</span> <span>{result.lotSize.toFixed(6)}</span></div>
                <div className="flex justify-between font-bold text-blue-100"><span>Suggested:</span> <span>{result.rounded}</span></div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
