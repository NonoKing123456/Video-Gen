# Video-Gen

用代码生成的动画短片合集。每部片子的画面、角色和配乐全部由程序绘制、合成，不用任何图片、模型或音频素材，最后用 FFmpeg 编码成视频。

**在线观看：<https://nonoking123456.github.io/Video-Gen/>**

每部作品一个文件夹，包含作品说明和压缩版成片。已收录的源码、分镜和版本记录见各自目录。

## 作品

### [卖花的老刺猬](flower-hedgehog/) · 60 秒 · 手绘风

[![卖花的老刺猬](flower-hedgehog/shots/镜头总览.jpg)](flower-hedgehog/)

老刺猬推着一车花走过四季，小鸟每季衔走一朵。冬夜推开家门，那些花已经编成了花环。

- 技术：浏览器 Canvas 2D + Web Audio，逐帧导出到 FFmpeg
- 规格：1920×1080 / 30fps，v1–v6 共 6 个版本
- 成片：[压缩版](flower-hedgehog/exports_compressed/) · [v6 原画质（Release）](https://github.com/NonoKing123456/Video-Gen/releases/tag/flower-hedgehog-v6)

### [深海图书馆](deep-sea-library/) · 90 秒 · 复古插画风

[![深海图书馆](deep-sea-library/exports/v9_镜头总览.png)](deep-sea-library/)

潜水员沉入海底，发现一座被遗忘的图书馆。书页变成鱼群游走，每本书打开都是一段发光的回忆。

- 技术：Node.js + `@napi-rs/canvas` 逐帧绘制，噪声与振荡器合成声音
- 规格：1920×1080 / 24fps，v1–v9 共 9 个版本
- 成片：[各版本压缩版](deep-sea-library/exports_compressed/) · [v9 原画质（Release）](https://github.com/NonoKing123456/Video-Gen/releases/tag/v9)

### [POM! 开一罐好心情](pom/) · 20 秒 · 2D 汽水广告

[![POM! 开一罐好心情](site/pom-poster.webp)](https://nonoking123456.github.io/Video-Gen/#pom)

一颗戴墨镜的橙子踩着滑板冲上半空。拉环一响，它又出现在汽水罐上。

- 画面由 Python 和 Skia 逐帧绘制，配乐与拟音由 NumPy 和 SciPy 合成。
- 两个版本均为 1920×1080、60 fps，含立体声。
- [在线观看](https://nonoking123456.github.io/Video-Gen/#pom) · [轻量版 7.8 MB](pom/exports_compressed/pom-1080p60.mp4) · [原画质 87.7 MB](https://github.com/NonoKing123456/Video-Gen/releases/download/pom-v1/POM-1080p60.mp4)

## 目录约定

```
Video-Gen/
├── <作品名>/
│   ├── README.md              作品说明、运行与导出方法
│   ├── 源码（src/ 或 js/）
│   ├── versions/              历史版本快照
│   ├── exports_compressed/    压缩版成片（原画质放 Releases）
│   └── shots/                 总览图与自检截图
└── README.md                  本页
```

原画质视频通常超过 GitHub 单文件 100MB 的上限，统一上传到 Releases，新作品的标签以作品名开头（如 `flower-hedgehog-v6`）。
