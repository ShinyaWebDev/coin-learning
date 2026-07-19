"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import CoinPiece from "./CoinPiece";
import { DENOMS, formatCents } from "./constants";
import type { Denomination, CoinInstance } from "./types";

interface Props {
  availableDenoms: Denomination[];
  selectedCoins: CoinInstance[];
  onAdd: (denom: Denomination) => void;
  onRemove: (id: string) => void;
  runningTotal: number;
  targetCents: number;
}

export default function CoinTray({
  availableDenoms,
  selectedCoins,
  onAdd,
  onRemove,
  runningTotal,
  targetCents,
}: Props) {
  const totalRef = useRef<HTMLDivElement>(null);
  const prevTotal = useRef(runningTotal);

  useEffect(() => {
    if (!totalRef.current || prevTotal.current === runningTotal) return;
    gsap.fromTo(
      totalRef.current,
      {
        scale: 1.3,
        color: runningTotal === targetCents ? "#16a34a" : "#2563eb",
      },
      {
        scale: 1,
        color: "#1e293b",
        duration: 0.4,
        ease: "elastic.out(1, 0.5)",
      },
    );
    prevTotal.current = runningTotal;
  }, [runningTotal, targetCents]);

  const denomsToShow = DENOMS.filter((d) =>
    availableDenoms.includes(d.valueCents as Denomination),
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Available coins to pick */}
      <div className="rounded-2xl border-2 border-slate-200 bg-slate-100 px-4 py-3">
        <p className="mb-2.5 text-[13px] font-semibold text-slate-500">
          TAP A COIN OR NOTE TO ADD IT ↓
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {denomsToShow.map((d) => (
            <CoinPiece
              key={d.valueCents}
              denom={d.valueCents as Denomination}
              size="md"
              animate={false}
              onClick={() => onAdd(d.valueCents as Denomination)}
            />
          ))}
        </div>
      </div>

      {/* Selected coins tray */}
      <div className="min-h-22.5 rounded-2xl border-2 border-dashed border-slate-400 bg-white px-4 py-3">
        <p className="mb-2.5 text-[13px] font-semibold text-slate-500">
          YOUR SELECTION — TAP TO REMOVE
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {selectedCoins.length === 0 ? (
            <span className="text-sm text-slate-300">Nothing added yet…</span>
          ) : (
            selectedCoins.map((coin) => (
              <CoinPiece
                key={coin.id}
                denom={coin.denom}
                size="sm"
                removable
                animate
                onRemove={() => onRemove(coin.id)}
              />
            ))
          )}
        </div>
      </div>
      {/* Running total */}
      <div className="flex items-center justify-between rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-2.5">
        <span className="text-[15px] font-semibold text-slate-500">
          Running total:
        </span>
        <div
          ref={totalRef}
          role="status"
          aria-live="polite"
          aria-label={`Running total: ${formatCents(runningTotal)}`}
          className="text-[22px] font-extrabold text-slate-800"
        >
          {formatCents(runningTotal)}
        </div>
      </div>
    </div>
  );
}
