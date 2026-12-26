/**
 * VEXP_SIM (v10.0) — Procedural Physics, AI/Software & Scientific Simulation Kit
 * Designed for 1080x1920 60 FPS high-contrast obsidian (#050608) & lab-white (#FAFAFC)
 * viral explainers with additive volumetric glow, 3D-projected point clouds,
 * word-locked micro-cues, and razor-thin architectural callouts.
 */
(function (global) {
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // 1. High-Contrast Obsidian / Lab-White Studio Stages (80% visual dominance, zero box clutter)
  function drawObsidianStage(ctx, W, H, opts = {}) {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, H * 0.65);
    g.addColorStop(0, opts.centerColor || "#10131C");
    g.addColorStop(1, opts.edgeColor || "#050608");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (opts.gridAlpha !== 0) {
      const a = opts.gridAlpha ?? 0.04;
      ctx.strokeStyle = `rgba(255,255,255,${a})`;
      ctx.lineWidth = 1;
      const step = opts.gridStep || 64;
      ctx.beginPath();
      for (let x = 0; x <= W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = 0; y <= H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    }
  }

  function drawLabWhiteStage(ctx, W, H, opts = {}) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, opts.topColor || "#FFFFFF");
    g.addColorStop(1, opts.botColor || "#F3F5F8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (opts.dots) {
      ctx.fillStyle = "rgba(15,23,42,0.06)";
      for (let x = 40; x < W; x += 56) {
        for (let y = 40; y < H; y += 56) {
          ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  // 2. Razor-Thin Architectural Hairline Callout (e.g. GLASS / KV CACHE / 115 scans/s)
  function drawHairlineCallout(ctx, x1, y1, x2, y2, label, sublabel = "", opts = {}) {
    const dark = opts.dark !== false;
    const fg = opts.color || (dark ? "rgba(255,255,255,0.88)" : "rgba(15,23,42,0.88)");
    const lineCol = opts.lineColor || (dark ? "rgba(255,255,255,0.42)" : "rgba(15,23,42,0.35)");
    const alpha = clamp01(opts.alpha ?? 1);
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Anchor dot
    ctx.fillStyle = opts.dotColor || fg;
    ctx.beginPath();
    ctx.arc(x1, y1, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = opts.align || "center";
    const above = y2 <= y1;
    if (above) {
      ctx.textBaseline = "bottom";
      if (sublabel) {
        ctx.fillStyle = dark ? "rgba(255,255,255,0.56)" : "rgba(15,23,42,0.56)";
        ctx.font = `500 17px 'Inter', 'DejaVu Sans', sans-serif`;
        ctx.fillText(sublabel, x2, y2 - 8);
      }
      ctx.fillStyle = fg;
      ctx.font = `700 ${opts.fontSize || 22}px 'Inter', 'DejaVu Sans', sans-serif`;
      ctx.fillText(label, x2, sublabel ? y2 - 32 : y2 - 8);
    } else {
      ctx.textBaseline = "top";
      ctx.fillStyle = fg;
      ctx.font = `700 ${opts.fontSize || 22}px 'Inter', 'DejaVu Sans', sans-serif`;
      ctx.fillText(label, x2, y2 + 8);
      if (sublabel) {
        ctx.fillStyle = dark ? "rgba(255,255,255,0.56)" : "rgba(15,23,42,0.56)";
        ctx.font = `500 17px 'Inter', 'DejaVu Sans', sans-serif`;
        ctx.fillText(sublabel, x2, y2 + 36);
      }
    }
    ctx.restore();
  }

  // 3. Figma-Style Selection Highlight Tag (for key words / tokens / code terms)
  function drawSelectionBox(ctx, x, y, w, h, color = "#3B82F6", fillAlpha = 0.16) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = fillAlpha;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x, y, w, h);
    const hs = 6;
    ctx.fillStyle = "#FFFFFF";
    [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([hx, hy]) => {
      ctx.fillRect(hx - hs / 2, hy - hs / 2, hs, hs);
      ctx.strokeRect(hx - hs / 2, hy - hs / 2, hs, hs);
    });
    ctx.restore();
  }

  // 4. Volumetric Additive Field Arches (electrostatic fields, attention arcs, signal fields)
  function drawFieldArches(ctx, x0, x1, baseY, count, opts = {}) {
    const pullX = opts.pullX ?? -9999;
    const pullY = opts.pullY ?? (baseY - 170);
    const pullRadius = opts.pullRadius ?? 220;
    const pullStrength = clamp01(opts.pullStrength ?? 0);
    const archH = opts.archHeight ?? 145;
    const col = opts.color || "#FACC15";
    const timeSec = opts.timeSec || 0;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const span = (x1 - x0) / count;

    for (let i = 0; i < count; i++) {
      const cx = x0 + (i + 0.5) * span;
      const dist = Math.abs(cx - pullX);
      const localPull = pullStrength * Math.max(0, 1 - dist / pullRadius);

      // 3 nested arches per emitter
      for (let k = 0; k < 3; k++) {
        const w = span * (0.28 + k * 0.17);
        const h = archH * (0.48 + k * 0.28) * (1 + Math.sin(timeSec * 3 + i + k) * 0.03);
        const axL = cx - w;
        const axR = cx + w;
        const ctrlX = lerp(cx, pullX, localPull * 0.65);
        const ctrlY = lerp(baseY - h, pullY, localPull * 0.85);

        ctx.strokeStyle = col;
        ctx.globalAlpha = (0.26 + k * 0.14) * (1 + localPull * 0.55);
        ctx.lineWidth = 1.6 + localPull * 1.4;
        ctx.shadowColor = col;
        ctx.shadowBlur = 10 + localPull * 14;

        ctx.beginPath();
        ctx.moveTo(axL, baseY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, axR, baseY);
        ctx.stroke();
      }
      // Emitter pad
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = "#E2E8F0";
      roundRect(ctx, cx - 14, baseY - 4, 28, 8, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Isometric Diamond Sensor / Tensor Matrix with Live Value Dip & Scan Line
  function drawSensorGridMatrix(ctx, cx, cy, cols, rows, cellSize, opts = {}) {
    const dipX = opts.dipCol ?? -99;
    const dipY = opts.dipRow ?? -99;
    const dipStrength = clamp01(opts.dipStrength ?? 0);
    const scanY = opts.scanRow ?? -1;
    const accent = opts.accent || "#FACC15";

    ctx.save();
    ctx.translate(cx, cy);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = (c - (cols - 1) / 2) * cellSize;
        const dy = (r - (rows - 1) / 2) * (cellSize * 0.72);
        const d = Math.hypot(c - dipX, r - dipY);
        const dip = dipStrength * Math.max(0, 1 - d / 2.2);
        const val = Math.round(100 - dip * 38);
        const isScan = Math.abs(r - scanY) < 0.55;

        // Diamond electrode cell
        const hw = cellSize * 0.45;
        const hh = cellSize * 0.32;
        ctx.beginPath();
        ctx.moveTo(dx, dy - hh);
        ctx.lineTo(dx + hw, dy);
        ctx.lineTo(dx, dy + hh);
        ctx.lineTo(dx - hw, dy);
        ctx.closePath();

        ctx.fillStyle = dip > 0.15
          ? `rgba(250,204,21,${0.12 + dip * 0.38})`
          : (isScan ? "rgba(56,189,248,0.22)" : "rgba(255,255,255,0.045)");
        ctx.fill();
        ctx.strokeStyle = dip > 0.15 ? accent : (isScan ? "#38BDF8" : "rgba(255,255,255,0.16)");
        ctx.lineWidth = dip > 0.15 ? 2.2 : 1.1;
        ctx.stroke();

        // Numeric readout inside cell
        ctx.fillStyle = dip > 0.25 ? "#FFFFFF" : "rgba(255,255,255,0.52)";
        ctx.font = `${dip > 0.25 ? "800" : "600"} ${Math.round(cellSize * 0.22)}px 'DejaVu Sans Mono', monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(val), dx, dy);
      }
    }
    ctx.restore();
  }

  // 6. Real-Time 3D-Projected Embedding / PCA Particle Cloud
  function drawVectorCloud3D(ctx, cx, cy, radius, timeSec, opts = {}) {
    const count = opts.count || 160;
    const rotY = timeSec * (opts.speed ?? 0.55);
    const rotX = opts.tiltX ?? 0.32;
    const accent = opts.accent || "#FACC15";
    const showAxis = opts.showAxis !== false;

    const pts = [];
    for (let i = 0; i < count; i++) {
      // Deterministic elongated 3D ellipsoid cloud
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const u = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233) * 19341.123;
      const v = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425) * 91823.77;
      const w = s3 - Math.floor(s3);

      const px = (u - 0.5) * 2.1 * radius;
      const py = (v - 0.5) * 0.95 * radius;
      const pz = (w - 0.5) * 0.95 * radius;

      // Rotate Y then X
      const x1 = px * Math.cos(rotY) - pz * Math.sin(rotY);
      const z1 = px * Math.sin(rotY) + pz * Math.cos(rotY);
      const y2 = py * Math.cos(rotX) - z1 * Math.sin(rotX);
      const z2 = py * Math.sin(rotX) + z1 * Math.cos(rotX);

      const depth = 650 / (650 - z2);
      pts.push({ x: cx + x1 * depth, y: cy + y2 * depth, z: z2, r: (2.2 + (i % 4) * 0.85) * depth, hi: i % 9 === 0 });
    }
    pts.sort((a, b) => a.z - b.z);

    ctx.save();
    if (showAxis) {
      // Glowing principal axis bar
      const ax = radius * 1.18 * Math.cos(rotY);
      const az = radius * 1.18 * Math.sin(rotY);
      const ay = -az * Math.sin(rotX);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(cx - ax, cy - ay);
      ctx.lineTo(cx + ax, cy + ay);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    for (const p of pts) {
      const a = clamp01(0.28 + (p.z + radius) / (2.2 * radius));
      ctx.fillStyle = p.hi ? accent : `rgba(226,232,240,${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Intelligent AI Attention / Token Routing Simulation (Abstract AI made tactile!)
  function drawAttentionGraphSim(ctx, cx, cy, w, h, tokens, activeIdx, weights, timeSec, opts = {}) {
    const dark = opts.dark !== false;
    const accent = opts.accent || "#FACC15";
    const n = tokens.length;
    const step = w / Math.max(1, n);
    const baseY = cy + h * 0.22;

    ctx.save();
    // Draw curved volumetric attention arcs from activeIdx to every other token
    const srcX = cx - w / 2 + (activeIdx + 0.5) * step;
    for (let i = 0; i < n; i++) {
      if (i === activeIdx) continue;
      const wt = clamp01(weights[i] ?? 0.2);
      const dstX = cx - w / 2 + (i + 0.5) * step;
      const midX = (srcX + dstX) / 2;
      const arcH = 95 + Math.abs(dstX - srcX) * 0.42;

      ctx.save();
      if (dark) ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = wt > 0.55 ? accent : (dark ? "#38BDF8" : "#2563EB");
      ctx.globalAlpha = 0.18 + wt * 0.82;
      ctx.lineWidth = 1.5 + wt * 6.5;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = wt * 22;
      ctx.beginPath();
      ctx.moveTo(srcX, baseY - 34);
      ctx.quadraticCurveTo(midX, baseY - 34 - arcH, dstX, baseY - 34);
      ctx.stroke();

      // Animated pulse bead traveling along high-weight arcs
      if (wt > 0.45) {
        const u = (timeSec * 0.85 + i * 0.19) % 1;
        const bx = (1 - u) * (1 - u) * srcX + 2 * (1 - u) * u * midX + u * u * dstX;
        const by = (1 - u) * (1 - u) * (baseY - 34) + 2 * (1 - u) * u * (baseY - 34 - arcH) + u * u * (baseY - 34);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(bx, by, 4 + wt * 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Draw token chips + live attention weight bars underneath
    for (let i = 0; i < n; i++) {
      const tx = cx - w / 2 + (i + 0.5) * step;
      const isAct = i === activeIdx;
      const wt = isAct ? 1.0 : clamp01(weights[i] ?? 0.15);
      const chipW = Math.min(step - 14, 150);

      roundRect(ctx, tx - chipW / 2, baseY - 30, chipW, 60, 12);
      ctx.fillStyle = isAct ? accent : (dark ? "rgba(255,255,255,0.08)" : "#FFFFFF");
      ctx.fill();
      ctx.strokeStyle = isAct ? "#FFFFFF" : (dark ? "rgba(255,255,255,0.22)" : "#CBD5E1");
      ctx.lineWidth = isAct ? 2.5 : 1.5;
      ctx.stroke();

      ctx.fillStyle = isAct ? "#0F172A" : (dark ? "#F8FAFC" : "#0F172A");
      ctx.font = `800 22px 'DejaVu Sans Mono', monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tokens[i], tx, baseY);

      // Weight percentage bar below
      const barH = 72 * wt;
      roundRect(ctx, tx - 16, baseY + 46, 32, Math.max(8, barH), 6);
      ctx.fillStyle = isAct ? accent : (wt > 0.55 ? accent : (dark ? "#38BDF8" : "#2563EB"));
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = dark ? "rgba(255,255,255,0.72)" : "#475569";
      ctx.font = "700 17px 'DejaVu Sans Mono', monospace";
      ctx.fillText(`${Math.round(wt * 100)}%`, tx, baseY + 136);
    }
    ctx.restore();
  }

  // 8. Multi-Layer Neural / Distributed Pipeline Signal Simulation
  function drawNeuralFlowSim(ctx, cx, cy, w, h, layerSizes, timeSec, opts = {}) {
    const accent = opts.accent || "#38BDF8";
    const hiCol = opts.highlightColor || "#FACC15";
    const L = layerSizes.length;
    const xStep = w / Math.max(1, L - 1);
    const coords = [];

    for (let l = 0; l < L; l++) {
      const n = layerSizes[l];
      const lx = cx - w / 2 + l * xStep;
      const yStep = h / Math.max(1, n);
      const col = [];
      for (let i = 0; i < n; i++) {
        col.push({ x: lx, y: cy - h / 2 + (i + 0.5) * yStep });
      }
      coords.push(col);
    }

    ctx.save();
    // Synapses + moving signal packets
    for (let l = 0; l < L - 1; l++) {
      for (let i = 0; i < coords[l].length; i++) {
        for (let j = 0; j < coords[l + 1].length; j++) {
          const a = coords[l][i], b = coords[l + 1][j];
          const hot = (i + j + l) % 3 === 0;
          ctx.strokeStyle = hot ? accent : "rgba(255,255,255,0.12)";
          ctx.lineWidth = hot ? 2.0 : 1.0;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.bezierCurveTo((a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y);
          ctx.stroke();

          if (hot) {
            const u = (timeSec * 0.75 + l * 0.27 + i * 0.13) % 1;
            const px = lerp(a.x, b.x, u);
            const py = lerp(a.y, b.y, u);
            ctx.fillStyle = hiCol;
            ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // Nodes
    for (let l = 0; l < L; l++) {
      for (let i = 0; i < coords[l].length; i++) {
        const p = coords[l][i];
        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4 - l * 0.9 + i);
        ctx.fillStyle = "#0F172A";
        ctx.strokeStyle = pulse > 0.85 ? hiCol : accent;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 9. Realistic Shaded Mobile Device Frame (Dark Titanium + Dynamic Island + Glass)
  function drawRealisticPhoneFrame(ctx, cx, cy, w, h, opts = {}) {
    ctx.save();
    ctx.translate(cx, cy);
    // Outer titanium chassis
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 45;
    ctx.shadowOffsetY = 18;
    roundRect(ctx, -w / 2, -h / 2, w, h, 58);
    ctx.fillStyle = "#1E222B";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#475569";
    ctx.stroke();

    // Inner screen
    const pad = 16;
    roundRect(ctx, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2, 44);
    ctx.fillStyle = opts.screenBg || "#090B10";
    ctx.fill();

    // Dynamic Island
    roundRect(ctx, -56, -h / 2 + pad + 14, 112, 30, 15);
    ctx.fillStyle = "#000000";
    ctx.fill();
    ctx.restore();
  }

  global.VEXP_SIM = {
    drawObsidianStage,
    drawLabWhiteStage,
    drawHairlineCallout,
    drawSelectionBox,
    drawFieldArches,
    drawSensorGridMatrix,
    drawVectorCloud3D,
    drawAttentionGraphSim,
    drawNeuralFlowSim,
    drawRealisticPhoneFrame,
  };
})(typeof window !== "undefined" ? window : globalThis);
