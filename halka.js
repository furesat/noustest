// The Singra logo draws itself: nearly straight lines come in from outside, meet in one point and bend inward until they are the five rings.
// Use: <img src="logo.svg" data-halka alt=""> and this file with defer. It plays when the picture comes into view. Without this file, or with
// "reduce motion", the picture simply stands there. The end of the movement is the real file, so the logo is always exactly the logo.
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const NS = "http://www.w3.org/2000/svg";
  // All rings of the logo touch one point; a circle of endless size there is a straight line.
  const U = [Math.cos(0.733), Math.sin(0.733)], P = [60 * U[0], 60 * U[1]], T = [-U[1], U[0]], DOT = [54.5 * U[0], 54.5 * U[1]];
  const RINGS = [[60, 50.27, "#7389c4"], [37.2, 31.168, "#aabff0"], [23.064, 19.324, "#f3eadb"], [14.3, 11.981, "#ffc68a"], [8.866, 5.5, "#ffab5e"]];
  const ARRIVE = 1050, BEND = 1900, STEP = 190, REST = 350, FAR = 1100;
  const END = ARRIVE + BEND + STEP * (RINGS.length - 1);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const soft = (x) => x * x * x * (x * (6 * x - 15) + 10);
  const make = (name, set) => {
    const node = document.createElementNS(NS, name);
    for (const key in set) node.setAttribute(key, set[key]);
    return node;
  };
  // The place at distance s along a line through P with this curvature.
  const at = (s, bend) => {
    const a = s * bend, x = Math.abs(a) < 1e-5 ? s : Math.sin(a) / bend, y = Math.abs(a) < 1e-5 ? (s * a) / 2 : (1 - Math.cos(a)) / bend;
    return [P[0] + x * T[0] - y * U[0], P[1] + x * T[1] - y * U[1]];
  };
  // One half of a ring: the outer edge from near to far, the inner edge back.
  const half = (near, far, side, outer, inner) => {
    const n = 48, there = [], back = [], open = 1 - clamp(((far * outer) / Math.PI - 0.86) / 0.14);
    const put = (q) => q[0].toFixed(2) + " " + q[1].toFixed(2);
    for (let i = 0; i <= n; i++) {
      const s = near + ((far - near) * i) / n;
      const a = at(side * s, outer), b = at((side * s * outer) / inner, inner);   // the same angle, so that both edges close together
      const full = 1 - open * Math.pow(s / far, 3);                                 // while a ring is open its ends run out thin
      there.push(put(a));
      back.push(put([a[0] + (b[0] - a[0]) * full, a[1] + (b[1] - a[1]) * full]));
    }
    return "M" + there.join("L") + "L" + back.reverse().join("L") + "Z";
  };

  function prepare(img, index) {
    const box = document.createElement("span");
    box.style.cssText = "position:relative;display:inline-block;line-height:0";
    img.replaceWith(box);
    box.append(img);
    const svg = make("svg", { viewBox: "-60 -60 120 120", "aria-hidden": "true" });
    svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none";
    const id = "halka-" + index, mask = make("mask", { id, maskUnits: "userSpaceOnUse", x: -1300, y: -1300, width: 2600, height: 2600 });
    const hole = make("circle", { cx: DOT[0], cy: DOT[1], r: 0 });
    mask.append(make("rect", { x: -1300, y: -1300, width: 2600, height: 2600, fill: "#fff" }), hole);
    const group = make("g", { mask: "url(#" + id + ")" });
    const lines = RINGS.map((r) => make("path", { fill: r[2], stroke: r[2], "stroke-linejoin": "round" }));
    const dot = make("circle", { cx: DOT[0], cy: DOT[1], r: 0, fill: "#ff9638" });
    group.append(...lines);
    svg.append(mask, group, dot);
    box.append(svg);
    let frame = 0, start = 0;

    const draw = (now) => {
      const t = now - start;
      const come = 1 - Math.pow(1 - clamp(t / ARRIVE), 3);
      RINGS.forEach(([outer, inner], k) => {
        const x = clamp((t - ARRIVE * 0.8 - k * STEP) / BEND), p = 1 - Math.pow(1 - Math.pow(x, 1.7), 2.8);
        const first = 0.0002 * (k + 1), bend = first * Math.pow(1 / outer / first, p);
        const thin = Math.pow(p, 3), other = bend * (1 + (outer / inner - 1) * thin);
        const far = Math.min(Math.PI / bend, FAR * Math.pow((Math.PI * outer) / FAR, Math.pow(p, 0.8)));
        const near = (FAR * (1 - come)) * (1 - p);
        lines[k].setAttribute("d", near >= far ? "" : half(near, far, 1, bend, other) + half(near, far, -1, bend, other));
        lines[k].setAttribute("stroke-width", (1.1 * (1 - thin)).toFixed(3));
        lines[k].setAttribute("opacity", clamp(t / 260).toFixed(3));
      });
      const light = soft(clamp((t - ARRIVE * 0.8) / 700)), late = soft(clamp((t - END + 1050) / 800));
      dot.setAttribute("r", (5.5 * light + 1.6 * Math.sin(Math.PI * light)).toFixed(3));
      hole.setAttribute("r", (9.5 * late).toFixed(3));
      const done = clamp((t - END) / REST);
      img.style.opacity = done;
      svg.style.opacity = done < 1 ? 1 : 0;   // both lie on each other for a moment; then only the real logo stays
      if (done < 1) frame = requestAnimationFrame(draw);
      else for (const line of lines) line.setAttribute("d", "");
    };
    const play = () => {
      cancelAnimationFrame(frame);
      start = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const wait = () => {
      cancelAnimationFrame(frame);
      img.style.opacity = 0;
      svg.style.opacity = 1;
      for (const line of lines) line.setAttribute("d", "");
      dot.setAttribute("r", 0);
      hole.setAttribute("r", 0);
    };
    wait();
    let on = false;
    new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.6 && !on) { on = true; play(); }
      else if (!entry.isIntersecting && on) { on = false; wait(); }
    }, { threshold: [0, 0.6] }).observe(box);
  }
  document.querySelectorAll("img[data-halka]").forEach((img, i) => {
    img.loading = "eager";
    prepare(img, i);
  });
})();
