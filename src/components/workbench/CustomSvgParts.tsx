"use client";

import React, { useState } from "react";
import type { SimSnapshot } from "@/lib/simulator/cpp-interpreter";

export interface CustomSvgPartProps {
  kind: string;
  attrs?: Record<string, string | number | boolean>;
  snapshot?: SimSnapshot;
  width?: number;
  height?: number;
  interactive?: boolean;
}

function BreadboardSvg({
  full = false,
  interactive = true,
}: {
  full?: boolean;
  interactive?: boolean;
}) {
  const width = full ? 560 : 320;
  const height = 190;
  const cols = full ? 29 : 15;
  const [selectedStrip, setSelectedStrip] = useState<string | null>(null);

  const handleSelect = (stripId: string, e: React.MouseEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    setSelectedStrip((prev) => (prev === stripId ? null : stripId));
  };

  const topRows = [52, 58.5, 65, 71.5, 78];
  const botRows = [108, 114.5, 121, 127.5, 134];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="select-none overflow-visible"
    >
      {/* Main white ABS body */}
      <rect
        x={1}
        y={1}
        width={width - 2}
        height={height - 2}
        rx={8}
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth={1.5}
      />

      {/* Top power rails */}
      <line x1={16} y1={10} x2={width - 16} y2={10} stroke="#ef4444" strokeWidth={1.5} />
      <line x1={16} y1={30} x2={width - 16} y2={30} stroke="#3b82f6" strokeWidth={1.5} />
      <text x={7} y={17} fontSize={9} fontWeight="bold" fill="#ef4444">+</text>
      <text x={8} y={29} fontSize={9} fontWeight="bold" fill="#3b82f6">-</text>

      {/* Bottom power rails */}
      <line x1={16} y1={158} x2={width - 16} y2={158} stroke="#ef4444" strokeWidth={1.5} />
      <line x1={16} y1={178} x2={width - 16} y2={178} stroke="#3b82f6" strokeWidth={1.5} />
      <text x={7} y={165} fontSize={9} fontWeight="bold" fill="#ef4444">+</text>
      <text x={8} y={177} fontSize={9} fontWeight="bold" fill="#3b82f6">-</text>

      {/* Highlighted horizontal rails */}
      {selectedStrip === "tp+" && (
        <rect x={16} y={10.5} width={width - 32} height={7} rx={3} fill="rgba(239,68,68,0.28)" />
      )}
      {selectedStrip === "tp-" && (
        <rect x={16} y={22.5} width={width - 32} height={7} rx={3} fill="rgba(59,130,246,0.28)" />
      )}
      {selectedStrip === "bp+" && (
        <rect x={16} y={158.5} width={width - 32} height={7} rx={3} fill="rgba(239,68,68,0.28)" />
      )}
      {selectedStrip === "bp-" && (
        <rect x={16} y={170.5} width={width - 32} height={7} rx={3} fill="rgba(59,130,246,0.28)" />
      )}

      {/* Rail holes */}
      {Array.from({ length: cols }, (_, c) => {
        const x = 30 + c * 18;
        return (
          <g key={`rail-${c}`}>
            {[
              { id: "tp+", y: 14 },
              { id: "tp-", y: 26 },
              { id: "bp+", y: 162 },
              { id: "bp-", y: 174 },
            ].map((r) => (
              <circle
                key={r.id}
                cx={x}
                cy={r.y}
                r={2.3}
                fill={selectedStrip === r.id ? "#10b981" : "#334155"}
                className={interactive ? "cursor-pointer" : undefined}
                onClick={(e) => handleSelect(r.id, e)}
              />
            ))}
          </g>
        );
      })}

      {/* Center ravine */}
      <rect x={12} y={89} width={width - 24} height={10} rx={2} fill="#e2e8f0" />

      {/* Terminal strips (5-hole vertical columns) */}
      {Array.from({ length: cols }, (_, c) => {
        const x = 30 + c * 18;
        const colNum = c + 1;
        const topId = `${colNum}t`;
        const botId = `${colNum}b`;
        const isTopSelected = selectedStrip === topId;
        const isBotSelected = selectedStrip === botId;

        return (
          <g key={`col-${colNum}`}>
            {(colNum === 1 || colNum % 5 === 0) && (
              <text
                x={x}
                y={45}
                textAnchor="middle"
                fontSize={7.5}
                fill="#64748b"
                fontFamily="monospace"
              >
                {colNum}
              </text>
            )}
            {isTopSelected && (
              <rect
                x={x - 5}
                y={48}
                width={10}
                height={34}
                rx={3}
                fill="rgba(16,185,129,0.28)"
                stroke="#10b981"
                strokeWidth={1}
              />
            )}
            {isBotSelected && (
              <rect
                x={x - 5}
                y={104}
                width={10}
                height={34}
                rx={3}
                fill="rgba(16,185,129,0.28)"
                stroke="#10b981"
                strokeWidth={1}
              />
            )}
            {topRows.map((y, rIdx) => (
              <circle
                key={`t-${rIdx}`}
                cx={x}
                cy={y}
                r={2.2}
                fill={isTopSelected ? "#059669" : "#334155"}
                className={interactive ? "cursor-pointer" : undefined}
                onClick={(e) => handleSelect(topId, e)}
              />
            ))}
            {botRows.map((y, rIdx) => (
              <circle
                key={`b-${rIdx}`}
                cx={x}
                cy={y}
                r={2.2}
                fill={isBotSelected ? "#059669" : "#334155"}
                className={interactive ? "cursor-pointer" : undefined}
                onClick={(e) => handleSelect(botId, e)}
              />
            ))}
          </g>
        );
      })}

      {/* Row labels */}
      {["a", "b", "c", "d", "e"].map((lbl, idx) => (
        <text key={lbl} x={14} y={topRows[idx] + 2.5} fontSize={7} fill="#64748b" fontFamily="monospace">
          {lbl}
        </text>
      ))}
      {["f", "g", "h", "i", "j"].map((lbl, idx) => (
        <text key={lbl} x={14} y={botRows[idx] + 2.5} fontSize={7} fill="#64748b" fontFamily="monospace">
          {lbl}
        </text>
      ))}

      {/* Active strip badge */}
      {selectedStrip && (
        <g transform={`translate(${width / 2 - 48}, 86)`}>
          <rect x={0} y={0} width={96} height={16} rx={4} fill="#0f172a" />
          <text x={48} y={11} textAnchor="middle" fontSize={8.5} fill="#34d399" fontFamily="monospace">
            {selectedStrip.includes("+") || selectedStrip.includes("-")
              ? `Rail ${selectedStrip}`
              : `Strip ${selectedStrip} (5 pts)`}
          </text>
        </g>
      )}
    </svg>
  );
}

export function CustomSvgParts({
  kind,
  attrs,
  snapshot,
  interactive = true,
}: CustomSvgPartProps) {
  switch (kind) {
    case "breadboard-half":
      return <BreadboardSvg full={false} interactive={interactive} />;

    case "breadboard-full":
      return <BreadboardSvg full={true} interactive={interactive} />;

    case "power-rail":
      return (
        <svg width={90} height={70} viewBox="0 0 90 70" className="select-none">
          <rect x={2} y={2} width={86} height={66} rx={6} fill="#1e293b" stroke="#475569" strokeWidth={1.5} />
          <rect x={8} y={8} width={22} height={18} rx={2} fill="#0f172a" stroke="#64748b" />
          <rect x={36} y={10} width={20} height={14} rx={2} fill="#334155" />
          <circle cx={72} cy={17} r={4} fill="#10b981" />
          <text x={45} y={40} textAnchor="middle" fontSize={9} fontWeight="bold" fill="#e2e8f0">
            MB102 PSU
          </text>
          <text x={18} y={53} textAnchor="middle" fontSize={8} fill="#f87171" fontFamily="monospace">5V</text>
          <text x={45} y={53} textAnchor="middle" fontSize={8} fill="#fbbf24" fontFamily="monospace">3.3V</text>
          <text x={72} y={53} textAnchor="middle" fontSize={8} fill="#94a3b8" fontFamily="monospace">GND</text>
          <circle cx={18} cy={58} r={3} fill="#ef4444" />
          <circle cx={45} cy={58} r={3} fill="#f59e0b" />
          <circle cx={72} cy={58} r={3} fill="#64748b" />
        </svg>
      );

    case "capacitor": {
      const label = String(attrs?.value ?? "100uF");
      return (
        <svg width={40} height={55} viewBox="0 0 40 55" className="select-none">
          <line x1={12} y1={36} x2={12} y2={50} stroke="#cbd5e1" strokeWidth={2.5} />
          <line x1={28} y1={36} x2={28} y2={50} stroke="#cbd5e1" strokeWidth={2.5} />
          <rect x={6} y={6} width={28} height={32} rx={6} fill="#1e3a8a" stroke="#60a5fa" strokeWidth={1.2} />
          <rect x={25} y={6} width={6} height={32} rx={2} fill="#cbd5e1" />
          <text x={16} y={24} textAnchor="middle" fontSize={7.5} fill="#ffffff" fontWeight="bold">
            {label}
          </text>
          <text x={12} y={47} textAnchor="middle" fontSize={7} fill="#ef4444" fontWeight="bold">+</text>
          <text x={28} y={47} textAnchor="middle" fontSize={7} fill="#94a3b8" fontWeight="bold">-</text>
        </svg>
      );
    }

    case "diode":
      return (
        <svg width={60} height={24} viewBox="0 0 60 24" className="select-none">
          <line x1={4} y1={12} x2={16} y2={12} stroke="#cbd5e1" strokeWidth={2.5} />
          <line x1={44} y1={12} x2={56} y2={12} stroke="#cbd5e1" strokeWidth={2.5} />
          <rect x={16} y={5} width={28} height={14} rx={3} fill="#1e293b" stroke="#475569" />
          <rect x={38} y={5} width={4} height={14} fill="#e2e8f0" />
          <text x={4} y={8} fontSize={7} fill="#94a3b8" fontFamily="monospace">A</text>
          <text x={52} y={8} fontSize={7} fill="#94a3b8" fontFamily="monospace">K</text>
        </svg>
      );

    case "soil-moisture":
      return (
        <svg width={80} height={110} viewBox="0 0 80 110" className="select-none">
          {/* Header PCB */}
          <rect x={6} y={4} width={68} height={34} rx={4} fill="#0f766e" stroke="#14b8a6" strokeWidth={1.2} />
          <text x={15} y={18} textAnchor="middle" fontSize={7} fill="#fecaca">VCC</text>
          <text x={32} y={18} textAnchor="middle" fontSize={7} fill="#cbd5e1">GND</text>
          <text x={49} y={18} textAnchor="middle" fontSize={7} fill="#fde68a">DO</text>
          <text x={66} y={18} textAnchor="middle" fontSize={7} fill="#a7f3d0">AO</text>
          <circle cx={15} cy={8} r={2.5} fill="#ef4444" />
          <circle cx={32} cy={8} r={2.5} fill="#64748b" />
          <circle cx={49} cy={8} r={2.5} fill="#f59e0b" />
          <circle cx={66} cy={8} r={2.5} fill="#10b981" />
          <text x={40} y={32} textAnchor="middle" fontSize={8} fontWeight="bold" fill="#f8fafc">
            SOIL PROBE
          </text>
          {/* Prongs */}
          <path d="M 18 38 L 18 98 Q 25 106 32 98 L 32 48 L 48 48 L 48 98 Q 55 106 62 98 L 62 38 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth={1.5} />
          <rect x={21} y={52} width={8} height={42} rx={2} fill="#eab308" />
          <rect x={51} y={52} width={8} height={42} rx={2} fill="#eab308" />
        </svg>
      );

    case "l298n-driver":
      return (
        <svg width={130} height={110} viewBox="0 0 130 110" className="select-none">
          <rect x={2} y={2} width={126} height={106} rx={6} fill="#991b1b" stroke="#ef4444" strokeWidth={1.5} />
          {/* Heatsink */}
          <rect x={38} y={10} width={54} height={42} rx={3} fill="#1e293b" stroke="#64748b" />
          {[46, 56, 66, 76, 84].map((x) => (
            <line key={x} x1={x} y1={12} x2={x} y2={50} stroke="#475569" strokeWidth={2} />
          ))}
          <text x={65} y={66} textAnchor="middle" fontSize={9} fontWeight="bold" fill="#fef2f2">
            L298N H-BRIDGE
          </text>
          {/* Motor terminals */}
          <rect x={2} y={18} width={16} height={34} rx={2} fill="#15803d" />
          <circle cx={6} cy={25} r={2.5} fill="#cbd5e1" />
          <circle cx={6} cy={45} r={2.5} fill="#cbd5e1" />
          <rect x={112} y={18} width={16} height={34} rx={2} fill="#15803d" />
          <circle cx={124} cy={25} r={2.5} fill="#cbd5e1" />
          <circle cx={124} cy={45} r={2.5} fill="#cbd5e1" />
          {/* Bottom control & power pins */}
          {[
            { name: "ENA", x: 18 },
            { name: "IN1", x: 32 },
            { name: "IN2", x: 46 },
            { name: "IN3", x: 60 },
            { name: "IN4", x: 74 },
            { name: "ENB", x: 88 },
            { name: "12V", x: 104 },
            { name: "GND", x: 118 },
          ].map((p) => (
            <g key={p.name}>
              <text x={p.x} y={95} textAnchor="middle" fontSize={6.2} fill="#fecaca" fontFamily="monospace">
                {p.name}
              </text>
              <circle cx={p.x} cy={104} r={2.5} fill="#fbbf24" />
            </g>
          ))}
        </svg>
      );

    case "dc-motor": {
      const speed = snapshot?.motorSpeeds?.left ?? 0;
      const spinning = speed !== 0;
      const duration = spinning
        ? `${Math.max(0.18, 1.4 - Math.min(1.2, Math.abs(speed) / 255)).toFixed(2)}s`
        : "0s";
      return (
        <svg width={90} height={60} viewBox="0 0 90 60" className="select-none">
          <line x1={8} y1={22} x2={22} y2={22} stroke="#ef4444" strokeWidth={3} />
          <line x1={8} y1={38} x2={22} y2={38} stroke="#334155" strokeWidth={3} />
          <rect x={22} y={10} width={44} height={40} rx={8} fill="#64748b" stroke="#94a3b8" strokeWidth={1.5} />
          <rect x={66} y={24} width={10} height={12} fill="#cbd5e1" />
          {/* Spinning rotor hub */}
          <g
            style={{
              transformOrigin: "78px 30px",
              animation: spinning ? `spin ${duration} linear infinite` : undefined,
              animationDirection: speed < 0 ? "reverse" : "normal",
            }}
          >
            <circle cx={78} cy={30} r={9} fill="#f59e0b" stroke="#78350f" strokeWidth={1.5} />
            <line x1={78} y1={21} x2={78} y2={39} stroke="#0f172a" strokeWidth={2} />
            <line x1={69} y1={30} x2={87} y2={30} stroke="#0f172a" strokeWidth={2} />
          </g>
          <text x={44} y={33} textAnchor="middle" fontSize={8.5} fontWeight="bold" fill="#f8fafc">
            DC MOTOR
          </text>
        </svg>
      );
    }

    case "relay-module":
      return (
        <svg width={100} height={75} viewBox="0 0 100 75" className="select-none">
          <rect x={2} y={2} width={96} height={71} rx={6} fill="#065f46" stroke="#10b981" strokeWidth={1.5} />
          {/* Blue relay cube */}
          <rect x={14} y={10} width={48} height={38} rx={4} fill="#0284c7" stroke="#38bdf8" strokeWidth={1.2} />
          <text x={38} y={32} textAnchor="middle" fontSize={8.5} fontWeight="bold" fill="#ffffff">
            5V RELAY
          </text>
          {/* Terminal block */}
          <rect x={76} y={10} width={20} height={54} rx={2} fill="#166534" stroke="#22c55e" />
          {[
            { name: "COM", y: 18 },
            { name: "NO", y: 38 },
            { name: "NC", y: 58 },
          ].map((t) => (
            <g key={t.name}>
              <text x={82} y={t.y + 3} textAnchor="end" fontSize={6.5} fill="#dcfce7" fontFamily="monospace">
                {t.name}
              </text>
              <circle cx={94} cy={t.y} r={2.5} fill="#cbd5e1" />
            </g>
          ))}
          {/* Control pins */}
          {[
            { name: "VCC", x: 15 },
            { name: "GND", x: 35 },
            { name: "IN", x: 55 },
          ].map((p) => (
            <g key={p.name}>
              <text x={p.x} y={62} textAnchor="middle" fontSize={7} fill="#d1fae5" fontFamily="monospace">
                {p.name}
              </text>
              <circle cx={p.x} cy={70} r={2.5} fill="#fbbf24" />
            </g>
          ))}
        </svg>
      );

    case "logic-and":
    case "logic-or":
    case "logic-not":
    case "logic-xor": {
      const isNot = kind === "logic-not";
      const w = isNot ? 75 : 80;
      const label =
        kind === "logic-and"
          ? "AND"
          : kind === "logic-or"
            ? "OR"
            : kind === "logic-not"
              ? "NOT"
              : "XOR";
      return (
        <svg width={w} height={50} viewBox={`0 0 ${w} 50`} className="select-none">
          <rect x={12} y={4} width={w - 24} height={42} rx={6} fill="#1e293b" stroke="#38bdf8" strokeWidth={1.5} />
          {isNot ? (
            <>
              <line x1={4} y1={25} x2={12} y2={25} stroke="#94a3b8" strokeWidth={2} />
              <line x1={w - 12} y1={25} x2={w - 4} y2={25} stroke="#94a3b8" strokeWidth={2} />
              <text x={15} y={28} fontSize={7.5} fill="#cbd5e1" fontFamily="monospace">A</text>
            </>
          ) : (
            <>
              <line x1={4} y1={15} x2={12} y2={15} stroke="#94a3b8" strokeWidth={2} />
              <line x1={4} y1={35} x2={12} y2={35} stroke="#94a3b8" strokeWidth={2} />
              <line x1={w - 12} y1={25} x2={w - 4} y2={25} stroke="#94a3b8" strokeWidth={2} />
              <text x={15} y={18} fontSize={7.5} fill="#cbd5e1" fontFamily="monospace">A</text>
              <text x={15} y={38} fontSize={7.5} fill="#cbd5e1" fontFamily="monospace">B</text>
            </>
          )}
          <text x={w - 16} y={28} textAnchor="end" fontSize={7.5} fill="#38bdf8" fontFamily="monospace">Y</text>
          <text x={w / 2} y={29} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#f8fafc">
            {label}
          </text>
        </svg>
      );
    }

    default:
      return (
        <svg width={80} height={50} viewBox="0 0 80 50">
          <rect x={2} y={2} width={76} height={46} rx={6} fill="#334155" stroke="#64748b" />
          <text x={40} y={29} textAnchor="middle" fontSize={9} fill="#f8fafc">
            {kind}
          </text>
        </svg>
      );
  }
}
