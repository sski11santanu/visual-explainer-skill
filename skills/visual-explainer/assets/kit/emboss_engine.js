/* ============================================================================
 * Visual Explainer v9.2 — Embossed 2D Core Engine, Palettes, Scenery & Diagrams
 * Tactile layered 2D elevation graphics (Kurzgesagt + Apple Keynote aesthetic)
 * with organic Bézier landscapes, crisp flat typography, and 2D flowcharts.
 * ============================================================================ */
window.VEXP_2D = (function () {
  const THEMES = {
    viceSunset: {
      name: "viceSunset",
      skyTop: "#2A223B",
      skyMid: "#66405E",
      skyLow: "#C66D64",
      skyHorizon: "#E8B189",
      sunCore: "#FFF4DC",
      sunOuter: "#F2A07B",
      mtFar: "#5E4367",
      mtMid: "#473255",
      mtNear: "#332542",
      mtSnow: "#F8E5D8",
      mtSnowShade: "#C9A3B8",
      mistColor: "rgba(232, 177, 137, 0.34)",
      waterTop: "#2A7A8C",
      waterBot: "#1B5266",
      sandTop: "#E8CEAC",
      sandBot: "#D4B38A",
      roadAsphalt: "#2B303D",
      roadCurb: "#E2DACD",
      cardBg: "rgba(20, 24, 38, 0.88)",
      cardText: "#F8FAFC",
      cardSub: "#CBD5E1",
    },
    daylightCrisp: {
      name: "daylightCrisp",
      skyTop: "#4984BE",
      skyMid: "#7DB3DF",
      skyLow: "#BBDDF2",
      skyHorizon: "#E5F2FA",
      sunCore: "#FFFDF4",
      sunOuter: "#F7DF9E",
      mtFar: "#8BA6BE",
      mtMid: "#6684A0",
      mtNear: "#4A6782",
      mtSnow: "#F7FAFC",
      mtSnowShade: "#C5D7E8",
      mistColor: "rgba(229, 242, 250, 0.56)",
      waterTop: "#368DA3",
      waterBot: "#24667B",
      grassTop: "#6FA87C",
      grassMid: "#578F67",
      grassBot: "#427552",
      roadAsphalt: "#2E3440",
      roadCurb: "#E6E2D8",
      cardBg: "rgba(20, 27, 42, 0.88)",
      cardText: "#F8FAFC",
      cardSub: "#CBD5E1",
    },
    studioCream: {
      name: "studioCream",
      bgTop: "#F8F4EC",
      bgBot: "#EAE2D3",
      gridDot: "rgba(15, 23, 42, 0.085)",
      cardBg: "#FFFFFF",
      cardBgAlt: "#F5F0E6",
      cardBorder: "rgba(15, 23, 42, 0.10)",
      cardShadow: "rgba(15, 23, 42, 0.13)",
      cardText: "#0F172A",
      cardSub: "#475569",
    },
    editorialStone: {
      name: "editorialStone",
      bgTop: "#F3EFE7",
      bgBot: "#E2DBD0",
      gridDot: "rgba(30, 41, 59, 0.075)",
      gridLine: "rgba(71, 85, 105, 0.07)",
      cardBg: "#FFFFFF",
      cardBorder: "rgba(30, 41, 59, 0.12)",
      cardShadow: "rgba(15, 23, 42, 0.14)",
      cardText: "#1E293B",
      cardSub: "#475569",
    },
    editorialPaper: {
      name: "editorialPaper",
      bgTop: "#F1F5F8",
      bgBot: "#E0E8F0",
      gridDot: "rgba(30, 58, 95, 0.075)",
      gridLine: "rgba(51, 88, 128, 0.08)",
      cardBg: "#FFFFFF",
      cardBorder: "rgba(30, 58, 95, 0.12)",
      cardShadow: "rgba(15, 23, 42, 0.13)",
      cardText: "#0F172A",
      cardSub: "#475569",
    },
    tacticalSlate: {
      name: "tacticalSlate",
      bgTop: "#0C1322",
      bgBot: "#142038",
      gridLine: "rgba(56, 189, 248, 0.09)",
      cardBg: "rgba(20, 30, 50, 0.92)",
      cardBorder: "rgba(148, 163, 184, 0.22)",
      cardShadow: "rgba(0, 0, 0, 0.45)",
      cardText: "#F8FAFC",
      cardSub: "#94A3B8",
    },
  };

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  /** Tactile embossed 2D card with ambient drop shadow, inner top bevel, and bottom shade. */
  function drawEmbossedCard(ctx, x, y, w, h, r = 22, opts = {}) {
    const fill = opts.fill || "#FFFFFF";
    const fill2 = opts.fill2 || null;
    const border = opts.border || "rgba(15, 23, 42, 0.10)";
    const shadowColor = opts.shadow || "rgba(15, 23, 42, 0.16)";
    const shadowBlur = opts.shadowBlur ?? 26;
    const shadowY = opts.shadowY ?? 12;
    const topBevel = opts.topBevel || "rgba(255, 255, 255, 0.42)";
    const botBevel = opts.botBevel || "rgba(0, 0, 0, 0.12)";

    ctx.save();
    // 1) Soft ambient elevation shadow
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = shadowY;
    roundRectPath(ctx, x, y, w, h, r);
    if (fill2) {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, fill);
      g.addColorStop(1, fill2);
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = fill;
    }
    ctx.fill();
    ctx.restore();

    // 2) Crisp inner top bevel & bottom shade (emboss relief)
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = topBevel;
    ctx.fillRect(x, y, w, 3);
    ctx.fillStyle = botBevel;
    ctx.fillRect(x, y + h - 4, w, 4);
    ctx.restore();

    // 3) Crisp outer stroke
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = border;
    ctx.lineWidth = opts.borderWidth || 2;
    ctx.stroke();
    ctx.restore();
  }

  /** Ultra-minimal embossed 1-3 word top pill badge (stays cleanly in safe zone). */
  function drawMinimalPill(ctx, cx, cy, text, accent = "#38BDF8", opts = {}) {
    const dark = opts.dark !== false;
    const fontSize = opts.fontSize || 30;
    const alpha = opts.alpha ?? 1;
    const scale = opts.scale ?? 1;
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.font = `800 ${fontSize}px "Inter", system-ui, sans-serif`;
    const tw = ctx.measureText(text).width;
    const padX = 28;
    const dotSpace = 22;
    const w = tw + padX * 2 + dotSpace;
    const h = fontSize + 28;
    const x = -w / 2;
    const y = -h / 2;

    drawEmbossedCard(ctx, x, y, w, h, h / 2, {
      fill: dark ? "rgba(15, 22, 38, 0.90)" : "#FFFFFF",
      border: accent,
      borderWidth: 2.5,
      shadow: "rgba(0, 0, 0, 0.28)",
      shadowBlur: 20,
      shadowY: 8,
      topBevel: dark ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.8)",
    });

    // Glowing indicator dot
    ctx.beginPath();
    ctx.arc(x + 26, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    // Crisp flat text
    ctx.fillStyle = dark ? "#F8FAFC" : "#0F172A";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + 44, 1);
    ctx.restore();
  }

  /** Studio Cream or Tactical Slate flat editorial backdrop with subtle dot/line grid. */
  function drawEditorialBackdrop(ctx, themeName = "studioCream", timeSec = 0) {
    const t = THEMES[themeName] || THEMES.studioCream;
    const g = ctx.createLinearGradient(0, 0, 0, 1920);
    g.addColorStop(0, t.bgTop);
    g.addColorStop(1, t.bgBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1920);

    if (themeName === "studioCream" || themeName === "editorialStone" || themeName === "editorialPaper") {
      ctx.fillStyle = t.gridDot;
      for (let gx = 40; gx < 1080; gx += 48) {
        for (let gy = 40; gy < 1920; gy += 48) {
          ctx.beginPath();
          ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.strokeStyle = t.gridLine;
      ctx.lineWidth = 1.5;
      const shift = (timeSec * 12) % 64;
      for (let gx = -64; gx <= 1144; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0); ctx.lineTo(gx, 1920); ctx.stroke();
      }
      for (let gy = -64 + shift; gy <= 1984; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, gy); ctx.lineTo(1080, gy); ctx.stroke();
      }
    }
  }

  /** Full-bleed sky gradient with multi-ring glowing sun and warm horizon atmosphere. */
  function drawParallaxSky(ctx, themeName, timeSec, cam = {}) {
    const t = THEMES[themeName] || THEMES.daylightCrisp;
    const g = ctx.createLinearGradient(0, 0, 0, 980);
    g.addColorStop(0, t.skyTop);
    g.addColorStop(0.45, t.skyMid);
    g.addColorStop(0.78, t.skyLow);
    g.addColorStop(1, t.skyHorizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1120);

    // Sun with layered concentric atmospheric halos
    const sunX = 760 - (cam.x || 0) * 0.06;
    const sunY = (themeName === "viceSunset" ? 560 : 370) - (cam.y || 0) * 0.06;
    const sunR = themeName === "viceSunset" ? 132 : 98;

    const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 3.4);
    halo.addColorStop(0, themeName === "viceSunset" ? "rgba(255, 195, 113, 0.55)" : "rgba(255, 245, 196, 0.50)");
    halo.addColorStop(0.45, themeName === "viceSunset" ? "rgba(244, 114, 182, 0.18)" : "rgba(255, 245, 210, 0.16)");
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Sun disc
    const sg = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
    sg.addColorStop(0, t.sunCore);
    sg.addColorStop(1, t.sunOuter);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Organic Multi-Ridge Alpine Mountain Range (ZERO cartoonish sharp triangles!).
   * Uses layered undulating cubic-Bézier silhouettes, sunlit ridge highlights,
   * soft alpine snow drifts, and horizon atmospheric haze.
   */
  function drawOrganicMountainRange(ctx, themeName, baseY = 820, cam = {}) {
    const t = THEMES[themeName] || THEMES.daylightCrisp;
    const isSunset = themeName === "viceSunset";

    function drawRidge(points, colorTop, colorBot, depth, detailOpts = null) {
      ctx.save();
      VEXP_PHYSICS.applyParallax(ctx, cam, depth, 540, baseY);

      // Realistic sculpted alpine ridge line (crisp natural peaks + gently curved saddles, never dome blobs!)
      ctx.beginPath();
      ctx.moveTo(-380, baseY + 340);
      ctx.lineTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        const cx = p0[0] + (p1[0] - p0[0]) * 0.52;
        const cy = p0[1] + (p1[1] - p0[1]) * 0.42;
        ctx.quadraticCurveTo(cx, cy, p1[0], p1[1]);
      }
      ctx.lineTo(1520, baseY + 340);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseY - 460, 0, baseY + 40);
      grad.addColorStop(0, colorTop);
      grad.addColorStop(1, colorBot);
      ctx.fillStyle = grad;
      ctx.fill();

      if (detailOpts) {
        ctx.save();
        ctx.clip();

        // Sculpted multi-facet geological slopes (shadowed west face + sunlit east face + rock ridges)
        for (const pk of detailOpts.peaks) {
          const [px, py, pw, ph] = pk;
          // Cool shadowed western valley slope
          ctx.fillStyle = isSunset ? "rgba(24, 16, 40, 0.28)" : "rgba(18, 36, 62, 0.22)";
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - pw * 0.14, py + ph * 1.4);
          ctx.lineTo(px - pw * 1.65, baseY + 180);
          ctx.lineTo(px + pw * 0.08, baseY + 180);
          ctx.closePath();
          ctx.fill();

          // Sunlit eastern limestone/granite facet
          ctx.fillStyle = isSunset ? "rgba(255, 214, 180, 0.16)" : "rgba(255, 255, 255, 0.17)";
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + pw * 0.22, py + ph * 1.25);
          ctx.lineTo(px + pw * 1.55, baseY + 160);
          ctx.lineTo(px + pw * 0.10, baseY + 160);
          ctx.closePath();
          ctx.fill();

          // Subtle geological rock striations
          ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px + 6, py + 24);
          ctx.lineTo(px + pw * 0.72, py + ph * 2.1);
          ctx.moveTo(px - 12, py + 42);
          ctx.lineTo(px - pw * 0.78, py + ph * 2.2);
          ctx.stroke();

          // Natural tapered snowcap & V-shaped snow gullies (strictly bounded to peak width!)
          ctx.beginPath();
          ctx.moveTo(px, py - 4);
          ctx.lineTo(px + pw * 0.92, py + ph * 0.95);
          ctx.lineTo(px + pw * 0.48, py + ph * 0.68);
          ctx.lineTo(px + pw * 0.18, py + ph * 1.05);
          ctx.lineTo(px - pw * 0.06, py + ph * 0.72);
          ctx.lineTo(px - pw * 0.36, py + ph * 1.02);
          ctx.lineTo(px - pw * 0.62, py + ph * 0.70);
          ctx.lineTo(px - pw * 0.92, py + ph * 0.92);
          ctx.closePath();
          const sg = ctx.createLinearGradient(px - pw * 0.7, py, px + pw * 0.7, py + ph);
          sg.addColorStop(0, t.mtSnowShade);
          sg.addColorStop(0.50, t.mtSnow);
          sg.addColorStop(1, t.mtSnow);
          ctx.fillStyle = sg;
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Layer 1: Towering distant alpine massif (depth 0.10)
    drawRidge([
      [-340, baseY - 120], [-140, baseY - 285], [30, baseY - 195],
      [215, baseY - 415], [360, baseY - 245], [535, baseY - 365],
      [675, baseY - 240], [845, baseY - 440], [1035, baseY - 235],
      [1230, baseY - 335], [1480, baseY - 135],
    ], t.mtFar, t.mtFar, 0.10, {
      peaks: [
        [215, baseY - 415, 110, 108],
        [535, baseY - 365, 92, 86],
        [845, baseY - 440, 118, 116],
      ],
    });

    const mist1 = ctx.createLinearGradient(0, baseY - 240, 0, baseY + 20);
    mist1.addColorStop(0, "rgba(255,255,255,0)");
    mist1.addColorStop(1, t.mistColor);
    ctx.fillStyle = mist1;
    ctx.fillRect(0, baseY - 240, 1080, 260);

    // Layer 2: Sculpted secondary alpine range (depth 0.19)
    drawRidge([
      [-320, baseY - 75], [-60, baseY - 235], [155, baseY - 135],
      [385, baseY - 305], [575, baseY - 160], [745, baseY - 255],
      [965, baseY - 295], [1185, baseY - 155], [1460, baseY - 80],
    ], t.mtMid, t.mtNear, 0.19, {
      peaks: [
        [385, baseY - 305, 88, 76],
        [965, baseY - 295, 84, 72],
      ],
    });

    const mistMid = ctx.createLinearGradient(0, baseY - 135, 0, baseY + 22);
    mistMid.addColorStop(0, "rgba(255,255,255,0)");
    mistMid.addColorStop(1, t.mistColor);
    ctx.fillStyle = mistMid;
    ctx.fillRect(0, baseY - 135, 1080, 157);

    // Layer 3: Mid-near forested ridges (depth 0.27)
    drawRidge([
      [-300, baseY - 30], [20, baseY - 140], [250, baseY - 78],
      [515, baseY - 170], [750, baseY - 88], [1015, baseY - 150],
      [1260, baseY - 88], [1460, baseY - 25],
    ], t.mtNear, t.mtNear, 0.27, null);

    // Layer 4: Low rolling foothills (depth 0.34)
    drawRidge([
      [-280, baseY + 12], [60, baseY - 68], [310, baseY - 34],
      [600, baseY - 82], [880, baseY - 40], [1160, baseY - 72], [1440, baseY + 12],
    ], isSunset ? "#3A2B48" : "#4E7369", isSunset ? "#2B2038" : "#3E6158", 0.34, null);

    const mist2 = ctx.createLinearGradient(0, baseY - 65, 0, baseY + 26);
    mist2.addColorStop(0, "rgba(255,255,255,0)");
    mist2.addColorStop(1, t.mistColor);
    ctx.fillStyle = mist2;
    ctx.fillRect(0, baseY - 65, 1080, 91);
  }

  /** Fluffy backlit multi-puff clouds drifting smoothly across the sky. */
  function drawParallaxClouds(ctx, clouds, timeSec, themeName, cam = {}) {
    const isSunset = themeName === "viceSunset";
    ctx.save();
    VEXP_PHYSICS.applyParallax(ctx, cam, 0.12, 540, 420);
    for (const c of clouds) {
      const x = VEXP_PHYSICS.wrapX(c.x, c.speed, timeSec, 1080, 260);
      const y = c.y + Math.sin(timeSec * 0.6 + c.seed) * 4;
      const s = c.scale || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.globalAlpha = c.alpha ?? 0.92;

      // Subtle shaded base puff
      ctx.fillStyle = isSunset ? "rgba(214, 134, 156, 0.55)" : "rgba(186, 220, 248, 0.55)";
      roundRectPath(ctx, -78, 4, 156, 30, 15);
      ctx.fill();

      // Sunlit multi-puff silhouette
      const g = ctx.createLinearGradient(0, -48, 0, 26);
      g.addColorStop(0, isSunset ? "#FFF1E6" : "#FFFFFF");
      g.addColorStop(1, isSunset ? "#F7C5B8" : "#E3F2FD");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(-44, 4, 28, 0, Math.PI * 2);
      ctx.arc(-10, -14, 38, 0, Math.PI * 2);
      ctx.arc(32, -4, 31, 0, Math.PI * 2);
      ctx.arc(58, 8, 22, 0, Math.PI * 2);
      ctx.fill();
      roundRectPath(ctx, -68, 2, 144, 26, 13);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /** Lively animated wing-flapping bird flock gliding across sky. */
  function drawBirdFlock(ctx, birds, timeSec, color = "rgba(30, 27, 56, 0.68)", cam = {}) {
    ctx.save();
    VEXP_PHYSICS.applyParallax(ctx, cam, 0.22, 540, 460);
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    for (const b of birds) {
      const x = VEXP_PHYSICS.wrapX(b.x, b.speed, timeSec, 1080, 180);
      const y = b.y + Math.sin(timeSec * 1.4 + b.seed) * 10;
      const flap = Math.sin(timeSec * (5.2 + (b.seed % 2)) + b.seed * 3.1) * 7;
      const s = b.scale || 1;
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(x - 14 * s, y + flap * s);
      ctx.quadraticCurveTo(x - 6 * s, y - 6 * s, x, y);
      ctx.quadraticCurveTo(x + 6 * s, y - 6 * s, x + 14 * s, y + flap * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Tactile embossed 2D Flowchart Node with icon badge, flat crisp typography, and spring-in. */
  function drawFlowNode(ctx, cx, cy, w, h, title, sub, accent, progress = 1, opts = {}) {
    const p = VEXP_PHYSICS.clamp01(progress);
    if (p <= 0.01) return;
    const sc = 0.86 + 0.14 * VEXP_PHYSICS.easeOutBack(p, 1.3);
    const dark = opts.dark === true;

    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 1.6);
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);

    drawEmbossedCard(ctx, -w / 2, -h / 2, w, h, 24, {
      fill: dark ? "#182338" : "#FFFFFF",
      fill2: dark ? "#111A2B" : "#F8F6F1",
      border: accent,
      borderWidth: 2.8,
      shadow: dark ? "rgba(0,0,0,0.45)" : "rgba(15, 23, 42, 0.14)",
      shadowBlur: 28,
      shadowY: 12,
      topBevel: dark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.92)",
    });

    // Left accent bar
    roundRectPath(ctx, -w / 2 + 12, -h / 2 + 16, 8, h - 32, 4);
    ctx.fillStyle = accent;
    ctx.fill();

    // Optional icon badge
    let textX = -w / 2 + 40;
    if (opts.badgeText) {
      const bx = -w / 2 + 64;
      ctx.beginPath();
      ctx.arc(bx, 0, 28, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = '900 22px "Inter", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(opts.badgeText, bx, 1);
      textX = bx + 46;
    }

    // Crisp flat title & subtitle
    ctx.textAlign = opts.center ? "center" : "left";
    const tx = opts.center ? 0 : textX;
    ctx.fillStyle = dark ? "#F8FAFC" : "#0F172A";
    ctx.font = `800 ${opts.titleSize || 30}px "Inter", system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(title, tx, sub ? -14 : 0);

    if (sub) {
      ctx.fillStyle = dark ? "#94A3B8" : "#475569";
      ctx.font = `600 ${opts.subSize || 21}px "Inter", system-ui, sans-serif`;
      ctx.fillText(sub, tx, 20);
    }
    ctx.restore();
  }

  /** Smooth animated 2D Bézier Flowchart Arrow with traveling glowing data pulses. */
  function drawFlowArrow(ctx, x1, y1, x2, y2, opts = {}) {
    const p = VEXP_PHYSICS.clamp01(opts.progress ?? 1);
    if (p <= 0.01) return;
    const accent = opts.accent || "#38BDF8";
    const timeSec = opts.timeSec || 0;
    const cpx1 = opts.cpx1 ?? x1;
    const cpy1 = opts.cpy1 ?? (y1 + y2) * 0.5;
    const cpx2 = opts.cpx2 ?? x2;
    const cpy2 = opts.cpy2 ?? (y1 + y2) * 0.5;

    function bezierPt(t) {
      const u = 1 - t;
      return {
        x: u*u*u*x1 + 3*u*u*t*cpx1 + 3*u*t*t*cpx2 + t*t*t*x2,
        y: u*u*u*y1 + 3*u*u*t*cpy1 + 3*u*t*t*cpy2 + t*t*t*y2,
      };
    }

    ctx.save();
    // Soft glow behind arrow
    ctx.strokeStyle = accent;
    ctx.lineWidth = opts.width || 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    const steps = 40;
    const maxStep = Math.max(1, Math.floor(steps * p));
    for (let i = 0; i <= maxStep; i++) {
      const pt = bezierPt(i / steps);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    // Arrowhead at tip
    const tip = bezierPt(p);
    const prev = bezierPt(Math.max(0, p - 0.04));
    const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x - 16 * Math.cos(ang - 0.48), tip.y - 16 * Math.sin(ang - 0.48));
    ctx.lineTo(tip.x - 16 * Math.cos(ang + 0.48), tip.y - 16 * Math.sin(ang + 0.48));
    ctx.closePath();
    ctx.fill();

    // Traveling glowing signal pulses once arrow is mostly drawn
    if (p > 0.7 && opts.pulses !== false) {
      for (let k = 0; k < 2; k++) {
        const ptT = ((timeSec * 0.75 + k * 0.5) % 1) * p;
        const pt = bezierPt(ptT);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** Clean beveled horizontal gauge bar for GPU load / FPS metrics. */
  function drawGaugeBar(ctx, x, y, w, h, ratio, label, valueText, accent, dark = true) {
    const r = VEXP_PHYSICS.clamp01(ratio);
    ctx.save();
    ctx.font = '700 22px "Inter", system-ui, sans-serif';
    ctx.fillStyle = dark ? "#CBD5E1" : "#475569";
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(label, x, y - 8);
    ctx.textAlign = "right";
    ctx.fillStyle = accent;
    ctx.font = '800 24px "Inter", system-ui, sans-serif';
    ctx.fillText(valueText, x + w, y - 8);

    // Track
    roundRectPath(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = dark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)";
    ctx.fill();

    // Fill with top gloss highlight
    if (r > 0.01) {
      const fw = Math.max(h, w * r);
      roundRectPath(ctx, x, y, fw, h, h / 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(x, y, fw, h * 0.38);
      ctx.restore();
    }
    ctx.restore();
  }


  /** v9.2 Rich Realistic Multi-Hue Studio Asset Palettes (14 Vehicles, 16 Architectural Materials, 6 Nature Palettes) */
  const ASSET_PALETTES = {
    vehicles: {
      coralRed:        { base: "#D94B5A", dark: "#9B2C3B", light: "#F28B95", rim: "#FDE2E5" },
      sunsetOrange:    { base: "#D97B48", dark: "#9E4F26", light: "#F0AE86", rim: "#FCE6D6" },
      electricCobalt:  { base: "#4A7BB8", dark: "#2F5485", light: "#87B0DE", rim: "#DCE9F7" },
      mintEmerald:     { base: "#47997A", dark: "#2D6B54", light: "#84C7AD", rim: "#D9F2E7" },
      buttercupGold:   { base: "#D9A84E", dark: "#9C7328", light: "#F0CE86", rim: "#FCF0D4" },
      lavenderIris:    { base: "#7B6BA8", dark: "#53447A", light: "#ABA0CC", rim: "#E6E2F5" },
      tealLagoon:      { base: "#3D8A8C", dark: "#265E61", light: "#7BB8BA", rim: "#D4ECEC" },
      pearlWhite:      { base: "#ECEBE6", dark: "#9EA3AD", light: "#FFFFFF", rim: "#FFFFFF" },
      sageGreen:       { base: "#5E8C6A", dark: "#3D6147", light: "#93BA9D", rim: "#DCECE0" },
      copperBronze:    { base: "#B86B43", dark: "#824526", light: "#D99C7A", rim: "#F5DFD0" },
      champagneSilver: { base: "#C9C4B8", dark: "#8E897E", light: "#E8E4DA", rim: "#FAF8F4" },
      deepOlive:       { base: "#556B45", dark: "#37472C", light: "#859C73", rim: "#D8E3CE" },
      dustyPlum:       { base: "#7A5478", dark: "#523550", light: "#A883A6", rim: "#E6D8E5" },
      slateGraphite:   { base: "#4A5464", dark: "#2D3440", light: "#7E899B", rim: "#D4DAE3" },
    },
    buildings: {
      terracottaPeach: { c1: "#D99B78", c2: "#B36A4B", winLit: "#FDF6E3" },
      coastalMint:     { c1: "#8AB8AE", c2: "#58877E", winLit: "#FAF3D3" },
      skyCerulean:     { c1: "#84ACC9", c2: "#537C9C", winLit: "#F8FAFC" },
      warmSandstone:   { c1: "#DEC59B", c2: "#B59669", winLit: "#FFFDF5" },
      coralRose:       { c1: "#CF8A94", c2: "#9E5863", winLit: "#FDF2D8" },
      periwinkle:      { c1: "#8E96B8", c2: "#5E668A", winLit: "#FAF0C8" },
      sageOlive:       { c1: "#95B397", c2: "#648267", winLit: "#FDF8E8" },
      butterCream:     { c1: "#E8E2D5", c2: "#BFB7A6", winLit: "#6B9EC4" },
      slateTeal:       { c1: "#6C95A8", c2: "#466A7D", winLit: "#FAF0C8" },
      sunsetPlum:      { c1: "#9A7EA8", c2: "#694F78", winLit: "#F8E3B4" },
      ochreBrick:      { c1: "#C47D4E", c2: "#96552F", winLit: "#FDF5DC" },
      limestoneIvory:  { c1: "#E6DEC8", c2: "#C4B89E", winLit: "#6B8FA8" },
      forestGlass:     { c1: "#4E7D6E", c2: "#32594E", winLit: "#FAF0CA" },
      warmTaupe:       { c1: "#B8A898", c2: "#8C7C6E", winLit: "#FFF8E6" },
      copperPatina:    { c1: "#6D9E95", c2: "#47736B", winLit: "#FAF2D4" },
      blushStucco:     { c1: "#DFB4A8", c2: "#B58478", winLit: "#FFF7E8" },
    },
    nature: {
      springEmerald:   ["#245238", "#336B4A", "#46845E", "#62A176", "#96C49E"],
      goldenOlive:     ["#43572A", "#587037", "#718C4A", "#8FA862", "#BACD92"],
      coastalTeal:     ["#204E4B", "#2E6A65", "#41857F", "#5DA39D", "#91C7C2"],
      warmAutumn:      ["#7D3D24", "#9E5232", "#BF6B42", "#D98C5E", "#EDBA94"],
      alpinePine:      ["#1B3D30", "#275241", "#356B55", "#4D876E", "#77AD95"],
      jacarandaBloom:  ["#4F4278", "#685899", "#8372B8", "#A192D4", "#C8BFE8"],
    },
  };

  /**
   * v9 2-Tier Grounded Contact + Directional Cast Shadow.
   * Draws a soft elongated directional shadow offset away from the sun PLUS
   * a tight dark ambient-occlusion contact core directly under the object.
   */
  function drawGroundedShadow(ctx, cx, groundY, rx, ry, sunDir = -1, intensity = 1.0) {
    ctx.save();
    // 1) Soft directional cast shadow
    ctx.fillStyle = `rgba(12, 18, 34, ${(0.18 * intensity).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx + sunDir * rx * 0.22, groundY + ry * 0.18, rx * 1.18, ry * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();
    // 2) Tight dark ambient-occlusion contact core
    ctx.fillStyle = `rgba(8, 12, 24, ${(0.34 * intensity).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, groundY, rx * 0.88, ry * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * v9 Soft Volumetric Sunbeam & Directional Lighting Wash.
   * Gently bathes landscape scenes in warm golden or crisp daylight rays.
   */
  function drawSunbeamWash(ctx, sunX, sunY, themeName = "daylightCrisp", alpha = 0.16) {
    ctx.save();
    const warm = themeName === "viceSunset";
    const col = warm ? `rgba(255, 198, 130, ${alpha})` : `rgba(255, 250, 224, ${alpha})`;
    const grad = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, 960);
    grad.addColorStop(0, col);
    grad.addColorStop(0.55, warm ? `rgba(244, 114, 182, ${(alpha * 0.32).toFixed(3)})` : `rgba(186, 230, 253, ${(alpha * 0.25).toFixed(3)})`);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1250);
    ctx.restore();
  }


  let _grainPattern = null;
  /** v9.1 Subtle Tactile Film/Paper Grain Overlay so gradients feel handcrafted, not flat digital. */
  function drawFilmGrainOverlay(ctx, alpha = 0.032) {
    if (!_grainPattern) {
      const gc = document.createElement("canvas");
      gc.width = 128; gc.height = 128;
      const gctx = gc.getContext("2d");
      const img = gctx.createImageData(128, 128);
      let s = 1337;
      for (let i = 0; i < img.data.length; i += 4) {
        s = (s * 1664525 + 1013904223) >>> 0;
        const v = (s >>> 24) & 255;
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
      _grainPattern = ctx.createPattern(gc, "repeat");
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = _grainPattern;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.restore();
  }


  let _transBufA = null, _transBufB = null;
  function _ensureTransBuf(w, h) {
    if (!_transBufA) {
      _transBufA = document.createElement("canvas");
      _transBufA.width = w; _transBufA.height = h;
      _transBufB = document.createElement("canvas");
      _transBufB.width = w; _transBufB.height = h;
    }
    return [_transBufA, _transBufB];
  }

  /**
   * Smooth 60 FPS Scene Transition Compositor (dissolve | pushLeft | pushRight | pushUp | zoomIn | zoomOut)
   * Eliminates harsh hard cuts between scenes.
   */
  function renderSceneTransition(ctx, w, h, drawFromFn, drawToFn, progress, kind = "dissolve") {
    const p = Math.max(0, Math.min(1, progress));
    // Smooth cubic easeInOut
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const [bufA, bufB] = _ensureTransBuf(w, h);
    const ctxA = bufA.getContext("2d");
    const ctxB = bufB.getContext("2d");
    ctxA.clearRect(0, 0, w, h);
    ctxB.clearRect(0, 0, w, h);
    drawFromFn(ctxA);
    drawToFn(ctxB);

    ctx.save();
    if (kind === "pushLeft") {
      const dx = Math.round(w * e);
      ctx.drawImage(bufA, -dx, 0);
      ctx.drawImage(bufB, w - dx, 0);
    } else if (kind === "pushRight") {
      const dx = Math.round(w * e);
      ctx.drawImage(bufA, dx, 0);
      ctx.drawImage(bufB, dx - w, 0);
    } else if (kind === "pushUp") {
      const dy = Math.round(h * e);
      ctx.drawImage(bufA, 0, -dy);
      ctx.drawImage(bufB, 0, h - dy);
    } else if (kind === "zoomIn") {
      const sA = 1 + 0.14 * e;
      const sB = 0.90 + 0.10 * e;
      ctx.save();
      ctx.globalAlpha = 1 - e;
      ctx.translate(w / 2, h / 2); ctx.scale(sA, sA); ctx.translate(-w / 2, -h / 2);
      ctx.drawImage(bufA, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = e;
      ctx.translate(w / 2, h / 2); ctx.scale(sB, sB); ctx.translate(-w / 2, -h / 2);
      ctx.drawImage(bufB, 0, 0);
      ctx.restore();
    } else {
      // Smooth editorial cross-dissolve with gentle micro-scale breathe
      const sA = 1 - 0.025 * e;
      const sB = 1.025 - 0.025 * e;
      ctx.save();
      ctx.globalAlpha = 1 - e;
      ctx.translate(w / 2, h / 2); ctx.scale(sA, sA); ctx.translate(-w / 2, -h / 2);
      ctx.drawImage(bufA, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = e;
      ctx.translate(w / 2, h / 2); ctx.scale(sB, sB); ctx.translate(-w / 2, -h / 2);
      ctx.drawImage(bufB, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  return {
    THEMES, ASSET_PALETTES, roundRectPath, drawGroundedShadow, drawSunbeamWash, drawFilmGrainOverlay, drawEmbossedCard, drawMinimalPill,
    drawEditorialBackdrop, drawParallaxSky, drawOrganicMountainRange,
    drawParallaxClouds, drawBirdFlock, drawFlowNode, drawFlowArrow, drawGaugeBar, renderSceneTransition,
  };
})();
