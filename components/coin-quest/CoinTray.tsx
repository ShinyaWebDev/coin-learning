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
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Available coins to pick */}
      <div
        style={{
          background: "#f1f5f9",
          borderRadius: 16,
          padding: "12px 16px",
          border: "2px solid #e2e8f0",
        }}
      >
        <p
          style={{
            fontSize: 13,
            color: "#64748b",
            marginBottom: 10,
            fontWeight: 600,
          }}
        >
          TAP A COIN OR NOTE TO ADD IT ↓
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            justifyContent: "center",
          }}
        >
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
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: "12px 16px",
          border: "2px dashed #94a3b8",
          minHeight: 90,
        }}
      >
        <p
          style={{
            fontSize: 13,
            color: "#64748b",
            marginBottom: 10,
            fontWeight: 600,
          }}
        >
          YOUR SELECTION — TAP TO REMOVE
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            justifyContent: "center",
          }}
        >
          {selectedCoins.length === 0 ? (
            <span style={{ color: "#cbd5e1", fontSize: 14 }}>
              Nothing added yet…
            </span>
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
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#f8fafc",
          borderRadius: 12,
          padding: "10px 16px",
          border: "2px solid #e2e8f0",
        }}
      >
        <span style={{ fontWeight: 600, color: "#64748b", fontSize: 15 }}>
          Running total:
        </span>
        <div
          ref={totalRef}
          role="status"
          aria-live="polite"
          aria-label={`Running total: ${formatCents(runningTotal)}`}
          style={{ fontWeight: 800, fontSize: 22, color: "#1e293b" }}
        >
          {formatCents(runningTotal)}
        </div>
        {/* <span style={{ fontWeight: 600, color: '#64748b', fontSize: 15 }}>
          Target: {formatCents(targetCents)}
        </span> */}
      </div>
    </div>
  );
}
