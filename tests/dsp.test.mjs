// node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import * as d from "../assets/dsp.js";

const close = (a, b, eps = 1e-6, msg = "") => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} ≠ ${b} (±${eps})`);

test("square wave coefficients are 4/(πk) on odd harmonics", () => {
  const { dc, terms } = d.seriesTerms("square", 7);
  close(dc, 0);
  close(terms[0].b, 4 / Math.PI);
  close(terms[1].b, 0);
  close(terms[2].b, 4 / (3 * Math.PI));
});

test("each series converges to its waveform away from jumps", () => {
  for (const wave of ["square", "triangle", "sawtooth", "pulse"]) {
    const s = d.seriesTerms(wave, 2000, 0.3);
    for (const t of [0.1, 0.2, 0.33, 0.6, 0.9]) {
      close(d.seriesValue(s, t), d.waveValue(wave, t, 0.3), wave === "triangle" ? 1e-4 : 2e-2, `${wave} at ${t}`);
    }
  }
});

test("Gibbs: the square-wave overshoot stays near 9% of the jump", () => {
  for (const n of [51, 201]) {
    const s = d.seriesTerms("square", n);
    let peak = 0;
    for (let t = 0; t < 0.05; t += 1e-5) peak = Math.max(peak, d.seriesValue(s, t));
    close(peak, 1.1790, 3e-3, `n=${n}`); // (2/π)·Si(π) ≈ 1.17898
  }
});

test("Parseval: square wave power is 1, and the series adds up to it", () => {
  const { terms } = d.seriesTerms("square", 5000);
  const power = terms.reduce((s, t) => s + (t.a * t.a + t.b * t.b) / 2, 0);
  close(power, 1, 2e-4);
});

test("two unit rectangles convolve into a triangle of height 1 and width 2", () => {
  close(d.convolveAt(d.shapes.rect, d.shapes.rect, 1), 1, 5e-3);
  close(d.convolveAt(d.shapes.rect, d.shapes.rect, 0.5), 0.5, 5e-3);
  close(d.convolveAt(d.shapes.rect, d.shapes.rect, 1.5), 0.5, 5e-3);
  close(d.convolveAt(d.shapes.rect, d.shapes.rect, 2.5), 0, 5e-3);
});

test("step convolved with exp(−2t) is (1 − e^{−2t})/2", () => {
  for (const t of [0.3, 1, 2.5]) close(d.convolveAt(d.shapes.step, d.shapes.exp, t, -1, 8), (1 - Math.exp(-2 * t)) / 2, 5e-3);
});

test("alias frequency folds into [0, fs/2]", () => {
  close(d.aliasFrequency(3, 10), 3);
  close(d.aliasFrequency(7, 10), 3);
  close(d.aliasFrequency(13, 10), 3);
  close(d.aliasFrequency(10, 10), 0);
  close(d.aliasFrequency(5, 10), 5);
});

test("sinc reconstruction recovers a sine sampled above Nyquist", () => {
  const fs = 10, f = 2, Ts = 1 / fs;
  const samples = [];
  for (let n = -400; n <= 400; n++) samples.push(Math.sin(2 * Math.PI * f * n * Ts));
  for (const t of [0.013, 0.271, 0.55]) close(d.sincReconstruct(samples, Ts, t, -400), Math.sin(2 * Math.PI * f * t), 1e-2);
});

test("FFT matches the direct DFT", () => {
  const x = Array.from({ length: 16 }, (_, n) => Math.sin(n) + 0.3 * Math.cos(3 * n));
  const a = d.fft(x);
  const b = d.dft(x);
  for (let k = 0; k < 16; k++) {
    close(a.re[k], b.re[k], 1e-9);
    close(a.im[k], b.im[k], 1e-9);
  }
});

test("a sine on an exact bin reads its amplitude; off-bin it leaks", () => {
  const n = 64;
  const onBin = Array.from({ length: n }, (_, t) => 0.8 * Math.sin((2 * Math.PI * 8 * t) / n));
  const amp = d.amplitudeSpectrum(onBin);
  close(amp[8], 0.8, 1e-9);
  close(amp[9], 0, 1e-9);
  const offBin = Array.from({ length: n }, (_, t) => Math.sin((2 * Math.PI * 8.5 * t) / n));
  const leak = d.amplitudeSpectrum(offBin);
  assert.ok(leak[16] > 0.02, "rectangular window leaks far from the peak");
  const hann = d.amplitudeSpectrum(offBin, "hann");
  assert.ok(hann[16] < leak[16] / 10, "Hann leaks much less");
});

test("windows are symmetric and the rectangular one is all ones", () => {
  for (const name of ["hann", "hamming", "blackman"]) {
    const w = d.windowFn(name, 33);
    for (let k = 0; k < 33; k++) close(w[k], w[32 - k], 1e-12);
    close(w[16], 1, 1e-9);
  }
  assert.deepEqual(d.windowFn("rect", 4), [1, 1, 1, 1]);
});

test("a single pole at r gives h[n] = r^n and |H| = 1/|1 − r e^{−jω}|", () => {
  const p = [d.cx(0.8)];
  const h = d.impulseResponse([], p, 1, 6);
  h.forEach((v, n) => close(v, 0.8 ** n, 1e-12));
  close(d.cabs(d.freqResponse([], p, 1, 0)), 5, 1e-9);
  close(d.cabs(d.freqResponse([], p, 1, Math.PI)), 1 / 1.8, 1e-9);
});

test("conjugate pole pair: real coefficients and a resonance at the pole angle", () => {
  const r = 0.95, th = Math.PI / 4;
  const poles = [d.cx(r * Math.cos(th), r * Math.sin(th)), d.cx(r * Math.cos(th), -r * Math.sin(th))];
  const { a } = d.coefficients([], poles, 1);
  close(a[1], -2 * r * Math.cos(th), 1e-12);
  close(a[2], r * r, 1e-12);
  let best = 0, bestW = 0;
  for (let w = 0; w <= Math.PI; w += 1e-3) {
    const m = d.cabs(d.freqResponse([], poles, 1, w));
    if (m > best) { best = m; bestW = w; }
  }
  close(bestW, th, 0.02);
  assert.equal(d.isStable(poles), true);
  assert.equal(d.isStable([d.cx(1.01)]), false);
});

test("zeros on the unit circle null that frequency", () => {
  const z = [d.cx(-1)];
  close(d.cabs(d.freqResponse(z, [], 1, Math.PI)), 0, 1e-12);
  close(d.cabs(d.freqResponse(z, [], 0.5, 0)), 1, 1e-12);
});

test("AM: sidebands at fc ± fm with amplitude m/2, efficiency m²/(2+m²)", () => {
  const lines = d.amLines({ ac: 1, m: 0.6, fc: 20, fm: 3 });
  assert.deepEqual(lines.map((l) => l.f), [17, 20, 23]);
  close(lines[0].amp, 0.3);
  close(d.amEfficiency(1), 1 / 3);
  // the spectrum of the sampled signal agrees with the formula
  const fs = 256, n = 256;
  const x = Array.from({ length: n }, (_, k) => d.amSignal(k / fs, { ac: 1, m: 0.6, fc: 20, fm: 3 }));
  const amp = d.amplitudeSpectrum(x);
  close(amp[20], 1, 1e-9);
  close(amp[17], 0.3, 1e-9);
  close(amp[23], 0.3, 1e-9);
});
