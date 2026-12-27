/* ==========================================================================
   Dozinavi Luxury Crystal Venus Lotto Machine (tools/lotto/drum.js)
   - Broadcast-grade brushed gold pedestal, crystal dome, rotating mixer arm
   - Smooth, weighty laminar air-vortex physics (no frantic jitter)
   - True physical ball capture mode for Pure Random + smooth guided capture
   ========================================================================== */

(function (global) {
  'use strict';

  function getBallPalette(n) {
    if (n <= 10) return { light: '#fef08a', main: '#eab308', dark: '#854d0e' }; // Gold Yellow
    if (n <= 20) return { light: '#bae6fd', main: '#0ea5e9', dark: '#075985' }; // Sapphire Blue
    if (n <= 30) return { light: '#fecdd3', main: '#e11d48', dark: '#881337' }; // Ruby Red
    if (n <= 40) return { light: '#e2e8f0', main: '#64748b', dark: '#1e293b' }; // Slate Silver
    return { light: '#bbf7d0', main: '#16a34a', dark: '#14532d' }; // Emerald Green
  }

  class LottoDrumMachine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.soundEnabled = true;
      this.audioCtx = null;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = 280;
      this.height = 300;
      this.cx = 140;
      this.cy = 152;
      this.radius = 104;
      this.ballRadius = 12.2;

      this.mode = 'idle'; // 'idle' | 'mixing' | 'settling'
      this.jetPower = 0;
      this.paddleAngle = 0;
      this.suctionGlow = 0;
      this.balls = [];
      this.excludedSet = new Set();
      this.poppingBall = null;
      this.guidedBall = null;

      this._resize();
      this._initBalls();
      window.addEventListener('resize', () => this._resize());
      this._loop();
    }

    _resize() {
      const mobile = window.innerWidth < 640;
      this.width = mobile ? 248 : 288;
      this.height = mobile ? 268 : 308;
      this.canvas.width = this.width * this.dpr;
      this.canvas.height = this.height * this.dpr;
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.cx = this.width / 2;
      this.cy = this.height * 0.505;
      this.radius = this.width * 0.375;
      this.ballRadius = this.width * 0.044;
    }

    _initBalls() {
      this.balls = [];
      const innerR = this.radius - this.ballRadius - 4;
      // Arrange calmly at bottom half of sphere
      for (let n = 1; n <= 45; n++) {
        const col = (n - 1) % 9;
        const row = Math.floor((n - 1) / 9);
        const spreadX = ((col - 4) / 4.6) * innerR * 0.78 + (Math.random() - 0.5) * 4;
        const spreadY = innerR * 0.15 + (row / 5) * innerR * 0.65;
        this.balls.push({
          n,
          x: this.cx + spreadX,
          y: this.cy + spreadY,
          vx: 0,
          vy: 0,
          rot: (Math.random() - 0.5) * 0.5,
          palette: getBallPalette(n),
          hidden: false,
        });
      }
    }

    reset(excludedNumbers = []) {
      this.excludedSet = new Set(excludedNumbers);
      this.poppingBall = null;
      this.guidedBall = null;
      this.suctionGlow = 0;
      this.balls.forEach((b) => {
        b.hidden = this.excludedSet.has(b.n);
      });
    }

    setSound(enabled) {
      this.soundEnabled = Boolean(enabled);
    }

    _playTone(freqStart, freqEnd, dur, vol, type = 'sine') {
      if (!this.soundEnabled) return;
      try {
        if (!this.audioCtx) {
          const AC = global.AudioContext || global.webkitAudioContext;
          if (!AC) return;
          this.audioCtx = new AC();
        }
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.015);
      } catch (_) {
        // Ignore audio errors
      }
    }

    playPop(stepIndex = 0) {
      // Warm marimba/chime pop ascending slightly per ball
      const notes = [440, 494, 554, 587, 659, 740];
      const base = notes[stepIndex % notes.length];
      this._playTone(base * 0.85, base * 1.25, 0.14, 0.2, 'sine');
      this._playTone(base * 1.5, base * 1.52, 0.08, 0.08, 'triangle');
    }

    playSoftRoll() {
      this._playTone(180 + Math.random() * 60, 95, 0.035, 0.028, 'sine');
    }

    startMixing(excludedNumbers = []) {
      this.reset(excludedNumbers);
      this.mode = 'mixing';
      // Smooth initial lift (graceful, not explosive)
      this.balls.forEach((b) => {
        if (b.hidden) return;
        const dx = b.x - this.cx;
        b.vx = -dx * 0.025 + (Math.random() - 0.5) * 1.8;
        b.vy = -(2.2 + Math.random() * 2.4);
      });
    }

    stopMixing() {
      this.mode = 'settling';
      this.guidedBall = null;
    }

    // TRUE PHYSICAL CAPTURE (for Pure Random mode):
    // Waits briefly while suction activates and captures whichever visible ball physically gets closest to the top nozzle!
    capturePhysicalBall(stepIndex = 0) {
      return new Promise((resolve) => {
        this.suctionGlow = 1;
        const nozzleX = this.cx;
        const nozzleY = this.cy - this.radius + this.ballRadius * 1.5;

        // Give a brief natural window (160ms) so balls circulate into the suction zone
        setTimeout(() => {
          let best = null;
          let bestDist = Infinity;

          for (let i = 0; i < this.balls.length; i++) {
            const b = this.balls[i];
            if (b.hidden) continue;
            const d = Math.hypot(b.x - nozzleX, b.y - nozzleY);
            if (d < bestDist) {
              bestDist = d;
              best = b;
            }
          }

          if (!best) {
            resolve(null);
            return;
          }

          this._launchCapturedBall(best, stepIndex);
          resolve(best.n);
        }, 160);
      });
    }

    // GUIDED CAPTURE (for Filtered/AI strategy modes):
    // Gently pulls the selected winning ball toward the top nozzle, then launches it smoothly up the chute
    popNumber(num, stepIndex = 0) {
      return new Promise((resolve) => {
        const target = this.balls.find((b) => b.n === num);
        this.suctionGlow = 1;

        if (!target) {
          this.playPop(stepIndex);
          resolve(num);
          return;
        }

        this.guidedBall = target;
        setTimeout(() => {
          this.guidedBall = null;
          this._launchCapturedBall(target, stepIndex);
          resolve(num);
        }, 140);
      });
    }

    _launchCapturedBall(ball, stepIndex) {
      ball.hidden = true;
      this.poppingBall = {
        n: ball.n,
        palette: ball.palette,
        startX: ball.x,
        startY: ball.y,
        progress: 0,
      };
      this.playPop(stepIndex);
    }

    _updatePhysics() {
      const gravity = this.mode === 'mixing' ? 0.14 : 0.28;
      const damping = this.mode === 'mixing' ? 0.984 : 0.91;
      const maxSpeed = this.mode === 'mixing' ? 4.9 : 3.5;
      const maxDist = this.radius - this.ballRadius - 2.5;

      if (this.mode === 'mixing') {
        this.jetPower = Math.min(1, this.jetPower + 0.045);
        this.paddleAngle += 0.055;
        if (Math.random() < 0.1) this.playSoftRoll();
      } else {
        this.jetPower = Math.max(0, this.jetPower - 0.03);
        this.paddleAngle += 0.012 * this.jetPower;
      }

      if (this.suctionGlow > 0) {
        this.suctionGlow = Math.max(0, this.suctionGlow - 0.035);
      }

      const nozzleX = this.cx;
      const nozzleY = this.cy - this.radius + this.ballRadius;

      for (let i = 0; i < this.balls.length; i++) {
        const b = this.balls[i];
        if (b.hidden) continue;

        // If this ball is being gently guided to the top suction nozzle
        if (this.guidedBall === b) {
          b.vx += (nozzleX - b.x) * 0.08;
          b.vy += (nozzleY - b.y) * 0.08;
          b.vx *= 0.85;
          b.vy *= 0.85;
          b.x += b.vx;
          b.y += b.vy;
          continue;
        }

        b.vy += gravity;

        // Smooth laminar air circulation (gentle central lift + calm clockwise orbit)
        if (this.jetPower > 0.01) {
          const dxC = b.x - this.cx;
          const dyC = b.y - this.cy;
          const dist = Math.hypot(dxC, dyC) || 1;

          // Smooth central updraft column (no harsh random jitter)
          const centerFactor = Math.max(0, 1 - Math.abs(dxC) / (this.radius * 0.55));
          if (dyC > -this.radius * 0.35) {
            b.vy -= 0.42 * centerFactor * this.jetPower;
          }

          // Smooth orbital swirl around the glass dome
          b.vx += (-dyC / dist) * 0.13 * this.jetPower;
          b.vy += (dxC / dist) * 0.13 * this.jetPower;
        }

        // Gentle top suction pull on nearby balls when capturing
        if (this.suctionGlow > 0.2) {
          const dxN = nozzleX - b.x;
          const dyN = nozzleY - b.y;
          const distN = Math.hypot(dxN, dyN) || 1;
          if (distN < this.radius * 0.75) {
            const pull = (1 - distN / (this.radius * 0.75)) * 0.22 * this.suctionGlow;
            b.vx += (dxN / distN) * pull;
            b.vy += (dyN / distN) * pull;
          }
        }

        b.vx *= damping;
        b.vy *= damping;

        const speed = Math.hypot(b.vx, b.vy);
        if (speed > maxSpeed) {
          b.vx = (b.vx / speed) * maxSpeed;
          b.vy = (b.vy / speed) * maxSpeed;
        }

        // Sleep threshold when settled so idle balls stay completely calm
        if (this.mode !== 'mixing' && speed < 0.06 && b.y > this.cy) {
          b.vx *= 0.6;
          b.vy *= 0.6;
        }

        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vx * 0.025;

        // Smooth circular glass boundary reflection
        const dx = b.x - this.cx;
        const dy = b.y - this.cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = this.cx + nx * maxDist;
          b.y = this.cy + ny * maxDist;

          const dot = b.vx * nx + b.vy * ny;
          if (dot > 0) {
            const bounce = this.mode === 'mixing' ? 0.62 : 0.25;
            b.vx -= (1 + bounce) * dot * nx;
            b.vy -= (1 + bounce) * dot * ny;
          }
        }
      }

      // Smooth elastic ball-to-ball collision (2 relaxation passes for solid feel)
      const minDist = this.ballRadius * 2.02;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < this.balls.length; i++) {
          const a = this.balls[i];
          if (a.hidden) continue;
          for (let j = i + 1; j < this.balls.length; j++) {
            const b = this.balls[j];
            if (b.hidden) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.01 && dist < minDist) {
              const overlap = (minDist - dist) * 0.48;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              // Gentle velocity exchange on first pass
              if (pass === 0) {
                const dvx = a.vx - b.vx;
                const dvy = a.vy - b.vy;
                const rel = dvx * nx + dvy * ny;
                if (rel > 0) {
                  const impulse = rel * 0.42;
                  a.vx -= impulse * nx;
                  a.vy -= impulse * ny;
                  b.vx += impulse * nx;
                  b.vy += impulse * ny;
                }
              }
            }
          }
        }
      }

      if (this.poppingBall) {
        this.poppingBall.progress += 0.055;
        if (this.poppingBall.progress >= 1) {
          this.poppingBall = null;
        }
      }
    }

    _drawGlossyBall(ctx, x, y, r, n, palette, scale = 1) {
      const rr = r * scale;
      ctx.save();
      ctx.translate(x, y);

      // Soft contact shadow
      ctx.beginPath();
      ctx.arc(1.5, 2.5, rr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fill();

      // 3D sphere shading
      const grad = ctx.createRadialGradient(-rr * 0.35, -rr * 0.35, rr * 0.08, 0, 0, rr);
      grad.addColorStop(0, palette.light);
      grad.addColorStop(0.35, palette.main);
      grad.addColorStop(1, palette.dark);

      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Crisp white number medallion
      ctx.beginPath();
      ctx.arc(0, 0, rr * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = `800 ${Math.max(8, Math.round(rr * 0.72))}px Pretendard, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), 0, 0.6);

      // Glossy top-left specular dot
      ctx.beginPath();
      ctx.ellipse(-rr * 0.36, -rr * 0.4, rr * 0.24, rr * 0.14, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fill();

      ctx.restore();
    }

    _render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      const cx = this.cx;
      const cy = this.cy;
      const r = this.radius;

      // 1) Pedestal Floor Shadow
      ctx.save();
      const shadowGrad = ctx.createRadialGradient(cx, cy + r + 24, 6, cx, cy + r + 24, r * 0.95);
      shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + r + 24, r * 0.88, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2) Brushed Champagne-Gold Pedestal Base
      ctx.save();
      const baseTop = cy + r - 10;
      const baseH = 34;
      const baseWTop = r * 0.72;
      const baseWBot = r * 1.04;

      const metalGrad = ctx.createLinearGradient(cx - baseWBot / 2, baseTop, cx + baseWBot / 2, baseTop);
      metalGrad.addColorStop(0, '#475569');
      metalGrad.addColorStop(0.22, '#f5d07a');
      metalGrad.addColorStop(0.5, '#fff3c4');
      metalGrad.addColorStop(0.78, '#d97706');
      metalGrad.addColorStop(1, '#334155');

      ctx.beginPath();
      ctx.moveTo(cx - baseWTop / 2, baseTop);
      ctx.lineTo(cx + baseWTop / 2, baseTop);
      ctx.lineTo(cx + baseWBot / 2, baseTop + baseH);
      ctx.quadraticCurveTo(cx, baseTop + baseH + 8, cx - baseWBot / 2, baseTop + baseH);
      ctx.closePath();
      ctx.fillStyle = metalGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 243, 196, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Subtle LED accent bar on pedestal
      ctx.beginPath();
      ctx.roundRect(cx - baseWTop * 0.38, baseTop + 15, baseWTop * 0.76, 4, 2);
      ctx.fillStyle = this.jetPower > 0.1 ? '#fbbf24' : 'rgba(251, 191, 36, 0.35)';
      ctx.fill();
      ctx.restore();

      // 3) Top Glass Extraction Chute + Metallic Collar
      const chuteW = this.ballRadius * 2.55;
      const chuteTop = 6;
      const chuteH = cy - r - chuteTop + 12;

      ctx.save();
      const chuteGrad = ctx.createLinearGradient(cx - chuteW / 2, 0, cx + chuteW / 2, 0);
      chuteGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      chuteGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.04)');
      chuteGrad.addColorStop(0.85, 'rgba(251, 191, 36, 0.12)');
      chuteGrad.addColorStop(1, 'rgba(255, 255, 255, 0.18)');
      ctx.fillStyle = chuteGrad;
      ctx.strokeStyle = this.suctionGlow > 0.1
        ? `rgba(251, 191, 36, ${(0.5 + this.suctionGlow * 0.5).toFixed(2)})`
        : 'rgba(226, 232, 240, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx - chuteW / 2, chuteTop, chuteW, chuteH, 10);
      ctx.fill();
      ctx.stroke();

      // Gold collar where chute meets sphere
      const collarGrad = ctx.createLinearGradient(cx - chuteW * 0.7, 0, cx + chuteW * 0.7, 0);
      collarGrad.addColorStop(0, '#78350f');
      collarGrad.addColorStop(0.45, '#fde68a');
      collarGrad.addColorStop(1, '#92400e');
      ctx.fillStyle = collarGrad;
      ctx.beginPath();
      ctx.roundRect(cx - chuteW * 0.65, cy - r - 6, chuteW * 1.3, 9, 4);
      ctx.fill();
      ctx.restore();

      // 4) Deep Crystal Sphere Interior
      ctx.save();
      const domeBg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.08, cx, cy, r);
      domeBg.addColorStop(0, 'rgba(51, 65, 85, 0.55)');
      domeBg.addColorStop(0.55, 'rgba(15, 23, 42, 0.84)');
      domeBg.addColorStop(1, 'rgba(7, 11, 22, 0.96)');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = domeBg;
      ctx.fill();

      // Clip interior effects & balls
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
      ctx.clip();

      // Rotating luxury gold mixer arm (background layer)
      ctx.save();
      ctx.translate(cx, cy + r * 0.42);
      const armLen = r * 0.55;
      const swing = Math.sin(this.paddleAngle) * 0.95;
      ctx.rotate(swing);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.26)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-armLen, 0);
      ctx.lineTo(armLen, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.fill();
      ctx.restore();

      // Soft warm air-jet glow at bottom when mixing
      if (this.jetPower > 0.02) {
        const jet = ctx.createRadialGradient(cx, cy + r * 0.92, 4, cx, cy + r * 0.45, r * 0.72);
        jet.addColorStop(0, `rgba(253, 224, 71, ${(0.34 * this.jetPower).toFixed(2)})`);
        jet.addColorStop(0.6, `rgba(245, 158, 11, ${(0.12 * this.jetPower).toFixed(2)})`);
        jet.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = jet;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }

      // Top suction halo when capturing
      if (this.suctionGlow > 0.02) {
        const suc = ctx.createRadialGradient(cx, cy - r + 8, 2, cx, cy - r + 14, r * 0.42);
        suc.addColorStop(0, `rgba(253, 224, 71, ${(0.55 * this.suctionGlow).toFixed(2)})`);
        suc.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = suc;
        ctx.fillRect(cx - r, cy - r, r * 2, r);
      }

      // Draw all active 45 balls
      for (let i = 0; i < this.balls.length; i++) {
        const b = this.balls[i];
        if (b.hidden) continue;
        this._drawGlossyBall(ctx, b.x, b.y, this.ballRadius, b.n, b.palette);
      }
      ctx.restore();

      // 5) Captured Ball Rising Smoothly Up the Glass Chute
      if (this.poppingBall) {
        const p = this.poppingBall.progress;
        const ease = 1 - Math.pow(1 - p, 3);
        const curX = this.poppingBall.startX + (cx - this.poppingBall.startX) * Math.min(1, p * 2.4);
        const curY = this.poppingBall.startY + (chuteTop + this.ballRadius * 1.1 - this.poppingBall.startY) * ease;
        const scale = 1 + Math.sin(p * Math.PI) * 0.35;
        this._drawGlossyBall(ctx, curX, curY, this.ballRadius, this.poppingBall.n, this.poppingBall.palette, scale);
      }

      // 6) Crystal Glass Specular Reflections & Brushed Gold Bezel
      ctx.save();
      // Outer metallic bezel ring
      const rimGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      rimGrad.addColorStop(0, 'rgba(254, 243, 199, 0.75)');
      rimGrad.addColorStop(0.35, 'rgba(245, 158, 11, 0.45)');
      rimGrad.addColorStop(0.7, 'rgba(148, 163, 184, 0.35)');
      rimGrad.addColorStop(1, 'rgba(253, 230, 138, 0.7)');

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = rimGrad;
      ctx.stroke();

      // Inner glass thickness rim
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3.5, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.stroke();

      // Soft curved glass highlight (top-left)
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.87, Math.PI * 1.12, Math.PI * 1.44);
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.stroke();

      // Secondary tiny rim light (bottom-right)
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.88, Math.PI * 0.16, Math.PI * 0.32);
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.18)';
      ctx.stroke();
      ctx.restore();
    }

    _loop() {
      this._updatePhysics();
      this._render();
      requestAnimationFrame(() => this._loop());
    }
  }

  global.LottoDrumMachine = LottoDrumMachine;
})(window);
