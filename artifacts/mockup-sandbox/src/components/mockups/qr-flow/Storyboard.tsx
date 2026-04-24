import { useEffect, useRef, useState } from "react";

/* ── Animated scan line ── */
function ScanLine() {
  const [pos, setPos] = useState(0);
  const dir = useRef(1);
  useEffect(() => {
    const id = setInterval(() => {
      setPos(p => {
        const n = p + dir.current * 1.8;
        if (n >= 150) dir.current = -1;
        if (n <= 0) dir.current = 1;
        return n;
      });
    }, 14);
    return () => clearInterval(id);
  }, []);
  return (
    <div style={{
      position: "absolute", left: 10, right: 10, top: pos + 30,
      height: 2,
      background: "linear-gradient(90deg, transparent 0%, #00e5ff 40%, #00e5ff 60%, transparent 100%)",
      boxShadow: "0 0 10px 2px rgba(0,229,255,0.6)",
      borderRadius: 1,
    }} />
  );
}

/* ── Pulsing "You Are Here" dot ── */
function Pulse({ cx, cy }: { cx: number; cy: number }) {
  const [s, setS] = useState(1);
  useEffect(() => {
    let t = 0;
    const id = setInterval(() => {
      t += 0.06;
      setS(1 + 0.45 * Math.abs(Math.sin(t)));
    }, 30);
    return () => clearInterval(id);
  }, []);
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }} viewBox="0 0 100% 100%">
      <circle cx={cx} cy={cy} r={10 * s} fill="#e53935" opacity={0.18} />
      <circle cx={cx} cy={cy} r={5.5} fill="#e53935" stroke="white" strokeWidth={1.8} />
    </svg>
  );
}

/* ── Corner bracket for scan frame ── */
function ScanCorners({ color = "#fff" }: { color?: string }) {
  const sz = 16, th = 2.5;
  const positions: Array<[string, string]> = [
    ["top", "left"], ["top", "right"], ["bottom", "left"], ["bottom", "right"],
  ];
  return (
    <>
      {positions.map(([v, h]) => (
        <div key={`${v}${h}`} style={{ position: "absolute", [v]: 0, [h]: 0 }}>
          <div style={{ position: "absolute", top: 0, [h]: 0, width: sz, height: th, background: color, borderRadius: 2 }} />
          <div style={{ position: "absolute", [v]: 0, [h]: 0, width: th, height: sz, background: color, borderRadius: 2 }} />
        </div>
      ))}
    </>
  );
}

/* ── Tiny map room ── */
function Room({ style, label, highlighted }: { style: React.CSSProperties; label?: string; highlighted?: boolean }) {
  return (
    <div style={{
      position: "absolute",
      background: highlighted ? "#0a7ea4" : "#fff",
      border: `1px solid ${highlighted ? "#0a7ea4" : "#b0cfd9"}`,
      borderRadius: 3,
      fontSize: 6,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: highlighted ? "#fff" : "#0d1b2a",
      fontWeight: highlighted ? 700 : 400,
      textAlign: "center",
      padding: "0 2px",
      ...style,
    }}>
      {label}
    </div>
  );
}

/* ── Corridor strip ── */
function Corridor({ style }: { style: React.CSSProperties }) {
  return <div style={{ position: "absolute", background: "#ddeef7", ...style }} />;
}

/* ── Simplified floor map ── */
function MiniMap({ youAreHere, destination, showArrow }: { youAreHere?: { cx: number; cy: number }; destination?: string; showArrow?: boolean }) {
  return (
    <div style={{ width: "100%", height: "100%", position: "relative", border: "1.5px solid #9bbcc8", borderRadius: 4, overflow: "hidden", background: "#eaf4f8" }}>
      {/* Corridors */}
      <Corridor style={{ left: "22%", top: "38%", width: "58%", height: "10%" }} />
      <Corridor style={{ left: "22%", top: "14%", width: "5%", height: "32%" }} />
      <Corridor style={{ left: "73%", top: "14%", width: "5%", height: "32%" }} />

      {/* Rooms */}
      <Room style={{ left: "3%", top: "14%", width: "18%", height: "18%" }} label="Pharmacy" highlighted={youAreHere !== undefined} />
      <Room style={{ left: "29%", top: "5%", width: "19%", height: "13%" }} label="Radiology" />
      <Room style={{ right: "3%", top: "14%", width: "18%", height: "26%" }} label="Emergency" highlighted={destination === "Emergency"} />
      <Room style={{ left: "3%", top: "38%", width: "18%", height: "20%" }} label="Reception" />
      <Room style={{ left: "38%", top: "60%", width: "20%", height: "17%" }} label="Entrance" />
      <Room style={{ left: "47%", top: "14%", width: "6%", height: "8%", background: "#e3f2fd", border: "1px solid #90caf9" }} label="↕" />

      {/* Floor selector micro */}
      <div style={{ position: "absolute", right: 3, top: "28%", background: "#fff", border: "1px solid #ccc", borderRadius: 6, overflow: "hidden" }}>
        {["3","2","1","G"].map(f => (
          <div key={f} style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", background: f === "G" ? "#0a7ea4" : "transparent", color: f === "G" ? "#fff" : "#666", fontSize: 7, fontWeight: 700 }}>{f}</div>
        ))}
      </div>

      {/* Direction arrow */}
      {showArrow && (
        <svg style={{ position: "absolute", inset: 0, pointerEvents: "none", width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            <marker id="arr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
              <polygon points="0,0 5,2.5 0,5" fill="#0a7ea4" />
            </marker>
          </defs>
          <line x1="18%" y1="22%" x2="76%" y2="28%" stroke="#0a7ea4" strokeWidth="1.5" strokeDasharray="3,2" markerEnd="url(#arr)" />
        </svg>
      )}

      {/* You Are Here */}
      {youAreHere && (
        <Pulse cx={youAreHere.cx} cy={youAreHere.cy} />
      )}
    </div>
  );
}

/* ── Phone shell ── */
const PHONE_W = 210;
const PHONE_H = 430;
const SCREEN_H = 380;

function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      width: PHONE_W,
      background: "#18181b",
      borderRadius: 32,
      padding: "10px 7px 12px",
      boxShadow: "0 16px 48px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.08)",
      position: "relative",
      flexShrink: 0,
    }}>
      {/* Dynamic island notch */}
      <div style={{
        position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)",
        width: 64, height: 18, background: "#000", borderRadius: 12, zIndex: 20,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
      }}>
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#111" }} />
        <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#222" }} />
      </div>
      {/* Screen */}
      <div style={{
        width: "100%", height: SCREEN_H,
        borderRadius: 24, overflow: "hidden",
        background: "#f5f9fc", position: "relative",
      }}>
        {children}
      </div>
      {/* Home bar */}
      <div style={{ width: 64, height: 3.5, background: "#333", borderRadius: 2, margin: "7px auto 0" }} />
    </div>
  );
}

/* ── Step label below phone ── */
function StepLabel({ n, text, accent }: { n: number; text: string; accent: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, marginTop: 12, width: PHONE_W }}>
      <div style={{
        width: 24, height: 24, borderRadius: 12,
        background: accent, color: "#fff",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 12, fontWeight: 800, fontFamily: "system-ui",
        boxShadow: `0 2px 8px ${accent}66`,
      }}>
        {n}
      </div>
      <div style={{ color: "#475569", fontSize: 11.5, fontWeight: 500, fontFamily: "system-ui", textAlign: "center", lineHeight: 1.45, maxWidth: 180 }}>
        {text}
      </div>
    </div>
  );
}

/* ── Screen 1: Main map with highlighted QR button ── */
function Screen1() {
  const [glow, setGlow] = useState(1);
  useEffect(() => {
    let t = 0;
    const id = setInterval(() => { t += 0.07; setGlow(0.4 + 0.6 * Math.abs(Math.sin(t))); }, 30);
    return () => clearInterval(id);
  }, []);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: "system-ui" }}>
      {/* Header gradient */}
      <div style={{ background: "linear-gradient(140deg,#0a7ea4,#0d9ec4)", padding: "26px 10px 10px", flexShrink: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>✚</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>City General</div>
              <div style={{ fontSize: 8.5, color: "rgba(255,255,255,0.75)" }}>Ground Floor</div>
            </div>
          </div>
          <div style={{ fontSize: 8.5, color: "#fff", background: "rgba(255,255,255,0.15)", borderRadius: 12, padding: "2px 7px", display: "flex", alignItems: "center", gap: 3 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#ff5252" }} /> Beacon Off
          </div>
        </div>
        {/* Search + animated QR button */}
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <div style={{ flex: 1, background: "rgba(255,255,255,0.95)", borderRadius: 8, padding: "6px 8px", fontSize: 9.5, color: "#94a3b8", display: "flex", alignItems: "center", gap: 5 }}>
            🔍 Search rooms...
          </div>
          <div style={{
            width: 32, height: 32, borderRadius: 8, flexShrink: 0,
            background: "rgba(255,255,255,0.25)",
            border: `2px solid rgba(255,255,255,${0.5 + 0.5 * glow})`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
            boxShadow: `0 0 ${8 + 8 * glow}px rgba(255,255,255,${0.4 * glow})`,
            position: "relative", cursor: "pointer",
          }}>
            ▣
            <div style={{
              position: "absolute", bottom: "110%", right: 0,
              background: "#fff", color: "#0a7ea4",
              fontSize: 8, fontWeight: 700, padding: "2px 5px",
              borderRadius: 5, whiteSpace: "nowrap",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}>
              Scan QR ↓
            </div>
          </div>
        </div>
        {/* Quick chips */}
        <div style={{ display: "flex", gap: 4, marginTop: 6, overflow: "hidden" }}>
          {["Emergency", "Pharmacy", "Lab"].map(c => (
            <div key={c} style={{ background: "rgba(255,255,255,0.18)", borderRadius: 12, padding: "2px 6px", fontSize: 8, border: "1px solid rgba(255,255,255,0.25)", color: "#fff", whiteSpace: "nowrap" }}>{c}</div>
          ))}
        </div>
      </div>
      {/* Map */}
      <div style={{ flex: 1, padding: 8 }}>
        <MiniMap />
      </div>
    </div>
  );
}

/* ── Screen 2: Camera scanner ── */
function Screen2() {
  return (
    <div style={{ height: "100%", position: "relative", background: "#0d1117", fontFamily: "system-ui" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,#1a2332 0%,#0a0e14 100%)" }} />
      {/* Top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "28px 10px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 10 }}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, border: "1px solid rgba(255,255,255,0.2)" }}>✕</div>
        <div style={{ color: "#fff", fontSize: 11, fontWeight: 700, letterSpacing: 0.3 }}>Scan Location QR</div>
        <div style={{ width: 26 }} />
      </div>

      {/* Overlay */}
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        <div style={{ height: "22%", background: "rgba(0,0,0,0.65)" }} />
        <div style={{ height: "38%", display: "flex" }}>
          <div style={{ width: "12%", background: "rgba(0,0,0,0.65)" }} />
          {/* Clear scan zone */}
          <div style={{ flex: 1, position: "relative" }}>
            <ScanCorners color="#00e5ff" />
            <ScanLine />
          </div>
          <div style={{ width: "12%", background: "rgba(0,0,0,0.65)" }} />
        </div>
        {/* Bottom instructions */}
        <div style={{ flex: 1, background: "rgba(0,0,0,0.65)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: 18, gap: 12 }}>
          <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 10, textAlign: "center", lineHeight: 1.5, maxWidth: 140 }}>
            Point at the QR code posted at your current location
          </div>
          {/* Simulated QR code being aimed at */}
          <div style={{
            width: 60, height: 60, background: "#fff", borderRadius: 5,
            display: "grid", gridTemplateColumns: "repeat(5,1fr)",
            gap: 2, padding: 4,
          }}>
            {[1,1,1,1,1, 1,0,0,0,1, 1,0,1,0,1, 1,0,0,0,1, 1,1,1,1,1].map((v, i) => (
              <div key={i} style={{ background: v ? "#111" : "#fff", borderRadius: 1 }} />
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00e5ff", boxShadow: "0 0 6px #00e5ff" }} />
            <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 9 }}>Scanning…</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Screen 3: Success ── */
function Screen3() {
  const [scale, setScale] = useState(0);
  useEffect(() => { setTimeout(() => setScale(1), 80); }, []);
  return (
    <div style={{ height: "100%", position: "relative", background: "#0d1117", fontFamily: "system-ui" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center,#0d2218 0%,#0a0e14 100%)" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "28px 10px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 10 }}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, border: "1px solid rgba(255,255,255,0.2)" }}>✕</div>
        <div style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>Location Detected</div>
        <div style={{ width: 26 }} />
      </div>

      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        <div style={{ height: "22%", background: "rgba(0,0,0,0.5)" }} />
        <div style={{ height: "38%", display: "flex" }}>
          <div style={{ width: "12%", background: "rgba(0,0,0,0.5)" }} />
          <div style={{ flex: 1, position: "relative", background: "rgba(0,210,90,0.08)" }}>
            <ScanCorners color="#00e676" />
            {/* Big checkmark */}
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <div style={{
                width: 50, height: 50, borderRadius: 25,
                background: "linear-gradient(135deg,#00c853,#00e676)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, color: "#fff",
                boxShadow: "0 0 24px rgba(0,230,118,0.5)",
                transform: `scale(${scale})`,
                transition: "transform 0.45s cubic-bezier(0.34,1.56,0.64,1)",
              }}>✓</div>
            </div>
          </div>
          <div style={{ width: "12%", background: "rgba(0,0,0,0.5)" }} />
        </div>
        <div style={{ background: "rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 18, gap: 8 }}>
          <div style={{
            background: "linear-gradient(135deg,#00c853,#00e676)",
            borderRadius: 12, padding: "7px 16px",
            color: "#fff", fontSize: 11, fontWeight: 700, textAlign: "center",
            boxShadow: "0 4px 16px rgba(0,200,83,0.35)",
          }}>
            📍 Located at: Pharmacy
          </div>
          <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 9 }}>Taking you to the map…</div>
        </div>
      </div>
    </div>
  );
}

/* ── Screen 4: Map with You Are Here + directions ── */
function Screen4() {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: "system-ui" }}>
      <div style={{ background: "linear-gradient(140deg,#0a7ea4,#0d9ec4)", padding: "26px 10px 10px", flexShrink: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>✚</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#fff" }}>City General</div>
              <div style={{ fontSize: 8.5, color: "rgba(255,255,255,0.75)" }}>Ground Floor</div>
            </div>
          </div>
        </div>
        {/* QR location banner */}
        <div style={{ background: "rgba(0,230,118,0.2)", border: "1px solid rgba(0,230,118,0.35)", borderRadius: 7, padding: "4px 8px", display: "flex", alignItems: "center", gap: 5, fontSize: 8.5 }}>
          <span>📍</span>
          <span style={{ color: "#c8ffe0", fontWeight: 600, flex: 1 }}>Location set via QR scan</span>
          <span style={{ color: "#00e676" }}>✕</span>
        </div>
      </div>

      {/* Map with you-are-here and arrow */}
      <div style={{ flex: 1, padding: 8, minHeight: 0 }}>
        <MiniMap youAreHere={{ cx: 19, cy: 52 }} destination="Emergency" showArrow />
      </div>

      {/* Directions mini-sheet */}
      <div style={{ background: "#fff", borderTop: "1px solid #e2e8f0", boxShadow: "0 -3px 12px rgba(0,0,0,0.08)", padding: "8px 10px", flexShrink: 0 }}>
        <div style={{ width: 28, height: 3, background: "#cbd5e1", borderRadius: 2, margin: "0 auto 7px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 7 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: "#e3f2fd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>📍</div>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "#0d1b2a" }}>Emergency Dept.</div>
            <div style={{ fontSize: 8.5, color: "#64748b" }}>Emergency · Ground Floor</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, background: "#f1f5f9", borderRadius: 7, padding: "5px 8px", marginBottom: 7, fontSize: 8.5, color: "#334155" }}>
          <span>⏱ ~1 min</span>
          <span style={{ color: "#cbd5e1" }}>|</span>
          <span>3 steps</span>
          <span style={{ color: "#cbd5e1" }}>|</span>
          <span style={{ color: "#0a7ea4", fontWeight: 600 }}>From: Pharmacy</span>
        </div>
        {[
          { n: 1, t: "Head to main corridor", last: false },
          { n: 2, t: "Walk east toward the east wing", last: false },
          { n: "✓", t: "You've arrived at Emergency!", last: true },
        ].map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 6, marginBottom: 4 }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: s.last ? "#00bfa5" : "#0a7ea4", color: "#fff", fontSize: 8, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.n}</div>
            <div style={{ fontSize: 8.5, color: "#334155", lineHeight: 1.7 }}>{s.t}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main storyboard ── */
const ACCENTS = ["#0a7ea4", "#7c3aed", "#16a34a", "#0a7ea4"];
const STEP_LABELS = [
  "Tap the QR scan\nbutton in the header",
  "Camera opens with\nlive scanning animation",
  "Location confirmed\nwith green checkmark",
  "Map updates & directions\nstart from your location",
];

export default function Storyboard() {
  const screens = [<Screen1 />, <Screen2 />, <Screen3 />, <Screen4 />];
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(150deg, #f0f7ff 0%, #e8f3fb 60%, #f0fdf4 100%)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "28px 20px 24px",
      fontFamily: "system-ui",
    }}>
      {/* Header pill */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, marginBottom: 28 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          background: "linear-gradient(135deg,#0a7ea4,#0891b2)",
          color: "#fff", padding: "6px 18px", borderRadius: 24,
          fontSize: 12.5, fontWeight: 700, letterSpacing: 0.2,
          boxShadow: "0 4px 16px rgba(10,126,164,0.28)",
        }}>
          ▣&nbsp; QR Location Scan — Phone Preview
        </div>
        <div style={{ fontSize: 12, color: "#64748b", textAlign: "center" }}>
          Tap scan → aim at QR code → location detected → navigation begins
        </div>
      </div>

      {/* Four phones in a row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
        {screens.map((screen, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <PhoneShell>{screen}</PhoneShell>
            <StepLabel n={i + 1} text={STEP_LABELS[i]} accent={ACCENTS[i]} />
            {i < 3 && (
              <div style={{
                position: "absolute",
                // drawn via transform hack — just use margin gap instead
              }} />
            )}
          </div>
        ))}
      </div>

      {/* Connector arrows between phones */}
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none", width: 0 }} />

      {/* Feature pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: 28 }}>
        {[
          { icon: "⚡", text: "Instant — no typing required" },
          { icon: "🎯", text: "Accurate to exact room" },
          { icon: "🖨️", text: "Staff print from Admin panel" },
          { icon: "📱", text: "iOS & Android native" },
        ].map(f => (
          <div key={f.text} style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "#fff", border: "1px solid #e2e8f0",
            borderRadius: 10, padding: "7px 13px",
            fontSize: 11.5, color: "#334155",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
          }}>
            <span style={{ fontSize: 14 }}>{f.icon}</span> {f.text}
          </div>
        ))}
      </div>
    </div>
  );
}
