// The page is one fall into a black hole. The scroll position moves the camera.
//
// The light is traced, not painted: every pixel follows a photon through the Schwarzschild metric
// (radius of the horizon = 1), so the ring, the bent disk and the universe closing behind the viewer
// all come out of the same few lines. Past the horizon two threads, one human and one machine,
// wind toward the only point that is left. At the end that point is the text cursor.
//
// Without WebGL, or when less motion is asked for, the page shows a still picture instead.
(() => {
  "use strict";
  const canvas = document.getElementById("scene");
  const root = document.documentElement;
  const caret = document.getElementById("caret");
  const stops = [...document.querySelectorAll("[data-stop]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = !calm && canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });

  const FULL = "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }";
  const HEAD = "precision highp float;\n";

  // How fast everything circles the hole: PACE / r^1.5 in radians per second, as Kepler has it. The inside
  // overtakes the outside: one turn takes about 40 seconds at the inner edge and a minute and a half further out.
  const PACE = 0.8;

  const TRACE = HEAD + `
    const float PACE = ${PACE.toFixed(3)}, SPAN = 28.;
    uniform vec2 u_size, u_core;
    uniform vec3 u_eye, u_front, u_right, u_up;
    uniform float u_gap, u_time, u_roll, u_gain, u_merge, u_far, u_keep;
    uniform vec4 u_minds[10];
    uniform sampler2D u_grain;
    const float FOCAL = 1.55;

    float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float noise(vec3 p) {
      vec3 i = floor(p), f = fract(p);
      f = f * f * (3. - 2. * f);
      vec2 e = vec2(0., 1.);
      return mix(mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
                 mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y), f.z);
    }
    float stars(vec3 d, float scale, float share) {
      vec3 p = d * scale, cell = floor(p);
      float n = hash(cell);
      if (n > share) return 0.;
      vec3 at = cell + .3 + .4 * vec3(hash(cell + 7.1), hash(cell + 3.7), hash(cell + 9.2));
      float far = length(cross(d, normalize(at)));
      float size = n / share;
      return exp(-far * far * 950000.) * (.07 + pow(size, 9.) * 1.9);
    }
    vec3 sky(vec3 d) {
      float band = dot(d, normalize(vec3(.34, .82, -.46)));
      float dust = noise(d * 3.1 + 4.) * .6 + noise(d * 7.3) * .3 + noise(d * 17.) * .14;
      float milk = exp(-band * band * 9.) * smoothstep(.34, .95, dust);
      vec3 col = mix(vec3(.030, .040, .075), vec3(.085, .062, .055), dust) * milk;
      float many = 1. + .5 * milk;
      vec3 tone = mix(vec3(1., .86, .72), vec3(.76, .87, 1.), hash(floor(d * 60.)));
      return col + tone * (stars(d, 60., .05 * many) + stars(d.zxy, 105., .05 * many) * .4);
    }

    // Heat to colour: ember, amber, white, ice.
    vec3 glow(float t) {
      vec3 c = mix(vec3(.42, .07, .012), vec3(1., .33, .07), smoothstep(.22, .55, t));
      c = mix(c, vec3(1., .70, .38), smoothstep(.50, .80, t));
      return mix(c, vec3(.70, .85, 1.), smoothstep(.82, 1.18, t));
    }
    vec4 disk(vec3 c, vec3 v, float far, float late) {
      float turn = atan(c.z, c.x) / 6.28318;
      float speed = PACE / 6.28318 * pow(far, -1.5);
      // The gas shears without end; two copies that take turns keep the streaks from winding up.
      float beat = (u_time - late) / SPAN, other = beat + .5;
      float one = turn - speed * fract(beat) * SPAN, two = turn - speed * fract(other) * SPAN;
      vec2 shift1 = vec2(.37, .23) * floor(beat), shift2 = vec2(.37, .23) * floor(other) + vec2(.19, .41);
      float turns = abs(2. * fract(beat) - 1.);
      vec3 fine = mix(texture2D(u_grain, vec2(one * 2., far * .13) + shift1).rgb, texture2D(u_grain, vec2(two * 2., far * .13) + shift2).rgb, turns);
      float wide = mix(texture2D(u_grain, vec2(one, far * .05) + shift1).g, texture2D(u_grain, vec2(two, far * .05) + shift2).g, turns);
      wide = smoothstep(.15, .80, wide);
      float gas = max(fine.r + (1. - smoothstep(4., 13., u_gap)) * .55 * (fine.b - .5), 0.);
      float body = smoothstep(2.55, 3.35, far) * exp(-max(far - 3.4, 0.) * .40) * (1. - smoothstep(8.2, 11.5, far));
      float dens = body * (.05 + 2.1 * gas * gas * gas) * (.32 + 1.24 * wide);

      vec3 along = vec3(-c.z, 0., c.x) / far;
      float beta = sqrt(.5 / (far - 1.)), toward = dot(along, normalize(v));
      float shift = sqrt(max(1. - 1. / far, 0.)) * sqrt(1. - beta * beta) / (1. + beta * toward);
      float heat = pow(3.1 / far, .62) * mix(1., shift * 1.42, .8);
      vec3 col = glow(heat * (.82 + .30 * gas)) * dens * pow(heat, 2.2) * 1.12;

      // The minds: lights on their own orbits, each with a short wake. In the end all share one orbit.
      for (int i = 0; i < 10; i++) {
        vec4 m = u_minds[i];
        float own = m.x - far, back = fract(m.y / 6.28318 - speed * late - turn);
        float side = min(back, 1. - back) * 6.28318 * far;
        float dot2 = own * own + side * side;
        vec3 hue = i == 0 ? vec3(1., .70, .38) : mix(vec3(.62, .82, 1.), vec3(1.), m.w);
        col += hue * m.z * (.45 + .55 * shift * shift) * (exp(-dot2 * 120.) * 2.6 + exp(-dot2 * 11.) * .10 + exp(-own * own * 260.) * exp(-back * 9.) * .42);
      }
      col += mix(vec3(1., .66, .34), vec3(.78, .89, 1.), smoothstep(.55, 1.05, shift)) * u_merge * exp(-pow((far - 3.0) * 13., 2.)) * (.45 + .7 * wide);
      return vec4(col, clamp(dens * 1.15, 0., .92));
    }

    void main() {
      float side = min(u_size.x, u_size.y);
      vec2 q = (gl_FragCoord.xy - .5 * u_size) / side - u_core;
      float c = cos(u_roll), s = sin(u_roll);
      q = mat2(c, s, -s, c) * q;
      vec3 dir = normalize(u_front * FOCAL + u_right * q.x + u_up * q.y);
      float r = length(u_eye);
      vec3 out1 = u_eye / r;
      // What an observer who hovers here sees: close to the horizon all light comes from straight above.
      float lapse = sqrt(u_gap / (1. + u_gap));
      dir += out1 * dot(dir, out1) * (lapse - 1.);
      vec3 v = normalize(dir), p = u_eye;
      vec3 turn = cross(p, v);
      float h2 = dot(turn, turn);
      // From far away the light that circled the hole is a line; it is drawn as one, so that it does not break up.
      float ring = smoothstep(4.5, 7.5, u_gap);
      float miss = sqrt(h2 / max(1. - h2 / pow(1. + u_gap, 3.), 1e-4));
      float broken = ring * (1. - smoothstep(2.62, 2.80, miss));
      vec3 col = vec3(0.);
      float left = 1., nearest = 99., seen = 0., path = 0.;
      bool fell = false, gone = false;
      for (int i = 0; i < 110; i++) {
        r = length(p);
        if (r < .994) { fell = true; break; }
        if (r > u_far && dot(p, v) > 0.) { gone = true; break; }
        nearest = min(nearest, r);
        float dt = r * mix(.085, .20, smoothstep(2.5, 11., r));
        float r2 = r * r;
        v += p * (-1.5 * h2 / (r2 * r2 * r)) * dt * .5;
        vec3 next = p + v * dt;
        float n2 = dot(next, next), n1 = sqrt(n2);
        v += next * (-1.5 * h2 / (n2 * n2 * n1)) * dt * .5;
        if (p.y * next.y < 0.) {
          float part = p.y / (p.y - next.y);
          vec3 hit = mix(p, next, part);
          float far = length(hit);
          seen += 1.;
          if (far > 2.4 && far < 12. && seen < 2.5) {
            // Light that went around the hole is older: it shows the gas where it was some seconds ago.
            vec4 d = disk(hit, v, far, (path + dt * part - u_gap) * .7071 / PACE);
            // The second image is thinner than a pixel from far away and once the universe is small.
            float there = seen > 1.5 ? 1. - broken : 1.;
            col += d.rgb * left * there * (seen > 1.5 ? smoothstep(.003, .06, u_gap) : 1.);
            left *= 1. - d.a * there;
          }
        }
        // A thin haze above the disk, so that its edge is soft.
        float flat1 = length(next.xz);
        col += left * vec3(1., .62, .36) * exp(-abs(next.y) * 5.) * smoothstep(2.6, 3.8, flat1) * exp(-flat1 * .52) * dt * .055;
        p = next;
        path += dt;
      }
      if (ring > 0.) {
        float pixel = (1. + u_gap) / (1.55 * side);
        float thin = max(.022, pixel * .8), far = (miss - 2.635) / thin;
        float turned = clamp(.5 + 1.1 * q.x / max(length(q), 1e-3) * .5, 0., 1.);
        col += left * left * ring * mix(vec3(.62, .36, .14), vec3(.78, .90, 1.), turned) * exp(-far * far) * (.26 + .5 * turned) * min(1., .03 / thin);
      }
      if (gone) col += sky(normalize(v)) * left * (u_gap > 1.1 ? smoothstep(1.9, 4.2, nearest) : 1. - smoothstep(.02, .16, u_gap));
      // What fell in is still there: small lights that sink slowly toward the middle.
      if (u_keep > 0.) {
        vec2 polar = vec2(log(length(q) + 1e-4) * 3.2 + u_time * .035, atan(q.y, q.x) * 2.8648);
        vec2 cell = floor(polar), in1 = fract(polar);
        cell.y = mod(cell.y, 18.);
        float pick = hash(vec3(cell, 2.)), other = hash(vec3(cell, 5.));
        vec2 off = (in1 - .25 - .5 * vec2(other, hash(vec3(cell, 8.)))) * length(q) * vec2(.3125, .349);
        float d2 = dot(off, off), size = 1. + 2. * other;
        float on = step(pick, .42) * smoothstep(.24, .50, length(q)) * (.6 + .4 * sin(u_time * (.4 + other) + other * 40.));
        vec3 tone = other < .3 ? vec3(1., .72, .42) : vec3(.72, .86, 1.);
        col += u_keep * on * tone * (exp(-d2 * 900000. / (size * size)) * 1.5 + exp(-d2 * 26000. / size) * .05) * (fell ? 1. : 0.);
      }
      col *= u_gain;
      // Stored squeezed and as a square root: room for the bright parts, fine steps for the dark ones.
      col = col / (1. + col);
      gl_FragColor = vec4(sqrt(col) + (hash(vec3(gl_FragCoord.xy, 1.)) - .5) / 255., 1.);
    }
  `;

  const BLUR = HEAD + `
    uniform sampler2D u_from;
    uniform vec2 u_step;
    uniform vec2 u_size;
    uniform float u_first;
    vec3 get(vec2 at) {
      vec3 c = texture2D(u_from, at).rgb;
      c *= c;
      return u_first > .5 ? c * smoothstep(.16, .7, max(c.r, max(c.g, c.b))) : c;
    }
    void main() {
      vec2 at = gl_FragCoord.xy / u_size;
      vec3 c = get(at) * .227;
      c += (get(at + u_step * 1.385) + get(at - u_step * 1.385)) * .316;
      c += (get(at + u_step * 3.231) + get(at - u_step * 3.231)) * .0703;
      gl_FragColor = vec4(sqrt(c), 1.);
    }
  `;

  const FINISH = HEAD + `
    uniform sampler2D u_sky, u_near, u_wide;
    uniform vec2 u_size, u_point;
    uniform float u_light, u_bar, u_dawn, u_scrim, u_unit, u_time, u_open, u_upright;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 at = gl_FragCoord.xy / u_size;
      vec3 c = texture2D(u_sky, at).rgb, n = texture2D(u_near, at).rgb, w = texture2D(u_wide, at).rgb;
      c *= c;
      vec3 col = c / (1.004 - c) + n * n * .45 + w * w * .75;
      col *= u_open;
      // A quiet place for the text beside the hole.
      col *= 1. - u_scrim * (1. - (u_upright > .5 ? smoothstep(u_upright - .66, u_upright - .34, at.y) : smoothstep(.20, .60, at.x))) * .82;
      // The one point.
      vec2 q = (gl_FragCoord.xy - u_point) / u_unit;
      q.y = max(abs(q.y) - u_bar, 0.);
      float d = length(q);
      vec3 warm = vec3(1., .93, .84);
      col += u_light * (warm * exp(-d * d * 60000.) * 1.6 * (1. - smoothstep(.90, 1., u_dawn)) + vec3(.86, .92, 1.) * .011 / (d * 14. + .05) * exp(-d * 5.) + warm * exp(-d * 3.4) * .055 * u_dawn);
      // Film-like: deep blacks, bright parts that keep their colour for long.
      col = clamp(col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14), 0., 1.);
      col = pow(col, vec3(1. / 1.25));
      gl_FragColor = vec4(col + (hash(gl_FragCoord.xy + fract(u_time)) - .5) / 200., 1.);
    }
  `;

  // Two threads around the line of sight. They come from behind the viewer and meet in the point.
  const THREAD = HEAD + `
    attribute vec4 a_at;
    uniform vec2 u_size, u_point;
    uniform float u_meet, u_gone, u_show, u_hush, u_time, u_pixel;
    varying vec3 v_tone;
    varying float v_side, v_soft;
    const float NEAR = .55, TWIST = .86;
    vec3 place(float d, float who) {
      float left = clamp(1. - d / u_meet, 0., 1.);
      float wide = pow(left, .82);
      float a = TWIST * (d + u_gone) + who * 2.45 + .5;
      return vec3(cos(a) * wide, sin(a) * wide, d);
    }
    vec2 look(vec3 p) { return p.xy * 1.05 / p.z; }
    void main() {
      float who = a_at.z;
        // Denser near the viewer, where a turn covers more of the screen.
        float d = NEAR * pow(max(u_meet, NEAR * 1.02) / NEAR, a_at.x);
        vec2 a = look(place(d, who));
        vec2 b = look(place(d * 1.004, who));
      vec2 way = b - a;
      way = length(way) > 1e-7 ? normalize(way) : vec2(1., 0.);
      float size = .0092 * 1.05 / d;
      float blur = .0105 * pow(max(1.9 - d, 0.) / 1.35, 2.);
      float width = max(size + blur, u_pixel);
      v_soft = clamp(size / width, .06, 1.);
      a += vec2(-way.y, way.x) * a_at.y * width * 2.6;
      v_side = a_at.y;
      float shown = smoothstep(1. - u_show, 1. - u_show + .25, d / u_meet) * step(d, u_meet);
      float deep = smoothstep(NEAR, 1.4, d) * exp(-d * .035);
      float beat = fract(d * .085 - u_time * .055 + who * .5);
      float pulse = 1. + 2.2 * exp(-beat * 9.);
      vec3 human = vec3(1., .66, .34), machine = vec3(.50, .78, 1.);
      float meet = smoothstep(.45, 1., d / u_meet);
      v_tone = mix(mix(human, machine, who), vec3(1., .97, .93), meet * .8) * shown * deep * pulse;
      vec2 px = u_point + a * min(u_size.x, u_size.y);
      // The threads step back where the text stands.
      vec2 text = (px - u_size * vec2(.5, .27)) / min(u_size.x, u_size.y) / vec2(.62, .30);
      v_tone *= mix(1., .12 + .88 * smoothstep(.75, 1.35, length(text)), u_hush);
      gl_Position = vec4(px / u_size * 2. - 1., 0., 1.);
    }
  `;
  const THREAD_LIGHT = HEAD + `
    varying vec3 v_tone;
    varying float v_side, v_soft;
    void main() {
      float x = v_side * 2.6;
      float core = exp(-x * x * 5.), halo = exp(-abs(x) * 2.1) * .16 * (1. - abs(v_side));
      gl_FragColor = vec4(v_tone * v_soft * (core + halo), 1.);
    }
  `;

  const link = (vertex, fragment, names) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(part));
      gl.attachShader(program, part);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    const at = { program };
    for (const name of names.split(" ")) at[name] = gl.getUniformLocation(program, "u_" + name);
    return at;
  };

  let trace, blur, finish, thread, full, line, lineCount, grain, targets = {};

  // Streaks for the disk: soft along the orbit, fine across it, and seamless in both directions.
  function streaks() {
    const n = 512, data = new Uint8Array(n * n * 4);
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const layer = (cols, rows) => {
      const grid = Array.from({ length: cols * rows }, random);
      const ease = (t) => t * t * (3 - 2 * t);
      return (x, y) => {
        const gx = (x / n) * cols, gy = (y / n) * rows, ix = Math.floor(gx), iy = Math.floor(gy), fx = ease(gx - ix), fy = ease(gy - iy);
        const g = (a, b) => grid[(b % rows) * cols + (a % cols)];
        return (g(ix, iy) * (1 - fx) + g(ix + 1, iy) * fx) * (1 - fy) + (g(ix, iy + 1) * (1 - fx) + g(ix + 1, iy + 1) * fx) * fy;
      };
    };
    const mix = (parts) => {
      const field = new Float32Array(n * n);
      for (const [cols, rows, share] of parts) {
        const f = layer(cols, rows);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) field[y * n + x] += f(x, y) * share;
      }
      let low = Infinity, high = -Infinity;
      for (const v of field) {
        low = Math.min(low, v);
        high = Math.max(high, v);
      }
      return field.map((v) => ((v - low) / (high - low)) * 255);
    };
    const fine = mix([[4, 11, 0.40], [7, 25, 0.33], [13, 58, 0.27]]);
    const thin = mix([[13, 97, 0.55], [21, 230, 0.45]]);
    const wide = mix([[4, 5, 0.6], [8, 11, 0.4]]);
    for (let i = 0; i < n * n; i++) data.set([fine[i], wide[i], thin[i], 255], i * 4);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return texture;
  }

  function begin() {
    trace = link(FULL, TRACE, "size core eye front right up gap time roll gain merge far keep minds grain");
    blur = link(FULL, BLUR, "from step size first");
    finish = link(FULL, FINISH, "sky near wide size point light bar dawn scrim unit time open upright");
    thread = link(THREAD, THREAD_LIGHT, "size point meet gone show hush time pixel");
    if (!trace || !blur || !finish || !thread) return false;
    full = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, full);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const data = [];
    const strip = (points) => {
      for (let i = 1; i < points.length; i++) {
        const [a, b] = [points[i - 1], points[i]];
        for (const [p, side] of [[a, -1], [a, 1], [b, -1], [b, -1], [a, 1], [b, 1]]) data.push(p[0], side, p[1], p[2]);
      }
    };
    for (const who of [0, 1]) {
      strip(Array.from({ length: 600 }, (_, i) => [i / 599, who, 0]));
    }
    line = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, line);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    lineCount = data.length / 4;
    grain = streaks();
    targets = {};
    return true;
  }

  function target(name, width, height) {
    let t = targets[name];
    if (!t) t = targets[name] = { texture: gl.createTexture(), frame: gl.createFramebuffer() };
    if (t.width === width && t.height === height) return t;
    Object.assign(t, { width, height });
    gl.bindTexture(gl.TEXTURE_2D, t.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.texture, 0);
    return t;
  }

  if (!gl || !begin()) {
    root.classList.add("still");
    return;
  }

  // ---- the way down ----
  // One entry for every [data-stop] of the page. `gap` is the distance to the horizon.
  const WAY = {
    gap:   [15.5, 12.6, 11.8, 8.4, 3.0, 0.0105, 0.00002, 0.00002],
    tilt:  [5.5, 11, 24, 74, 86, 86, 86, 86],
    roll:  [-15, -11, -6, 0, 0, 0, 0, 0],
    aside: [1, 1.04, 1.2, 0, 0, 0, 0, 0],
    merge: [0, 0, 0.12, 1, 1, 1, 1, 1],
    gain:  [1.08, 1, 0.9, 0.68, 0.95, 1.3, 2.4, 2.4]
  };
  const LAST = WAY.gap.length - 1;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  // Eases a little at every stop, but never stands still while the page moves.
  const along = (list, s) => {
    const i = Math.min(LAST - 1, Math.floor(s)), t = s - i;
    return list[i] + (list[i + 1] - list[i]) * (t * 0.45 + smooth(0, 1, t) * 0.55);
  };
  let depths = [];

  let width = 1, height = 1, sharp = 1, quality = 1, pace = 0.016, count = 0, before = null, settled = false, anchors = [], goal = 0, s = 0, time = 40, born = 0, last = 0, tick = 0, skip = false, lost = false, dark = false;
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
  const minds = Array.from({ length: 10 }, (_, i) => ({
    far: [5.0, 3.9, 6.0, 4.5, 6.5, 5.5, 3.6, 5.8, 4.2, 5.2][i],
    at: i * 2.39996,
    hue: ((i * 7) % 10) / 10
  }));

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = devicePixelRatio || 1;
    sharp = Math.max(1, Math.min(ratio, width < 760 ? 2.5 : 2));
    // Setting the size clears the canvas, so only when it really changed (phones resize while scrolling).
    const [w, h] = [Math.round(width * sharp), Math.round(height * sharp)];
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    const end = root.scrollHeight - innerHeight;
    anchors = stops.map((stop) => {
      const box = stop.getBoundingClientRect();
      return clamp(box.top + scrollY + box.height / 2 - innerHeight / 2, 0, end);
    });
    anchors[0] = 0;
    // On an upright screen the ring has to reach past the edges to hold the text.
    depths = WAY.gap.map((gap, i) => Math.log(height > width ? [16.5, 14, 14.5, 5.4][i] || gap : gap));
    aim();
  }
  function aim() {
    const y = scrollY;
    let i = 0;
    while (i < anchors.length - 2 && y > anchors[i + 1]) i++;
    goal = clamp(i + (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]), 0, LAST);
    for (const text of texts) {
      const box = text.getBoundingClientRect();
      const off = Math.abs(box.top + box.height / 2 - innerHeight / 2) / ((innerHeight + box.height) / 2);
      text.style.opacity = (1 - smooth(0.46, 0.86, off)).toFixed(3);
    }
  }
  const texts = [...document.querySelectorAll("[data-fade]")];

  const use = (at, to) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.frame : null);
    gl.viewport(0, 0, to ? to.width : canvas.width, to ? to.height : canvas.height);
    gl.useProgram(at.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, full);
    const slot = gl.getAttribLocation(at.program, "a");
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
  };
  const picture = (unit, texture, where) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(where, unit);
  };

  // Each mind keeps its own circle until all of them share one.
  const orbit = (m) => m.far + (3.05 - m.far) * smooth(0.15, 1, along(WAY.merge, s));

  function draw() {
    if (lost) return;
    const short = Math.min(width, height), wide = width / height > 1.1;
    // The first moment: the view is drawn in out of the dark.
    const age = born ? time - born : 99, drawn = 1 - Math.pow(1 - clamp(age / 5), 4);
    const gap = Math.exp(along(depths, s)) * (1 + 1.5 * (1 - drawn)), r = 1 + gap;
    const tilt = (along(WAY.tilt, s) + pointer.y * 1.6) * (Math.PI / 180);
    const spin = 0.6 + time * 0.004 + pointer.x * 0.05 + s * 0.12;
    const eye = [Math.cos(tilt) * Math.cos(spin) * r, Math.sin(tilt) * r, Math.cos(tilt) * Math.sin(spin) * r];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit = (a) => a.map((v) => v / Math.hypot(...a));
    const inward = unit(eye.map((v) => -v));
    const right = unit(cross(inward, [0, 1, 0])), up = cross(right, inward);
    // In the dark the view turns around: from the hole to the universe that was left behind.
    const back = Math.PI * smooth(4.06, 4.7, s);
    const front = inward.map((v, i) => v * Math.cos(back) + up[i] * Math.sin(back));
    const top = up.map((v, i) => v * Math.cos(back) - inward[i] * Math.sin(back));
    const aside = along(WAY.aside, s);
    const lift = aside * (1 + 0.28 * smooth(1.2, 2, s));
    const core = wide ? [aside * Math.min(0.245 * (width / height), 0.5), aside * 0.02] : [0, lift * 0.172 * (height / width)];

    const point = smooth(5.45, 5.95, s), path = smooth(5.25, 5.9, s), end = smooth(6.35, 6.98, s);
    const box = caret.getBoundingClientRect();
    const place = [width / 2, height / 2];
    place[0] += (box.left + box.width / 2 - place[0]) * end;
    place[1] += (box.top + box.height / 2 - place[1]) * end;

    // From here on the sky is black; one last picture makes it so.
    const night = s >= 5.97;
    if (!night || !dark) {
      const soft = Math.min(sharp, width < 760 ? 1.7 : 1.3) * quality;
      const small = target("sky", Math.round(width * soft), Math.round(height * soft));
      use(trace, small);
      gl.disable(gl.BLEND);
      gl.uniform2f(trace.size, small.width, small.height);
      gl.uniform2f(trace.core, ...core);
      gl.uniform3f(trace.eye, ...eye);
      gl.uniform3f(trace.front, ...front);
      gl.uniform3f(trace.right, ...right);
      gl.uniform3f(trace.up, ...top);
      gl.uniform1f(trace.gap, gap);
      gl.uniform1f(trace.time, time);
      gl.uniform1f(trace.roll, along(WAY.roll, s) * (Math.PI / 180));
      gl.uniform1f(trace.gain, along(WAY.gain, s) * (1 - smooth(5.7, 5.96, s)) * smooth(0, 1.8, age));
      const merge = along(WAY.merge, s);
      gl.uniform1f(trace.keep, smooth(3.2, 3.8, s) * (1 - smooth(4.2, 4.55, s)));
      gl.uniform1f(trace.merge, merge * smooth(2.1, 3, s));
      gl.uniform1f(trace.far, Math.max(14, r * 1.02));
      gl.uniform4fv(trace.minds, minds.flatMap((m, i) => {
        return [orbit(m), m.at, (i ? 0.85 : 1.15) * (1 - smooth(0.7, 1, merge) * 0.75), m.hue];
      }));
      picture(0, grain, trace.grain);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Light that spills over: one narrow and one wide veil.
      let from = small;
      for (const [name, share] of [["near", 4], ["wide", 14]]) {
        const w = Math.max(8, Math.round(width / share)), h = Math.max(8, Math.round(height / share));
        for (const [key, step] of [[name + "1", [1, 0]], [name, [0, 1]]]) {
          const to = target(key, w, h);
          use(blur, to);
          gl.uniform2f(blur.size, w, h);
          gl.uniform2f(blur.step, step[0] / w, step[1] / h);
          gl.uniform1f(blur.first, from === small ? 1 : 0);
          picture(0, from.texture, blur.from);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          from = to;
        }
      }
    }

    dark = night;

    use(finish, null);
    gl.disable(gl.BLEND);
    gl.uniform2f(finish.size, canvas.width, canvas.height);
    picture(0, targets.sky.texture, finish.sky);
    picture(1, targets.near.texture, finish.near);
    picture(2, targets.wide.texture, finish.wide);
    gl.uniform2f(finish.point, place[0] * sharp, (height - place[1]) * sharp);
    gl.uniform1f(finish.unit, short * sharp);
    gl.uniform1f(finish.open, night ? 0 : 1);
    gl.uniform1f(finish.light, point);
    gl.uniform1f(finish.bar, end * (box.height / 2 / short) * 0.9);
    gl.uniform1f(finish.dawn, end);
    gl.uniform1f(finish.scrim, Math.min(1, aside));
    gl.uniform1f(finish.upright, wide ? 0 : 1 + 0.09 * smooth(1.2, 2, s));
    gl.uniform1f(finish.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    root.style.setProperty("--arrived", smooth(6.8, 6.99, s).toFixed(3));

    if (path > 0.01 && end < 0.99) {
      gl.useProgram(thread.program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      gl.bindBuffer(gl.ARRAY_BUFFER, line);
      const slot = gl.getAttribLocation(thread.program, "a_at");
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0);
      const walk = Math.max(0, s - 5.25);
      gl.uniform2f(thread.size, canvas.width, canvas.height);
      gl.uniform2f(thread.point, place[0] * sharp, (height - place[1]) * sharp);
      gl.uniform1f(thread.gone, walk * 9 + time * 0.16);
      gl.uniform1f(thread.meet, Math.max(0.62, 24 * Math.pow(1 - smooth(5.9, 7.05, s), 1.7)));
      gl.uniform1f(thread.show, path * 1.25);
      gl.uniform1f(thread.hush, 1 - smooth(0.2, 0.5, Math.abs(s - 6)));
      gl.uniform1f(thread.time, time);
      gl.uniform1f(thread.pixel, 0.8 / (short * sharp));
      gl.drawArrays(gl.TRIANGLES, 0, lineCount);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const moving = Math.abs(goal - s) > 0.0008 || (born && time - born < 5);
    // While nothing moves but the gas, every second picture is enough, unless the device is already slow (low power mode).
    skip = !skip && !moving && now - tick < 24;
    tick = now;
    if (skip) return;
    const gone = (now - (last || now)) / 1000, step = Math.min(0.07, gone);
    last = now;
    // A device that cannot keep up gets fewer pixels, not a jerky fall. If that does not help, the pixels come back.
    if (moving && gone < 0.3) {
      pace += (gone - pace) * 0.08;
      if (!settled && ++count > 45 && pace > 0.0275) {
        if (before && pace > before.pace * 0.92) {
          quality = before.quality;
          settled = true;
        } else {
          before = { pace, quality };
          quality *= 0.8;
          settled = quality < 0.45;
        }
        count = 0;
      }
    }
    time += step;
    s += (goal - s) * (1 - Math.exp(-4.2 * step));
    for (const m of minds) m.at = (m.at + step * PACE * Math.pow(orbit(m), -1.5)) % (Math.PI * 2);
    pointer.x += (pointer.toX - pointer.x) * (1 - Math.exp(-2 * step));
    pointer.y += (pointer.toY - pointer.y) * (1 - Math.exp(-2 * step));
    draw();
  }

  addEventListener("scroll", aim, { passive: true });
  addEventListener("resize", measure, { passive: true });
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    pointer.toX = (event.clientX / width) * 2 - 1;
    pointer.toY = (event.clientY / height) * 2 - 1;
  }, { passive: true });
  new ResizeObserver(measure).observe(document.body);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = !begin();
  });

  measure();
  s = goal;
  if (s < 0.2) born = time;
  root.classList.add("live");
  requestAnimationFrame(frame);
})();
