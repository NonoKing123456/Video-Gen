# Video-Gen

用代码生成的动画短片合集。每部片子的画面、角色和配乐全部由程序绘制、合成，不用任何图片、模型或音频素材，最后用 FFmpeg 编码成视频。

每部作品一个文件夹，里面有完整源码、分镜、各版本记录和压缩版成片。

## 作品

### [卖花的老刺猬](flower-hedgehog/) · 60 秒 · 手绘水彩风

[![卖花的老刺猬](flower-hedgehog/shots/镜头总览.jpg)](flower-hedgehog/)

戴老花镜的老刺猬推着一车花走过春夏秋冬，雪夜里走到一间亮着灯的小屋前。11 个镜头，前景草随风实时摆动。

- 技术：浏览器 Canvas 2D + Web Audio，Python 导出服务把帧管道进 FFmpeg
- 规格：1280×720 / 30fps
- 成片：[压缩版](flower-hedgehog/exports_compressed/) · [原画质（Release）](https://github.com/NonoKing123456/Video-Gen/releases/tag/flower-hedgehog-v2)

### [深海图书馆](deep-sea-library/) · 90 秒 · 复古插画风

[![深海图书馆](deep-sea-library/exports/v9_镜头总览.png)](deep-sea-library/)

潜水员沉入海底，发现一座被遗忘的图书馆。书页变成鱼群游走，每本书打开都是一段发光的回忆。

- 技术：Node.js + `@napi-rs/canvas` 逐帧绘制，噪声与振荡器合成声音
- 规格：1920×1080 / 24fps，v1–v9 共 9 个版本
- 成片：[各版本压缩版](deep-sea-library/exports_compressed/) · [v9 原画质（Release）](https://github.com/NonoKing123456/Video-Gen/releases/tag/v9)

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

原画质视频通常超过 GitHub 单文件 100MB 的上限，统一上传到 Releases，新作品的标签以作品名开头（如 `flower-hedgehog-v2`）。
