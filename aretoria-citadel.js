/**
 * Aretoria 3D Orbital Sanctuary Citadel & Playable Resonance Attunement Ritual.
 * Pure HTML5 Canvas, ivory/gold/cosmic-night palette, zero external dependencies.
 */

const GOLD_BRIGHT = '#fff6dc';
const GOLD_MAIN = '#f1d58e';
const GOLD_MID = '#d9b15e';
const GOLD_DEEP = '#7b5f2c';
const NIGHT_DEEP = '#070512';

function project3D(x, y, z, yaw, pitch, cx, cy, scale) {
  const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const rx = x * cyaw - z * syaw;
  const rz1 = x * syaw + z * cyaw;
  const ry = y * cp - rz1 * sp;
  const rz = y * sp + rz1 * cp;
  const camDist = 4.6;
  const persp = camDist / Math.max(1.2, camDist - rz);
  return {
    sx: cx + rx * scale * persp,
    sy: cy - ry * scale * persp,
    z: rz,
    p: persp
  };
}

export function mountCitadel(canvas, getModel, opts = {}) {
  const ctx = canvas.getContext('2d');
  let w = 400, h = 360, dpr = 1;
  let yaw = 0.35, pitch = 0.56, vyaw = 0, vpitch = 0;
  let dragging = false, downX = 0, downY = 0, lastX = 0, lastY = 0, moved = 0;
  let raf = 0, lastT = performance.now(), time = 0, alive = true;
  let selectedTemple = opts.selectedTemple || '';
  let selectedLandmark = opts.selectedLandmark || '';
  const shockwaves = [];
  const embers = [];
  const bgStars = Array.from({ length: 64 }, (_, i) => ({
    x: ((i * 73.13) % 100) / 100,
    y: ((i * 41.77) % 100) / 100,
    r: 0.6 + (i % 3) * 0.45,
    ph: i * 1.17
  }));
  let hitTargets = [];

  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, Math.round(rect.width || 360));
    h = Math.max(260, Math.round(rect.height || 320));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function triggerMonumentRise(landmarkId) {
    const model = getModel();
    const lm = model.landmarks.find((l) => l.id === landmarkId);
    if (!lm) return;
    const lx = Math.cos(lm.angle) * lm.radius;
    const lz = Math.sin(lm.angle) * lm.radius;
    shockwaves.push({ x: lx, y: 0.05, z: lz, t: 0 });
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.2;
      embers.push({
        x: lx + Math.cos(a) * 0.06,
        y: 0.08,
        z: lz + Math.sin(a) * 0.06,
        vx: Math.cos(a) * (0.14 + Math.random() * 0.2),
        vy: 0.45 + Math.random() * 0.55,
        vz: Math.sin(a) * (0.14 + Math.random() * 0.2),
        life: 1
      });
    }
  }

  function drawRing3D(radius, yVal, rotOffset, strokeStyle, lineWidth, dashed, ticks, cx, cy, scale) {
    const segs = 64;
    ctx.save();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    if (dashed) ctx.setLineDash([3, 5]);
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2 + rotOffset;
      const pt = project3D(Math.cos(a) * radius, yVal, Math.sin(a) * radius, yaw, pitch, cx, cy, scale);
      if (i === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.stroke();
    if (ticks) {
      ctx.setLineDash([]);
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2 + rotOffset;
        const p1 = project3D(Math.cos(a) * (radius - 0.05), yVal, Math.sin(a) * (radius - 0.05), yaw, pitch, cx, cy, scale);
        const p2 = project3D(Math.cos(a) * (radius + 0.05), yVal, Math.sin(a) * (radius + 0.05), yaw, pitch, cx, cy, scale);
        ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBridge(tx, tz, glow, cx, cy, scale) {
    const steps = 14;
    ctx.save();
    ctx.strokeStyle = `rgba(241,213,142,${(0.14 + glow * 0.45).toFixed(2)})`;
    ctx.lineWidth = 1 + glow * 1.4;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = tx * u, z = tz * u;
      const arch = Math.sin(u * Math.PI) * (0.08 + glow * 0.14);
      const pt = project3D(x, arch, z, yaw, pitch, cx, cy, scale);
      if (i === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.stroke();
    if (glow > 0.22) {
      const pulseU = (time * 0.35) % 1;
      const px = tx * pulseU, pz = tz * pulseU, py = Math.sin(pulseU * Math.PI) * (0.08 + glow * 0.14);
      const pt = project3D(px, py, pz, yaw, pitch, cx, cy, scale);
      const g = ctx.createRadialGradient(pt.sx, pt.sy, 0, pt.sx, pt.sy, 8 * pt.p);
      g.addColorStop(0, 'rgba(255,246,220,0.9)');
      g.addColorStop(1, 'rgba(241,213,142,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 8 * pt.p, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawObelisk(t, cx, cy, scale) {
    const r = 1.08;
    const bx = Math.cos(t.angle) * r;
    const bz = Math.sin(t.angle) * r;
    const base = project3D(bx, 0, bz, yaw, pitch, cx, cy, scale);
    const top = project3D(bx, t.height, bz, yaw, pitch, cx, cy, scale);
    const bw = Math.max(7, 11 * base.p);
    const tw = Math.max(4, 6.5 * top.p);
    const sel = selectedTemple === t.id;

    // Aura glow around lit pillar
    if (t.kindled > 0 || sel) {
      const gr = ctx.createRadialGradient(top.sx, (base.sy + top.sy) * 0.5, 2, top.sx, (base.sy + top.sy) * 0.5, (28 + t.glow * 24) * base.p);
      gr.addColorStop(0, `rgba(255,241,193,${(0.18 + t.glow * 0.34).toFixed(2)})`);
      gr.addColorStop(1, 'rgba(227,191,108,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(top.sx, (base.sy + top.sy) * 0.5, (28 + t.glow * 24) * base.p, 0, Math.PI * 2); ctx.fill();
    }

    // Pedestal ring
    ctx.fillStyle = 'rgba(18,14,34,0.88)';
    ctx.strokeStyle = sel ? GOLD_BRIGHT : (t.kindled ? GOLD_MAIN : GOLD_DEEP);
    ctx.lineWidth = sel ? 2 : 1.2;
    ctx.beginPath();
    ctx.ellipse(base.sx, base.sy, bw * 1.45, bw * 0.62, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Faceted 3D obelisk left & right faces
    const gradL = ctx.createLinearGradient(0, top.sy, 0, base.sy);
    gradL.addColorStop(0, t.kindled ? '#fff6dc' : '#8d7a55');
    gradL.addColorStop(1, t.kindled ? '#b68e42' : '#251e34');
    const gradR = ctx.createLinearGradient(0, top.sy, 0, base.sy);
    gradR.addColorStop(0, t.kindled ? '#e3bf6c' : '#5b4e38');
    gradR.addColorStop(1, '#120e22');

    ctx.beginPath();
    ctx.moveTo(base.sx - bw * 0.75, base.sy);
    ctx.lineTo(base.sx, base.sy + bw * 0.28);
    ctx.lineTo(top.sx, top.sy + tw * 0.2);
    ctx.lineTo(top.sx - tw * 0.75, top.sy);
    ctx.closePath();
    ctx.fillStyle = gradL; ctx.fill();

    ctx.beginPath();
    ctx.moveTo(base.sx + bw * 0.75, base.sy);
    ctx.lineTo(base.sx, base.sy + bw * 0.28);
    ctx.lineTo(top.sx, top.sy + tw * 0.2);
    ctx.lineTo(top.sx + tw * 0.75, top.sy);
    ctx.closePath();
    ctx.fillStyle = gradR; ctx.fill();

    // Capstone diamond
    const peak = project3D(bx, t.height + 0.14, bz, yaw, pitch, cx, cy, scale);
    ctx.beginPath();
    ctx.moveTo(top.sx - tw * 0.75, top.sy);
    ctx.lineTo(peak.sx, peak.sy);
    ctx.lineTo(top.sx + tw * 0.75, top.sy);
    ctx.lineTo(top.sx, top.sy + tw * 0.2);
    ctx.closePath();
    ctx.fillStyle = t.kindled ? GOLD_BRIGHT : GOLD_MID;
    ctx.fill();

    // Orbiting 3D virtue stars around the obelisk
    for (const s of t.stars) {
      const sa = s.orbitA + time * (s.lit ? 0.55 : 0.2);
      const sx3 = bx + Math.cos(sa) * s.orbitR;
      const sz3 = bz + Math.sin(sa) * s.orbitR;
      const sy3 = s.orbitY * Math.max(0.6, t.height);
      const sp = project3D(sx3, sy3, sz3, yaw, pitch, cx, cy, scale);
      ctx.fillStyle = s.lit ? GOLD_BRIGHT : 'rgba(160,138,94,0.38)';
      ctx.beginPath();
      ctx.arc(sp.sx, sp.sy, (s.lit ? 2.4 : 1.15) * sp.p, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp label below pedestal
    ctx.fillStyle = sel ? GOLD_BRIGHT : '#f4ecd8';
    ctx.font = `600 ${Math.round(9.5 * Math.min(1.15, Math.max(0.85, base.p)))}px Cinzel, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(t.name.toUpperCase(), base.sx, base.sy + bw * 0.65 + 12);
    ctx.fillStyle = t.kindled ? GOLD_MAIN : '#9f9072';
    ctx.font = `italic ${Math.round(9 * Math.min(1.1, Math.max(0.82, base.p)))}px "Cormorant Garamond", serif`;
    ctx.fillText(`${t.kindled}/${t.total} · ${t.rank}`, base.sx, base.sy + bw * 0.65 + 22);

    hitTargets.push({ kind: 'temple', id: t.id, x: base.sx, y: (base.sy + top.sy) * 0.5, r: Math.max(24, bw * 2.1), z: base.z });
  }

  function drawLandmark3D(l, cx, cy, scale) {
    const lx = Math.cos(l.angle) * l.radius;
    const lz = Math.sin(l.angle) * l.radius;
    const base = project3D(lx, 0, lz, yaw, pitch, cx, cy, scale);
    const sel = selectedLandmark === l.id;
    const r = Math.max(6, 9 * base.p);

    if (l.placed) {
      const top = project3D(lx, 0.36, lz, yaw, pitch, cx, cy, scale);
      const gr = ctx.createRadialGradient(top.sx, top.sy, 1, top.sx, top.sy, 22 * base.p);
      gr.addColorStop(0, 'rgba(255,246,220,0.75)');
      gr.addColorStop(1, 'rgba(241,213,142,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(top.sx, top.sy, 22 * base.p, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = GOLD_BRIGHT;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(base.sx - r * 0.6, base.sy);
      ctx.lineTo(top.sx, top.sy);
      ctx.lineTo(base.sx + r * 0.6, base.sy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(241,213,142,0.55)';
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = GOLD_BRIGHT;
      ctx.font = '600 9px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', top.sx, top.sy - 5);
    } else {
      ctx.fillStyle = l.unlocked ? 'rgba(36,28,58,0.9)' : 'rgba(14,11,26,0.78)';
      ctx.strokeStyle = sel ? GOLD_BRIGHT : (l.unlocked ? GOLD_MAIN : 'rgba(123,95,44,0.55)');
      ctx.lineWidth = sel ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy - r);
      ctx.lineTo(base.sx + r, base.sy);
      ctx.lineTo(base.sx, base.sy + r);
      ctx.lineTo(base.sx - r, base.sy);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = l.unlocked ? GOLD_BRIGHT : '#8f8166';
      ctx.font = '600 8.5px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText(l.unlocked ? '+' : String(l.need), base.sx, base.sy + 3);
    }
    hitTargets.push({ kind: 'landmark', id: l.id, x: base.sx, y: base.sy, r: Math.max(18, r * 2), z: base.z });
  }

  function drawAxisBeacon(model, cx, cy, scale) {
    const base = project3D(0, 0, 0, yaw, pitch, cx, cy, scale);
    const beamTop = project3D(0, 1.35 + Math.min(0.9, model.light * 0.03), 0, yaw, pitch, cx, cy, scale);
    const br = Math.max(14, 19 * base.p);

    // Volumetric light shaft
    const shaft = ctx.createLinearGradient(base.sx, base.sy, beamTop.sx, beamTop.sy);
    shaft.addColorStop(0, `rgba(255,244,205,${(0.22 + Math.min(0.45, model.light * 0.02)).toFixed(2)})`);
    shaft.addColorStop(1, 'rgba(241,213,142,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(base.sx - br * 0.65, base.sy);
    ctx.lineTo(beamTop.sx - br * 1.4, beamTop.sy);
    ctx.lineTo(beamTop.sx + br * 1.4, beamTop.sy);
    ctx.lineTo(base.sx + br * 0.65, base.sy);
    ctx.closePath();
    ctx.fill();

    // Glowing core sphere
    const glow = ctx.createRadialGradient(base.sx, base.sy, 2, base.sx, base.sy, br * 2.4);
    glow.addColorStop(0, 'rgba(255,248,225,0.92)');
    glow.addColorStop(0.4, 'rgba(241,213,142,0.34)');
    glow.addColorStop(1, 'rgba(241,213,142,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(base.sx, base.sy, br * 2.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#0e0a1c';
    ctx.strokeStyle = GOLD_BRIGHT;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(base.sx, base.sy, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = GOLD_BRIGHT;
    ctx.font = `600 ${Math.round(13 * base.p)}px Cinzel, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(model.light), base.sx, base.sy + 1);
    ctx.fillStyle = GOLD_MAIN;
    ctx.font = `600 ${Math.round(6.8 * base.p)}px Cinzel, serif`;
    ctx.fillText('LIGHT', base.sx, base.sy + 10);

    hitTargets.push({ kind: 'axis', id: 'axis', x: base.sx, y: base.sy, r: br * 1.35, z: base.z });
  }

  function drawVeilLantern(cx, cy, scale) {
    const pt = project3D(0, -0.78, 0.25, yaw, pitch, cx, cy, scale);
    const axis = project3D(0, -0.05, 0, yaw, pitch, cx, cy, scale);
    ctx.save();
    ctx.strokeStyle = 'rgba(180,152,98,0.28)';
    ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(axis.sx, axis.sy); ctx.lineTo(pt.sx, pt.sy); ctx.stroke();
    ctx.restore();

    const r = Math.max(9, 11 * pt.p);
    ctx.fillStyle = '#090714';
    ctx.strokeStyle = '#bfa169';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8dcc2';
    ctx.font = '10px serif';
    ctx.textAlign = 'center';
    ctx.fillText('☽', pt.sx, pt.sy + 3.5);
    ctx.fillStyle = '#c4b494';
    ctx.font = '600 8px Cinzel, serif';
    ctx.fillText('VEIL LANTERN · SHADOW', pt.sx, pt.sy + r + 12);

    hitTargets.push({ kind: 'shadow', id: 'shadow', x: pt.sx, y: pt.sy, r: Math.max(20, r * 1.9), z: pt.z });
  }

  function render(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (!document.hidden) {
      if (!reduced()) {
        time += dt;
        if (!dragging) {
          yaw += vyaw + dt * 0.14;
          pitch = Math.max(0.24, Math.min(1.08, pitch + vpitch));
          vyaw *= 0.92;
          vpitch *= 0.92;
        }
      }
      drawFrame(dt);
    }
    if (!reduced() || dragging || Math.abs(vyaw) > 0.0005 || shockwaves.length || embers.length) {
      raf = requestAnimationFrame(render);
    } else {
      raf = 0;
    }
  }

  function drawFrame(dt) {
    const model = getModel();
    hitTargets = [];
    ctx.clearRect(0, 0, w, h);

    // Deep cosmic backdrop radial
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
    bg.addColorStop(0, 'rgba(34,26,58,0.85)');
    bg.addColorStop(0.55, 'rgba(13,10,26,0.96)');
    bg.addColorStop(1, NIGHT_DEEP);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle twinkling stars
    for (const s of bgStars) {
      const a = 0.25 + 0.5 * Math.abs(Math.sin(time * 0.9 + s.ph));
      ctx.fillStyle = `rgba(255,244,214,${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
    }

    const cx = w * 0.5;
    const cy = h * 0.52;
    const scale = Math.min(w, h) * 0.265;

    // 3D Astrolabe Orbital Rings
    drawRing3D(1.56, 0, time * 0.06, 'rgba(227,191,108,0.22)', 1, true, 24, cx, cy, scale);
    drawRing3D(1.08, 0, -time * 0.04, 'rgba(241,213,142,0.3)', 1.2, false, 12, cx, cy, scale);
    drawRing3D(0.52, 0.02, time * 0.12, 'rgba(255,241,193,0.22)', 1, false, 0, cx, cy, scale);

    // Bridges from Axis to Temples
    for (const t of model.temples) {
      drawBridge(Math.cos(t.angle) * 1.08, Math.sin(t.angle) * 1.08, t.glow, cx, cy, scale);
    }

    // Depth-sorted 3D items (farther z drawn first)
    const items = [];
    const axisZ = project3D(0, 0, 0, yaw, pitch, cx, cy, scale).z;
    items.push({ z: axisZ, draw: () => drawAxisBeacon(model, cx, cy, scale) });
    const veilZ = project3D(0, -0.78, 0.25, yaw, pitch, cx, cy, scale).z;
    items.push({ z: veilZ, draw: () => drawVeilLantern(cx, cy, scale) });

    for (const t of model.temples) {
      const tz = project3D(Math.cos(t.angle) * 1.08, 0, Math.sin(t.angle) * 1.08, yaw, pitch, cx, cy, scale).z;
      items.push({ z: tz, draw: () => drawObelisk(t, cx, cy, scale) });
    }
    for (const l of model.landmarks) {
      const lz = project3D(Math.cos(l.angle) * l.radius, 0, Math.sin(l.angle) * l.radius, yaw, pitch, cx, cy, scale).z;
      items.push({ z: lz, draw: () => drawLandmark3D(l, cx, cy, scale) });
    }
    items.sort((a, b) => a.z - b.z);
    for (const it of items) it.draw();

    // Expanding 3D shockwaves (when monuments rise)
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.t += dt * 1.1;
      if (sw.t >= 1) { shockwaves.splice(i, 1); continue; }
      const pt = project3D(sw.x, sw.y, sw.z, yaw, pitch, cx, cy, scale);
      ctx.strokeStyle = `rgba(255,246,220,${(1 - sw.t).toFixed(2)})`;
      ctx.lineWidth = 2.4 * (1 - sw.t * 0.6);
      ctx.beginPath();
      ctx.ellipse(pt.sx, pt.sy, (14 + sw.t * 80) * pt.p, (7 + sw.t * 40) * pt.p, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rising golden embers
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.life -= dt * 0.75;
      if (e.life <= 0) { embers.splice(i, 1); continue; }
      const pt = project3D(e.x, e.y, e.z, yaw, pitch, cx, cy, scale);
      ctx.fillStyle = `rgba(255,241,193,${e.life.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 2.5 * pt.p, 0, Math.PI * 2); ctx.fill();
    }

    // Drag hint in top-left corner
    ctx.fillStyle = 'rgba(227,191,108,0.68)';
    ctx.font = '600 8.5px Cinzel, serif';
    ctx.textAlign = 'left';
    ctx.fillText('DRAG TO ORBIT · TAP TEMPLES & LANDMARKS', 12, 18);
  }

  function ensureRunning() {
    if (!raf && alive) { lastT = performance.now(); raf = requestAnimationFrame(render); }
  }

  function onDown(e) {
    dragging = true; moved = 0;
    downX = lastX = e.clientX; downY = lastY = e.clientY;
    vyaw = 0; vpitch = 0;
    if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch {}
    ensureRunning();
  }
  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    yaw += dx * 0.009;
    pitch = Math.max(0.24, Math.min(1.08, pitch + dy * 0.007));
    vyaw = dx * 0.006; vpitch = dy * 0.004;
    lastX = e.clientX; lastY = e.clientY;
    ensureRunning();
  }
  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    if (moved < 10) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      // Pick closest front-most target
      let best = null;
      for (const t of hitTargets) {
        const d = Math.hypot(x - t.x, y - t.y);
        if (d <= t.r && (!best || t.z > best.z)) best = t;
      }
      if (best) {
        if (best.kind === 'temple' && opts.onSelectTemple) opts.onSelectTemple(best.id);
        else if (best.kind === 'landmark' && opts.onSelectLandmark) opts.onSelectLandmark(best.id);
        else if (best.kind === 'axis' && opts.onAxis) opts.onAxis();
        else if (best.kind === 'shadow' && opts.onShadow) opts.onShadow();
      }
    }
    ensureRunning();
  }

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('resize', resize);

  resize();
  drawFrame(0);
  ensureRunning();

  return {
    setSelection({ temple, landmark } = {}) {
      if (temple !== undefined) selectedTemple = temple;
      if (landmark !== undefined) selectedLandmark = landmark;
      drawFrame(0);
      ensureRunning();
    },
    triggerMonumentRise(id) {
      triggerMonumentRise(id);
      ensureRunning();
    },
    redraw() { resize(); drawFrame(0); ensureRunning(); },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
    }
  };
}

/** Playable 3-Beat Resonance Attunement Canvas Ritual */
export function mountAttunement(canvas, { onBeat, onMiss, onComplete } = {}) {
  const ctx = canvas.getContext('2d');
  let w = 320, h = 320, dpr = 1;
  let angle = Math.PI * 0.45;
  let beat = 0; // 0, 1, 2 -> 3 completes
  let done = false, alive = true, raf = 0, lastT = performance.now();
  let flash = 0;
  const rings = [];
  const sparks = [];
  const trail = [];

  const SPEEDS = [1.85, 2.35, 2.85];
  const WINDOWS = [0.54, 0.44, 0.36]; // generous, fair harmonic gate arcs at top (-PI/2)

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(240, Math.round(rect.width || 300));
    h = Math.max(240, Math.round(rect.height || 300));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function normDiff(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }

  function spawnBurst(x, y, count, power) {
    rings.push({ x, y, r: 16, maxR: Math.min(w, h) * (0.42 + power * 0.14), t: 0 });
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
      const sp = 55 + Math.random() * (95 + power * 70);
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, r: 1.5 + Math.random() * 2.2 });
    }
  }

  function attemptHit() {
    if (done || !alive) return false;
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.34;
    const gateA = -Math.PI / 2;
    const diff = normDiff(angle, gateA);
    const win = WINDOWS[Math.min(beat, WINDOWS.length - 1)];
    const sx = cx + Math.cos(angle) * R, sy = cy + Math.sin(angle) * R;
    if (diff <= win) {
      beat += 1;
      flash = 1;
      spawnBurst(sx, sy, beat === 3 ? 44 : 24, beat);
      if (onBeat) onBeat(beat);
      if (beat >= 3) {
        done = true;
        spawnBurst(cx, cy, 56, 3.5);
        setTimeout(() => { if (alive && onComplete) onComplete(); }, 620);
      }
      return true;
    } else {
      rings.push({ x: sx, y: sy, r: 8, maxR: 38, t: 0, soft: true });
      if (onMiss) onMiss();
      return false;
    }
  }

  function frame(now) {
    if (!alive) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.34;

    if (!done) {
      const spd = SPEEDS[Math.min(beat, SPEEDS.length - 1)];
      angle = (angle + dt * spd) % (Math.PI * 2);
      trail.push({ x: cx + Math.cos(angle) * R, y: cy + Math.sin(angle) * R });
      if (trail.length > 22) trail.shift();
    }
    if (flash > 0) flash = Math.max(0, flash - dt * 2.4);

    ctx.clearRect(0, 0, w, h);

    // Subtle bloom on hit
    if (flash > 0) {
      const fg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.55);
      fg.addColorStop(0, `rgba(255,246,220,${(flash * 0.34).toFixed(2)})`);
      fg.addColorStop(1, 'rgba(241,213,142,0)');
      ctx.fillStyle = fg; ctx.fillRect(0, 0, w, h);
    }

    // Concentric astrolabe rings
    ctx.strokeStyle = 'rgba(241,213,142,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(241,213,142,0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(241,213,142,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.62, 0, Math.PI * 2); ctx.stroke();

    // Axis Gate arc at top (-PI/2)
    const gateA = -Math.PI / 2;
    const win = WINDOWS[Math.min(beat, WINDOWS.length - 1)];
    ctx.save();
    ctx.strokeStyle = GOLD_BRIGHT;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.shadowColor = GOLD_MAIN;
    ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(cx, cy, R, gateA - win, gateA + win); ctx.stroke();
    ctx.restore();

    // Center harmonic beat pips (3 stars)
    for (let i = 0; i < 3; i++) {
      const px = cx + (i - 1) * 24, py = cy;
      ctx.fillStyle = i < beat ? GOLD_BRIGHT : 'rgba(241,213,142,0.25)';
      ctx.beginPath(); ctx.arc(px, py, i < beat ? 5.5 : 3.5, 0, Math.PI * 2); ctx.fill();
    }

    // Orbiting starlight trail & comet
    if (!done) {
      for (let i = 0; i < trail.length; i++) {
        const pt = trail[i], u = (i + 1) / trail.length;
        ctx.fillStyle = `rgba(255,241,193,${(u * 0.55).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 1.5 + u * 3.5, 0, Math.PI * 2); ctx.fill();
      }
      const sx = cx + Math.cos(angle) * R, sy = cy + Math.sin(angle) * R;
      const cg = ctx.createRadialGradient(sx, sy, 1, sx, sy, 18);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.35, 'rgba(255,241,193,0.85)');
      cg.addColorStop(1, 'rgba(241,213,142,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(sx, sy, 18, 0, Math.PI * 2); ctx.fill();
    }

    // Shockwave rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.t += dt * (r.soft ? 2.4 : 1.4);
      if (r.t >= 1) { rings.splice(i, 1); continue; }
      const rad = r.r + (1 - Math.pow(1 - r.t, 3)) * r.maxR;
      ctx.strokeStyle = r.soft ? `rgba(220,205,175,${(0.45 * (1 - r.t)).toFixed(2)})` : `rgba(255,246,220,${(0.85 * (1 - r.t)).toFixed(2)})`;
      ctx.lineWidth = r.soft ? 1.4 : 2.6 * (1 - r.t * 0.5);
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke();
    }

    // Radial sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.96; s.vy *= 0.96; s.life -= dt * 1.1;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(255,244,210,${s.life.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }

    raf = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  raf = requestAnimationFrame(frame);

  return {
    attemptHit,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    }
  };
}
