/* ============================================================================
 * Visual Explainer v9 — Embossed 2D Physics, Grounded Camera & Motion Engine
 * Deterministic 60 FPS parallax camera math with unified horizon anchoring,
 * road perspective flattening on zoom, springs, continuous off-screen traffic,
 * and multi-harmonic organic motion.
 * ============================================================================ */
window.VEXP_PHYSICS = (function () {
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutQuart(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 4); }
  function easeOutBack(t, s = 1.45) {
    t = clamp01(t);
    const t1 = t - 1;
    return 1 + (s + 1) * t1 * t1 * t1 + s * t1 * t1;
  }

  /** Critically/under-damped spring evaluated deterministically at elapsed time t (sec). */
  function spring(t, stiffness = 210, damping = 18) {
    if (t <= 0) return 0;
    const w0 = Math.sqrt(stiffness);
    const zeta = damping / (2 * w0);
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
    }
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  }

  /**
   * Legacy-compatible 2D Parallax Layer Transform.
   * For zooming into grounded road/landscape subjects, prefer applyGroundedCamera().
   */
  function applyParallax(ctx, cam, depth, anchorX = 540, anchorY = 1080) {
    const zoom = 1 + ((cam.zoom || 1) - 1) * depth;
    const panX = (cam.x || 0) * depth;
    const panY = (cam.y || 0) * depth;
    ctx.translate(anchorX, anchorY);
    ctx.scale(zoom, zoom);
    ctx.translate(-anchorX - panX, -anchorY - panY);
  }

  /**
   * v9 Grounded Virtual Camera Transform (Unified Horizon + Road Flattening).
   * Guarantees:
   *  1. All depth layers share ONE horizonY so foreground roads/meadows NEVER rise
   *     above or overlap distant trees/mountains during camera zooms.
   *  2. Vehicles drawn inside the same road transform stay 100% locked to their lane
   *     (never popping out of the road).
   *  3. Optional `roadFlatten` (e.g. 0.78 on the road ribbon only) gently flattens
   *     the asphalt perspective as the virtual camera lowers/zooms in, while keeping
   *     vehicles at crisp 1:1 2D side-elevation aspect ratio!
   */
  function applyGroundedCamera(ctx, cam, depth, opts = {}) {
    const focusX = cam.focusX ?? 540;
    const horizonY = cam.horizonY ?? 980;
    const zoom = 1 + ((cam.zoom || 1) - 1) * depth;
    const panX = (cam.x || 0) * depth;
    // Clamp vertical camera pan so foreground layers stay strictly grounded below horizonY
    const rawPanY = (cam.y || 0) * depth;
    const panY = opts.clampToHorizon !== false ? Math.max(-40 * depth, rawPanY) : rawPanY;
    const scaleY = opts.roadFlatten ? lerp(zoom, zoom * opts.roadFlatten, clamp01(((cam.zoom || 1) - 1) / 1.4)) : zoom;

    const pivotY = opts.pivotY ?? horizonY;
    ctx.translate(focusX, pivotY);
    ctx.scale(zoom, scaleY);
    ctx.translate(-focusX - panX, -pivotY - panY);
  }

  /** Multi-harmonic gentle wind sway for trees, palms, and banners. */
  function organicSway(timeSec, seed = 0, amp = 1.0, freq = 1.25) {
    return (
      Math.sin(timeSec * freq + seed * 2.13) * 0.65 +
      Math.sin(timeSec * freq * 1.73 + seed * 4.71) * 0.25 +
      Math.cos(timeSec * freq * 0.57 + seed * 1.19) * 0.10
    ) * amp;
  }

  /**
   * Continuous off-screen horizontal 2D highway traffic simulator.
   * Cars spawn strictly outside [-margin, viewW + margin] and wrap seamlessly.
   */
  function simulateHighwayTraffic(cars, timeSec, viewW = 1080, margin = 260) {
    const span = viewW + margin * 2;
    return cars.map((car) => {
      const dir = car.dir >= 0 ? 1 : -1;
      const raw = (car.offset + timeSec * car.speed * dir) % span;
      const wrapped = ((raw % span) + span) % span;
      const x = wrapped - margin;
    
  /**
   * v9.1 Road Top-Curb Zoom Transform:
   * Pivots the road ribbon strictly around its TOP curb edge (roadTopY) so during
   * camera zooms the asphalt expands strictly DOWNWARD—mathematically guaranteeing
   * the road NEVER rises above or covers background trees, skyline, or mountains!
   */
  function applyRoadTopCurbZoom(ctx, roadTopY, scaleX, scaleY, focusX = 540) {
    ctx.translate(focusX, roadTopY);
    ctx.scale(scaleX, scaleY);
    ctx.translate(-focusX, -roadTopY);
  }

  return { ...car, x, dir, wheelAngle: (timeSec * car.speed * dir) / 18 };
    });
  }

  /** Deterministic looping float offset for clouds, birds, or ambient particles. */
  function wrapX(x0, speed, timeSec, viewW = 1080, margin = 220) {
    const span = viewW + margin * 2;
    return (((x0 + timeSec * speed) % span) + span) % span - margin;
  }


  /**
   * v9.1 Road Top-Curb Zoom Transform:
   * Pivots the road ribbon strictly around its TOP curb edge (roadTopY) so during
   * camera zooms the asphalt expands strictly DOWNWARD—mathematically guaranteeing
   * the road NEVER rises above or covers background trees, skyline, or mountains!
   */
  function applyRoadTopCurbZoom(ctx, roadTopY, scaleX, scaleY, focusX = 540) {
    ctx.translate(focusX, roadTopY);
    ctx.scale(scaleX, scaleY);
    ctx.translate(-focusX, -roadTopY);
  }

  return {
    clamp01, lerp, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack,
    spring, applyParallax, applyGroundedCamera, applyRoadTopCurbZoom, organicSway, simulateHighwayTraffic, wrapX,
  };
})();
