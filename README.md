# 动手学信号与系统 · Dive into Signals

[English](README.en.md) · **在线体验：https://du8866-nice.github.io/dive-into-signals/**

7 个在浏览器里就能玩的《信号与系统》交互实验。拖动滑块，信号和频谱一起变；每个实验都配了“动手试试”的步骤、公式和要点。不用安装，手机也能打开。

![傅里叶级数：一项项加上谐波，逼近方波](docs/fourier.gif)

## 实验

| # | 实验 | 你会看到 |
|---|------|----------|
| 1 | [正弦与相量](https://du8866-nice.github.io/dive-into-signals/labs/phasor.html) | 转动的箭头投影出正弦波；两个同频正弦相加还是正弦 |
| 2 | [傅里叶级数](https://du8866-nice.github.io/dive-into-signals/labs/fourier.html) | 方波、三角波、锯齿波、矩形脉冲的谐波合成；吉布斯过冲为什么消不掉 |
| 3 | [卷积](https://du8866-nice.github.io/dive-into-signals/labs/convolution.html) | 翻转、平移、相乘、求面积，一步步画出 y(t) |
| 4 | [采样与混叠](https://du8866-nice.github.io/dive-into-signals/labs/sampling.html) | 7 Hz 以 10 Hz 采样变成 3 Hz；sinc 重建；频谱上的镜像 |
| 5 | [DFT 与频谱泄漏](https://du8866-nice.github.io/dive-into-signals/labs/dft.html) | 非整周期截断的泄漏；Hann、Hamming、Blackman 窗；补零不等于提高分辨率 |
| 6 | [零极点与频率响应](https://du8866-nice.github.io/dive-into-signals/labs/pole-zero.html) | 在 Z 平面上拖零极点，实时看幅频响应、冲激响应、稳定性和滤波效果 |
| 7 | [调幅](https://du8866-nice.github.io/dive-into-signals/labs/am.html) | 频谱搬移、上下边带、过调制、功率效率 |

| 零极点 | 采样与混叠 |
|---|---|
| ![零极点实验](docs/pole-zero.png) | ![采样与混叠实验](docs/sampling.png) |
| **DFT 与加窗（深色模式）** | **卷积** |
| ![DFT 实验](docs/dft.png) | ![卷积实验](docs/convolution.png) |

## 适合谁

- 正在上《信号与系统》《数字信号处理》的同学：公式看不懂的时候，拖一拖就有直觉了。实验顺序大致对应奥本海姆和郑君里的教材。
- 老师和助教：每个页面都可以直接投屏讲课，参数一目了然。
- 做音频、通信、嵌入式的工程师：快速回忆混叠、泄漏、窗函数、零极点这些概念。

## 特点

- **纯静态网页**：HTML + 原生 JavaScript 模块，没有框架、没有构建步骤、没有任何追踪。
- **数学有测试**：所有计算放在 [`assets/dsp.js`](assets/dsp.js)，15 个单元测试检查结果，比如方波吉布斯峰值约 1.179、矩形卷积矩形是三角形、FFT 和直接 DFT 一致、共轭极点在单位圆内才稳定。
- **可访问**：每个滑块都有标签和数值，图有文字描述，读数用 `aria-live` 播报；零极点既能拖也能用滑块调；尊重“减少动态效果”设置；支持深色模式和 320 px 宽的手机屏幕。

## 本地运行

页面用 ES 模块，需要通过 HTTP 打开（直接双击 HTML 不行）：

```bash
git clone https://github.com/DU8866-nice/dive-into-signals.git
cd dive-into-signals
python3 -m http.server 8000
# 打开 http://localhost:8000
```

运行测试：

```bash
node --test tests/*.test.mjs      # 数学部分，需要 Node 18+
python3 tests/smoke.py            # 浏览器冒烟测试，需要 Playwright
```

## 目录结构

```
index.html          目录页
labs/*.html         7 个实验，每个页面自带自己的绘图代码
assets/dsp.js       信号处理的数学：傅里叶级数、卷积、FFT、窗函数、零极点、调幅
assets/plot.js      极简画布绘图（坐标轴、曲线、杆状图），颜色跟随浅色/深色主题
assets/style.css    样式
tests/              单元测试和浏览器冒烟测试
```

## 参与贡献

欢迎提 issue 和 PR：发现公式或说法有误、想加新实验（比如拉普拉斯变换、滤波器设计、调频）、或者翻译成其他语言都可以。新实验建议：

1. 数学部分写成纯函数放进 `assets/dsp.js`，并在 `tests/dsp.test.mjs` 里加测试；
2. 复制一个现有实验页面作为模板，保持“实验台 → 动手试试 → 原理 → 要点”的结构；
3. 提交前跑一遍上面的两个测试。

## 许可证

[MIT](LICENSE) © James Du (DU8866-nice)
