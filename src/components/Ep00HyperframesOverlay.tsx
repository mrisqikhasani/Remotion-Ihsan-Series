import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadJakarta } from "@remotion/google-fonts/Poppins";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import gsap from "gsap";
import type { Caption } from "@remotion/captions";
import { EP00_CAPTION_BLOCKS, type CaptionPageBlock } from "../data/ep00Captions";
import { RAKA_PALETTE } from "../utils/toonShader";

const { fontFamily: jakartaFont } = loadJakarta("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const { fontFamily: monoFont } = loadJetBrains("normal", {
  weights: ["600", "800"],
  subsets: ["latin"],
});

const gsapBackOut = gsap.parseEase("back.out(1.9)");
const gsapExpoOut = gsap.parseEase("expo.out");

const clampInterp = (
  val: number,
  input: readonly number[],
  output: readonly number[],
  easing?: (t: number) => number,
) =>
  interpolate(val, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/**
 * Beat 1 Hook Speedlines + 4.5 cm Sliding Glass Measurement Callout (Frames 1–150)
 */
const Beat1HookOverlay: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..149 => global f = 1..150
  const f = localFrame + 1;

  const flashOpacity = clampInterp(f, [1, 7, 16], [0.55, 0.38, 0]);
  const speedlinesOpacity = clampInterp(f, [6, 14, 34, 46], [0, 0.78, 0.55, 0]);
  const rulerEnter = clampInterp(f, [32, 50], [0, 1], gsapExpoOut);
  const rulerExit = clampInterp(f, [136, 149], [1, 0]);
  const slideCm = clampInterp(f, [20, 140], [0, 4.5]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Laptop Screen Sudden Cyan Flare Wash (Frames 1–16) */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 38% 54%, rgba(0, 212, 255, 0.72), rgba(11, 13, 20, 0) 68%)",
            opacity: flashOpacity,
          }}
        />
      )}

      {/* Anime Whip-Push Speedlines (Frames 6–46) */}
      {speedlinesOpacity > 0.01 && (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, opacity: speedlinesOpacity }}
        >
          {Array.from({ length: 18 }).map((_, i) => {
            const angle = (i / 18) * Math.PI * 2;
            const rInner = 390 + (i % 3) * 55;
            const rOuter = 1120;
            const cx = 540;
            const cy = 940;
            return (
              <line
                key={i}
                x1={cx + Math.cos(angle) * rInner}
                y1={cy + Math.sin(angle) * rInner}
                x2={cx + Math.cos(angle) * rOuter}
                y2={cy + Math.sin(angle) * rOuter}
                stroke={i % 2 === 0 ? "#FFFFFF" : RAKA_PALETTE.cyanGlow}
                strokeWidth={i % 3 === 0 ? 5 : 2.5}
                strokeLinecap="round"
                opacity={0.65}
              />
            );
          })}
        </svg>
      )}

      {/* Live Micro-Displacement Callout Tracking Sliding Glass */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 64,
          opacity: rulerEnter * rulerExit,
          transform: `translateY(${(1 - rulerEnter) * -24}px)`,
          fontFamily: monoFont,
          background: "rgba(11, 13, 20, 0.88)",
          border: `3px solid ${RAKA_PALETTE.cyanGlow}`,
          boxShadow: `6px 6px 0px ${RAKA_PALETTE.outlineInk}`,
          borderRadius: 14,
          padding: "16px 24px",
          color: "#F2F4F8",
        }}
      >
        <div
          style={{
            fontSize: 21,
            fontWeight: 800,
            color: RAKA_PALETTE.warmKeyLight,
            letterSpacing: 1.6,
            marginBottom: 6,
          }}
        >
          21:00 WIB // ANOMALI TERDETEKSI
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <span style={{ fontSize: 26, color: "#B8C4D9" }}>Δx GELAS:</span>
          <span
            style={{
              fontSize: 42,
              fontWeight: 800,
              color: RAKA_PALETTE.cyanGreenGlow,
            }}
          >
            +{slideCm.toFixed(1)} cm
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Frame 208: Sharp White 4-Point Anime Star-Flare SVG over Raka's Glasses + "TING!" Comic Badge
 * Rendered inside a Sequence starting at global Frame 202 (0-indexed 201) for 36 frames.
 */
const GlassesStarFlareOverlay: React.FC = () => {
  const localFrame = useCurrentFrame(); // localFrame = 0 corresponds to global f = 202; localFrame = 6 is EXACT Frame 208!
  const { fps } = useVideoConfig();
  const globalF = 202 + localFrame;

  // Explosive pop peaking right at global Frame 208
  const flarePop = spring({
    frame: Math.max(0, globalF - 205),
    fps,
    config: { damping: 10, stiffness: 260, mass: 0.6 },
  });
  const flareFade = clampInterp(globalF, [205, 208, 218, 232], [0, 1, 0.9, 0]);
  const flareScale = flarePop * clampInterp(globalF, [208, 232], [1.18, 0.35]);
  const flareRot = interpolate(globalF, [204, 232], [-18, 34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const badgePop = clampInterp(globalF, [207, 213], [0, 1], gsapBackOut);
  const badgeFade = clampInterp(globalF, [224, 235], [1, 0]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* 4-Point Anime Star-Flare aligned over Raka's glasses lens in Beat 2 Close-Up */}
      <div
        style={{
          position: "absolute",
          left: 545,
          top: 760,
          width: 280,
          height: 280,
          marginLeft: -140,
          marginTop: -140,
          opacity: flareFade,
          transform: `scale(${flareScale}) rotate(${flareRot}deg)`,
        }}
      >
        <svg width="280" height="280" viewBox="0 0 280 280">
          <defs>
            <radialGradient id="glintGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="45%" stopColor="#00D4FF" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#00D4FF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="140" cy="140" r="110" fill="url(#glintGlow)" />
          {/* Secondary diagonal rays */}
          <path
            d="M140 62 L149 131 L218 140 L149 149 L140 218 L131 149 L62 140 L131 131 Z"
            fill={RAKA_PALETTE.cyanGlow}
            transform="rotate(45 140 140)"
            opacity={0.85}
          />
          {/* Primary razor-sharp white 4-point anime star */}
          <path
            d="M140 8 L153 127 L272 140 L153 153 L140 272 L127 153 L8 140 L127 127 Z"
            fill="#FFFFFF"
            stroke={RAKA_PALETTE.outlineInk}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Snappy Comic Onomatopoeia Badge: "TING!" */}
      <div
        style={{
          position: "absolute",
          left: 650,
          top: 620,
          opacity: badgePop * badgeFade,
          transform: `scale(${badgePop}) rotate(-11deg)`,
          transformOrigin: "left bottom",
          background: RAKA_PALETTE.warmKeyLight,
          color: "#FFFFFF",
          fontFamily: jakartaFont,
          fontWeight: 800,
          fontSize: 52,
          letterSpacing: 2,
          padding: "8px 26px",
          borderRadius: 14,
          border: `5px solid ${RAKA_PALETTE.outlineInk}`,
          boxShadow: `8px 8px 0px ${RAKA_PALETTE.outlineInk}`,
          WebkitTextStroke: `2.5px ${RAKA_PALETTE.outlineInk}`,
          paintOrder: "stroke fill",
        }}
      >
        TING!
      </div>
    </AbsoluteFill>
  );
};

/**
 * Frames 240–430: Clean Animated SVG Physics Diagram (PV = nRT / Thermal Expansion)
 * Showing heat arrows from the laptop expanding trapped air under the glass cup.
 */
const PhysicsThermalDiagram: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..190 => global f = 240..430
  const { fps } = useVideoConfig();

  const cardIn = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const cardOut = clampInterp(localFrame, [172, 190], [1, 0]);
  const dashFlow = -(localFrame * 3.2);
  const glassShiftPx = clampInterp(localFrame, [25, 165], [0, 56], gsapExpoOut);
  const pressurePulse = 1 + Math.sin(localFrame * 0.22) * 0.08;

  return (
    <div
      style={{
        position: "absolute",
        top: 120,
        left: 64,
        right: 64,
        opacity: cardIn * cardOut,
        transform: `translateY(${(1 - cardIn) * -36}px) scale(${0.94 + cardIn * 0.06})`,
        background: "rgba(11, 13, 20, 0.9)",
        border: `4px solid ${RAKA_PALETTE.cyanGlow}`,
        borderRadius: 24,
        boxShadow: `10px 10px 0px ${RAKA_PALETTE.outlineInk}`,
        padding: "24px 30px 26px",
        pointerEvents: "none",
      }}
    >
      {/* Top Header + PV = nRT Formula Pill */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              fontWeight: 800,
              color: RAKA_PALETTE.cyanGreenGlow,
              letterSpacing: 1.5,
            }}
          >
            BEDAH FISIKA // EKSPANSI TERMAL
          </div>
          <div
            style={{
              fontFamily: jakartaFont,
              fontSize: 30,
              fontWeight: 800,
              color: "#F2F4F8",
              marginTop: 2,
            }}
          >
            Kenapa Gelas Bisa Jalan Sendiri?
          </div>
        </div>

        <div
          style={{
            fontFamily: monoFont,
            fontSize: 38,
            fontWeight: 800,
            color: RAKA_PALETTE.outlineInk,
            background: RAKA_PALETTE.cyanGlow,
            padding: "8px 22px",
            borderRadius: 14,
            border: `4px solid ${RAKA_PALETTE.outlineInk}`,
            boxShadow: `5px 5px 0px ${RAKA_PALETTE.warmKeyLight}`,
          }}
        >
          PV = nRT
        </div>
      </div>

      {/* Animated SVG Physics Schematic */}
      <svg width="884" height="270" viewBox="0 0 884 270" style={{ display: "block" }}>
        {/* Desk Surface Baseline */}
        <line
          x1="24"
          y1="222"
          x2="860"
          y2="222"
          stroke="#8F5E3C"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <line x1="24" y1="216" x2="860" y2="216" stroke={RAKA_PALETTE.outlineInk} strokeWidth="4" />

        {/* Left: Stylized Laptop Exhaust Vent */}
        <g transform="translate(38, 124)">
          <rect
            x="0"
            y="54"
            width="165"
            height="36"
            rx="8"
            fill="#6E7A8A"
            stroke={RAKA_PALETTE.outlineInk}
            strokeWidth="4"
          />
          <polygon
            points="12,54 42,-28 58,-28 28,54"
            fill={RAKA_PALETTE.cyanGlow}
            stroke={RAKA_PALETTE.outlineInk}
            strokeWidth="4"
          />
          <text
            x="82"
            y="78"
            textAnchor="middle"
            fill="#F2F4F8"
            fontFamily={monoFont}
            fontSize="17"
            fontWeight="800"
          >
            VENT LAPTOP
          </text>
        </g>

        {/* Animated Heat Waves / Arrows (ΔT ↑) from Laptop to Glass */}
        {[0, 1, 2].map((row) => {
          const y = 148 + row * 24;
          return (
            <g key={row}>
              <path
                d={`M 222 ${y} Q 268 ${y - 10}, 314 ${y} T 406 ${y}`}
                fill="none"
                stroke={row === 1 ? RAKA_PALETTE.accentRedBase : RAKA_PALETTE.warmKeyLight}
                strokeWidth="6"
                strokeDasharray="18 12"
                strokeDashoffset={dashFlow - row * 9}
                strokeLinecap="round"
              />
              <polygon
                points={`416,${y} 398,${y - 8} 398,${y + 8}`}
                fill={row === 1 ? RAKA_PALETTE.accentRedBase : RAKA_PALETTE.warmKeyLight}
              />
            </g>
          );
        })}
        <text
          x="315"
          y="122"
          textAnchor="middle"
          fill={RAKA_PALETTE.warmKeyLight}
          fontFamily={monoFont}
          fontSize="22"
          fontWeight="800"
        >
          UAP PANAS (T ↑)
        </text>

        {/* Condensation Water Film Seal on Desk */}
        <ellipse
          cx={545 + glassShiftPx * 0.6}
          cy="214"
          rx={92 + glassShiftPx * 0.35}
          ry="7"
          fill={RAKA_PALETTE.cyanGlow}
          opacity={0.78}
        />

        {/* Animated Sliding Glass + Expanding Trapped Air Pocket */}
        <g transform={`translate(${455 + glassShiftPx}, 46)`}>
          {/* Cold Water Inside */}
          <path
            d="M 24 58 L 156 58 L 146 150 L 34 150 Z"
            fill="rgba(0, 212, 255, 0.35)"
          />
          {/* Trapped Air Cavity Under Glass Rim */}
          <rect
            x="34"
            y="148"
            width="112"
            height="20"
            rx="6"
            fill="rgba(255, 158, 68, 0.32)"
            stroke={RAKA_PALETTE.warmKeyLight}
            strokeWidth="3"
          />

          {/* Glass Tumbler Silhouette */}
          <path
            d="M 16 14 L 164 14 L 148 168 L 32 168 Z"
            fill="rgba(184, 240, 255, 0.22)"
            stroke="#F2F4F8"
            strokeWidth="5"
            strokeLinejoin="round"
          />

          {/* Expanding Pressure Vectors (P ↑) inside trapped air pocket */}
          <g transform={`translate(90, 158) scale(${pressurePulse})`}>
            <line x1="-34" y1="0" x2="34" y2="0" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="0" y1="-9" x2="0" y2="9" stroke="#FFFFFF" strokeWidth="4" />
          </g>
          <text
            x="90"
            y="112"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={monoFont}
            fontSize="22"
            fontWeight="800"
          >
            UDARA MEMUAI
          </text>
          <text
            x="90"
            y="138"
            textAnchor="middle"
            fill={RAKA_PALETTE.cyanGreenGlow}
            fontFamily={monoFont}
            fontSize="20"
            fontWeight="800"
          >
            TEKANAN P ↑
          </text>

          {/* Net Motion Vector Arrow (+4.5 cm) */}
          <g transform="translate(178, 92)">
            <line
              x1="0"
              y1="0"
              x2="96"
              y2="0"
              stroke={RAKA_PALETTE.cyanGreenGlow}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <polygon points="114,0 88,-14 88,14" fill={RAKA_PALETTE.cyanGreenGlow} />
            <text
              x="56"
              y="-18"
              textAnchor="middle"
              fill={RAKA_PALETTE.cyanGreenGlow}
              fontFamily={monoFont}
              fontSize="22"
              fontWeight="800"
            >
              GESER +4.5 cm
            </text>
          </g>
        </g>

        {/* Bottom Caption Note inside Schematic */}
        <text
          x="565"
          y="256"
          textAnchor="middle"
          fill="#B8C4D9"
          fontFamily={monoFont}
          fontSize="19"
          fontWeight="600"
        >
          LAPISAN AIR KONDENSASI ⇒ GESEKAN μ ≈ 0 (HYDROPLANING)
        </text>
      </svg>
    </div>
  );
};

/**
 * Frames 480–750: Minimalist Floating Terminal / HUD Tag Introducing Raka
 * "
 */
const RakaTerminalHudTag: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..270 => global f = 480..750
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const exit = clampInterp(localFrame, [250, 270], [1, 0]);

  const titleFull = "IHSAN // 11 IPA • Science • IT SYSTEM";
  const typedCount = Math.floor(clampInterp(localFrame, [8, 52], [0, titleFull.length]));
  const typedText = titleFull.slice(0, typedCount);
  const cursorVisible = Math.floor(localFrame / 12) % 2 === 0;

  return (
    <div
      style={{
        position: "absolute",
        top: 138,
        left: 60,
        right: 60,
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -28}px) scale(${0.95 + enter * 0.05})`,
        background: "rgba(11, 13, 20, 0.88)",
        border: `3.5px solid ${RAKA_PALETTE.cyanGlow}`,
        borderRadius: 20,
        boxShadow: `9px 9px 0px ${RAKA_PALETTE.outlineInk}`,
        padding: "20px 28px 24px",
        pointerEvents: "none",
      }}
    >
      {/* Terminal Window Top Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "2px solid rgba(184, 196, 217, 0.2)",
          paddingBottom: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: RAKA_PALETTE.accentRedBase,
              display: "inline-block",
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: RAKA_PALETTE.warmKeyLight,
              display: "inline-block",
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: RAKA_PALETTE.cyanGreenGlow,
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 19,
              color: "#B8C4D9",
              marginLeft: 10,
              fontWeight: 600,
            }}
          >
            Ihsan@lab-kamar:~/profil.sh
          </span>
        </div>
        <span
          style={{
            fontFamily: monoFont,
            fontSize: 18,
            fontWeight: 800,
            color: RAKA_PALETTE.outlineInk,
            background: RAKA_PALETTE.cyanGreenGlow,
            padding: "3px 12px",
            borderRadius: 8,
          }}
        >
          ONLINE
        </span>
      </div>

      {/* Main Identity Line */}
      <div
        style={{
          fontFamily: monoFont,
          fontSize: 34,
          fontWeight: 800,
          color: "#FFFFFF",
          letterSpacing: 0.6,
          lineHeight: 1.3,
        }}
      >
        <span style={{ color: RAKA_PALETTE.cyanGlow, marginRight: 10 }}>&gt;</span>
        {typedText}
        <span
          style={{
            display: "inline-block",
            width: 16,
            height: 32,
            marginLeft: 6,
            verticalAlign: "middle",
            background: cursorVisible ? RAKA_PALETTE.cyanGreenGlow : "transparent",
          }}
        />
      </div>

      {/* Sub-tags */}
      <div
        style={{
          display: "flex",
          gap: 14,
          marginTop: 16,
          fontFamily: monoFont,
          fontSize: 20,
          fontWeight: 600,
        }}
      >
        {[
          { label: "EKSPERIMEN SAINS", color: RAKA_PALETTE.cyanGlow },
          { label: "TECH", color: RAKA_PALETTE.cyanGreenGlow },
          { label: "LOGIKA > MISTIS", color: RAKA_PALETTE.warmKeyLight },
        ].map((pill) => (
          <div
            key={pill.label}
            style={{
              padding: "6px 14px",
              borderRadius: 10,
              border: `2px solid ${pill.color}`,
              color: pill.color,
              background: "rgba(30, 34, 45, 0.75)",
            }}
          >
            {pill.label}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Beat 4 Subtle Foreground Beaker Telemetry Tag (Frames 795–1040)
 */
const Beat4ScienceTelemetry: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: localFrame, fps, config: { damping: 16 } });
  const exit = clampInterp(localFrame, [225, 245], [1, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 142,
        right: 60,
        opacity: enter * exit,
        transform: `translateX(${(1 - enter) * 30}px)`,
        fontFamily: monoFont,
        background: "rgba(11, 13, 20, 0.84)",
        border: `3px solid ${RAKA_PALETTE.cyanGreenGlow}`,
        boxShadow: `7px 7px 0px ${RAKA_PALETTE.outlineInk}`,
        borderRadius: 16,
        padding: "14px 22px",
        color: "#F2F4F8",
        pointerEvents: "none",
      }}
    >
      <div style={{ fontSize: 19, color: RAKA_PALETTE.cyanGreenGlow, fontWeight: 800 }}>
        SAMPEL_LAB // CHEMILUMINESCENCE
      </div>
      <div style={{ fontSize: 25, fontWeight: 800, marginTop: 4 }}>
        λ = 502 nm • STATUS: AKTIF
      </div>
    </div>
  );
};

/**
 * Beat 5 Outro Speedlines Burst + CTA Badge (Frames 1051–1260)
 */
const Beat5OutroOverlay: React.FC = () => {
  const localFrame = useCurrentFrame(); // 0..209 => global f = 1051..1260
  const { fps } = useVideoConfig();

  const burstOpacity = clampInterp(localFrame, [0, 5, 18, 28], [0.85, 0.9, 0.4, 0]);
  const ctaPop = spring({
    frame: Math.max(0, localFrame - 22),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Fast Punch-In Radial Anime Speedlines */}
      {burstOpacity > 0.01 && (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, opacity: burstOpacity }}
        >
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i / 24) * Math.PI * 2;
            const r1 = 360 + (i % 2) * 70;
            const r2 = 1150;
            return (
              <line
                key={i}
                x1={540 + Math.cos(angle) * r1}
                y1={830 + Math.sin(angle) * r1}
                x2={540 + Math.cos(angle) * r2}
                y2={830 + Math.sin(angle) * r2}
                stroke={i % 2 === 0 ? "#FFFFFF" : RAKA_PALETTE.warmKeyLight}
                strokeWidth={i % 3 === 0 ? 6 : 3}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      )}

      {/* Top CTA Episode Pill */}
      {localFrame >= 22 && (
        <div
          style={{
            position: "absolute",
            top: 145,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${ctaPop})`,
            opacity: ctaPop,
          }}
        >
          <div
            style={{
              fontFamily: jakartaFont,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: 1.2,
              color: "#FFFFFF",
              background: RAKA_PALETTE.accentRedBase,
              border: `4px solid ${RAKA_PALETTE.outlineInk}`,
              boxShadow: `8px 8px 0px ${RAKA_PALETTE.outlineInk}`,
              borderRadius: 999,
              padding: "12px 34px",
            }}
          >
            IKUTI IHSAN • KASUS #01 SEGERA!
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * Kinetic Indonesian ("aku-kamu") Captions in Lower-Middle Safe Zone (`bottom: 22%`)
 * Structured around `@remotion/captions` Caption[] so Whisper JSON timestamps drop right in.
 */
const KineticCaptionsLayer: React.FC<{
  blocks?: ReadonlyArray<CaptionPageBlock>;
}> = ({ blocks = EP00_CAPTION_BLOCKS }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const activeBlock = blocks.find((block) => {
    const first = block.words[0];
    const last = block.words[block.words.length - 1];
    if (!first || !last) return false;
    return currentMs >= first.startMs - 40 && currentMs <= last.endMs + 140;
  });

  if (!activeBlock) {
    return null;
  }

  const blockStartFrame = (activeBlock.words[0].startMs / 1000) * fps;
  const popIn = spring({
    frame: Math.max(0, frame - blockStartFrame),
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        bottom: "22%",
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        transform: `scale(${0.92 + popIn * 0.08}) translateY(${(1 - popIn) * 18}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: 20,
          rowGap: 12,
          maxWidth: 940,
          textAlign: "center",
          padding: "16px 26px",
          borderRadius: 22,
          background: "rgba(11, 13, 20, 0.52)",
          backdropFilter: "blur(4px)",
        }}
      >
        {activeBlock.words.map((word: Caption, idx: number) => {
          const isActive = currentMs >= word.startMs && currentMs <= word.endMs;
          const isSpoken = currentMs > word.endMs;
          const wordStartFrame = (word.startMs / 1000) * fps;
          const wordSpring = isActive
            ? spring({
              frame: Math.max(0, frame - wordStartFrame),
              fps,
              config: { damping: 11, stiffness: 280, mass: 0.5 },
            })
            : 0;

          const cleanText = word.text.trim();
          const textColor = isActive
            ? activeBlock.highlightColor
            : isSpoken
              ? "#FFFFFF"
              : "rgba(242, 244, 248, 0.84)";

          return (
            <span
              key={`${activeBlock.id}-${idx}`}
              style={{
                display: "inline-block",
                fontFamily: jakartaFont,
                fontWeight: 800,
                fontSize: 54,
                lineHeight: 1.18,
                color: textColor,
                WebkitTextStroke: `10px ${RAKA_PALETTE.outlineInk}`,
                paintOrder: "stroke fill",
                textShadow: `0px 6px 0px ${RAKA_PALETTE.outlineInk}`,
                transform: isActive
                  ? `scale(${1 + wordSpring * 0.14}) translateY(${-wordSpring * 6}px)`
                  : "scale(1)",
              }}
            >
              {cleanText}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Ep00HyperframesOverlay: React.FC = () => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Beat 1 (Frames 1–150): Hook Flare, Speedlines & Sliding Glass Delta Callout */}
      <Sequence durationInFrames={150} name="Beat 1 - Hook HUD">
        <Beat1HookOverlay />
      </Sequence>

      {/* Frame 208: 4-Point Anime Star-Flare over Raka's Glasses + "TING!" Badge */}
      <Sequence from={201} durationInFrames={36} name="Beat 2 - Glasses Glint TING!">
        <GlassesStarFlareOverlay />
      </Sequence>

      {/* Frames 240–430: Animated SVG Physics Diagram (PV = nRT / Thermal Expansion) */}
      <Sequence from={239} durationInFrames={191} name="Beat 2 - PV=nRT Thermal Diagram">
        <PhysicsThermalDiagram />
      </Sequence>

      {/* Frames 480–750: Floating Terminal HUD Introducing Raka */}
      <Sequence from={479} durationInFrames={271} name="Beat 3 - Raka Terminal HUD">
        <RakaTerminalHudTag />
      </Sequence>

      {/* Frames 795–1040: Foreground Beaker Luminescence Telemetry */}
      <Sequence from={794} durationInFrames={246} name="Beat 4 - Beaker Telemetry">
        <Beat4ScienceTelemetry />
      </Sequence>

      {/* Frames 1051–1260: Outro Speedlines + CTA Pill */}
      <Sequence from={1050} durationInFrames={210} name="Beat 5 - Outro CTA HUD">
        <Beat5OutroOverlay />
      </Sequence>

      {/* Full-Episode Lower-Middle Safe Zone (`bottom: 22%`) Kinetic Captions */}
      <KineticCaptionsLayer />
    </AbsoluteFill>
  );
};
