import { useEffect, useRef, useState } from "react";

// Animated scanning line
function ScanLine() {
  const [pos, setPos] = useState(0);
  const dir = useRef(1);
  useEffect(() => {
    const id = setInterval(() => {
      setPos(p => {
        const next = p + dir.current * 2;
        if (next >= 130) dir.current = -1;
        if (next <= 0) dir.current = 1;
        return next;
      });
    }, 16);
    return () => clearInterval(id);
  }, []);
  return (
    <div
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        top: pos + 40,
        height: 2,
        background: "linear-gradient(90deg, transparent, #00bfa5, transparent)",
        boxShadow: "0 0 8px #00bfa5",
        borderRadius: 1,
        transition: "none",
      }}
    />
  );
}

// Pulsing "You Are Here" dot
function PulsingDot({ x, y }: { x: number; y: number }) {
  const [r, setR] = useState(8);
  const [op, setOp] = useState(0.3);
  useEffect(() => {
    let frame = 0;
    const id = setInterval(() => {
      frame = (frame + 1) % 60;
      const t = frame / 60;
      setR(8 + Math.sin(t * Math.PI * 2) * 6);
      setOp(0.15 + Math.sin(t * Math.PI * 2) * 0.15);
    }, 30);
    return () => clearInterval(id);
  }, []);
  return (
    <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} width="100%" height="100%">
      <circle cx={x} cy={y} r={r} fill="#e53935" opacity={op} />
      <circle cx={x} cy={y} r={7} fill="#e53935" stroke="white" strokeWidth={2} />
    </svg>
  );
}

// Phone bezel wrapper
function Phone({ label, step, children }: { label: string; step: number; children: React.ReactNode }) {
  const colors = ["#0a7ea4", "#1a1a2e", "#00c853", "#0a7ea4"];
  const bg = colors[step - 1] ?? "#0a7ea4";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{
        width: 240,
        background: "#111",
        borderRadius: 36,
        padding: "10px 8px 14px",
        boxShadow: "0 12px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)",
        position: "relative",
      }}>
        {/* Status bar notch */}
        <div style={{
          width: 70,
          height: 20,
          background: "#111",
          borderRadius: 10,
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: 3, background: "#333" }} />
        </div>

        {/* Screen */}
        <div style={{
          width: "100%",
          height: 480,
          borderRadius: 28,
          overflow: "hidden",
          background: "#f5f9fc",
          position: "relative",
        }}>
          {children}
        </div>

        {/* Home bar */}
        <div style={{
          width: 80,
          height: 4,
          background: "#333",
          borderRadius: 2,
          margin: "8px auto 0",
        }} />
      </div>

      {/* Step pill */}
      <div style={{
        background: bg,
        color: "#fff",
        fontSize: 12,
        fontWeight: 700,
        padding: "4px 14px",
        borderRadius: 20,
        fontFamily: "system-ui",
        letterSpacing: 0.3,
      }}>
        STEP {step}
      </div>
      <div style={{
        color: "#4a5568",
        fontSize: 13,
        fontWeight: 600,
        fontFamily: "system-ui",
        textAlign: "center",
        maxWidth: 200,
        lineHeight: 1.4,
      }}>
        {label}
      </div>
    </div>
  );
}

// Arrow connector between phones
function Arrow() {
  return (
    <div style={{ display: "flex", alignItems: "center", paddingBottom: 80 }}>
      <svg width={40} height={32} viewBox="0 0 40 32">
        <defs>
          <marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <line x1={4} y1={16} x2={36} y2={16} stroke="#94a3b8" strokeWidth={2} strokeDasharray="4,3" markerEnd="url(#ah)" />
      </svg>
    </div>
  );
}

// ── Screen 1: Main map screen ──────────────────────────
function Screen1() {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: "system-ui" }}>
      {/* Teal header */}
      <div style={{ background: "linear-gradient(135deg, #0a7ea4, #0d92c0)", padding: "28px 12px 12px", color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 26, height: 26, borderRadius: 7, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>✚</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>City General</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>Ground Floor</div>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 16, padding: "3px 8px", fontSize: 10, display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: 3, background: "#e53935" }} />
            Beacon Off
          </div>
        </div>
        {/* Search row with highlighted QR button */}
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <div style={{ flex: 1, background: "rgba(255,255,255,0.95)", borderRadius: 9, padding: "7px 10px", fontSize: 11, color: "#9ca3af", display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12 }}>🔍</span> Search rooms...
          </div>
          {/* QR button — glowing to draw attention */}
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 9,
            background: "rgba(255,255,255,0.3)",
            border: "2px solid rgba(255,255,255,0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            boxShadow: "0 0 0 4px rgba(255,255,255,0.3), 0 0 16px rgba(255,255,255,0.5)",
            animation: "pulse 1.5s infinite",
            position: "relative",
          }}>
            ▣
            {/* Tap indicator */}
            <div style={{
              position: "absolute",
              top: -22,
              right: -4,
              background: "#fff",
              color: "#0a7ea4",
              fontSize: 9,
              fontWeight: 700,
              padding: "2px 6px",
              borderRadius: 6,
              whiteSpace: "nowrap",
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            }}>
              TAP ME ↓
            </div>
          </div>
        </div>
        {/* Category chips */}
        <div style={{ display: "flex", gap: 5, marginTop: 7, overflow: "hidden" }}>
          {["Emergency", "Pharmacy", "Cardiology"].map(c => (
            <div key={c} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 14, padding: "3px 8px", fontSize: 9, border: "1px solid rgba(255,255,255,0.3)" }}>{c}</div>
          ))}
        </div>
      </div>
      {/* Map preview */}
      <div style={{ flex: 1, position: "relative", background: "#eaf4f8", padding: 8 }}>
        {/* Simplified map grid */}
        <div style={{ width: "100%", height: "100%", border: "2px solid #9bbcc8", borderRadius: 4, position: "relative", overflow: "hidden", background: "#eaf4f8" }}>
          {/* Corridors */}
          <div style={{ position: "absolute", left: "22%", top: "40%", width: "58%", height: "10%", background: "#ddeef7", border: "0.5px solid #b5d5e6" }} />
          <div style={{ position: "absolute", left: "22%", top: "15%", width: "6%", height: "35%", background: "#ddeef7", border: "0.5px solid #b5d5e6" }} />
          {/* Rooms */}
          <div style={{ position: "absolute", left: "3%", top: "15%", width: "18%", height: "19%", background: "#fff", border: "1px solid #b0cfd9", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#0d1b2a" }}>Pharmacy</div>
          <div style={{ position: "absolute", left: "30%", top: "5%", width: "19%", height: "14%", background: "#fff", border: "1px solid #b0cfd9", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#0d1b2a" }}>Radiology</div>
          <div style={{ position: "absolute", right: "3%", top: "15%", width: "19%", height: "28%", background: "#fff", border: "1px solid #b0cfd9", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#0d1b2a", textAlign: "center" }}>Emergency</div>
          <div style={{ position: "absolute", left: "3%", top: "40%", width: "18%", height: "20%", background: "#fff", border: "1px solid #b0cfd9", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#0d1b2a" }}>Reception</div>
          <div style={{ position: "absolute", left: "40%", top: "62%", width: "19%", height: "18%", background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#0d1b2a", textAlign: "center" }}>Main Entrance</div>
          <div style={{ position: "absolute", left: "49%", top: "15%", width: "7%", height: "8%", background: "#e3f2fd", border: "1px solid #90caf9", borderRadius: 3, fontSize: 5, display: "flex", alignItems: "center", justifyContent: "center" }}>↕</div>
        </div>
        {/* Floor selector */}
        <div style={{ position: "absolute", right: 4, top: "30%", background: "#fff", border: "1px solid #ccc", borderRadius: 10, overflow: "hidden" }}>
          {["3","2","1","G"].map((f, i) => (
            <div key={f} style={{ width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", background: f === "G" ? "#0a7ea4" : "#fff", color: f === "G" ? "#fff" : "#666", fontSize: 9, fontWeight: f === "G" ? 700 : 400 }}>{f}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Screen 2: Camera scanner ────────────────────────────
function Screen2() {
  return (
    <div style={{ height: "100%", background: "#111", position: "relative", fontFamily: "system-ui" }}>
      {/* Simulated camera feed */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
      }} />

      {/* Top bar */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        padding: "28px 12px 10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 10,
      }}>
        <div style={{ width: 28, height: 28, borderRadius: 14, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14 }}>←</div>
        <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>Scan Location QR</div>
        <div style={{ width: 28 }} />
      </div>

      {/* Dark overlay with hole */}
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        {/* Top dark */}
        <div style={{ height: "20%", background: "rgba(0,0,0,0.62)" }} />
        {/* Middle row */}
        <div style={{ height: "40%", display: "flex" }}>
          <div style={{ width: "10%", background: "rgba(0,0,0,0.62)" }} />
          {/* Clear scan zone */}
          <div style={{
            flex: 1,
            position: "relative",
            border: "none",
          }}>
            {/* Corner markers */}
            {[["top:0,left:0", "top:0,right:0", "bottom:0,left:0", "bottom:0,right:0"]].flat().map((pos, i) => {
              const [v, h] = pos.split(",");
              const [vDir, vVal] = v.split(":");
              const [hDir, hVal] = h.split(":");
              return (
                <div key={i} style={{ position: "absolute", [vDir]: 0, [hDir]: 0, width: 18, height: 18 }}>
                  <div style={{ position: "absolute", top: 0, [hDir]: 0, width: 18, height: 2.5, background: "#fff", borderRadius: 2 }} />
                  <div style={{ position: "absolute", [vDir]: 0, [hDir]: 0, width: 2.5, height: 18, background: "#fff", borderRadius: 2 }} />
                </div>
              );
            })}
            {/* Animated scan line */}
            <ScanLine />
          </div>
          <div style={{ width: "10%", background: "rgba(0,0,0,0.62)" }} />
        </div>
        {/* Bottom dark with instructions */}
        <div style={{
          flex: 1,
          background: "rgba(0,0,0,0.62)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 20,
          gap: 10,
        }}>
          <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 11, textAlign: "center", lineHeight: 1.5, maxWidth: 160 }}>
            Point camera at the QR code posted at your location
          </div>
          {/* Simulated QR code in view */}
          <div style={{
            width: 70,
            height: 70,
            background: "#fff",
            borderRadius: 6,
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 3,
            padding: 5,
            marginTop: 4,
          }}>
            {[...Array(9)].map((_, i) => (
              <div key={i} style={{
                borderRadius: 2,
                background: [0,2,6,8,4].includes(i) ? "#111" : "#fff",
              }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Screen 3: Scan success ─────────────────────────────
function Screen3() {
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    setTimeout(() => setScale(1), 100);
  }, []);
  return (
    <div style={{ height: "100%", background: "#111", position: "relative", fontFamily: "system-ui" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #1a1a2e, #16213e, #0f3460)" }} />
      {/* Top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "28px 12px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 14, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14 }}>←</div>
        <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>Scan Location QR</div>
        <div style={{ width: 28 }} />
      </div>
      {/* Overlay */}
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        <div style={{ height: "20%", background: "rgba(0,0,0,0.62)" }} />
        <div style={{ height: "40%", display: "flex" }}>
          <div style={{ width: "10%", background: "rgba(0,0,0,0.62)" }} />
          {/* Scan frame — green on success */}
          <div style={{ flex: 1, position: "relative", background: "rgba(0,200,83,0.1)" }}>
            {[["top","left"],["top","right"],["bottom","left"],["bottom","right"]].map(([v, h], i) => (
              <div key={i} style={{ position: "absolute", [v]: 0, [h]: 0, width: 18, height: 18 }}>
                <div style={{ position: "absolute", top: 0, [h]: 0, width: 18, height: 2.5, background: "#00e676", borderRadius: 2 }} />
                <div style={{ position: "absolute", [v]: 0, [h]: 0, width: 2.5, height: 18, background: "#00e676", borderRadius: 2 }} />
              </div>
            ))}
            {/* Big green check */}
            <div style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <div style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                background: "#00c853",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                boxShadow: "0 0 20px rgba(0,200,83,0.6)",
                transform: `scale(${scale})`,
                transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1)",
              }}>
                ✓
              </div>
            </div>
          </div>
          <div style={{ width: "10%", background: "rgba(0,0,0,0.62)" }} />
        </div>
        {/* Bottom — success message */}
        <div style={{ flex: 1, background: "rgba(0,0,0,0.62)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 20, gap: 10 }}>
          <div style={{
            background: "#00c853",
            borderRadius: 12,
            padding: "8px 18px",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            textAlign: "center",
          }}>
            📍 Located at: Pharmacy
          </div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 10, textAlign: "center" }}>
            Redirecting to map...
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Screen 4: Map with location + directions ──────────
function Screen4() {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: "system-ui" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #0a7ea4, #0d92c0)", padding: "28px 12px 12px", color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 26, height: 26, borderRadius: 7, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>✚</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>City General</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>Ground Floor</div>
            </div>
          </div>
        </div>
        {/* Green location banner */}
        <div style={{ background: "rgba(0,230,118,0.22)", border: "1px solid rgba(0,230,118,0.3)", borderRadius: 8, padding: "5px 10px", display: "flex", alignItems: "center", gap: 6, fontSize: 10 }}>
          <span>📍</span>
          <span style={{ color: "#e0ffe8", fontWeight: 500 }}>Location set via QR scan</span>
          <span style={{ color: "#00e676", marginLeft: "auto" }}>✕</span>
        </div>
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: "relative", background: "#eaf4f8", padding: 8 }}>
        <div style={{ width: "100%", height: "100%", border: "2px solid #9bbcc8", borderRadius: 4, position: "relative", overflow: "hidden", background: "#eaf4f8" }}>
          {/* Corridors */}
          <div style={{ position: "absolute", left: "22%", top: "40%", width: "58%", height: "10%", background: "#ddeef7" }} />
          <div style={{ position: "absolute", left: "22%", top: "15%", width: "6%", height: "35%", background: "#ddeef7" }} />
          {/* Rooms */}
          <div style={{ position: "absolute", left: "3%", top: "15%", width: "18%", height: "19%", background: "#0a7ea4", border: "2px solid #0a7ea4", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700 }}>Pharmacy</div>
          <div style={{ position: "absolute", left: "30%", top: "5%", width: "19%", height: "14%", background: "#fff", border: "1px solid #b0cfd9", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>Radiology</div>
          <div style={{ position: "absolute", right: "3%", top: "15%", width: "19%", height: "28%", background: "#00bfa5", border: "2px solid #00bfa5", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, textAlign: "center" }}>Emergency</div>
          <div style={{ position: "absolute", left: "3%", top: "40%", width: "18%", height: "20%", background: "#fff", border: "1px solid #b0cfd9", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>Reception</div>
          <div style={{ position: "absolute", left: "40%", top: "62%", width: "19%", height: "18%", background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: 3, fontSize: 6, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>Entrance</div>

          {/* "You Are Here" dot at Pharmacy */}
          <PulsingDot x={28} y={52} />

          {/* Dotted direction line to Emergency */}
          <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} width="100%" height="100%">
            <line x1="28" y1="52" x2="185" y2="77" stroke="#0a7ea4" strokeWidth="1.5" strokeDasharray="4,3" />
            <polygon points="185,72 192,77 185,82" fill="#0a7ea4" />
          </svg>
        </div>

        {/* Floor selector */}
        <div style={{ position: "absolute", right: 4, top: "30%", background: "#fff", border: "1px solid #ccc", borderRadius: 10, overflow: "hidden" }}>
          {["3","2","1","G"].map(f => (
            <div key={f} style={{ width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", background: f === "G" ? "#0a7ea4" : "#fff", color: f === "G" ? "#fff" : "#666", fontSize: 9, fontWeight: f === "G" ? 700 : 400 }}>{f}</div>
          ))}
        </div>
      </div>

      {/* Directions bottom sheet */}
      <div style={{ background: "#fff", padding: "10px 12px", borderTop: "1px solid #e2e8f0", boxShadow: "0 -4px 16px rgba(0,0,0,0.1)" }}>
        <div style={{ width: 32, height: 3, background: "#ccc", borderRadius: 2, margin: "0 auto 8px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "#e3f2fd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>📍</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#0d1b2a" }}>Emergency Department</div>
            <div style={{ fontSize: 10, color: "#64748b" }}>Emergency · Ground Floor</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, padding: "6px 8px", background: "#f1f5f9", borderRadius: 8, marginBottom: 8, fontSize: 10, color: "#334155" }}>
          <span>⏱ ~1 min walk</span>
          <span style={{ color: "#ccc" }}>|</span>
          <span>3 steps</span>
          <span style={{ color: "#ccc" }}>|</span>
          <span style={{ color: "#0a7ea4" }}>From Pharmacy</span>
        </div>
        {/* Steps */}
        {[
          "Head into the main corridor",
          "Walk east toward the east wing",
          "Arrive at Emergency Department ✓",
        ].map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 7, marginBottom: 4 }}>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: i === 2 ? "#00bfa5" : "#0a7ea4", color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i === 2 ? "✓" : i + 1}</div>
            <div style={{ fontSize: 10, color: "#334155", lineHeight: 1.8 }}>{s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Storyboard() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f0f7ff 0%, #e8f4f8 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "32px 24px",
      fontFamily: "system-ui",
    }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#0a7ea4", color: "#fff", padding: "6px 16px", borderRadius: 20, fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
          ▣ QR Location Scan — How It Works
        </div>
        <div style={{ fontSize: 13, color: "#64748b" }}>Patient scans QR code → location detected → navigation begins</div>
      </div>

      {/* Phone frames */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <Phone label="Tap the QR scan button in the header" step={1}><Screen1 /></Phone>
        <Arrow />
        <Phone label="Camera opens with animated scanning line" step={2}><Screen2 /></Phone>
        <Arrow />
        <Phone label="Location confirmed with green checkmark" step={3}><Screen3 /></Phone>
        <Arrow />
        <Phone label="Map updates with 'You Are Here' & directions" step={4}><Screen4 /></Phone>
      </div>

      {/* Footer notes */}
      <div style={{ marginTop: 24, display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        {[
          { icon: "⚡", text: "Instant detection — no typing needed" },
          { icon: "🎯", text: "Accurate to the exact room" },
          { icon: "🖨️", text: "Staff print QR codes from Admin panel" },
          { icon: "📱", text: "Works on iOS & Android" },
        ].map(n => (
          <div key={n.text} style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "6px 12px", fontSize: 12, color: "#334155", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <span>{n.icon}</span> {n.text}
          </div>
        ))}
      </div>
    </div>
  );
}
