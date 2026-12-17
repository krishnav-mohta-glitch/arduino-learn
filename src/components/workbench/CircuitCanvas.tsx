"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlipHorizontal2,
  Grid3X3,
  Maximize2,
  Palette,
  RotateCw,
  Trash2,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  AlertCircle,
} from "lucide-react";
import { getComponentByType } from "@/lib/components/catalog";
import type { SimSnapshot } from "@/lib/simulator/cpp-interpreter";
import type {
  CircuitConnection,
  CircuitDiagram,
  CircuitPart,
  PartPin,
  PinRole,
  SimDiagnostic,
} from "@/types/arduino";
import { WokwiPartRenderer } from "./WokwiPartRenderer";

const WIRE_PALETTE = [
  "#22c55e", // green
  "#3b82f6", // blue
  "#f59e0b", // amber
  "#a855f7", // purple
  "#06b6d4", // cyan
  "#ec4899", // pink
  "#ef4444", // red
  "#1e293b", // black
];

const LED_COLORS = ["red", "green", "yellow", "blue", "orange", "white"];
const RESISTOR_VALUES = ["100", "220", "330", "1k", "4.7k", "10k"];

function pickAutoWireColor(pinA: string, pinB: string, existingCount: number): string {
  const combined = `${pinA} ${pinB}`.toUpperCase();
  if (combined.includes("GND") || combined.includes("VSS") || combined.includes(":C")) {
    return "#1e293b";
  }
  if (
    combined.includes("5V") ||
    combined.includes("VCC") ||
    combined.includes("3.3V") ||
    combined.includes("3V3") ||
    combined.includes("V+") ||
    combined.includes("VIN")
  ) {
    return "#ef4444";
  }
  return WIRE_PALETTE[existingCount % 6];
}

function formatPinTooltip(pin: PartPin): string {
  const roleLabel: Record<PinRole, string> = {
    power: "Power",
    gnd: "GND",
    digital: "Digital",
    analog: "Analog",
    pwm: "~PWM",
    i2c: "I2C",
    spi: "SPI",
    uart: "UART",
    passive: "Passive",
  };
  if (pin.description) return `${pin.name} · ${pin.description}`;
  return `${pin.name} (${roleLabel[pin.role] ?? pin.role})`;
}

function getPinCanvasPos(
  part: CircuitPart,
  pin: PartPin,
  width: number,
  height: number
): { x: number; y: number } {
  let px = pin.x;
  let py = pin.y;
  const cx = width / 2;
  const cy = height / 2;

  if (part.flip) {
    px = width - px;
  }

  const deg = ((part.rotate ?? 0) % 360 + 360) % 360;
  if (deg !== 0) {
    const rad = (deg * Math.PI) / 180;
    const dx = px - cx;
    const dy = py - cy;
    px = cx + dx * Math.cos(rad) - dy * Math.sin(rad);
    py = cy + dx * Math.sin(rad) + dy * Math.cos(rad);
  }

  return {
    x: part.left + px,
    y: part.top + py,
  };
}

export interface CircuitCanvasProps {
  diagram: CircuitDiagram;
  onChange: (diagram: CircuitDiagram) => void;
  snapshot?: SimSnapshot;
  diagnostics?: SimDiagnostic[];
  highlightPins?: string[];
  isSimRunning?: boolean;
  readOnlyParts?: boolean;
  onInteractiveEvent?: (partId: string, eventName: string, payload: unknown) => void;
}

export function CircuitCanvas({
  diagram,
  onChange,
  snapshot,
  diagnostics = [],
  highlightPins = [],
  isSimRunning = false,
  readOnlyParts = false,
  onInteractiveEvent,
}: CircuitCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 30, y: 20 });
  const [showGrid, setShowGrid] = useState(true);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);

  const [resolvedPins, setResolvedPins] = useState<Record<string, PartPin[]>>({});
  const [hoveredPin, setHoveredPin] = useState<{
    ref: string;
    label: string;
    x: number;
    y: number;
  } | null>(null);

  // Wiring state
  const [wiringFrom, setWiringFrom] = useState<string | null>(null);
  const [waypoints, setWaypoints] = useState<{ x: number; y: number }[]>([]);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  // Dragging state (part or canvas pan)
  const dragRef = useRef<
    | {
        mode: "part";
        partId: string;
        startClientX: number;
        startClientY: number;
        origLeft: number;
        origTop: number;
      }
    | {
        mode: "pan";
        startClientX: number;
        startClientY: number;
        origPanX: number;
        origPanY: number;
      }
    | null
  >(null);

  const handlePinsResolved = useCallback((partId: string, pins: PartPin[]) => {
    setResolvedPins((prev) => {
      const existing = prev[partId];
      if (
        existing &&
        existing.length === pins.length &&
        existing.every((p, i) => p.name === pins[i].name && p.x === pins[i].x && p.y === pins[i].y)
      ) {
        return prev;
      }
      return { ...prev, [partId]: pins };
    });
  }, []);

  // Cancel wiring on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWiringFrom(null);
        setWaypoints([]);
        setSelectedPartId(null);
        setSelectedWireId(null);
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        if (selectedWireId) {
          onChange({
            ...diagram,
            connections: diagram.connections.filter((c) => c.id !== selectedWireId),
          });
          setSelectedWireId(null);
        } else if (selectedPartId && !readOnlyParts) {
          onChange({
            parts: diagram.parts.filter((p) => p.id !== selectedPartId),
            connections: diagram.connections.filter(
              (c) =>
                !c.from.startsWith(`${selectedPartId}:`) &&
                !c.to.startsWith(`${selectedPartId}:`)
            ),
          });
          setSelectedPartId(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [diagram, onChange, readOnlyParts, selectedPartId, selectedWireId]);

  const toCanvasCoords = useCallback(
    (clientX: number, clientY: number) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan, zoom]
  );

  // Pin position lookup map
  const pinPositionMap = useMemo(() => {
    const map = new Map<string, { x: number; y: number; pin: PartPin }>();
    for (const part of diagram.parts) {
      const item = getComponentByType(part.type);
      const pins = resolvedPins[part.id] ?? item?.pins ?? [];
      const w = item?.width ?? 80;
      const h = item?.height ?? 60;
      for (const pin of pins) {
        const pos = getPinCanvasPos(part, pin, w, h);
        map.set(`${part.id}:${pin.name}`, { ...pos, pin });
      }
    }
    return map;
  }, [diagram.parts, resolvedPins]);

  // Diagnostics grouped by partId
  const partDiagnosticsMap = useMemo(() => {
    const map = new Map<string, SimDiagnostic[]>();
    for (const d of diagnostics) {
      if (!d.partId) continue;
      const list = map.get(d.partId) ?? [];
      list.push(d);
      map.set(d.partId, list);
    }
    return map;
  }, [diagnostics]);

  const handleFitView = useCallback(() => {
    if (diagram.parts.length === 0 || !wrapperRef.current) {
      setZoom(1);
      setPan({ x: 30, y: 20 });
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const part of diagram.parts) {
      const item = getComponentByType(part.type);
      const w = item?.width ?? 100;
      const h = item?.height ?? 80;
      minX = Math.min(minX, part.left);
      minY = Math.min(minY, part.top);
      maxX = Math.max(maxX, part.left + w);
      maxY = Math.max(maxY, part.top + h);
    }
    const rect = wrapperRef.current.getBoundingClientRect();
    const contentW = Math.max(100, maxX - minX + 80);
    const contentH = Math.max(100, maxY - minY + 80);
    const nextZoom = Math.min(1.4, Math.max(0.45, Math.min(rect.width / contentW, rect.height / contentH)));
    setZoom(Number(nextZoom.toFixed(2)));
    setPan({
      x: Math.round((rect.width - (maxX - minX) * nextZoom) / 2 - minX * nextZoom),
      y: Math.round((rect.height - (maxY - minY) * nextZoom) / 2 - minY * nextZoom),
    });
  }, [diagram.parts]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wiringFrom) {
      setCursorPos(toCanvasCoords(e.clientX, e.clientY));
    }
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.mode === "pan") {
      setPan({
        x: drag.origPanX + (e.clientX - drag.startClientX),
        y: drag.origPanY + (e.clientY - drag.startClientY),
      });
    } else if (drag.mode === "part") {
      const dx = (e.clientX - drag.startClientX) / zoom;
      const dy = (e.clientY - drag.startClientY) / zoom;
      const gridStep = showGrid ? 10 : 1;
      const nextLeft = Math.round((drag.origLeft + dx) / gridStep) * gridStep;
      const nextTop = Math.round((drag.origTop + dy) / gridStep) * gridStep;

      onChange({
        ...diagram,
        parts: diagram.parts.map((p) =>
          p.id === drag.partId ? { ...p, left: nextLeft, top: nextTop } : p
        ),
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (wiringFrom) {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      setWaypoints((prev) => [...prev, { x: Math.round(pt.x), y: Math.round(pt.y) }]);
      return;
    }
    setSelectedPartId(null);
    setSelectedWireId(null);
  };

  const handlePinClick = (pinRef: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!wiringFrom) {
      setWiringFrom(pinRef);
      setWaypoints([]);
      setSelectedPartId(null);
      setSelectedWireId(null);
      return;
    }
    if (wiringFrom === pinRef) {
      setWiringFrom(null);
      setWaypoints([]);
      return;
    }
    const newConn: CircuitConnection = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      from: wiringFrom,
      to: pinRef,
      color: pickAutoWireColor(wiringFrom, pinRef, diagram.connections.length),
      waypoints: waypoints.length > 0 ? waypoints : undefined,
    };
    onChange({
      ...diagram,
      connections: [...diagram.connections, newConn],
    });
    setWiringFrom(null);
    setWaypoints([]);
  };

  const selectedPart = diagram.parts.find((p) => p.id === selectedPartId) ?? null;
  const selectedWire = diagram.connections.find((c) => c.id === selectedWireId) ?? null;

  const rotateSelectedPart = () => {
    if (!selectedPart) return;
    onChange({
      ...diagram,
      parts: diagram.parts.map((p) =>
        p.id === selectedPart.id ? { ...p, rotate: ((p.rotate ?? 0) + 90) % 360 } : p
      ),
    });
  };

  const flipSelectedPart = () => {
    if (!selectedPart) return;
    onChange({
      ...diagram,
      parts: diagram.parts.map((p) =>
        p.id === selectedPart.id ? { ...p, flip: !p.flip } : p
      ),
    });
  };

  const cycleSelectedPartAttr = () => {
    if (!selectedPart) return;
    if (selectedPart.type === "wokwi-led") {
      const cur = String(selectedPart.attrs?.color ?? "red");
      const next = LED_COLORS[(LED_COLORS.indexOf(cur) + 1) % LED_COLORS.length];
      onChange({
        ...diagram,
        parts: diagram.parts.map((p) =>
          p.id === selectedPart.id ? { ...p, attrs: { ...p.attrs, color: next } } : p
        ),
      });
    } else if (selectedPart.type === "wokwi-resistor") {
      const cur = String(selectedPart.attrs?.value ?? "220");
      const next = RESISTOR_VALUES[(RESISTOR_VALUES.indexOf(cur) + 1) % RESISTOR_VALUES.length];
      onChange({
        ...diagram,
        parts: diagram.parts.map((p) =>
          p.id === selectedPart.id ? { ...p, attrs: { ...p.attrs, value: next } } : p
        ),
      });
    }
  };

  const deleteSelectedPart = () => {
    if (!selectedPart || readOnlyParts) return;
    onChange({
      parts: diagram.parts.filter((p) => p.id !== selectedPart.id),
      connections: diagram.connections.filter(
        (c) =>
          !c.from.startsWith(`${selectedPart.id}:`) &&
          !c.to.startsWith(`${selectedPart.id}:`)
      ),
    });
    setSelectedPartId(null);
  };

  const highlightSet = useMemo(() => new Set(highlightPins), [highlightPins]);

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full overflow-hidden select-none"
      style={{
        backgroundColor: "var(--bg-elevated)",
        backgroundImage: showGrid
          ? `radial-gradient(circle, color-mix(in srgb, var(--text-muted) 28%, transparent) 1px, transparent 1px)`
          : undefined,
        backgroundSize: showGrid ? `${10 * zoom}px ${10 * zoom}px` : undefined,
        backgroundPosition: showGrid ? `${pan.x}px ${pan.y}px` : undefined,
        cursor: wiringFrom ? "crosshair" : "grab",
      }}
      onPointerDown={(e) => {
        if (e.button === 2) return;
        if ((e.target as HTMLElement).closest("[data-part-card],[data-pin-dot],[data-wire-path],[data-floating-bar]")) {
          return;
        }
        dragRef.current = {
          mode: "pan",
          startClientX: e.clientX,
          startClientY: e.clientY,
          origPanX: pan.x,
          origPanY: pan.y,
        };
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={handleCanvasClick}
      onContextMenu={(e) => {
        if (wiringFrom) {
          e.preventDefault();
          setWiringFrom(null);
          setWaypoints([]);
        }
      }}
      onWheel={(e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          setZoom((z) => Math.min(2, Math.max(0.4, Number((z - e.deltaY * 0.001).toFixed(2)))));
        }
      }}
    >
      {/* Transformed Stage */}
      <div
        className="absolute inset-0 origin-top-left"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {/* Parts Layer */}
        {diagram.parts.map((part) => {
          const item = getComponentByType(part.type);
          const w = item?.width ?? 80;
          const h = item?.height ?? 60;
          const pins = resolvedPins[part.id] ?? item?.pins ?? [];
          const isSelected = selectedPartId === part.id;
          const partDiags = partDiagnosticsMap.get(part.id) ?? [];
          const hasError = partDiags.some((d) => d.severity === "error");
          const hasWarning = partDiags.some((d) => d.severity === "warning");

          return (
            <div
              key={part.id}
              data-part-card="true"
              className="absolute group"
              style={{
                left: part.left,
                top: part.top,
                width: w,
                height: h,
                outline: isSelected ? "2px solid #14b8a6" : undefined,
                outlineOffset: "4px",
                borderRadius: "6px",
              }}
              onPointerDown={(e) => {
                if (wiringFrom) return;
                e.stopPropagation();
                setSelectedPartId(part.id);
                setSelectedWireId(null);
                dragRef.current = {
                  mode: "part",
                  partId: part.id,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origLeft: part.left,
                  origTop: part.top,
                };
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!wiringFrom) {
                  setSelectedPartId(part.id);
                  setSelectedWireId(null);
                }
              }}
            >
              <div
                style={{
                  width: w,
                  height: h,
                  transform: `rotate(${part.rotate ?? 0}deg) scaleX(${part.flip ? -1 : 1})`,
                  transformOrigin: "center center",
                }}
              >
                <WokwiPartRenderer
                  part={part}
                  snapshot={snapshot}
                  diagram={diagram}
                  isSimRunning={isSimRunning}
                  onInteractiveEvent={onInteractiveEvent}
                  onPinsResolved={handlePinsResolved}
                />
              </div>

              {/* Fault Badge */}
              {(hasError || hasWarning) && (
                <div
                  title={partDiags.map((d) => d.message).join("\n")}
                  className={`absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-white shadow-md ${
                    hasError ? "bg-rose-600" : "bg-amber-500"
                  }`}
                >
                  {hasError ? (
                    <AlertCircle className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                </div>
              )}

              {/* Part ID subtle tag on hover */}
              <div className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-200 opacity-0 transition-opacity group-hover:opacity-100 whitespace-nowrap">
                {part.id}
              </div>

              {/* Interactive Pin Targets (rendered in part-local unrotated coordinates? No, use transformed positions in SVG overlay below!) */}
              {pins.length === 0 && null}
            </div>
          );
        })}

        {/* Wires & Pin Hotspots SVG Overlay */}
        <svg
          className="absolute inset-0 overflow-visible"
          style={{ width: 4000, height: 4000, pointerEvents: "none" }}
        >
          {/* Existing Wires */}
          {diagram.connections.map((conn) => {
            const p1 = pinPositionMap.get(conn.from);
            const p2 = pinPositionMap.get(conn.to);
            if (!p1 || !p2) return null;

            const pts = [
              { x: p1.x, y: p1.y },
              ...(conn.waypoints ?? []),
              { x: p2.x, y: p2.y },
            ];
            const pathD = pts
              .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
              .join(" ");
            const isSel = selectedWireId === conn.id;

            return (
              <g key={conn.id} data-wire-path="true" style={{ pointerEvents: "stroke" }}>
                {/* Wide invisible hit target */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={12}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedWireId(conn.id);
                    setSelectedPartId(null);
                  }}
                />
                {isSel && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={conn.color}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pointer-events-none"
                />
              </g>
            );
          })}

          {/* Active Wire Preview */}
          {wiringFrom && pinPositionMap.get(wiringFrom) && cursorPos && (
            <path
              d={[
                pinPositionMap.get(wiringFrom)!,
                ...waypoints,
                cursorPos,
              ]
                .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
                .join(" ")}
              fill="none"
              stroke="#14b8a6"
              strokeWidth={2.5}
              strokeDasharray="6 4"
            />
          )}

          {/* Pin Hotspots */}
          {Array.from(pinPositionMap.entries()).map(([ref, info]) => {
            const isSource = wiringFrom === ref;
            const isHighlighted =
              highlightSet.has(ref) || highlightSet.has(info.pin.name);
            const isHovered = hoveredPin?.ref === ref;

            return (
              <g key={ref} data-pin-dot="true" style={{ pointerEvents: "all" }}>
                {isHighlighted && (
                  <circle
                    cx={info.x}
                    cy={info.y}
                    r={9}
                    fill="none"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    className="animate-ping"
                  />
                )}
                <circle
                  cx={info.x}
                  cy={info.y}
                  r={isSource || isHovered ? 6 : 4.5}
                  fill={
                    isSource
                      ? "#14b8a6"
                      : isHighlighted
                        ? "#f59e0b"
                        : isHovered
                          ? "#38bdf8"
                          : "rgba(15, 23, 42, 0.25)"
                  }
                  stroke={isHovered || isSource || isHighlighted ? "#ffffff" : "rgba(255,255,255,0.6)"}
                  strokeWidth={1.2}
                  className="cursor-crosshair transition-all"
                  onMouseEnter={() =>
                    setHoveredPin({
                      ref,
                      label: formatPinTooltip(info.pin),
                      x: info.x,
                      y: info.y,
                    })
                  }
                  onMouseLeave={() => setHoveredPin(null)}
                  onClick={(e) => handlePinClick(ref, e)}
                />
              </g>
            );
          })}
        </svg>

        {/* Pin Tooltip */}
        {hoveredPin && (
          <div
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full rounded-md bg-slate-900 px-2 py-1 text-[11px] font-mono text-white shadow-lg whitespace-nowrap"
            style={{ left: hoveredPin.x, top: hoveredPin.y - 10 }}
          >
            {hoveredPin.label}
          </div>
        )}
      </div>

      {/* Wiring Mode Banner */}
      {wiringFrom && (
        <div
          data-floating-bar="true"
          className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-full bg-slate-900/95 px-3.5 py-1.5 text-xs text-white shadow-lg border border-teal-500/40"
        >
          <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
          <span>
            Wiring from <strong className="font-mono text-teal-300">{wiringFrom}</strong> — click target pin (or canvas for bend, Esc to cancel)
          </span>
        </div>
      )}

      {/* Floating Part Selection Toolbar */}
      {selectedPart && !wiringFrom && (
        <div
          data-floating-bar="true"
          className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-xl bg-slate-900/95 px-2.5 py-1.5 text-xs text-white shadow-xl border border-slate-700"
        >
          <span className="px-1.5 font-mono text-teal-300 font-semibold">
            {selectedPart.id}
          </span>
          <div className="h-4 w-px bg-slate-700" />
          <button
            type="button"
            onClick={rotateSelectedPart}
            className="flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-slate-800"
            title="Rotate 90°"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Rotate</span>
          </button>
          <button
            type="button"
            onClick={flipSelectedPart}
            className="flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-slate-800"
            title="Flip Horizontally"
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>Flip</span>
          </button>
          {(selectedPart.type === "wokwi-led" || selectedPart.type === "wokwi-resistor") && (
            <button
              type="button"
              onClick={cycleSelectedPartAttr}
              className="flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-slate-800"
              title="Cycle Color / Value"
            >
              <Palette className="h-3.5 w-3.5" />
              <span>
                {selectedPart.type === "wokwi-led"
                  ? String(selectedPart.attrs?.color ?? "red")
                  : `${String(selectedPart.attrs?.value ?? "220")}Ω`}
              </span>
            </button>
          )}
          {!readOnlyParts && (
            <button
              type="button"
              onClick={deleteSelectedPart}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-rose-400 hover:bg-rose-950/60"
              title="Delete Part"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      )}

      {/* Floating Wire Selection Toolbar */}
      {selectedWire && !wiringFrom && (
        <div
          data-floating-bar="true"
          className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-xl bg-slate-900/95 px-2.5 py-1.5 text-xs text-white shadow-xl border border-slate-700"
        >
          <span className="px-1 font-mono text-slate-300">
            {selectedWire.from} → {selectedWire.to}
          </span>
          <div className="h-4 w-px bg-slate-700" />
          <div className="flex items-center gap-1">
            {WIRE_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                onClick={() =>
                  onChange({
                    ...diagram,
                    connections: diagram.connections.map((w) =>
                      w.id === selectedWire.id ? { ...w, color: c } : w
                    ),
                  })
                }
                className="h-4 w-4 rounded-full border border-white/40 transition-transform hover:scale-110"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="h-4 w-px bg-slate-700" />
          <button
            type="button"
            onClick={() => {
              onChange({
                ...diagram,
                connections: diagram.connections.filter((w) => w.id !== selectedWire.id),
              });
              setSelectedWireId(null);
            }}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-rose-400 hover:bg-rose-950/60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      )}

      {/* Bottom-Right Zoom & Grid Controls */}
      <div
        data-floating-bar="true"
        className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-xl border px-1.5 py-1 shadow-md backdrop-blur-sm"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 92%, transparent)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
          className="rounded-lg p-1.5 hover:bg-black/5 dark:hover:bg-white/10"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="min-w-[44px] text-center text-xs font-mono">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
          className="rounded-lg p-1.5 hover:bg-black/5 dark:hover:bg-white/10"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleFitView}
          className="rounded-lg p-1.5 hover:bg-black/5 dark:hover:bg-white/10"
          title="Fit to View"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowGrid((g) => !g)}
          className={`rounded-lg p-1.5 ${
            showGrid ? "text-teal-500 bg-teal-500/10" : "hover:bg-black/5 dark:hover:bg-white/10"
          }`}
          title="Toggle 2.54mm Grid"
        >
          <Grid3X3 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
