/* ============================================================================
 * Visual Explainer v9.2 — Multi-Layer Embossed 2D Assets Library
 * Every asset uses 8-15+ independent complementing layers in crisp 2D elevation:
 *   - Architectural Buildings (strictly horizontal/vertical recessed windows!)
 *   - Organic Swaying Palms & Multi-Cluster Dappled Oaks
 *   - Authentic 3-Tier LOD Sports Car (LOD 2 Faceted -> LOD 1 Mid -> LOD 0 14-Layer Studio)
 *   - Side-Elevation Embossed Helicopter with Spinning Rotors & Strobe
 *   - Flat-Front Studio Desk & Ultrawide Monitor (zero skewed screen text!)
 *   - Top-Down Tactical 2D Frustum Culling City Map
 *   - Restored 3-Platform Embossed Social CTA Outro (FB Pop, IG Cam, YT Swinging Bell)
 * ============================================================================ */
window.VEXP_ASSETS = (function () {
  const { roundRectPath, drawEmbossedCard, drawGroundedShadow, ASSET_PALETTES } = VEXP_2D;
  const { clamp01, lerp, organicSway, easeOutBack, easeOutCubic } = VEXP_PHYSICS;

  /**
   * 12-Layer Front-Elevation Architectural Building.
   * Windows are 100% aligned to the flat building face with recessed frames,
   * interior lighting variety, diagonal glass sky reflections, parapet cornice,
   * rooftop hardware, and soft embossed depth shadow.
   */
  function drawBuilding2D(ctx, x, baseY, w, h, opts = {}) {
    const body1 = opts.color1 || "#3B82F6";
    const body2 = opts.color2 || "#1D4ED8";
    const shade = opts.shade || "rgba(15, 23, 42, 0.22)";
    const winLit = opts.winLit || "#FDE68A";
    const winDark = opts.winDark || "rgba(15, 23, 42, 0.38)";
    const cols = opts.cols || Math.max(3, Math.floor(w / 28));
    const rows = opts.rows || Math.max(4, Math.floor((h - 46) / 30));
    const seed = opts.seed || 1;
    const topY = baseY - h;

    ctx.save();
    // 1) Soft ground/side ambient drop shadow
    ctx.shadowColor = "rgba(10, 15, 30, 0.28)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = -6;
    ctx.shadowOffsetY = 6;
    roundRectPath(ctx, x, topY, w, h, 8);
    const g = ctx.createLinearGradient(x, topY, x + w, baseY);
    g.addColorStop(0, body1);
    g.addColorStop(1, body2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();

    ctx.save();
    // 2) Architectural right-side vertical shadow band (embossed depth)
    ctx.fillStyle = shade;
    ctx.fillRect(x + w * 0.72, topY + 10, w * 0.28, h - 10);

    // 3) Sunlit left rim highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.fillRect(x, topY + 6, 5, h - 6);

    // 4) Roof mechanical penthouse / antenna / AC silhouette
    const roofW = w * 0.44;
    roundRectPath(ctx, x + (w - roofW) * 0.5, topY - 16, roofW, 18, 4);
    ctx.fillStyle = body2;
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.fillRect(x + (w - roofW) * 0.5, topY - 16, roofW, 3);
    if (seed % 2 === 0) {
      ctx.strokeStyle = "rgba(248, 250, 252, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, topY - 16);
      ctx.lineTo(x + w * 0.5, topY - 46);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w * 0.5, topY - 48, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#EF4444";
      ctx.fill();
    }

    // 5) Parapet cornice overhang (embossed horizontal ledge)
    roundRectPath(ctx, x - 5, topY - 4, w + 10, 13, 4);
    ctx.fillStyle = "rgba(255, 255, 255, 0.26)";
    ctx.fill();
    ctx.fillStyle = body1;
    roundRectPath(ctx, x - 4, topY - 2, w + 8, 10, 3);
    ctx.fill();
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    ctx.fillRect(x, topY + 8, w, 5);

    // 6) Perfectly aligned horizontal/vertical recessed window grid
    const padX = 14;
    const padTop = 24;
    const padBot = 36;
    const gapX = 9;
    const gapY = 10;
    const winW = (w - padX * 2 - gapX * (cols - 1)) / cols;
    const winH = (h - padTop - padBot - gapY * (rows - 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = x + padX + c * (winW + gapX);
        const wy = topY + padTop + r * (winH + gapY);
        const hash = Math.sin((r + 1) * 19.3 + (c + 1) * 37.7 + seed * 11.1) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const isLit = frac > (opts.litThreshold ?? 0.56);

        // Recessed window sill shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
        roundRectPath(ctx, wx - 1, wy - 1, winW + 2, winH + 3, 3);
        ctx.fill();

        // Window glass
        ctx.fillStyle = isLit ? winLit : winDark;
        roundRectPath(ctx, wx, wy, winW, winH, 2.5);
        ctx.fill();

        // Subtle glass sky reflection streak
        ctx.fillStyle = isLit ? "rgba(255,255,255,0.38)" : "rgba(255,255,255,0.14)";
        ctx.fillRect(wx + 2, wy + 2, winW * 0.42, 3);

        // Bottom window sill ledge highlight
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(wx - 1, wy + winH + 1, winW + 2, 2);
      }
    }

    // 7) Ground-floor lobby entrance & striped café awning
    const doorW = Math.min(40, w * 0.38);
    const dx = x + (w - doorW) * 0.5;
    roundRectPath(ctx, dx, baseY - 28, doorW, 28, 4);
    ctx.fillStyle = "rgba(15, 23, 42, 0.52)";
    ctx.fill();
    // Striped boutique/café awning
    const awX = dx - 10;
    const awW = doorW + 20;
    roundRectPath(ctx, awX, baseY - 34, awW, 10, 3);
    ctx.fillStyle = seed % 2 === 0 ? "#D94B5A" : "#3D8A8C";
    ctx.fill();
    ctx.fillStyle = "rgba(255, 250, 240, 0.78)";
    for (let sx = awX + 6; sx < awX + awW - 6; sx += 12) {
      ctx.fillRect(sx, baseY - 34, 5, 10);
    }
    // Rooftop AC condenser box
    if (seed % 3 !== 0) {
      roundRectPath(ctx, x + w * 0.72, topY - 12, 18, 12, 2);
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.fill();
    }
    ctx.restore();
  }

  /** Multi-Layer Organic Swaying Palm Tree (2D side elevation). */
  function drawPalmTree2D(ctx, x, baseY, scale = 1.0, timeSec = 0, seed = 0) {
    const sway = organicSway(timeSec, seed, 10, 1.35);
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // v9 2-tier directional grounded shadow
    drawGroundedShadow(ctx, 0, 2, 28, 7.5, -1, 0.9);

    // Curved segmented trunk (8 bark segments with sunlit left edge)
    const lean = ((seed % 2 === 0 ? 1 : -1) * 18) + sway * 0.8;
    const crownX = lean;
    const crownY = -132;
    const segs = 9;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const x0 = lean * (t0 * t0);
      const y0 = -132 * t0;
      const x1 = lean * (t1 * t1);
      const y1 = -132 * t1;
      const w0 = lerp(14, 6.5, t0);
      const w1 = lerp(14, 6.5, t1);
      ctx.beginPath();
      ctx.moveTo(x0 - w0 * 0.5, y0);
      ctx.lineTo(x1 - w1 * 0.5, y1);
      ctx.lineTo(x1 + w1 * 0.5, y1);
      ctx.lineTo(x0 + w0 * 0.5, y0);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? "#8B5A3C" : "#77492E";
      ctx.fill();
      ctx.fillStyle = "rgba(255, 224, 178, 0.22)";
      ctx.fillRect(x0 - w0 * 0.5, y1, 3, y0 - y1);
    }

    // Coconuts under crown
    ctx.fillStyle = "#5C3A21";
    for (const [cx, cy] of [[-5, 6], [5, 7], [0, 11]]) {
      ctx.beginPath();
      ctx.arc(crownX + cx, crownY + cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 10 Layered arched palm fronds with realistic sage/olive-emerald foliage tones & leaflet notches
    const fronds = [
      { ang: -2.70, len: 70, droop: 32, col: "#2D5A3E", rib: "rgba(182, 224, 186, 0.34)" },
      { ang: -2.22, len: 80, droop: 24, col: "#3A724E", rib: "rgba(198, 232, 198, 0.38)" },
      { ang: -1.78, len: 70, droop: 16, col: "#4E8B60", rib: "rgba(216, 242, 212, 0.42)" },
      { ang: -1.32, len: 64, droop: 12, col: "#629E6E", rib: "rgba(228, 248, 220, 0.44)" },
      { ang: -0.92, len: 72, droop: 18, col: "#4E8B60", rib: "rgba(216, 242, 212, 0.40)" },
      { ang: -0.48, len: 78, droop: 26, col: "#3A724E", rib: "rgba(198, 232, 198, 0.36)" },
      { ang: -0.08, len: 68, droop: 34, col: "#2D5A3E", rib: "rgba(182, 224, 186, 0.32)" },
      { ang: 0.30,  len: 54, droop: 36, col: "#224732", rib: "rgba(164, 206, 174, 0.25)" },
      { ang: -2.98, len: 54, droop: 36, col: "#224732", rib: "rgba(164, 206, 174, 0.25)" },
    ];
    for (let i = 0; i < fronds.length; i++) {
      const f = fronds[i];
      const fSway = organicSway(timeSec, seed + i * 0.6, 0.085, 1.75);
      const a = f.ang + fSway;
      const ex = crownX + Math.cos(a) * f.len;
      const ey = crownY + Math.sin(a) * f.len + f.droop;
      const cx1 = crownX + Math.cos(a) * (f.len * 0.52);
      const cy1 = crownY + Math.sin(a) * (f.len * 0.52) - 11;
      ctx.beginPath();
      ctx.moveTo(crownX, crownY);
      ctx.quadraticCurveTo(cx1, cy1 - 11, ex, ey);
      ctx.quadraticCurveTo(cx1, cy1 + 10, crownX, crownY + 4);
      ctx.closePath();
      ctx.fillStyle = f.col;
      ctx.fill();

      // Delicate hanging leaflet fringe along frond spine
      ctx.strokeStyle = f.col;
      ctx.lineWidth = 2.0;
      for (let k = 1; k <= 5; k++) {
        const u = k / 6;
        const fx = (1 - u) * (1 - u) * crownX + 2 * (1 - u) * u * cx1 + u * u * ex;
        const fy = (1 - u) * (1 - u) * crownY + 2 * (1 - u) * u * cy1 + u * u * ey;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + Math.cos(a + 0.55) * 8, fy + 11);
        ctx.stroke();
      }

      // Central sunlit frond rib
      ctx.strokeStyle = f.rib;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(crownX, crownY);
      ctx.quadraticCurveTo(cx1, cy1 - 2, ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** v9.2 Rich Botanical Oak Tree (visible forked branches + 10-cluster dappled foliage + multi-palette support). */
  function drawOakTree2D(ctx, x, baseY, scale = 1.0, timeSec = 0, seed = 0, opts = {}) {
    const sway = organicSway(timeSec, seed, 4.2, 1.15);
    const palName = opts.palette || (seed % 5 === 0 ? "goldenOlive" : (seed % 7 === 0 ? "warmAutumn" : "springEmerald"));
    const nat = ASSET_PALETTES.nature[palName] || ASSET_PALETTES.nature.springEmerald;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // 2-tier directional grounded shadow
    drawGroundedShadow(ctx, 0, 3, 44, 9.5, -1, 0.95);

    // Sculpted bark trunk with root flare + visible interior branch forks
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.quadraticCurveTo(-8, -24, -7, -64);
    ctx.lineTo(7, -64);
    ctx.quadraticCurveTo(8, -24, 13, 2);
    ctx.closePath();
    ctx.fillStyle = "#6F4830";
    ctx.fill();
    ctx.fillStyle = "#4F311E";
    ctx.fillRect(1, -62, 6, 62);
    ctx.fillStyle = "rgba(255, 224, 190, 0.16)";
    ctx.fillRect(-6, -58, 3, 52);

    // Reaching interior branches into canopy
    ctx.strokeStyle = "#5B3924";
    ctx.lineCap = "round";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-2, -56); ctx.quadraticCurveTo(-18, -70, -26, -84);
    ctx.moveTo(2, -58);  ctx.quadraticCurveTo(18, -72, 24, -84);
    ctx.moveTo(0, -60);  ctx.lineTo(0, -88);
    ctx.stroke();

    // 10-cluster realistic layered foliage canopy (deep shadow base -> mid crown -> sunlit leaf rim)
    const puffs = [
      { ox: -32, oy: -74, r: 24, c: nat[0] },
      { ox: 32,  oy: -72, r: 23, c: nat[0] },
      { ox: -16, oy: -66, r: 26, c: nat[0] },
      { ox: 16,  oy: -65, r: 25, c: nat[1] },
      { ox: -28, oy: -90, r: 24, c: nat[1] },
      { ox: 26,  oy: -90, r: 24, c: nat[2] },
      { ox: 0,   oy: -84, r: 32, c: nat[2] },
      { ox: -16, oy: -106, r: 25, c: nat[3] },
      { ox: 14,  oy: -108, r: 23, c: nat[3] },
      { ox: -2,  oy: -120, r: 21, c: nat[4] },
    ];
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const px = pf.ox + sway * (0.45 + i * 0.08);
      const py = pf.oy;
      ctx.beginPath();
      ctx.arc(px, py, pf.r, 0, Math.PI * 2);
      ctx.fillStyle = pf.c;
      ctx.fill();
      if (i >= 6) {
        ctx.beginPath();
        ctx.arc(px - pf.r * 0.24, py - pf.r * 0.28, pf.r * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(240, 253, 244, 0.24)";
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /**
   * AUTHENTIC 3-TIER LOD SIDE-ELEVATION SPORTS CAR.
   * lod = 2 (Low-Poly 120 TRIS): Angular faceted polygon silhouette, flat fill, octagonal wheels, wireframe option.
   * lod = 1 (Mid-Poly 1,400 TRIS): Smooth curved body, 2-tone shading, round tires, simple rims, tinted glass.
   * lod = 0 (High-Detail 18,500 TRIS): 14-layer embossed studio sports car with specular reflections,
   *         recessed wheel wells, brake discs + red calipers, multi-spoke spinning alloy rims,
   *         cabin interior silhouette, side skirt, glowing LED DRLs + volumetric headlight cone + LED tail bar!
   */
  function drawSportsCar2D(ctx, cx, groundY, scale = 1.0, opts = {}) {
    const lod = opts.lod ?? 0; // 0 = High, 1 = Mid, 2 = Low
    const dir = opts.dir >= 0 ? 1 : -1;
    const pal = (opts.palette && ASSET_PALETTES.vehicles[opts.palette]) || null;
    const bodyCol = opts.color || (pal ? pal.base : "#EF4444");
    const bodyDark = opts.colorDark || (pal ? pal.dark : "#B91C1C");
    const bodyLight = opts.colorLight || (pal ? pal.light : "#FCA5A5");
    const wheelAngle = opts.wheelAngle || 0;
    const headlights = opts.headlights !== false;
    const showWireframe = opts.wireframe === true;

    ctx.save();
    ctx.translate(cx, groundY);
    ctx.scale(scale * dir, scale);

    // 1) v9 2-tier ambient-occlusion + directional grounded shadow (all LODs)
    drawGroundedShadow(ctx, 0, 0, 110, 12, -dir, 1.05);

    // ==================== LOD 2: TRUE LOW-POLY (120 TRIS) ====================
    if (lod >= 2) {
      // Faceted blocky angular chassis
      ctx.beginPath();
      ctx.moveTo(-98, -12);
      ctx.lineTo(-94, -34);
      ctx.lineTo(-56, -38);
      ctx.lineTo(-32, -62);
      ctx.lineTo(24, -62);
      ctx.lineTo(54, -38);
      ctx.lineTo(96, -30);
      ctx.lineTo(98, -12);
      ctx.closePath();
      ctx.fillStyle = bodyCol;
      ctx.fill();

      // Coarse flat shadow facet on lower half
      ctx.beginPath();
      ctx.moveTo(-98, -12);
      ctx.lineTo(-94, -24);
      ctx.lineTo(96, -22);
      ctx.lineTo(98, -12);
      ctx.closePath();
      ctx.fillStyle = bodyDark;
      ctx.fill();

      // Blocky flat window trapezoid
      ctx.beginPath();
      ctx.moveTo(-48, -39);
      ctx.lineTo(-28, -57);
      ctx.lineTo(20, -57);
      ctx.lineTo(44, -39);
      ctx.closePath();
      ctx.fillStyle = "#334155";
      ctx.fill();

      // Optional visible low-poly triangulation wireframe!
      if (showWireframe) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-94, -34); ctx.lineTo(-56, -38); ctx.lineTo(-48, -12);
        ctx.moveTo(-56, -38); ctx.lineTo(-32, -62); ctx.lineTo(0, -38); ctx.lineTo(24, -62);
        ctx.moveTo(0, -38); ctx.lineTo(54, -38); ctx.lineTo(48, -12);
        ctx.moveTo(54, -38); ctx.lineTo(96, -30);
        ctx.stroke();
      }

      // Chunky octagonal low-poly wheels
      for (const wx of [-56, 56]) {
        ctx.save();
        ctx.translate(wx, -14);
        ctx.rotate(wheelAngle);
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const rx = Math.cos(a) * 19;
          const ry = Math.sin(a) * 19;
          if (k === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fillStyle = "#1E293B";
        ctx.fill();
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const rx = Math.cos(a) * 9;
          const ry = Math.sin(a) * 9;
          if (k === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fillStyle = "#94A3B8";
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // ==================== LOD 1 (MID) & LOD 0 (HIGH-DETAIL STUDIO) ====================
    const isHigh = lod === 0;

    // Volumetric headlight cone (LOD 0 & subtle on LOD 1)
    if (headlights) {
      const beamLen = isHigh ? 175 : 105;
      const bg = ctx.createLinearGradient(96, -24, 96 + beamLen, -14);
      bg.addColorStop(0, isHigh ? "rgba(255, 250, 210, 0.44)" : "rgba(255, 250, 210, 0.22)");
      bg.addColorStop(1, "rgba(255, 250, 210, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(96, -28);
      ctx.lineTo(96 + beamLen, -52);
      ctx.lineTo(96 + beamLen, 8);
      ctx.lineTo(96, -16);
      ctx.closePath();
      ctx.fill();
    }

    // Sculpted aerodynamic body silhouette
    ctx.beginPath();
    ctx.moveTo(-100, -14);
    ctx.quadraticCurveTo(-104, -34, -92, -40);
    ctx.lineTo(-64, -44);
    ctx.bezierCurveTo(-44, -68, -14, -70, 14, -67);
    ctx.bezierCurveTo(36, -64, 52, -48, 66, -42);
    ctx.bezierCurveTo(88, -38, 102, -31, 104, -18);
    ctx.quadraticCurveTo(104, -10, 92, -10);
    ctx.lineTo(-92, -10);
    ctx.quadraticCurveTo(-100, -10, -100, -14);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(0, -70, 0, -10);
    bodyGrad.addColorStop(0, bodyLight);
    bodyGrad.addColorStop(0.28, bodyCol);
    bodyGrad.addColorStop(0.82, bodyCol);
    bodyGrad.addColorStop(1, bodyDark);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // LOD 0 Extra Studio Layers: specular paint reflection, sculpted door crease, side skirt, rear spoiler
    if (isHigh) {
      ctx.save();
      ctx.clip();
      // Glossy top-hood & roofline specular highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-88, -38);
      ctx.bezierCurveTo(-40, -64, 10, -65, 58, -41);
      ctx.lineTo(96, -30);
      ctx.stroke();

      // Dynamic body-side light reflection band
      const refG = ctx.createLinearGradient(-80, -34, 90, -24);
      refG.addColorStop(0, "rgba(255,255,255,0.05)");
      refG.addColorStop(0.45, "rgba(255,255,255,0.28)");
      refG.addColorStop(0.75, "rgba(255,255,255,0.06)");
      refG.addColorStop(1, "rgba(255,255,255,0.22)");
      ctx.fillStyle = refG;
      ctx.beginPath();
      ctx.moveTo(-92, -31);
      ctx.quadraticCurveTo(0, -37, 94, -25);
      ctx.lineTo(94, -19);
      ctx.quadraticCurveTo(0, -29, -92, -23);
      ctx.closePath();
      ctx.fill();

      // Lower dark carbon aerodynamic side skirt
      ctx.fillStyle = "#111827";
      ctx.fillRect(-102, -16, 208, 8);
      ctx.restore();

      // Sleek rear wing / lip spoiler
      ctx.fillStyle = bodyDark;
      ctx.beginPath();
      ctx.moveTo(-96, -40);
      ctx.lineTo(-107, -49);
      ctx.lineTo(-93, -49);
      ctx.lineTo(-84, -41);
      ctx.closePath();
      ctx.fill();

      // Sculpted door panel seam & flush handle
      ctx.strokeStyle = "rgba(0, 0, 0, 0.22)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-26, -42); ctx.lineTo(-28, -16);
      ctx.moveTo(28, -41); ctx.lineTo(24, -16);
      ctx.stroke();
      roundRectPath(ctx, -18, -35, 13, 3.5, 2);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fill();
    }

    // Tinted Cabin Window
    ctx.beginPath();
    ctx.moveTo(-54, -43);
    ctx.bezierCurveTo(-38, -62, -12, -64, 12, -61);
    ctx.bezierCurveTo(30, -59, 44, -48, 54, -42);
    ctx.closePath();
    const winG = ctx.createLinearGradient(0, -64, 0, -40);
    winG.addColorStop(0, "#0F172A");
    winG.addColorStop(1, "#334155");
    ctx.fillStyle = winG;
    ctx.fill();

    if (isHigh) {
      // Interior headrest silhouette + diagonal glass specular reflection + B-pillar
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
      roundRectPath(ctx, -20, -54, 12, 14, 4); ctx.fill();
      roundRectPath(ctx, 4, -55, 11, 15, 4); ctx.fill();
      // Diagonal glass reflection streaks
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.beginPath();
      ctx.moveTo(-36, -64); ctx.lineTo(-20, -64); ctx.lineTo(-34, -40); ctx.lineTo(-48, -40);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -64); ctx.lineTo(22, -64); ctx.lineTo(8, -40); ctx.lineTo(-4, -40);
      ctx.closePath(); ctx.fill();
      // B-pillar
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(-4, -64, 5, 24);
      ctx.restore();

      // Side mirror
      roundRectPath(ctx, 26, -45, 12, 7, 3);
      ctx.fillStyle = bodyCol;
      ctx.fill();
    }

    // Headlight & Taillight
    roundRectPath(ctx, 84, -30, 17, 7, 3);
    ctx.fillStyle = isHigh ? "#FEF08A" : "#FDE047";
    ctx.fill();
    if (isHigh) {
      ctx.fillStyle = "#FFFFFF";
      roundRectPath(ctx, 88, -28.5, 11, 3, 1.5);
      ctx.fill();
    }
    roundRectPath(ctx, -100, -34, 13, 7, 2.5);
    ctx.fillStyle = "#FB7185";
    ctx.fill();
    if (isHigh) {
      ctx.fillStyle = "#FFE4E6";
      ctx.fillRect(-98, -32, 9, 2.5);
    }

    // Recessed Wheel Arches + Wheels
    for (const wx of [-58, 58]) {
      // Dark wheel well arch
      ctx.beginPath();
      ctx.arc(wx, -14, 24, Math.PI, 0);
      ctx.fillStyle = "#0B0F1A";
      ctx.fill();

      ctx.save();
      ctx.translate(wx, -15);
      // Rubber tire
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#181C26";
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Alloy rim background
      ctx.beginPath();
      ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
      ctx.fillStyle = isHigh ? "#334155" : "#CBD5E1";
      ctx.fill();

      if (isHigh) {
        // Brake disc + red brake caliper (non-rotating!)
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        ctx.fillStyle = "#64748B";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, -0.5, 0.55);
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Spinning 5-spoke bright alloy rim
        ctx.rotate(wheelAngle);
        ctx.strokeStyle = "#F1F5F9";
        ctx.lineWidth = 2.6;
        for (let s = 0; s < 5; s++) {
          const a = (s / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 12.5, Math.sin(a) * 12.5);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = bodyCol;
        ctx.fill();
      } else {
        // Mid-LOD simple 4-spoke spinning hub
        ctx.rotate(wheelAngle);
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, 0); ctx.lineTo(10, 0);
        ctx.moveTo(0, -10); ctx.lineTo(0, 10);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /** Multi-Layer Side-Elevation Embossed Helicopter with Spinning Rotors & Strobe. */
  function drawHelicopter2D(ctx, cx, cy, scale = 1.0, timeSec = 0, opts = {}) {
    const color = opts.color || "#EF4444";
    const dark = opts.colorDark || "#991B1B";
    const dir = opts.dir >= 0 ? 1 : -1;
    const hoverY = Math.sin(timeSec * 3.4) * 5;
    const tilt = Math.sin(timeSec * 2.1) * 0.03 + 0.04;

    ctx.save();
    ctx.translate(cx, cy + hoverY);
    ctx.scale(scale * dir, scale);
    ctx.rotate(tilt);

    // Tail boom + vertical stabilizer fin
    ctx.beginPath();
    ctx.moveTo(-22, -6);
    ctx.lineTo(-82, -14);
    ctx.lineTo(-88, -32);
    ctx.lineTo(-76, -32);
    ctx.lineTo(-68, -8);
    ctx.lineTo(-22, 6);
    ctx.closePath();
    ctx.fillStyle = dark;
    ctx.fill();

    // Tail rotor (spinning blur)
    ctx.save();
    ctx.translate(-82, -22);
    ctx.rotate(timeSec * 28);
    ctx.strokeStyle = "rgba(226, 232, 240, 0.75)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
    ctx.moveTo(0, -12); ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.restore();

    // Landing skids
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-26, 26); ctx.lineTo(36, 26); ctx.lineTo(44, 21);
    ctx.moveTo(-12, 12); ctx.lineTo(-16, 26);
    ctx.moveTo(18, 12); ctx.lineTo(22, 26);
    ctx.stroke();

    // Main embossed fuselage
    ctx.beginPath();
    ctx.ellipse(6, 0, 42, 20, 0, 0, Math.PI * 2);
    const fg = ctx.createLinearGradient(0, -20, 0, 20);
    fg.addColorStop(0, color);
    fg.addColorStop(1, dark);
    ctx.fillStyle = fg;
    ctx.fill();

    // Racing stripe
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(-30, 2, 54, 4);

    // Tinted bubble cockpit glass + specular glint
    ctx.beginPath();
    ctx.ellipse(24, -4, 22, 13, 0.15, -Math.PI * 0.65, Math.PI * 0.42);
    ctx.closePath();
    ctx.fillStyle = "#1E293B";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(26, -8, 10, 4, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
    ctx.fill();

    // Rotor mast & spinning main rotor disc
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, -29, 8, 12);
    const span = 66 * (0.35 + 0.65 * Math.abs(Math.sin(timeSec * 32)));
    ctx.strokeStyle = "rgba(241, 245, 249, 0.85)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4 - span, -29);
    ctx.lineTo(4 + span, -29);
    ctx.stroke();

    // Blinking anti-collision strobe
    if (Math.sin(timeSec * 8) > 0.4) {
      ctx.beginPath();
      ctx.arc(-82, -33, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#EF4444";
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Flat-Front Warm Modern Studio Desk & Ultrawide Monitor (Scene 1).
   * Screen text ("GTA VI", "LIVE") is 100% straight, flat, and razor-sharp!
   */
  function drawStudioDesk2D(ctx, timeSec, camZoom = 1.0, liveProgress = 1.0) {
    ctx.save();
    // v9.2 Sunlit warm alabaster-linen studio wall (bright editorial aesthetic — no dark mode!)
    const wallG = ctx.createLinearGradient(0, 0, 0, 1920);
    wallG.addColorStop(0, "#F5F1E8");
    wallG.addColorStop(0.55, "#ECE5D7");
    wallG.addColorStop(1, "#DED5C4");
    ctx.fillStyle = wallG;
    ctx.fillRect(0, 0, 1080, 1920);

    // Warm oak vertical acoustic wall slats (architectural depth)
    for (let px = 64; px < 1020; px += 58) {
      roundRectPath(ctx, px, 150, 34, 960, 6);
      ctx.fillStyle = "rgba(182, 148, 112, 0.16)";
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.fillRect(px, 150, 4, 960);
    }

    // Soft natural daylight window wash from top-right
    const sunWash = ctx.createRadialGradient(920, 220, 40, 820, 380, 780);
    sunWash.addColorStop(0, "rgba(255, 250, 232, 0.55)");
    sunWash.addColorStop(1, "rgba(255, 250, 232, 0)");
    ctx.fillStyle = sunWash;
    ctx.fillRect(0, 0, 1080, 1400);

    // Zoom cleanly centered on the monitor screen
    const monCX = 540;
    const monCY = 770;
    ctx.translate(monCX, monCY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-monCX, -monCY);

    // Warm honey-oak desk surface
    const deskY = 1135;
    drawEmbossedCard(ctx, 40, deskY, 1000, 48, 12, {
      fill: "#C99A6B",
      fill2: "#A6774B",
      border: "rgba(255,244,228,0.45)",
      shadow: "rgba(42, 30, 18, 0.24)",
      shadowBlur: 32,
      shadowY: 16,
    });
    // Matte charcoal architectural desk legs
    ctx.fillStyle = "#3E4756";
    ctx.fillRect(110, deskY + 48, 34, 420);
    ctx.fillRect(936, deskY + 48, 34, 420);

    // Brushed aluminum monitor stand
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(508, 1000, 64, 130);
    roundRectPath(ctx, 415, 1118, 250, 18, 8);
    ctx.fillStyle = "#CBD5E1";
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fillRect(422, 1118, 236, 4);

    // Warm ivory & walnut studio speakers flanking monitor
    for (const sx of [96, 898]) {
      drawEmbossedCard(ctx, sx, 850, 86, 282, 16, {
        fill: "#F8F5EE", fill2: "#E5DEC9", border: "rgba(120, 96, 72, 0.22)",
        shadow: "rgba(30, 24, 18, 0.18)", shadowBlur: 22, shadowY: 10,
      });
      ctx.beginPath();
      ctx.arc(sx + 43, 932, 22, 0, Math.PI * 2);
      ctx.fillStyle = "#334155"; ctx.fill();
      ctx.beginPath();
      ctx.arc(sx + 43, 932, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#D9A84E"; ctx.fill();
      ctx.beginPath();
      ctx.arc(sx + 43, 1038, 30, 0, Math.PI * 2);
      ctx.fillStyle = "#334155"; ctx.fill();
      ctx.beginPath();
      ctx.arc(sx + 43, 1038, 16, 0, Math.PI * 2);
      ctx.fillStyle = "#1E293B"; ctx.fill();
    }

    // Minimalist aluminum keyboard + ceramic mouse on desk
    drawEmbossedCard(ctx, 350, deskY - 22, 320, 22, 6, {
      fill: "#E2E8F0", fill2: "#CBD5E1", border: "rgba(15, 23, 42, 0.14)", shadowBlur: 10, shadowY: 4,
    });
    drawEmbossedCard(ctx, 708, deskY - 18, 56, 18, 9, {
      fill: "#F1F5F9", fill2: "#CBD5E1", border: "rgba(15, 23, 42, 0.14)", shadowBlur: 8, shadowY: 4,
    });

    // Sleek Ultrawide Embossed Monitor Bezel (brushed silver outer frame + dark inner glass bezel)
    const mw = 680;
    const mh = 430;
    const mx = monCX - mw / 2;
    const my = monCY - mh / 2;
    drawEmbossedCard(ctx, mx, my, mw, mh, 24, {
      fill: "#334155", fill2: "#1E293B", border: "rgba(255,255,255,0.45)",
      shadow: "rgba(24, 30, 44, 0.28)", shadowBlur: 40, shadowY: 18,
    });

    // Flat-front inner screen (clipped cleanly — 100% straight text & mini Vice City!)
    const sx = mx + 18;
    const sy = my + 18;
    const sw = mw - 36;
    const sh = mh - 36;
    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, 12);
    ctx.clip();

    // Mini Vice City sunset inside the monitor
    const sg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    sg.addColorStop(0, "#38466E");
    sg.addColorStop(0.45, "#9C617D");
    sg.addColorStop(0.75, "#DF8B6B");
    sg.addColorStop(1, "#F5CFA0");
    ctx.fillStyle = sg;
    ctx.fillRect(sx, sy, sw, sh);

    // Sun on screen
    ctx.beginPath();
    ctx.arc(sx + sw * 0.72, sy + sh * 0.48, 58, 0, Math.PI * 2);
    ctx.fillStyle = "#FFF6E0";
    ctx.fill();

    // Mini skyline silhouette on screen
    ctx.fillStyle = "#2B2D47";
    const bars = [[0, 120], [52, 160], [110, 130], [170, 185], [240, 145], [310, 175], [390, 135], [460, 165], [540, 140]];
    for (const [bx, bh] of bars) {
      ctx.fillRect(sx + bx, sy + sh - bh, 56, bh);
    }

    // Road strip + mini cruising car inside monitor
    ctx.fillStyle = "#262C3B";
    ctx.fillRect(sx, sy + sh - 54, sw, 54);
    ctx.strokeStyle = "#E8C270";
    ctx.setLineDash([18, 14]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy + sh - 27); ctx.lineTo(sx + sw, sy + sh - 27);
    ctx.stroke();
    ctx.setLineDash([]);

    const miniCarX = sx + ((timeSec * 140) % (sw + 140)) - 70;
    drawSportsCar2D(ctx, miniCarX, sy + sh - 18, 0.36, {
      lod: 0, dir: 1, palette: "coralRed", wheelAngle: timeSec * 10,
    });

    // Crisp, 100% FLAT & STRAIGHT "GTA VI" title + LIVE badge on monitor
    ctx.fillStyle = "#D94B5A";
    roundRectPath(ctx, sx + 22, sy + 20, 114, 34, 8);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '800 18px "Inter", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("● LIVE", sx + 38, sy + 37);

    // Viewer counter
    ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
    roundRectPath(ctx, sx + 146, sy + 20, 136, 34, 8);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.font = '700 17px "Inter", system-ui, sans-serif';
    ctx.fillText("2.4M watching", sx + 160, sy + 37);

    // Bold straight "GTA VI" headline
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.42)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '900 76px "Inter", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GTA VI", sx + sw * 0.5, sy + sh * 0.44);
    ctx.restore();

    // Subtle glass screen reflection
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + sw * 0.42, sy);
    ctx.lineTo(sx + sw * 0.16, sy + sh); ctx.lineTo(sx, sy + sh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /**
   * Top-Down 2D Tactical Frustum Culling City Map (Scenes 4 & 5).
   * Clean, physically logical top-down blueprint — objects INSIDE the sweeping
   * camera FOV cone render in vibrant embossed full color with active render brackets;
   * objects OUTSIDE stay dimmed dashed wireframe ("CULLED").
   */
  function drawFrustumCityMap2D(ctx, cx, cy, radius, sweepAngle, fovRad, mode = "fov", timeSec = 0) {
    // mode = "all" (360° render, GPU overloaded) | "fov" (Frustum culling ON) | "torch" (Dark room spotlight)
    ctx.save();
    ctx.translate(cx, cy);

    // Circular tactical radar disc
    drawEmbossedCard(ctx, -radius, -radius, radius * 2, radius * 2, radius, {
      fill: "#0E1729", fill2: "#09101E",
      border: mode === "all" ? "rgba(239, 68, 68, 0.55)" : "rgba(56, 189, 248, 0.45)",
      borderWidth: 3, shadow: "rgba(0,0,0,0.55)", shadowBlur: 36, shadowY: 14,
    });

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
    ctx.clip();

    // Subtle city street grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 24;
    for (let g = -240; g <= 240; g += 160) {
      ctx.beginPath(); ctx.moveTo(-radius, g); ctx.lineTo(radius, g); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g, -radius); ctx.lineTo(g, radius); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(250, 204, 21, 0.18)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    for (let g = -240; g <= 240; g += 160) {
      ctx.beginPath(); ctx.moveTo(-radius, g); ctx.lineTo(radius, g); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g, -radius); ctx.lineTo(g, radius); ctx.stroke();
    }
    ctx.setLineDash([]);

    // Concentric range rings
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 1.5;
    for (const rr of [130, 250, 360]) {
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();
    }

    // Sweeping FOV Cone / 360° Red Overload Halo
    if (mode === "all") {
      const ov = ctx.createRadialGradient(0, 0, 20, 0, 0, radius);
      ov.addColorStop(0, "rgba(239, 68, 68, 0.28)");
      ov.addColorStop(1, "rgba(239, 68, 68, 0.06)");
      ctx.fillStyle = ov;
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
    } else {
      const coneG = ctx.createRadialGradient(0, 0, 12, 0, 0, radius);
      if (mode === "torch") {
        coneG.addColorStop(0, "rgba(250, 204, 21, 0.44)");
        coneG.addColorStop(0.7, "rgba(250, 204, 21, 0.16)");
        coneG.addColorStop(1, "rgba(250, 204, 21, 0.02)");
      } else {
        coneG.addColorStop(0, "rgba(56, 189, 248, 0.42)");
        coneG.addColorStop(0.7, "rgba(56, 189, 248, 0.14)");
        coneG.addColorStop(1, "rgba(56, 189, 248, 0.02)");
      }
      ctx.fillStyle = coneG;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, sweepAngle - fovRad / 2, sweepAngle + fovRad / 2);
      ctx.closePath();
      ctx.fill();

      // Crisp FOV boundary rays
      ctx.strokeStyle = mode === "torch" ? "#FACC15" : "#38BDF8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAngle - fovRad / 2) * radius, Math.sin(sweepAngle - fovRad / 2) * radius);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAngle + fovRad / 2) * radius, Math.sin(sweepAngle + fovRad / 2) * radius);
      ctx.stroke();
    }

    // 14 Deterministic Top-Down City Buildings & Parks
    const blocks = [
      { x: -245, y: -185, w: 72, h: 62, c: "#F97316" },
      { x: -95,  y: -255, w: 80, h: 66, c: "#38BDF8" },
      { x: 95,   y: -240, w: 76, h: 64, c: "#A855F7" },
      { x: 235,  y: -155, w: 68, h: 74, c: "#EC4899" },
      { x: -275, y: -15,  w: 64, h: 78, c: "#14B8A6" },
      { x: -135, y: -105, w: 58, h: 52, c: "#F59E0B" },
      { x: 145,  y: -95,  w: 62, h: 56, c: "#22C55E" },
      { x: 265,  y: 25,   w: 66, h: 72, c: "#3B82F6" },
      { x: -225, y: 155,  w: 76, h: 62, c: "#F43F5E" },
      { x: -85,  y: 135,  w: 66, h: 58, c: "#EAB308" },
      { x: 90,   y: 145,  w: 74, h: 64, c: "#06B6D4" },
      { x: 215,  y: 175,  w: 68, h: 60, c: "#8B5CF6" },
      { x: -15,  y: 265,  w: 84, h: 56, c: "#10B981" },
    ];

    function angleDiff(a, b) {
      let d = ((a - b + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (d < -Math.PI) d += Math.PI * 2;
      return Math.abs(d);
    }

    for (const b of blocks) {
      const ang = Math.atan2(b.y, b.x);
      const inCone = mode === "all" || angleDiff(ang, sweepAngle) <= fovRad * 0.52;
      const bx = b.x - b.w / 2;
      const by = b.y - b.h / 2;

      if (inCone) {
        // Rendered embossed rooftop block
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.48)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        roundRectPath(ctx, bx, by, b.w, b.h, 10);
        ctx.fillStyle = b.c;
        ctx.fill();
        ctx.restore();

        // Rooftop inner architectural recess
        roundRectPath(ctx, bx + 9, by + 9, b.w - 18, b.h - 18, 5);
        ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
        ctx.fillRect(bx + 6, by + 2, b.w - 12, 3);

        // Crisp active render frame
        roundRectPath(ctx, bx - 4, by - 4, b.w + 8, b.h + 8, 12);
        ctx.strokeStyle = mode === "all" ? "rgba(254, 202, 202, 0.72)" : "rgba(250, 204, 21, 0.85)";
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Culled faint dashed outline (GPU skips drawing!)
        ctx.save();
        roundRectPath(ctx, bx, by, b.w, b.h, 10);
        ctx.fillStyle = "rgba(30, 41, 59, 0.32)";
        ctx.fill();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Center Player / Camera Emitter Node
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = mode === "all" ? "#EF4444" : "#FACC15";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

    // Camera direction pointer
    if (mode !== "all") {
      ctx.save();
      ctx.rotate(sweepAngle);
      ctx.beginPath();
      ctx.moveTo(28, 0); ctx.lineTo(14, -10); ctx.lineTo(14, 10);
      ctx.closePath();
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  /**
   * Restored 3-Platform Embossed Social CTA Outro (Scene 9):
   *   1) Facebook Thumbs-Up + expanding blue pop ripple
   *   2) Instagram Vibrant Gradient Camera + joyful sparkle burst
   *   3) YouTube Subscribe + Swinging Metallic Bell with Golden Ringing Arcs
   */
  function drawSocialCTA2D(ctx, localSec) {
    // v9.2 Bright warm alabaster-cream editorial canvas (no dark mode, no platform site names!)
    const bg = ctx.createLinearGradient(0, 0, 0, 1920);
    bg.addColorStop(0, "#F7F3EB");
    bg.addColorStop(0.55, "#EFE9DC");
    bg.addColorStop(1, "#E5DCCB");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    // Subtle dot grid matching studio editorial pages
    ctx.fillStyle = "rgba(30, 41, 59, 0.06)";
    for (let gx = 40; gx < 1080; gx += 48) {
      for (let gy = 40; gy < 1920; gy += 48) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft warm daylight halo behind cards
    const rad = ctx.createRadialGradient(540, 740, 60, 540, 740, 560);
    rad.addColorStop(0, "rgba(255, 255, 255, 0.72)");
    rad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 1080, 1920);

    const cards = [
      {
        y: 480, delay: 0.35, label: "LIKE", sub: "Drop a thumbs up", accent: "#3B7EA8",
        grad1: "#4A8FC2", grad2: "#2C648C", type: "like",
      },
      {
        y: 740, delay: 1.05, label: "FOLLOW", sub: "Stay in the loop", accent: "#C95D73",
        grad1: "#DF7A58", grad2: "#C44E6B", type: "follow",
      },
      {
        y: 1000, delay: 1.75, label: "SUBSCRIBE", sub: "Ring the bell", accent: "#C94A56",
        grad1: "#D9565E", grad2: "#A8323B", type: "sub",
      },
    ];

    for (const c of cards) {
      const dt = Math.max(0, localSec - c.delay);
      const enter = clamp01(dt / 0.38);
      if (enter <= 0.01) continue;
      const sc = 0.80 + 0.20 * easeOutBack(enter, 1.5);

      ctx.save();
      ctx.globalAlpha = Math.min(1, enter * 2);
      ctx.translate(540, c.y);
      ctx.scale(sc, sc);

      drawEmbossedCard(ctx, -350, -92, 700, 184, 32, {
        fill: "#FFFFFF", fill2: "#FAF8F3",
        border: c.accent, borderWidth: 3,
        shadow: "rgba(30, 41, 59, 0.15)", shadowBlur: 34, shadowY: 14,
        topBevel: "rgba(255,255,255,0.95)",
      });

      // Left icon medallion
      const ix = -236;
      ctx.save();
      ctx.translate(ix, 0);
      const ig = ctx.createLinearGradient(-56, -56, 56, 56);
      ig.addColorStop(0, c.grad1);
      ig.addColorStop(1, c.grad2);
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fill();

      // Ripple ring after pop
      if (dt > 0.05 && dt < 0.95) {
        const rp = (dt - 0.05) / 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, 56 + rp * 48, 0, Math.PI * 2);
        ctx.strokeStyle = c.accent;
        ctx.globalAlpha = (1 - rp) * 0.65;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (c.type === "like") {
        // Crisp vector Thumbs-Up with pop bounce
        const popTilt = Math.sin(Math.min(1, dt * 4) * Math.PI) * -0.22;
        ctx.rotate(popTilt);
        ctx.fillStyle = "#FFFFFF";
        roundRectPath(ctx, -28, -4, 15, 30, 4); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-8, -4);
        ctx.lineTo(4, -28);
        ctx.quadraticCurveTo(14, -30, 14, -18);
        ctx.lineTo(10, -6);
        ctx.lineTo(25, -6);
        ctx.quadraticCurveTo(32, -6, 30, 3);
        ctx.lineTo(26, 20);
        ctx.quadraticCurveTo(24, 26, 16, 26);
        ctx.lineTo(-8, 26);
        ctx.closePath();
        ctx.fill();
      } else if (c.type === "follow") {
        // Crisp vector Camera / Follow lens icon
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 5.5;
        roundRectPath(ctx, -26, -26, 52, 52, 14); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(16, -15, 4, 0, Math.PI * 2); ctx.fill();
      } else {
        // Swinging Golden Bell with ringing arcs
        const ringT = Math.max(0, dt - 0.12);
        const swing = Math.sin(ringT * 24) * Math.exp(-ringT * 2.2) * 0.34;
        ctx.save();
        ctx.translate(0, -24);
        ctx.rotate(swing);
        ctx.fillStyle = "#FACC15";
        ctx.beginPath();
        ctx.moveTo(-22, 42);
        ctx.quadraticCurveTo(-20, 12, 0, 8);
        ctx.quadraticCurveTo(20, 12, 22, 42);
        ctx.lineTo(28, 48);
        ctx.lineTo(-28, 48);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 52, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (ringT > 0.02) {
          const arcA = Math.min(1, ringT * 5) * (0.55 + 0.45 * Math.abs(Math.sin(ringT * 16)));
          ctx.strokeStyle = `rgba(250, 204, 21, ${arcA.toFixed(2)})`;
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(0, -4, 42, -0.55, 0.35); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -4, 42, Math.PI - 0.35, Math.PI + 0.55); ctx.stroke();
        }
      }
      ctx.restore();

      // Label & platform-free action subtext
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#1E293B";
      ctx.font = '900 46px "Inter", system-ui, sans-serif';
      ctx.fillText(c.label, -142, -14);
      ctx.fillStyle = "#64748B";
      ctx.font = '600 24px "Inter", system-ui, sans-serif';
      ctx.fillText(c.sub, -142, 32);

      // Animated check pill on the right once triggered
      const checked = clamp01((dt - 0.25) / 0.25);
      if (checked > 0.01) {
        ctx.save();
        ctx.translate(274, 0);
        ctx.scale(easeOutBack(checked, 1.4), easeOutBack(checked, 1.4));
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fillStyle = "#3B8C66";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-10, 1); ctx.lineTo(-2, 9); ctx.lineTo(12, -8);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }
  }

  /**
   * v9.1 Stylized Embossed 2D Human Figure (Walking Pedestrian / Jogger / Standing).
   * Adds warm human scale & liveliness along promenades, sidewalks, and parks.
   */
  function drawPerson2D(ctx, x, baseY, scale = 1.0, timeSec = 0, opts = {}) {
    const dir = (opts.dir ?? 1) >= 0 ? 1 : -1;
    const walkSpeed = opts.walkSpeed ?? 5.5; // 0 = standing
    const phase = opts.seed ? opts.seed * 1.7 : 0;
    const stride = walkSpeed > 0 ? Math.sin(timeSec * walkSpeed + phase) : 0;
    const bob = walkSpeed > 0 ? Math.abs(Math.sin(timeSec * walkSpeed + phase)) * 2.5 : 0;
    const jacket = opts.jacket || "#4A7BB8";
    const pants = opts.pants || "#2B3445";
    const skin = opts.skin || "#E8B896";
    const hair = opts.hair || "#26222E";

    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale * dir, scale);

    // 2-tier grounded shadow
    drawGroundedShadow(ctx, 0, 1, 14, 4, -dir, 0.85);

    ctx.translate(0, -bob);

    // Back leg
    ctx.strokeStyle = "#1E2430";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(-stride * 11, -2);
    ctx.stroke();

    // Front leg
    ctx.strokeStyle = pants;
    ctx.lineWidth = 5.8;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(stride * 11, -2);
    ctx.stroke();

    // Back arm
    ctx.strokeStyle = jacket;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(-stride * 9, -27);
    ctx.stroke();

    // Layered torso / jacket
    roundRectPath(ctx, -7.5, -48, 15, 25, 6);
    ctx.fillStyle = jacket;
    ctx.fill();
    // Subtle sunlit shoulder highlight
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(-6, -47, 5, 21);

    // Front arm (supports optional polite wave / gesture when stationary)
    ctx.strokeStyle = jacket;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(1, -44);
    if (opts.wave) {
      const wv = Math.sin(timeSec * 8.0 + phase) * 3.5;
      ctx.lineTo(13, -53 + wv);
    } else if (opts.gesture) {
      const gv = Math.sin(timeSec * 6.0 + phase) * 2.5;
      ctx.lineTo(15, -39 + gv);
    } else {
      ctx.lineTo(stride * 10, -27);
    }
    ctx.stroke();

    // Head + sculpted hair silhouette
    ctx.beginPath();
    ctx.arc(0.5, -56, 7.2, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-0.5, -58, 7.4, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fillStyle = hair;
    ctx.fill();

    ctx.restore();
  }

  /** v9.1 Slender Mediterranean/Nordic Cypress Tree for flora variety. */
  function drawCypressTree2D(ctx, x, baseY, scale = 1.0, timeSec = 0, seed = 0) {
    const sway = organicSway(timeSec, seed, 3.2, 1.25);
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    drawGroundedShadow(ctx, 0, 2, 18, 5, -1, 0.88);
    ctx.fillStyle = "#5C3D2E";
    ctx.fillRect(-3.5, -24, 7, 25);

    // Tapered organic cypress foliage silhouette
    ctx.beginPath();
    ctx.moveTo(0 + sway, -118);
    ctx.bezierCurveTo(18 + sway * 0.6, -86, 20, -40, 12, -18);
    ctx.quadraticCurveTo(0, -12, -12, -18);
    ctx.bezierCurveTo(-20, -40, -18 + sway * 0.6, -86, 0 + sway, -118);
    ctx.closePath();
    const g = ctx.createLinearGradient(-16, -118, 16, -18);
    g.addColorStop(0, "#4E8262");
    g.addColorStop(0.55, "#36634B");
    g.addColorStop(1, "#254736");
    ctx.fillStyle = g;
    ctx.fill();

    // Sunlit left rim highlight
    ctx.strokeStyle = "rgba(187, 230, 198, 0.28)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0 + sway, -116);
    ctx.bezierCurveTo(-15 + sway * 0.6, -86, -16, -42, -10, -20);
    ctx.stroke();
    ctx.restore();
  }

  /** v9.1 Sleek Embossed Streetlight with optional warm dusk glow cone. */
  function drawStreetlight2D(ctx, x, baseY, scale = 1.0, isDusk = false) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // Pole + curved arm
    ctx.strokeStyle = "#3A4252";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -138);
    ctx.quadraticCurveTo(0, -154, 18, -154);
    ctx.lineTo(32, -154);
    ctx.stroke();

    // Lamp housing
    roundRectPath(ctx, 22, -158, 18, 7, 3);
    ctx.fillStyle = "#525E73";
    ctx.fill();

    // Warm dusk light cone & bulb glow
    if (isDusk) {
      const cone = ctx.createRadialGradient(31, -150, 4, 31, -78, 118);
      cone.addColorStop(0, "rgba(255, 232, 168, 0.42)");
      cone.addColorStop(0.5, "rgba(255, 214, 130, 0.14)");
      cone.addColorStop(1, "rgba(255, 214, 130, 0)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(26, -151);
      ctx.lineTo(-18, 0);
      ctx.lineTo(80, 0);
      ctx.lineTo(36, -151);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(31, -151, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#FFF4CC";
      ctx.fill();
    }
    ctx.restore();
  }

  /** v9.1 Layered Roadside Shrub with soft wildflower dots for foreground richness. */
  function drawRoadsideShrub2D(ctx, x, baseY, scale = 1.0, timeSec = 0, seed = 0) {
    const sw = organicSway(timeSec, seed, 2.0, 1.5);
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    const nat = ASSET_PALETTES.nature.springEmerald;
    ctx.fillStyle = nat[0];
    ctx.beginPath(); ctx.arc(-16 + sw * 0.5, -10, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = nat[1];
    ctx.beginPath(); ctx.arc(14 + sw * 0.5, -9, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = nat[2];
    ctx.beginPath(); ctx.arc(0 + sw, -16, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = nat[3];
    ctx.beginPath(); ctx.arc(-5 + sw, -20, 10, 0, Math.PI * 2); ctx.fill();
    // Subtle warm wildflower dots
    ctx.fillStyle = seed % 2 === 0 ? "#F2CE86" : "#F2A8B2";
    ctx.beginPath(); ctx.arc(-8 + sw, -15, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7 + sw, -19, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /**
   * v9.2 Multi-Tiered Alpine Pine Tree (rich drooping bough layers + sunlit needles).
   */
  function drawPineTree2D(ctx, x, baseY, scale = 1.0, timeSec = 0, seed = 0) {
    const sw = organicSway(timeSec, seed, 3.0, 1.15);
    const nat = ASSET_PALETTES.nature.alpinePine;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    drawGroundedShadow(ctx, 0, 2, 26, 6.5, -1, 0.90);
    ctx.fillStyle = "#5B3B28";
    ctx.fillRect(-5, -34, 10, 35);

    const tiers = [
      { y: -32, w: 38, h: 42, c: nat[0] },
      { y: -58, w: 33, h: 38, c: nat[1] },
      { y: -82, w: 27, h: 34, c: nat[2] },
      { y: -104, w: 20, h: 30, c: nat[3] },
      { y: -124, w: 13, h: 24, c: nat[4] },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      const sx = sw * (0.25 + i * 0.18);
      ctx.beginPath();
      ctx.moveTo(sx, tr.y - tr.h);
      ctx.quadraticCurveTo(sx + tr.w * 0.45, tr.y - tr.h * 0.3, sx + tr.w, tr.y + 4);
      ctx.quadraticCurveTo(sx, tr.y - 5, sx - tr.w, tr.y + 4);
      ctx.quadraticCurveTo(sx - tr.w * 0.45, tr.y - tr.h * 0.3, sx, tr.y - tr.h);
      ctx.closePath();
      ctx.fillStyle = tr.c;
      ctx.fill();
      // Subtle sunlit left needle edge
      ctx.strokeStyle = "rgba(210, 240, 224, 0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, tr.y - tr.h + 2);
      ctx.lineTo(sx - tr.w * 0.72, tr.y - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * v9.2 Distant Lower-Poly Architectural Skyline Layer.
   * Renders dense, haze-softened geometric towers behind detailed foreground buildings
   * (stepped setbacks, slanted/gabled roofs, spires, sparse horizontal bands) for deep city realism!
   */
  function drawLowPolySkylineLayer(ctx, towers, baseY, opts = {}) {
    const hazeColor = opts.hazeColor || "rgba(220, 232, 244, 0.28)";
    const baseFill = opts.fill || "#7C8FA6";
    const shadeFill = opts.shade || "#5E7188";
    const rimFill = opts.rim || "rgba(255, 255, 255, 0.16)";
    const bandFill = opts.band || "rgba(255, 252, 235, 0.22)";

    ctx.save();
    for (let i = 0; i < towers.length; i++) {
      const tw = towers[i];
      const x = tw.x;
      const w = tw.w;
      const h = tw.h;
      const topY = baseY - h;
      const style = tw.style ?? (i % 4);
      const c1 = tw.c1 || baseFill;
      const c2 = tw.c2 || shadeFill;

      // Main simplified low-poly body
      ctx.fillStyle = c1;
      if (style === 1) {
        // Slanted modern roof
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.lineTo(x, topY + 24);
        ctx.lineTo(x + w, topY);
        ctx.lineTo(x + w, baseY);
        ctx.closePath();
        ctx.fill();
      } else if (style === 2) {
        // Stepped skyscraper setback
        ctx.fillRect(x, topY + 38, w, h - 38);
        ctx.fillRect(x + w * 0.18, topY, w * 0.64, 42);
      } else if (style === 3) {
        // Tapered crown + spire
        ctx.fillRect(x, topY + 20, w, h - 20);
        ctx.beginPath();
        ctx.moveTo(x + w * 0.12, topY + 20);
        ctx.lineTo(x + w * 0.5, topY - 12);
        ctx.lineTo(x + w * 0.88, topY + 20);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(x + w * 0.5 - 1.5, topY - 40, 3, 30);
      } else {
        // Clean flat architectural monolith
        ctx.fillRect(x, topY, w, h);
      }

      // Simple right-side low-poly shadow plane
      ctx.fillStyle = c2;
      ctx.fillRect(x + w * 0.66, topY + (style === 2 ? 38 : 22), w * 0.34, h - (style === 2 ? 38 : 22));

      // Subtle sunlit left edge
      ctx.fillStyle = rimFill;
      ctx.fillRect(x, topY + (style === 2 ? 38 : 24), 3, h - (style === 2 ? 38 : 24));

      // Minimal sparse horizontal window bands (explicitly lower-detail than foreground!)
      ctx.fillStyle = bandFill;
      for (let wy = topY + 48; wy < baseY - 36; wy += 24) {
        ctx.fillRect(x + 10, wy, w - 20, 4);
      }
    }

    // Soft atmospheric depth haze veil separating far low-poly skyline from detailed foreground
    const hz = ctx.createLinearGradient(0, baseY - 360, 0, baseY + 10);
    hz.addColorStop(0, "rgba(255,255,255,0)");
    hz.addColorStop(1, hazeColor);
    ctx.fillStyle = hz;
    ctx.fillRect(-400, baseY - 360, 1880, 370);
    ctx.restore();
  }


  /**
   * 15. Embossed 2D Indian Auto-Rickshaw (Green-and-Yellow 3-Wheeler)
   */
  function drawAutoRickshaw2D(ctx, cx, groundY, scale = 1.0, opts = {}) {
    const dir = (opts.dir ?? 1) >= 0 ? 1 : -1;
    const wheelAngle = opts.wheelAngle || 0;
    const bodyGreen = opts.bodyColor || "#1E7A4C";
    const bodyYellow = opts.trimColor || "#F5B82E";
    const canopyColor = opts.canopyColor || "#262D3A";

    ctx.save();
    ctx.translate(cx, groundY);
    ctx.scale(scale * dir, scale);

    // 2-tier grounded shadow
    drawGroundedShadow(ctx, 0, 2, 74, 12, -dir, 0.92);

    // Rear passenger compartment green shell
    ctx.beginPath();
    ctx.moveTo(-66, -18);
    ctx.lineTo(-66, -54);
    ctx.quadraticCurveTo(-66, -64, -54, -64);
    ctx.lineTo(18, -64);
    ctx.lineTo(28, -42);
    ctx.lineTo(28, -18);
    ctx.closePath();
    ctx.fillStyle = bodyGreen;
    ctx.fill();
    ctx.strokeStyle = "#145333";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Iconic lower yellow wraparound band + front nose cowl
    ctx.beginPath();
    ctx.moveTo(-66, -18);
    ctx.lineTo(-66, -34);
    ctx.lineTo(54, -34);
    ctx.quadraticCurveTo(66, -34, 68, -22);
    ctx.lineTo(64, -14);
    ctx.lineTo(-62, -14);
    ctx.closePath();
    ctx.fillStyle = bodyYellow;
    ctx.fill();
    ctx.strokeStyle = "#B47B0A";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Curved dark weather canopy roof
    ctx.beginPath();
    ctx.moveTo(-68, -58);
    ctx.quadraticCurveTo(-64, -96, -14, -98);
    ctx.lineTo(30, -96);
    ctx.quadraticCurveTo(46, -95, 50, -76);
    ctx.lineTo(44, -60);
    ctx.lineTo(-64, -58);
    ctx.closePath();
    ctx.fillStyle = canopyColor;
    ctx.fill();
    // Subtle sunlit top ridge highlight
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-54, -90);
    ctx.quadraticCurveTo(-12, -96, 36, -92);
    ctx.stroke();

    // Open passenger side cabin bay + dark interior cushion
    roundRectPath(ctx, -46, -84, 52, 46, 8);
    ctx.fillStyle = "#18202C";
    ctx.fill();
    // Backrest seat
    roundRectPath(ctx, -42, -68, 12, 26, 4);
    ctx.fillStyle = "#475569";
    ctx.fill();

    // Front sloped windshield + glass glare
    ctx.beginPath();
    ctx.moveTo(22, -88);
    ctx.lineTo(44, -86);
    ctx.lineTo(54, -40);
    ctx.lineTo(26, -40);
    ctx.closePath();
    ctx.fillStyle = "#93C5FD";
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.moveTo(28, -84);
    ctx.lineTo(36, -84);
    ctx.lineTo(42, -44);
    ctx.lineTo(34, -44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Front nose fender + round headlight
    ctx.beginPath();
    ctx.arc(64, -27, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "#FEF08A";
    ctx.fill();
    ctx.strokeStyle = "#92400E";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (opts.headlights) {
      const hg = ctx.createLinearGradient(70, -27, 175, -18);
      hg.addColorStop(0, "rgba(254, 240, 138, 0.36)");
      hg.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(70, -31);
      ctx.lineTo(175, -48);
      ctx.lineTo(175, -6);
      ctx.lineTo(70, -23);
      ctx.closePath();
      ctx.fill();
    }

    // Small rear & front wheels
    const drawSmallWheel = (wx, wy) => {
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(wheelAngle);
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = "#1E2430"; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = "#CBD5E1"; ctx.fill();
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke();
      ctx.restore();
    };
    drawSmallWheel(-40, -14);
    drawSmallWheel(50, -14);

    ctx.restore();
  }

  /**
   * 16. Embossed 2D Commercial Airplane Taking Off (with soft contrail)
   */
  function drawAirplaneTakeoff2D(ctx, x, y, scale = 1.0, angleDeg = -18, opts = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(scale, scale);

    // Soft atmospheric exhaust contrail behind engines
    if (opts.contrail !== false) {
      const cg = ctx.createLinearGradient(-220, 4, -36, 4);
      cg.addColorStop(0, "rgba(255,255,255,0)");
      cg.addColorStop(1, "rgba(255,255,255,0.48)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-220, -4);
      ctx.lineTo(-36, 1);
      ctx.lineTo(-36, 9);
      ctx.lineTo(-220, 14);
      ctx.closePath();
      ctx.fill();
    }

    // Far swept wing (upper-back)
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.moveTo(12, -4);
    ctx.lineTo(-34, -44);
    ctx.lineTo(-48, -42);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();

    // Vertical tail fin with airline color accent
    ctx.fillStyle = opts.tailColor || "#2563EB";
    ctx.beginPath();
    ctx.moveTo(-62, -6);
    ctx.lineTo(-84, -40);
    ctx.lineTo(-96, -38);
    ctx.lineTo(-82, -4);
    ctx.closePath();
    ctx.fill();

    // Main fuselage (pearl white + subtle lower belly shading)
    ctx.beginPath();
    ctx.moveTo(-84, 0);
    ctx.quadraticCurveTo(-72, -13, -38, -13);
    ctx.lineTo(58, -13);
    ctx.quadraticCurveTo(90, -12, 96, 2);
    ctx.quadraticCurveTo(92, 13, 58, 13);
    ctx.lineTo(-46, 12);
    ctx.quadraticCurveTo(-76, 10, -84, 0);
    ctx.closePath();
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Lower belly shading
    ctx.fillStyle = "rgba(148, 163, 184, 0.28)";
    ctx.beginPath();
    ctx.moveTo(-78, 3);
    ctx.lineTo(86, 3);
    ctx.quadraticCurveTo(80, 12, 56, 12);
    ctx.lineTo(-48, 11);
    ctx.closePath();
    ctx.fill();

    // Cockpit visor + cabin window strip
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(74, -8);
    ctx.lineTo(86, -4);
    ctx.lineTo(82, -1);
    ctx.lineTo(72, -3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#475569";
    for (let wx = -44; wx <= 56; wx += 9) {
      ctx.fillRect(wx, -6, 4.5, 4);
    }

    // Near swept wing + engine nacelle
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.moveTo(18, 4);
    ctx.lineTo(-26, 38);
    ctx.lineTo(-40, 36);
    ctx.lineTo(-8, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Engine pod
    roundRectPath(ctx, -4, 14, 24, 10, 5);
    ctx.fillStyle = "#64748B";
    ctx.fill();

    ctx.restore();
  }

  /**
   * 17. Embossed 2D Airport Perimeter Boundary Wall + ATC Tower + Runway Apron Backdrop
   * (Story-authentic airport exterior — never recycles generic GTA mountains/buildings!)
   */
  function drawAirportBoundaryWall2D(ctx, baseY, t = 0, opts = {}) {
    const scrollX = opts.scrollX || 0;
    const wallH = opts.wallHeight || 150;
    const isNight = !!opts.night;
    const wallTopY = baseY - wallH;

    ctx.save();

    // Distant terminal hangar silhouettes & ATC Control Tower behind the boundary wall
    const towerX = 790 - (scrollX * 0.12) % 1400;
    // Low modern hangar roof
    ctx.fillStyle = isNight ? "#1E293B" : "#CBD5E1";
    ctx.beginPath();
    ctx.moveTo(-40, wallTopY + 10);
    ctx.lineTo(120, wallTopY - 72);
    ctx.lineTo(540, wallTopY - 78);
    ctx.lineTo(600, wallTopY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(140, wallTopY - 48, 360, 14);

    // ATC Control Tower
    ctx.fillStyle = isNight ? "#334155" : "#E2E8F0";
    ctx.beginPath();
    ctx.moveTo(towerX - 24, wallTopY + 10);
    ctx.lineTo(towerX - 16, wallTopY - 195);
    ctx.lineTo(towerX + 16, wallTopY - 195);
    ctx.lineTo(towerX + 24, wallTopY + 10);
    ctx.closePath();
    ctx.fill();
    // Tower glass observation deck
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(towerX - 38, wallTopY - 228);
    ctx.lineTo(towerX + 38, wallTopY - 228);
    ctx.lineTo(towerX + 28, wallTopY - 192);
    ctx.lineTo(towerX - 28, wallTopY - 192);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = isNight ? "#FDE047" : "#38BDF8";
    ctx.fillRect(towerX - 30, wallTopY - 220, 60, 18);
    // Tower roof & rotating radar bar
    ctx.fillStyle = "#475569";
    ctx.fillRect(towerX - 44, wallTopY - 238, 88, 10);
    const radarW = 14 + Math.abs(Math.sin(t * 2.2)) * 22;
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(towerX - radarW / 2, wallTopY - 252, radarW, 6);
    ctx.fillRect(towerX - 2, wallTopY - 252, 4, 16);

    // Security fencing atop the boundary wall
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 2.2;
    const postStep = 90;
    const off = ((scrollX % postStep) + postStep) % postStep;
    for (let px = -off; px <= 1140; px += postStep) {
      ctx.beginPath();
      ctx.moveTo(px, wallTopY);
      ctx.lineTo(px, wallTopY - 34);
      ctx.lineTo(px - 10, wallTopY - 46);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(100,116,139,0.55)";
    ctx.lineWidth = 1.4;
    for (let wy of [wallTopY - 14, wallTopY - 26, wallTopY - 38]) {
      ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(1080, wy); ctx.stroke();
    }

    // Precast concrete Airport Boundary Wall
    const wg = ctx.createLinearGradient(0, wallTopY, 0, baseY);
    wg.addColorStop(0, isNight ? "#475569" : "#EFECE4");
    wg.addColorStop(1, isNight ? "#334155" : "#DCD6C8");
    ctx.fillStyle = wg;
    ctx.fillRect(0, wallTopY, 1080, wallH);

    // Top coping stone cap + subtle airport stripe
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, wallTopY, 1080, 12);
    ctx.fillStyle = "#2F6690";
    ctx.fillRect(0, wallTopY + 26, 1080, 9);

    // Vertical concrete panel seams + pillars
    const panelStep = 180;
    const pOff = ((scrollX % panelStep) + panelStep) % panelStep;
    for (let sx = -pOff; sx <= 1180; sx += panelStep) {
      ctx.fillStyle = isNight ? "#293548" : "#CFC8B8";
      ctx.fillRect(sx - 6, wallTopY, 12, wallH);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(sx - 6, wallTopY, 3, wallH);
    }

    // Grounded wall-base shadow
    ctx.fillStyle = "rgba(15,23,42,0.12)";
    ctx.fillRect(0, baseY - 10, 1080, 10);

    ctx.restore();
  }

  /**
   * 18. Clean Minimalist 2D Hand Holding Smartphone (smooth rounded silhouette, zero paper-fold edges!)
   */
  function drawHandHoldingPhone2D(ctx, cx, cy, scale = 1.0, drawScreenFn = null, opts = {}) {
    const skin = opts.skin || "#E8B48E";
    const skinDark = opts.skinShadow || "#D3976E";
    const sleeve = opts.sleeveColor || "#2E6F73";
    const phoneW = 496;
    const phoneH = 870;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // 1. Clean rounded back-of-hand & forearm silhouette behind phone (single smooth pill shape!)
    ctx.save();
    ctx.fillStyle = skinDark;
    roundRectPath(ctx, -phoneW / 2 + 24, 150, phoneW + 30, 340, 120);
    ctx.fill();
    // Clean wrist & cuff sleeve extending smoothly downward
    roundRectPath(ctx, -78, 415, 224, 240, 48);
    ctx.fillStyle = skin;
    ctx.fill();
    roundRectPath(ctx, -96, 560, 260, 220, 38);
    ctx.fillStyle = sleeve;
    ctx.fill();
    ctx.restore();

    // 2. Sleek Smartphone Body with soft elevation shadow
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 22;
    roundRectPath(ctx, -phoneW / 2, -phoneH / 2, phoneW, phoneH, 52);
    ctx.fillStyle = "#1E293B";
    ctx.fill();
    ctx.restore();

    // Crisp inner bezel highlight
    roundRectPath(ctx, -phoneW / 2 + 4, -phoneH / 2 + 4, phoneW - 8, phoneH - 8, 48);
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // 3. Clipped Screen Area
    const sx = -phoneW / 2 + 22;
    const sy = -phoneH / 2 + 24;
    const sw = phoneW - 44;
    const sh = phoneH - 48;
    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, 34);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.clip();
    if (typeof drawScreenFn === "function") {
      drawScreenFn(ctx, sx, sy, sw, sh);
    }
    ctx.restore();

    // Top speaker pill
    roundRectPath(ctx, -56, sy + 12, 112, 24, 12);
    ctx.fillStyle = "#0F172A";
    ctx.fill();

    // 4. Four soft, uniform pill-shaped fingertips gently gripping LEFT edge
    for (let i = 0; i < 4; i++) {
      const fy = -50 + i * 68;
      ctx.save();
      ctx.shadowColor = "rgba(15,23,42,0.14)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 3;
      roundRectPath(ctx, -phoneW / 2 - 18, fy, 42, 46, 21);
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.strokeStyle = skinDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // 5. Simple rounded thumb pad resting cleanly on RIGHT edge (optional subtle tap)
    const tapX = opts.thumbTap ? -34 * opts.thumbTap : 0;
    const tapY = opts.thumbTap ? 14 * opts.thumbTap : 0;
    ctx.save();
    ctx.translate(tapX, tapY);
    ctx.shadowColor = "rgba(15,23,42,0.16)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = -3;
    roundRectPath(ctx, phoneW / 2 - 42, 145, 76, 56, 28);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = skinDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /**
   * 19. Embossed 2D Cab Interior Side-Cutaway (Backseat Passenger + Front Driver + Expression Morph)
   */
  function drawCabInterior2D(ctx, cx, cy, scale = 1.0, t = 0, opts = {}) {
    const happy = Math.max(0, Math.min(1, opts.driverHappy ?? 0));
    const speed = opts.roadSpeed ?? 260;
    const isNight = !!opts.night;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Outer framed cabin card cutaway
    const cw = 900, ch = 520;
    ctx.save();
    ctx.shadowColor = "rgba(15,23,42,0.22)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 18;
    roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 40);
    ctx.fillStyle = "#1E293B";
    ctx.fill();
    ctx.restore();

    // Clip everything neatly inside the cutaway cabin window
    ctx.save();
    roundRectPath(ctx, -cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24, 30);
    ctx.clip();

    // Scrolling bright daylight city sky + avenue trees outside windows
    const sky = ctx.createLinearGradient(0, -250, 0, 80);
    sky.addColorStop(0, isNight ? "#0B132B" : "#BAE6FD");
    sky.addColorStop(1, isNight ? "#1C2541" : "#F0F9FF");
    ctx.fillStyle = sky;
    ctx.fillRect(-cw / 2, -ch / 2, cw, 340);

    // Distant passing city blocks & trees outside window
    const scroll = (t * speed) % 360;
    for (let bx = -540 - scroll; bx < 620; bx += 180) {
      ctx.fillStyle = isNight ? "#1E293B" : "#CBD5E1";
      ctx.fillRect(bx, -140, 110, 210);
      ctx.fillStyle = isNight ? "#FDE68A" : "#94A3B8";
      ctx.fillRect(bx + 16, -120, 78, 12);
      ctx.fillRect(bx + 16, -92, 78, 12);
      // Green avenue tree
      ctx.fillStyle = "#78533A";
      ctx.fillRect(bx + 140, -40, 12, 110);
      ctx.beginPath();
      ctx.arc(bx + 146, -64, 42, 0, Math.PI * 2);
      ctx.fillStyle = isNight ? "#1F4E3D" : "#4D9A6D";
      ctx.fill();
    }

    // Cabin interior roof headliner + pillars
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(-cw / 2, -ch / 2, cw, 56);
    // B-pillar separating front driver & backseat passenger
    ctx.fillStyle = "#334155";
    ctx.fillRect(-26, -ch / 2 + 44, 44, 360);
    // A-pillar (front windshield frame)
    ctx.beginPath();
    ctx.moveTo(270, -ch / 2 + 44);
    ctx.lineTo(318, -ch / 2 + 44);
    ctx.lineTo(440, 90);
    ctx.lineTo(390, 90);
    ctx.closePath();
    ctx.fill();

    // Lower interior door trim & cabin floor
    ctx.fillStyle = "#334155";
    ctx.fillRect(-cw / 2, 74, cw, 190);
    ctx.fillStyle = "#475569";
    ctx.fillRect(-cw / 2, 74, cw, 16);

    // Dashboard & Steering Wheel (front right)
    roundRectPath(ctx, 278, 36, 165, 115, 22);
    ctx.fillStyle = "#1E293B";
    ctx.fill();
    // Steering wheel tilted toward driver
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(274, 34);
    ctx.lineTo(298, 96);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(270, 50, 14, 38, -0.35, 0, Math.PI * 2);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 8;
    ctx.stroke();

    // Cool AC airflow waves from dashboard vent
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const ay = 52 + i * 16;
      const phase = (t * 2.4 + i * 0.4) % 1;
      const ax = 260 - phase * 70;
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.85;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(ax - 18, ay - 7, ax - 36, ay);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // --- BACKSEAT (Left) + PROTAGONIST ---
    // Leather seat backrest
    roundRectPath(ctx, -350, -34, 64, 210, 22);
    ctx.fillStyle = "#64748B";
    ctx.fill();
    roundRectPath(ctx, -342, -82, 42, 44, 14);
    ctx.fillStyle = "#475569";
    ctx.fill();
    // Passenger torso
    roundRectPath(ctx, -296, 16, 86, 148, 28);
    ctx.fillStyle = "#2E6F73";
    ctx.fill();
    // Passenger arm gesturing calmly forward
    ctx.strokeStyle = "#2E6F73";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-235, 68);
    ctx.lineTo(-152, 82 + Math.sin(t * 3.5) * 4);
    ctx.stroke();
    // Passenger head
    ctx.beginPath(); ctx.arc(-254, -36, 44, 0, Math.PI * 2);
    ctx.fillStyle = "#E8B896"; ctx.fill();
    // Hair
    ctx.beginPath(); ctx.arc(-258, -48, 44, Math.PI * 0.85, Math.PI * 2.05);
    ctx.fillStyle = "#26222E"; ctx.fill();
    // Eye & calm smile
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.arc(-234, -38, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7C2D12"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-234, -22, 11, 0.15, Math.PI * 0.72); ctx.stroke();

    // --- FRONT SEAT (Right) + CAB DRIVER (Expression Morphs to Big Happy Smile!) ---
    roundRectPath(ctx, 74, -28, 60, 204, 22);
    ctx.fillStyle = "#64748B";
    ctx.fill();
    roundRectPath(ctx, 82, -76, 40, 44, 14);
    ctx.fillStyle = "#475569";
    ctx.fill();
    // Driver torso (crisp white shirt)
    roundRectPath(ctx, 126, 16, 84, 148, 26);
    ctx.fillStyle = "#F1F5F9";
    ctx.fill();
    // Driver arm on steering wheel
    ctx.strokeStyle = "#F1F5F9";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(186, 62);
    ctx.lineTo(264, 58);
    ctx.stroke();
    // Driver head (slightly turns/bobs happily when happy > 0.5)
    const happyBob = happy * Math.sin(t * 7.0) * 3.5;
    ctx.save();
    ctx.translate(174, -36 + happyBob);
    ctx.beginPath(); ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.fillStyle = "#D99B72"; ctx.fill();
    ctx.beginPath(); ctx.arc(-4, -12, 43, Math.PI * 0.85, Math.PI * 2.05);
    ctx.fillStyle = "#1E1B24"; ctx.fill();
    // Driver eyes (curved happy eyes when happy > 0.5!)
    ctx.strokeStyle = "#0F172A"; ctx.fillStyle = "#0F172A"; ctx.lineWidth = 3.5;
    if (happy > 0.5) {
      ctx.beginPath(); ctx.arc(14, -4, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(14, -4, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    // Driver mouth: neutral -> huge beaming smile!
    if (happy > 0.3) {
      ctx.beginPath();
      ctx.arc(12, 10, 14 * happy + 4, 0.08 * Math.PI, 0.88 * Math.PI);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#7C2D12";
      ctx.lineWidth = 2.8;
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#7C2D12"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(4, 15); ctx.lineTo(20, 15); ctx.stroke();
    }
    // Warm blush cheek when happy
    if (happy > 0.4) {
      ctx.fillStyle = `rgba(244, 63, 94, ${0.28 * happy})`;
      ctx.beginPath(); ctx.arc(20, 8, 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.restore(); // end clip
    ctx.restore();
  }

  return {
    drawBuilding2D, drawLowPolySkylineLayer, drawPalmTree2D, drawOakTree2D, drawPineTree2D,
    drawSportsCar2D, drawHelicopter2D, drawStudioDesk2D,
    drawFrustumCityMap2D, drawSocialCTA2D, drawPerson2D, drawCypressTree2D, drawStreetlight2D, drawRoadsideShrub2D,
    drawAutoRickshaw2D, drawAirplaneTakeoff2D, drawAirportBoundaryWall2D, drawHandHoldingPhone2D, drawCabInterior2D,
  };
})();
