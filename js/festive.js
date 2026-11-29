// Hiệu ứng Noel: cây 3D, đèn dây, viền tuyết, hộp quà, xe tuần lộc
(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#ff5a5f", "#ffd166", "#6ec6ff", "#7bed9f"];

  function el(tag, className, parent) {
    const node = document.createElement(tag);
    node.className = className;
    if (parent) parent.appendChild(node);
    return node;
  }

  /* 1. CÂY THÔNG HẠT SÁNG 3D */
  function initTree() {
    const canvas = document.getElementById("tree3d");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const points = [];
    const total = window.innerWidth < 768 ? 1100 : 1800;

    for (let i = 0; i < total; i++) {
      const h = 1 - Math.sqrt(Math.random()); // 0 = gốc, 1 = ngọn
      const tier = 1 - ((h * 6) % 1) * 0.35; // tạo từng tầng lá
      const radius = (1 - h) * tier * (0.55 + Math.random() * 0.45);
      const light = Math.random() < 0.09;
      points.push({
        a: Math.random() * Math.PI * 2,
        r: radius,
        h,
        size: light ? 2.6 : 1 + Math.random(),
        color: light ? COLORS[i % 4] : `hsl(${135 + Math.random() * 30} 55% ${35 + Math.random() * 30}%)`,
        light
      });
    }
    // Dây kim tuyến xoắn quanh cây
    for (let i = 0; i < 220; i++) {
      const h = i / 230;
      points.push({ a: h * Math.PI * 11, r: (1 - h) * 1.02, h, size: 1.5, color: "#ffe8a3" });
    }

    let width = 0, height = 0, angle = 0, speed = 0.006;
    let dragX = null, visible = true, frame = null;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    }

    function star(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const d = i % 2 ? r * 0.45 : r;
        ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      ctx.closePath();
      ctx.fillStyle = "#ffe08a";
      ctx.shadowColor = "#ffd166";
      ctx.shadowBlur = 24;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const base = height * 0.88;
      const tall = height * 0.76;
      const wide = width * 0.4;

      const projected = points.map((p) => {
        const a = p.a + angle;
        const z = Math.sin(a) * p.r;
        const scale = 1 + z * 0.18;
        return {
          p,
          z,
          x: cx + Math.cos(a) * p.r * wide * scale,
          y: base - p.h * tall + z * wide * 0.16,
          scale
        };
      });
      projected.sort((a, b) => a.z - b.z);

      projected.forEach(({ p, x, y, z, scale }, i) => {
        const twinkle = p.light ? 0.65 + 0.35 * Math.sin(time / 300 + i) : 1;
        ctx.globalAlpha = Math.max(0.25, 0.7 + z * 0.45) * twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, p.size * scale, 0, Math.PI * 2);
        ctx.fill();
        if (p.light) {
          ctx.globalAlpha *= 0.18;
          ctx.beginPath();
          ctx.arc(x, y, p.size * scale * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      star(cx, base - tall - 8, width * 0.055);
    }

    function loop(time) {
      angle += speed;
      speed += (0.006 - speed) * 0.04;
      draw(time);
      frame = requestAnimationFrame(loop);
    }

    function update() {
      const run = visible && !document.hidden && !reduced;
      if (run && frame === null) frame = requestAnimationFrame(loop);
      if (!run && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      dragX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (dragX === null) return;
      speed = (dragX - e.clientX) * 0.006;
      angle += speed;
      dragX = e.clientX;
      if (reduced) draw(performance.now());
    });
    ["pointerup", "pointercancel"].forEach((name) =>
      canvas.addEventListener(name, () => (dragX = null))
    );

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      }).observe(canvas);
    }
    resize();
    update();
  }

  /* 2. ĐÈN DÂY */
  function initLights() {
    const header = document.getElementById("site-header");
    if (!header) return;
    const string = el("div", "light-string", header);
    string.setAttribute("aria-hidden", "true");
    const count = Math.ceil(window.innerWidth / 36);
    for (let i = 0; i < count; i++) {
      const bulb = el("i", "bulb", string);
      bulb.style.color = COLORS[i % 4];
      bulb.style.animationDelay = `${(i % 4) * 0.35}s`;
    }
  }

  /* 3. VIỀN TUYẾT: màu viền = màu của phần phía dưới */
  function initSnowEdges() {
    [
      [".hero", "#f5efe2"],
      [".countdown", "#173d30"],
      [".wishes", "#f5efe2"],
      [".gallery", "#202923"]
    ].forEach(([selector, color]) => {
      const section = document.querySelector(selector);
      if (!section) return;
      const edge = el("div", "snow-edge", section);
      edge.style.color = color;
      edge.setAttribute("aria-hidden", "true");
    });
  }

  /* 4. HỘP QUÀ DƯỚI GỐC CÂY */
  function initGifts() {
    const visual = document.querySelector(".hero_visual");
    if (!visual) return;
    const messages = (typeof CONFIG !== "undefined" && CONFIG.giftMessages) || [
      "Wishing you a season full of joy!",
      "May your home be warm and bright.",
      "You are someone's favorite gift this year."
    ];
    const row = el("div", "gifts", visual);
    const note = el("p", "gift-note", visual);
    note.setAttribute("role", "status");
    note.textContent = "Tap a gift";

    messages.slice(0, 3).forEach((message, i) => {
      const gift = el("button", "gift-box", row);
      gift.type = "button";
      gift.setAttribute("aria-label", `Open gift ${i + 1}`);
      gift.addEventListener("click", () => {
        row.querySelectorAll(".gift-box").forEach((g) => g.classList.remove("is-open"));
        gift.classList.add("is-open");
        note.textContent = message;
      });
    });
  }

  /* 5. XE TUẦN LỘC BAY NGANG */
  function initSleigh() {
    if (reduced) return;
    const deer = (x) => `
      <g transform="translate(${x} 0)">
        <ellipse cx="30" cy="38" rx="17" ry="8"/>
        <path d="M40 36L50 21l7 1 4 5-9 2-5 12z"/>
        <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
          d="M51 21l-4-12m1 5l-7-3m13 10l2-13m-1 7l7-5M20 42L8 54M24 44l-3 14M38 44l9 11M42 41l15 7"/>
      </g>`;
    const sleigh = el("div", "sleigh", document.body);
    sleigh.setAttribute("aria-hidden", "true");
    sleigh.innerHTML = `
      <svg viewBox="0 0 240 70" fill="currentColor">
        <path d="M8 30q2 24 22 24h34q10 0 12-14l-14 4q-6 2-10-6H30q-10 0-12-10z"/>
        <path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"
          d="M12 64h58q12 0 10-10M26 54v10M60 54v10"/>
        <circle cx="46" cy="20" r="7"/>
        <path d="M34 40q0-16 12-16t12 16zM40 17L28 8l18 5z"/>
        <circle cx="27" cy="8" r="3"/>
        <circle cx="22" cy="31" r="11"/>
        <path fill="none" stroke="currentColor" stroke-width="1.5" d="M56 32Q110 44 190 30"/>
        ${deer(88)}${deer(164)}
      </svg>`;
    function fly() {
      if (document.hidden) return;
      sleigh.classList.remove("is-flying");
      void sleigh.offsetWidth; // khởi động lại animation
      sleigh.classList.add("is-flying");
    }
    setTimeout(fly, 3000);
    setInterval(fly, 25000);
  }

  [initTree, initLights, initSnowEdges, initGifts, initSleigh].forEach((init) => {
    try {
      init();
    } catch (error) {
      console.error("[Christmas] Festive effect failed:", error);
    }
  });
})();
