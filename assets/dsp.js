// 数学核心：页面里的每条曲线都由这里的函数算出来。没有依赖，可以直接在浏览器和 Node 里跑。
// All the math behind the labs. Pure functions, no dependencies; tested in tests/dsp.test.mjs.

// ---------- 复数 complex numbers ----------
export const cx = (re, im = 0) => ({ re, im });
export const cadd = (a, b) => cx(a.re + b.re, a.im + b.im);
export const csub = (a, b) => cx(a.re - b.re, a.im - b.im);
export const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cdiv = (a, b) => {
  const d = b.re * b.re + b.im * b.im;
  return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
export const cabs = (a) => Math.hypot(a.re, a.im);
export const carg = (a) => Math.atan2(a.im, a.re);
export const expj = (theta) => cx(Math.cos(theta), Math.sin(theta));
export const conj = (a) => cx(a.re, -a.im);

// ---------- 傅里叶级数 Fourier series (period 1) ----------
// Each term is a_k cos(2πkt) + b_k sin(2πkt); `dc` is the constant term.
export function seriesTerms(wave, n, duty = 0.5) {
  const terms = [];
  let dc = 0;
  if (wave === "pulse") dc = duty;
  for (let k = 1; k <= n; k++) {
    let a = 0;
    let b = 0;
    if (wave === "square") b = k % 2 ? 4 / (Math.PI * k) : 0;
    else if (wave === "triangle") b = k % 2 ? (8 / (Math.PI * Math.PI * k * k)) * (((k - 1) / 2) % 2 ? -1 : 1) : 0;
    else if (wave === "sawtooth") b = (2 / (Math.PI * k)) * (k % 2 ? 1 : -1);
    else if (wave === "pulse") a = (2 / (Math.PI * k)) * Math.sin(Math.PI * k * duty);
    else throw new Error(`unknown wave ${wave}`);
    terms.push({ k, a, b, amp: Math.hypot(a, b) });
  }
  return { dc, terms };
}

export function seriesValue({ dc, terms }, t) {
  let y = dc;
  for (const { k, a, b } of terms) y += a * Math.cos(2 * Math.PI * k * t) + b * Math.sin(2 * Math.PI * k * t);
  return y;
}

// The ideal waveform the series converges to (period 1).
export function waveValue(wave, t, duty = 0.5) {
  const u = t - Math.floor(t); // 0..1
  if (wave === "square") return u < 0.5 ? 1 : -1;
  if (wave === "triangle") return u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4;
  if (wave === "sawtooth") return u < 0.5 ? 2 * u : 2 * u - 2;
  if (wave === "pulse") {
    const c = t - Math.round(t); // centered on integers
    return Math.abs(c) < duty / 2 ? 1 : 0;
  }
  throw new Error(`unknown wave ${wave}`);
}

// ---------- 卷积 convolution ----------
export const shapes = {
  rect: (t) => (t >= 0 && t < 1 ? 1 : 0),
  exp: (t) => (t >= 0 ? Math.exp(-2 * t) : 0),
  tri: (t) => (t >= 0 && t < 1 ? 1 - t : 0),
  step: (t) => (t >= 0 ? 1 : 0),
  pulse2: (t) => (t >= 0 && t < 0.4 ? 1 : t >= 1 && t < 1.4 ? 1 : 0),
};

// y(t) = ∫ x(τ) h(t − τ) dτ, midpoint rule over [from, to].
export function convolveAt(x, h, t, from = -1, to = 6, dt = 0.002) {
  let sum = 0;
  for (let tau = from + dt / 2; tau < to; tau += dt) sum += x(tau) * h(t - tau);
  return sum * dt;
}

// ---------- 采样 sampling ----------
export const sinc = (x) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

// The frequency a sampled sine appears at: fold f into [0, fs/2].
export function aliasFrequency(f, fs) {
  const r = Math.abs(f - fs * Math.round(f / fs));
  return r;
}

// Whittaker–Shannon reconstruction from samples taken every Ts starting at t = n0·Ts.
export function sincReconstruct(samples, Ts, t, n0 = 0) {
  let y = 0;
  for (let i = 0; i < samples.length; i++) y += samples[i] * sinc((t - (n0 + i) * Ts) / Ts);
  return y;
}

// ---------- DFT / FFT ----------
export function dft(re, im = new Array(re.length).fill(0)) {
  const n = re.length;
  const outRe = new Array(n).fill(0);
  const outIm = new Array(n).fill(0);
  for (let k = 0; k < n; k++) {
    for (let t = 0; t < n; t++) {
      const ang = (-2 * Math.PI * k * t) / n;
      outRe[k] += re[t] * Math.cos(ang) - im[t] * Math.sin(ang);
      outIm[k] += re[t] * Math.sin(ang) + im[t] * Math.cos(ang);
    }
  }
  return { re: outRe, im: outIm };
}

// Radix-2 FFT. Length must be a power of two.
export function fft(re, im = new Array(re.length).fill(0)) {
  const n = re.length;
  if (n & (n - 1)) throw new Error("fft length must be a power of two");
  const r = re.slice();
  const i = im.slice();
  for (let a = 1, b = 0; a < n; a++) {
    let bit = n >> 1;
    for (; b & bit; bit >>= 1) b ^= bit;
    b ^= bit;
    if (a < b) {
      [r[a], r[b]] = [r[b], r[a]];
      [i[a], i[b]] = [i[b], i[a]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    for (let s = 0; s < n; s += len) {
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(ang * k);
        const wi = Math.sin(ang * k);
        const ur = r[s + k];
        const ui = i[s + k];
        const vr = r[s + k + len / 2] * wr - i[s + k + len / 2] * wi;
        const vi = r[s + k + len / 2] * wi + i[s + k + len / 2] * wr;
        r[s + k] = ur + vr;
        i[s + k] = ui + vi;
        r[s + k + len / 2] = ur - vr;
        i[s + k + len / 2] = ui - vi;
      }
    }
  }
  return { re: r, im: i };
}

export function windowFn(name, n) {
  const w = new Array(n);
  for (let k = 0; k < n; k++) {
    const x = (2 * Math.PI * k) / (n - 1);
    if (name === "rect") w[k] = 1;
    else if (name === "hann") w[k] = 0.5 - 0.5 * Math.cos(x);
    else if (name === "hamming") w[k] = 0.54 - 0.46 * Math.cos(x);
    else if (name === "blackman") w[k] = 0.42 - 0.5 * Math.cos(x) + 0.08 * Math.cos(2 * x);
    else throw new Error(`unknown window ${name}`);
  }
  return w;
}

// One-sided amplitude spectrum: a sine of amplitude A at an exact bin reads A (rectangular window).
export function amplitudeSpectrum(signal, windowName = "rect", padTo = signal.length) {
  const n = signal.length;
  const w = windowFn(windowName, n);
  const gain = w.reduce((s, v) => s + v, 0) / n; // coherent gain
  const re = new Array(padTo).fill(0);
  for (let k = 0; k < n; k++) re[k] = signal[k] * w[k];
  const X = fft(re);
  const half = padTo / 2;
  const amp = new Array(half + 1);
  for (let k = 0; k <= half; k++) {
    const m = Math.hypot(X.re[k], X.im[k]) / (n * gain);
    amp[k] = k === 0 || k === half ? m : 2 * m;
  }
  return amp;
}

export const toDb = (v, floor = -120) => Math.max(floor, 20 * Math.log10(Math.max(v, 1e-12)));

// ---------- Z 平面 pole-zero ----------
// Coefficients of Π (1 − r z⁻¹), lowest power of z⁻¹ first. Real for conjugate pairs.
export function polyFromRoots(roots) {
  let p = [cx(1)];
  for (const r of roots) {
    const next = new Array(p.length + 1).fill(null).map(() => cx(0));
    for (let k = 0; k < p.length; k++) {
      next[k] = cadd(next[k], p[k]);
      next[k + 1] = csub(next[k + 1], cmul(p[k], r));
    }
    p = next;
  }
  return p;
}

// H(e^{jω}) = g · Π (1 − z_k e^{−jω}) / Π (1 − p_k e^{−jω})
export function freqResponse(zeros, poles, gain, omega) {
  const e = expj(-omega);
  let num = cx(gain);
  for (const z of zeros) num = cmul(num, csub(cx(1), cmul(z, e)));
  let den = cx(1);
  for (const p of poles) den = cmul(den, csub(cx(1), cmul(p, e)));
  return cdiv(num, den);
}

// Direct form I: y[n] = Σ b_k x[n−k] − Σ_{k≥1} a_k y[n−k], with a_0 = 1.
export function filter(b, a, x) {
  const y = new Array(x.length).fill(0);
  for (let n = 0; n < x.length; n++) {
    let acc = 0;
    for (let k = 0; k < b.length; k++) if (n - k >= 0) acc += b[k] * x[n - k];
    for (let k = 1; k < a.length; k++) if (n - k >= 0) acc -= a[k] * y[n - k];
    y[n] = acc / a[0];
  }
  return y;
}

export function coefficients(zeros, poles, gain) {
  const b = polyFromRoots(zeros).map((c) => c.re * gain);
  const a = polyFromRoots(poles).map((c) => c.re);
  return { b, a };
}

export function impulseResponse(zeros, poles, gain, n) {
  const { b, a } = coefficients(zeros, poles, gain);
  const x = new Array(n).fill(0);
  x[0] = 1;
  return filter(b, a, x);
}

export const isStable = (poles) => poles.every((p) => cabs(p) < 1 - 1e-9);

// ---------- 调幅 AM ----------
export function amSignal(t, { ac = 1, m = 0.5, fc = 20, fm = 2 }) {
  return ac * (1 + m * Math.cos(2 * Math.PI * fm * t)) * Math.cos(2 * Math.PI * fc * t);
}

// Lines of the AM spectrum: carrier and two sidebands (one-sided amplitudes).
export function amLines({ ac = 1, m = 0.5, fc = 20, fm = 2 }) {
  return [
    { f: fc - fm, amp: (ac * m) / 2 },
    { f: fc, amp: ac },
    { f: fc + fm, amp: (ac * m) / 2 },
  ];
}

// Power in the sidebands over total power, for a sine message.
export const amEfficiency = (m) => (m * m) / (2 + m * m);
