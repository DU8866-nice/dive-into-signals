# Dive into Signals · 动手学信号与系统

[中文](README.md) · **Try it: https://du8866-nice.github.io/dive-into-signals/**

Seven interactive labs for a Signals and Systems course, running in the browser. Drag a slider and watch the signal and its spectrum change together. Each lab comes with things to try, the formulas, and key takeaways. Nothing to install, and it works on a phone.

The pages are written in Simplified Chinese; the math and the plots speak for themselves.

![Fourier series: adding harmonics one by one to approach a square wave](docs/fourier.gif)

## Labs

| # | Lab | What you see |
|---|-----|--------------|
| 1 | [Sinusoids and phasors](https://du8866-nice.github.io/dive-into-signals/labs/phasor.html) | A rotating arrow projects a sine wave; two same-frequency sines add up to a sine |
| 2 | [Fourier series](https://du8866-nice.github.io/dive-into-signals/labs/fourier.html) | Building square, triangle, sawtooth and pulse waves from harmonics; why the Gibbs overshoot never goes away |
| 3 | [Convolution](https://du8866-nice.github.io/dive-into-signals/labs/convolution.html) | Flip, shift, multiply, integrate, and draw y(t) one step at a time |
| 4 | [Sampling and aliasing](https://du8866-nice.github.io/dive-into-signals/labs/sampling.html) | 7 Hz sampled at 10 Hz turns into 3 Hz; sinc reconstruction; spectral images |
| 5 | [DFT and spectral leakage](https://du8866-nice.github.io/dive-into-signals/labs/dft.html) | Leakage from non-integer periods; Hann, Hamming and Blackman windows; zero padding is not resolution |
| 6 | [Poles, zeros and frequency response](https://du8866-nice.github.io/dive-into-signals/labs/pole-zero.html) | Drag poles and zeros on the z-plane and watch the magnitude response, impulse response, stability and a filtered signal |
| 7 | [Amplitude modulation](https://du8866-nice.github.io/dive-into-signals/labs/am.html) | Frequency shifting, sidebands, overmodulation and power efficiency |

| Poles and zeros | Sampling and aliasing |
|---|---|
| ![Pole-zero lab](docs/pole-zero.png) | ![Sampling lab](docs/sampling.png) |
| **DFT and windows (dark mode)** | **Convolution** |
| ![DFT lab](docs/dft.png) | ![Convolution lab](docs/convolution.png) |

## Why it is built this way

- **Static pages**: HTML and plain JavaScript modules. No framework, no build step, no tracking.
- **Tested math**: every calculation lives in [`assets/dsp.js`](assets/dsp.js), checked by 15 unit tests, for example the Gibbs peak of a square wave (about 1.179), rect * rect = triangle, FFT = direct DFT, and conjugate poles inside the unit circle being stable.
- **Accessible**: labelled sliders with visible values, text descriptions for every plot, an `aria-live` readout, poles and zeros that can be moved by dragging or with sliders, reduced-motion support, dark mode, and layouts down to 320 px wide.

## Run locally

The pages use ES modules, so open them over HTTP rather than as files:

```bash
git clone https://github.com/DU8866-nice/dive-into-signals.git
cd dive-into-signals
python3 -m http.server 8000
# open http://localhost:8000
```

Tests:

```bash
node --test tests/*.test.mjs      # the math, Node 18+
python3 tests/smoke.py            # browser smoke test, needs Playwright
```

## Contributing

Issues and pull requests are welcome: a wrong formula or explanation, a new lab (Laplace transform, filter design, FM…), or a translation. For a new lab, put the math in `assets/dsp.js` as pure functions with tests in `tests/dsp.test.mjs`, copy an existing lab page as a template, and run both test commands before opening a PR.

## License

[MIT](LICENSE) © James Du (DU8866-nice)
