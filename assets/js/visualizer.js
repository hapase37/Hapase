(() => {
  "use strict";

  const dataEl = document.getElementById("viz-data");
  const stage = document.querySelector("[data-viz-stage]");
  if (!dataEl || !stage) return;

  let data;
  try { data = JSON.parse(dataEl.textContent); } catch { return; }
  if (!data || !Array.isArray(data.chunks) || !data.chunks.length) return;

  const chunks = data.chunks;
  const theme = data.theme || {};
  const root = document.documentElement;
  root.style.setProperty("--viz-accent", theme.accent || "#c8a45e");
  root.style.setProperty("--viz-accent-2", theme.accent2 || "#e7d3a3");
  root.style.setProperty("--viz-bg", theme.bg || "#0b0b0d");

  const currentEl = stage.querySelector("[data-viz-current]");
  const nextEl = stage.querySelector("[data-viz-next-line]");
  const barsEl = stage.querySelector("[data-viz-bars]");
  const progressEl = stage.querySelector("[data-viz-progress]");
  const counterEl = stage.querySelector("[data-viz-counter]");
  const playBtn = stage.querySelector("[data-viz-toggle]");
  const autoBtn = stage.querySelector("[data-viz-auto]");
  const prevBtn = stage.querySelector("[data-viz-prev]");
  const nextBtn = stage.querySelector("[data-viz-next-btn]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let index = 0;
  let playing = false;
  let auto = true;
  let timer = null;
  let barsTimer = null;

  const barCount = window.innerWidth < 600 ? 36 : 56;
  const bars = [];
  for (let i = 0; i < barCount; i++) {
    const bar = document.createElement("span");
    bar.className = "viz-bar";
    bar.style.height = "12%";
    barsEl.appendChild(bar);
    bars.push(bar);
  }

  function setBars(active, chorus) {
    bars.forEach((bar) => {
      if (!active) {
        bar.style.height = (8 + Math.random() * 18) + "%";
        return;
      }
      const boost = chorus ? 1 : .82;
      bar.style.height = (10 + Math.random() * 82 * boost) + "%";
    });
  }

  function startBars() {
    if (reduced || barsTimer) return;
    barsTimer = window.setInterval(() => {
      if (playing) setBars(true, stage.classList.contains("is-chorus"));
    }, 90);
  }

  function stopBars() {
    if (barsTimer) {
      window.clearInterval(barsTimer);
      barsTimer = null;
    }
    setBars(false, false);
  }

  function render() {
    const chunk = chunks[index];
    currentEl.textContent = chunk.text;
    nextEl.textContent = chunks[index + 1] ? chunks[index + 1].text : "";
    stage.classList.toggle("is-chorus", Boolean(chunk.isChorus));
    currentEl.style.transform = "translateY(0)";
    currentEl.style.opacity = "1";

    const progress = ((index + 1) / chunks.length) * 100;
    progressEl.style.width = progress + "%";
    counterEl.textContent = String(index + 1).padStart(2, "0") + " / " + String(chunks.length).padStart(2, "0");
  }

  function schedule() {
    if (timer) window.clearTimeout(timer);
    timer = null;
    if (!playing || !auto) return;
    const text = chunks[index].text;
    const delay = 1700 + Math.min(2300, Math.max(...text.split("\n").map((line) => line.length)) * 18);
    timer = window.setTimeout(() => {
      if (!playing || !auto) return;
      go(1);
    }, delay);
  }

  function go(delta) {
    index = (index + delta + chunks.length) % chunks.length;
    currentEl.style.opacity = "0";
    currentEl.style.transform = delta >= 0 ? "translateY(6px)" : "translateY(-6px)";
    window.setTimeout(() => {
      render();
      schedule();
    }, reduced ? 0 : 120);
  }

  function setPlaying(value) {
    playing = Boolean(value);
    stage.classList.toggle("is-playing", playing);
    if (playBtn) {
      playBtn.textContent = playing ? "Пауза" : "Пуск";
      playBtn.setAttribute("aria-pressed", String(playing));
    }
    if (playing) {
      setBars(true, stage.classList.contains("is-chorus"));
      startBars();
      schedule();
    } else {
      if (timer) window.clearTimeout(timer);
      timer = null;
      stopBars();
    }
  }

  function setAuto(value) {
    auto = Boolean(value);
    if (autoBtn) {
      autoBtn.textContent = auto ? "Авто: вкл" : "Авто: выкл";
      autoBtn.setAttribute("aria-pressed", String(auto));
    }
    schedule();
  }

  playBtn.addEventListener("click", () => setPlaying(!playing));
  prevBtn.addEventListener("click", () => go(-1));
  nextBtn.addEventListener("click", () => go(1));
  if (autoBtn) autoBtn.addEventListener("click", () => setAuto(!auto));

  stage.addEventListener("click", (event) => {
    if (event.target.closest("button, a, summary, input")) return;
    if (!playing) setPlaying(true);
    else go(1);
  });

  document.addEventListener("keydown", (event) => {
    if (event.target instanceof Element && event.target.closest("button, a, summary, input, textarea, select")) return;
    if (event.code === "Space") {
      event.preventDefault();
      setPlaying(!playing);
    } else if (event.code === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.code === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  });

  render();
  setAuto(true);
  setPlaying(false);
})();
