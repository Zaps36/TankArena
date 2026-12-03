// Pilihan tampilan tank: warna dan motif. Dipakai TV (render.js), HP (controller.js),
// dan pengatur pertandingan (match.js). Tidak bergantung pada DOM.
(function (root) {
  'use strict';

  const INK = '#1b1530';

  // Empat warna pertama sama dengan warna bawaan slot di game.js.
  const PALETTE = [
    { id: 'merah', name: 'Merah', hex: '#ff4d5e' },
    { id: 'biru', name: 'Biru', hex: '#3fa9ff' },
    { id: 'hijau', name: 'Hijau', hex: '#4cd964' },
    { id: 'kuning', name: 'Kuning', hex: '#ffd23f' },
    { id: 'ungu', name: 'Ungu', hex: '#a66bff' },
    { id: 'oranye', name: 'Oranye', hex: '#ff8a2b' },
    { id: 'pink', name: 'Pink', hex: '#ff7ac6' },
    { id: 'toska', name: 'Toska', hex: '#2ee6c9' },
  ];

  const PATTERNS = [
    { id: 'polos', name: 'Polos' },
    { id: 'garis', name: 'Garis' },
    { id: 'loreng', name: 'Loreng' },
    { id: 'totol', name: 'Totol' },
    { id: 'zigzag', name: 'Zigzag' },
    { id: 'kotak', name: 'Kotak' },
  ];

  const HEXES = PALETTE.map((c) => c.hex);
  const PATTERN_IDS = PATTERNS.map((p) => p.id);

  function validColor(hex) {
    return HEXES.includes(hex);
  }

  function validPattern(id) {
    return PATTERN_IDS.includes(id);
  }

  // amt > 0 mencerahkan, amt < 0 menggelapkan.
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const target = amt < 0 ? 0 : 255;
    const t = Math.abs(amt);
    const mix = (c) => Math.round(c + (target - c) * t);
    return `rgb(${mix(n >> 16)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
  }

  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Gambar motif di dalam kotak (x, y, w, h). Pemanggil sudah melakukan clip ke badan tank.
  function paintPattern(ctx, pattern, color, x, y, w, h) {
    if (!pattern || pattern === 'polos') return;
    const dark = shade(color, -0.36);
    const light = shade(color, 0.55);
    ctx.save();
    if (pattern === 'garis') {
      ctx.strokeStyle = dark;
      ctx.lineWidth = w * 0.11;
      for (let k = -h; k < w + h; k += w * 0.26) {
        ctx.beginPath();
        ctx.moveTo(x + k, y + h);
        ctx.lineTo(x + k + h, y);
        ctx.stroke();
      }
    } else if (pattern === 'loreng') {
      const blobs = [
        [0.18, 0.3, 0.2, 0.22, dark], [0.55, 0.22, 0.17, 0.2, light], [0.8, 0.62, 0.2, 0.24, dark],
        [0.38, 0.72, 0.18, 0.2, light], [0.66, 0.92, 0.12, 0.16, dark], [0.06, 0.82, 0.12, 0.18, dark],
      ];
      for (const [bx, by, rx, ry, c] of blobs) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.ellipse(x + bx * w, y + by * h, rx * w, ry * h, bx * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pattern === 'totol') {
      ctx.fillStyle = light;
      const s = w * 0.24;
      for (let row = 0; row * s * 0.75 < h + s; row++) {
        for (let col = 0; col * s < w + s; col++) {
          const cx = x + col * s + (row % 2 ? s / 2 : 0);
          const cy = y + row * s * 0.75 + s * 0.2;
          ctx.beginPath();
          ctx.arc(cx, cy, w * 0.055, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (pattern === 'zigzag') {
      ctx.strokeStyle = light;
      ctx.lineWidth = h * 0.18;
      ctx.lineJoin = 'miter';
      for (const yy of [0.32, 0.72]) {
        ctx.beginPath();
        const steps = 6;
        for (let i = 0; i <= steps; i++) {
          const px = x - w * 0.05 + (i / steps) * w * 1.1;
          const py = y + h * yy + (i % 2 ? -h * 0.13 : h * 0.13);
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
        ctx.strokeStyle = dark;
        ctx.lineWidth = h * 0.12;
      }
    } else if (pattern === 'kotak') {
      ctx.fillStyle = dark;
      ctx.globalAlpha = 0.75;
      const s = w / 5;
      for (let row = 0; row * s < h; row++) {
        for (let col = 0; col < 5; col++) {
          if ((row + col) % 2) ctx.fillRect(x + col * s, y + row * s, s, s);
        }
      }
    }
    ctx.restore();
  }

  // Pelat contoh motif untuk ubin di garasi: motif terlihat utuh, tidak tertutup kubah tank.
  function drawSwatch(ctx, x, y, w, h, color, pattern) {
    const r = Math.min(w, h) * 0.28;
    ctx.save();
    ctx.fillStyle = INK;
    rr(ctx, x + 2, y + 6, w, h, r);
    ctx.fill();
    ctx.fillStyle = color;
    rr(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.save();
    rr(ctx, x, y, w, h, r);
    ctx.clip();
    paintPattern(ctx, pattern, color, x, y, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, .3)';
    rr(ctx, x + w * 0.12, y + h * 0.12, w * 0.5, h * 0.14, h * 0.07);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(3, w * 0.035);
    rr(ctx, x, y, w, h, r);
    ctx.stroke();
    ctx.restore();
  }

  // Tank utuh untuk pratinjau (garasi di HP dan ubin motif). size = panjang tank dalam px.
  function drawTank(ctx, cx, cy, size, color, pattern, angle, turret, blink) {
    const k = size / 46;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.lineJoin = 'round';
    ctx.rotate(angle || 0);

    // Bayangan
    ctx.fillStyle = 'rgba(27, 21, 48, .22)';
    ctx.beginPath();
    ctx.ellipse(2, 10, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Roda rantai
    for (const ty of [-21, 10]) {
      ctx.fillStyle = '#3b3550';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      rr(ctx, -23, ty, 46, 11, 5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#6b6388';
      ctx.lineWidth = 2.5;
      for (let tx = -19; tx < 22; tx += 8) {
        ctx.beginPath();
        ctx.moveTo(tx, ty + 2);
        ctx.lineTo(tx, ty + 9);
        ctx.stroke();
      }
    }

    // Badan + motif
    ctx.fillStyle = color;
    rr(ctx, -19, -13, 38, 26, 9);
    ctx.fill();
    ctx.save();
    rr(ctx, -19, -13, 38, 26, 9);
    ctx.clip();
    paintPattern(ctx, pattern, color, -19, -13, 38, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, .32)';
    rr(ctx, -14, -9, 24, 5, 3);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    rr(ctx, -19, -13, 38, 26, 9);
    ctx.stroke();

    // Laras dan kubah
    ctx.save();
    ctx.rotate((turret || 0) - (angle || 0));
    ctx.fillStyle = '#3b3550';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    rr(ctx, 4, -5, 24, 10, 4);
    ctx.fill();
    ctx.stroke();
    rr(ctx, 25, -7, 8, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = shade(color, 0.35);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mata
    ctx.rotate(-(angle || 0));
    ctx.fillStyle = INK;
    for (const ex of [-4, 4]) {
      ctx.beginPath();
      ctx.ellipse(ex, -1, 2.4, blink ? 0.6 : 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  root.TankSkins = { PALETTE, PATTERNS, validColor, validPattern, paintPattern, drawTank, drawSwatch, shade };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TankSkins;
})(typeof window !== 'undefined' ? window : globalThis);
