// Star Swoop — a tiny browser game built from ONE prompt.
// "Build me a tiny browser game: a firefly swoops around a night garden,
// catching stars, dodging bats, 45 seconds. Make it fun."
// Vanilla JS + Canvas, no libraries. Arrow keys / WASD / mouse / touch.
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var scoreEl = document.getElementById('score');
  var timerEl = document.getElementById('timer');
  var livesEl = document.getElementById('lives');
  var overlay = document.getElementById('overlay');

  var W = 0, H = 0;
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- state ----
  var ROUND = 45;            // seconds
  var state = 'menu';        // menu | playing | over
  var score = 0, lives = 3, timeLeft = ROUND, elapsed = 0;
  var keys = {};
  var pointer = { x: -1, y: -1, active: false };
  var stars = [], golds = [], bats = [], parts = [], fireflies = [];
  var spawnStar = 0, spawnBat = 0, spawnGold = 0;
  var combo = 0, comboTimer = 0; // streak: stars caught within 2s chain a combo
  var firefly = { x: 0, y: 0, vx: 0, vy: 0, r: 16, glow: 0 };

  // background fireflies / stars, seeded once so the garden feels alive
  var bgStars = [];
  for (var i = 0; i < 90; i++) {
    bgStars.push({ x: Math.random(), y: Math.random() * 0.75, r: 0.8 + Math.random() * 2.2, tw: Math.random() * Math.PI * 2 });
  }
  var grass = [];
  for (var g = 0; g < 46; g++) {
    grass.push({ x: Math.random(), h: 14 + Math.random() * 26, sway: Math.random() * Math.PI * 2 });
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function reset() {
    score = 0; lives = 3; timeLeft = ROUND; elapsed = 0;
    combo = 0; comboTimer = 0;
    stars = []; golds = []; bats = []; parts = [];
    firefly.x = W / 2; firefly.y = H / 2;
    firefly.vx = 0; firefly.vy = 0;
    spawnStar = 0; spawnBat = 1.2; spawnGold = 5;
    for (var s = 0; s < 6; s++) spawnStarItem(true);
    updateHud();
  }

  function spawnStarItem(anywhere) {
    stars.push({
      x: rand(30, W - 30), y: anywhere ? rand(60, H - 120) : -20,
      r: 11 + Math.random() * 5, vy: rand(40, 90), wob: rand(0, Math.PI * 2),
      spin: rand(-1.6, 1.6), rot: rand(0, Math.PI * 2)
    });
  }
  function spawnGoldItem() {
    golds.push({ x: rand(40, W - 40), y: -24, r: 15, vy: rand(60, 110), wob: rand(0, Math.PI * 2), pulse: 0 });
  }
  function spawnBatItem() {
    var fromLeft = Math.random() < 0.5;
    bats.push({
      x: fromLeft ? -40 : W + 40, y: rand(70, H * 0.6),
      vx: (fromLeft ? 1 : -1) * rand(150, 260), vy: rand(-30, 30),
      r: 20, flap: rand(0, Math.PI * 2), dead: false
    });
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = rand(80, 320);
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rand(0.35, 0.7), age: 0, color: color, r: rand(2, 5) });
    }
  }

  function hit() {
    lives -= 1;
    combo = 0; comboTimer = 0; // a bat breaks the streak
    burst(firefly.x, firefly.y, '#ff5566', 26);
    firefly.x = W / 2; firefly.y = H * 0.7; firefly.vx = 0; firefly.vy = 0;
    if (lives <= 0) endGame();
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = 'SCORE ' + score + (combo >= 3 ? '  COMBO x2!' : (combo === 2 ? '  COMBO…' : ''));
    var t = Math.max(0, Math.ceil(timeLeft));
    timerEl.textContent = '0:' + (t < 10 ? '0' : '') + t;
    livesEl.textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
  }

  function endGame() {
    state = 'over';
    overlay.querySelector('h1').textContent = score >= 300 ? '✦ STAR HERO ✦' : '✦ TIME UP ✦';
    overlay.querySelector('.big').textContent = 'Final score: ' + score + (score >= 300 ? ' — the garden is yours!' : ' — swoop again?');
    overlay.classList.remove('hidden');
  }

  function startGame() {
    reset();
    overlay.classList.add('hidden');
    overlay.querySelector('h1').textContent = '✦ STAR SWOOP ✦';
    overlay.querySelector('.big').textContent = 'One prompt. One game.';
    state = 'playing';
  }

  // ---- input ----
  window.addEventListener('keydown', function (e) {
    keys[e.key.toLowerCase()] = true;
    if (state !== 'playing') startGame();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
  function setPointer(cx, cy) {
    var rect = canvas.getBoundingClientRect();
    pointer.x = cx - rect.left; pointer.y = cy - rect.top; pointer.active = true;
  }
  canvas.addEventListener('pointermove', function (e) { setPointer(e.clientX, e.clientY); });
  canvas.addEventListener('pointerdown', function (e) {
    setPointer(e.clientX, e.clientY);
    if (state !== 'playing') startGame();
  });
  overlay.addEventListener('click', function () { if (state !== 'playing') startGame(); });

  // ---- update ----
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state === 'playing') {
      elapsed += dt;
      timeLeft = ROUND - elapsed;
      if (timeLeft <= 0) { timeLeft = 0; updateHud(); endGame(); }

      // steering: keys accelerate, pointer pulls the firefly toward it
      var ax = 0, ay = 0;
      if (keys['arrowleft'] || keys['a']) ax -= 1;
      if (keys['arrowright'] || keys['d']) ax += 1;
      if (keys['arrowup'] || keys['w']) ay -= 1;
      if (keys['arrowdown'] || keys['s']) ay += 1;
      if (ax || ay) {
        var len = Math.sqrt(ax * ax + ay * ay);
        firefly.vx += (ax / len) * 2400 * dt;
        firefly.vy += (ay / len) * 2400 * dt;
        pointer.active = false;
      } else if (pointer.active) {
        firefly.vx += (pointer.x - firefly.x) * 6 * dt;
        firefly.vy += (pointer.y - firefly.y) * 6 * dt;
      }
      firefly.vx *= Math.pow(0.12, dt); // smooth drag
      firefly.vy *= Math.pow(0.12, dt);
      var sp = Math.sqrt(firefly.vx * firefly.vx + firefly.vy * firefly.vy);
      var max = 620;
      if (sp > max) { firefly.vx *= max / sp; firefly.vy *= max / sp; }
      firefly.x = clamp(firefly.x + firefly.vx * dt, 20, W - 20);
      firefly.y = clamp(firefly.y + firefly.vy * dt, 60, H - 20);
      firefly.glow += dt;

      // spawns speed up as the round goes on
      var ramp = 1 + elapsed / ROUND;
      if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) { combo = 0; updateHud(); } }
      spawnStar -= dt;
      if (spawnStar <= 0) { spawnStarItem(false); spawnStar = 0.55 / ramp; }
      spawnGold -= dt;
      if (spawnGold <= 0) { spawnGoldItem(); spawnGold = rand(6, 9); }
      spawnBat -= dt;
      if (spawnBat <= 0 && elapsed > 5) { spawnBatItem(); spawnBat = rand(1.6, 2.6) / ramp; }

      // stars drift down and wobble; collect on touch
      for (var i = stars.length - 1; i >= 0; i--) {
        var st = stars[i];
        st.wob += dt * 3; st.rot += st.spin * dt;
        st.y += st.vy * dt; st.x += Math.sin(st.wob) * 24 * dt;
        if (dist(st.x, st.y, firefly.x, firefly.y) < st.r + firefly.r) {
          combo += 1; comboTimer = 2; // chain stars within 2s
          score += combo >= 3 ? 20 : 10; // 3rd+ chained star is worth double
          burst(st.x, st.y, '#ffd166', 14); stars.splice(i, 1); updateHud();
        } else if (st.y > H + 30) { stars.splice(i, 1); }
      }
      for (var j = golds.length - 1; j >= 0; j--) {
        var gd = golds[j];
        gd.wob += dt * 4; gd.pulse += dt;
        gd.y += gd.vy * dt; gd.x += Math.sin(gd.wob) * 40 * dt;
        if (dist(gd.x, gd.y, firefly.x, firefly.y) < gd.r + firefly.r) {
          score += 50; burst(gd.x, gd.y, '#ffe98a', 24); golds.splice(j, 1); updateHud();
        } else if (gd.y > H + 30) { golds.splice(j, 1); }
      }
      // bats flap across; a touch costs a life (and the bat flies on)
      for (var k = bats.length - 1; k >= 0; k--) {
        var b = bats[k];
        b.flap += dt * 14;
        b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(b.flap) * 26 * dt;
        if (dist(b.x, b.y, firefly.x, firefly.y) < b.r + firefly.r - 6) { hit(); bats.splice(k, 1); }
        else if (b.x < -60 || b.x > W + 60) { bats.splice(k, 1); }
      }
      for (var p = parts.length - 1; p >= 0; p--) {
        var pt = parts[p];
        pt.age += dt;
        if (pt.age >= pt.life) { parts.splice(p, 1); continue; }
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 420 * dt;
      }
      updateHud();
    }
    draw(now / 1000);
    requestAnimationFrame(frame);
  }

  // ---- draw ----
  function drawStarShape(x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 === 0 ? r : r * 0.45;
      var a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function draw(now) {
    // night sky gradient
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#160a2e');
    grad.addColorStop(0.6, '#1d1440');
    grad.addColorStop(1, '#0b0714');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // moon
    ctx.fillStyle = '#f5edd0';
    ctx.beginPath(); ctx.arc(W - 90, 90, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(245,237,208,0.18)';
    ctx.beginPath(); ctx.arc(W - 90, 90, 62, 0, Math.PI * 2); ctx.fill();
    // twinkling background stars
    for (var i = 0; i < bgStars.length; i++) {
      var bs = bgStars[i];
      var a = 0.35 + 0.65 * Math.abs(Math.sin(now * 1.4 + bs.tw));
      ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(bs.x * W, bs.y * H, bs.r, 0, Math.PI * 2); ctx.fill();
    }
    // garden floor
    ctx.fillStyle = '#122b1a';
    ctx.fillRect(0, H - 54, W, 54);
    ctx.strokeStyle = 'rgba(90,200,120,0.7)';
    ctx.lineWidth = 2;
    for (var g = 0; g < grass.length; g++) {
      var gr = grass[g];
      var gx = gr.x * W;
      var sway = Math.sin(now * 1.2 + gr.sway) * 6;
      ctx.beginPath();
      ctx.moveTo(gx, H);
      ctx.quadraticCurveTo(gx + sway, H - gr.h * 0.6, gx + sway * 1.6, H - gr.h);
      ctx.stroke();
    }
    // stars
    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      ctx.globalAlpha = 0.35;
      drawStarShape(st.x, st.y, st.r * 1.9, st.rot, '#ffd166');
      ctx.globalAlpha = 1;
      drawStarShape(st.x, st.y, st.r, st.rot, '#ffd166');
    }
    // golden fireflies
    for (var j = 0; j < golds.length; j++) {
      var gd = golds[j];
      var pr = gd.r * (1.25 + 0.3 * Math.sin(gd.pulse * 6));
      var glow = ctx.createRadialGradient(gd.x, gd.y, 2, gd.x, gd.y, pr * 2.6);
      glow.addColorStop(0, 'rgba(255,233,138,0.9)');
      glow.addColorStop(1, 'rgba(255,233,138,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(gd.x, gd.y, pr * 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath(); ctx.arc(gd.x, gd.y, pr * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    // bats
    for (var k = 0; k < bats.length; k++) {
      var b = bats[k];
      var flap = Math.sin(b.flap) * 0.9;
      ctx.fillStyle = '#2a2140';
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(clamp(b.vy * 0.002, -0.3, 0.3));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-b.r, -b.r * (0.9 + flap), -b.r * 2, -b.r * 0.2);
      ctx.quadraticCurveTo(-b.r, b.r * 0.4, 0, b.r * 0.3);
      ctx.quadraticCurveTo(b.r, b.r * 0.4, b.r * 2, -b.r * 0.2);
      ctx.quadraticCurveTo(b.r, -b.r * (0.9 + flap), 0, 0);
      ctx.fill();
      ctx.fillStyle = '#ff5566';
      ctx.beginPath(); ctx.arc(-6, -2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // particles
    for (var p = 0; p < parts.length; p++) {
      var pt = parts[p];
      ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // the firefly (player) with its glow
    if (state !== 'menu') {
      var fg = ctx.createRadialGradient(firefly.x, firefly.y, 2, firefly.x, firefly.y, 64);
      var pulse = 0.55 + 0.35 * Math.sin(firefly.glow * 5);
      fg.addColorStop(0, 'rgba(190,255,120,' + pulse.toFixed(2) + ')');
      fg.addColorStop(1, 'rgba(190,255,120,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(firefly.x, firefly.y, 64, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9ff7a';
      ctx.beginPath(); ctx.arc(firefly.x, firefly.y, firefly.r * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1440';
      ctx.beginPath(); ctx.arc(firefly.x - 5, firefly.y - 3, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(firefly.x + 5, firefly.y - 3, 2.4, 0, Math.PI * 2); ctx.fill();
      // wings
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      var wflap = Math.sin(now * 26) * 6;
      ctx.beginPath(); ctx.ellipse(firefly.x - 12, firefly.y - 10 - wflap, 9, 4, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(firefly.x + 12, firefly.y - 10 + wflap, 9, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  updateHud();
  requestAnimationFrame(frame);
})();
