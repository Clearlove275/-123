# MirrorMe 妆镜

一个直接在浏览器中运行的中文试妆间。内置示范人像，也可以选择单人正脸照片或开启实时相机。四类彩妆可以叠加，同一帧可同时对比两款或四款色号。

**色彩、亮度、涂抹浓度、光泽与包装插图都是模拟值，尚未经过实物试色校准。** 不同光线、原有妆容、设备和屏幕都可能影响预览。

## 打开方式

在仓库首页选择 **Code → Download ZIP**，解压整个文件夹后，在新版 Edge 或 Chrome 中双击打开 `index.html`。示范模式无需联网或安装依赖。请将网页、样式和脚本放在同一文件夹。

也可以在项目目录运行本地静态服务，例如用 Python 启动后访问 [本机预览](http://127.0.0.1:8000/)。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

手机浏览器调用相机时建议使用 HTTPS 站点。部分浏览器会限制本地文件的相机权限或本地存储。可以改用照片，或在本机通过 localhost 打开。

## 试妆流程

1. 先用示范人像试色，或选择「上传照片」「开启相机」。正对镜头，避免逆光和浓妆。
2. 切换品牌和品类，点击色号。新品类首次打开会试用第一款，可单独移除。唇妆提供满唇、渐变与咬唇，拖动浓度条可调节每层用量。
3. 用「妆前对比」拖动分界线查看原图。「色号对比」固定当前画面、其他图层和涂法，支持双图与四宫格。点击「保存对比」可导出带商品信息的 JPEG。
4. 点击爱心收藏单品，或用「保存搭配」为整套组合命名。在「我的收藏 → 搭配」可预览清单、试用和删除。应用后可撤销或重做。
5. 识别不准时，点击画面右上角的五官图标，调整嘴角、唇峰、唇缝及眼角。视频需先定格。切换回示范模特会清除当前试妆画面。

## 商品数据

| 类别 | 品牌与系列页面 | 选项数 |
| --- | --- | ---: |
| 唇妆 | Dior [Rouge Dior](https://www.dior.com/en_us/beauty/products/rouge-dior-C035500849.html) 和 [Lip Maximizer](https://www.dior.com/en_id/beauty/products/dior-addict-lip-maximizer-C031900001.html) | 18 |
| 唇妆 | M·A·C [M·A·Cximal Silky Matte](https://www.maccosmetics.com/products/m-a-cximal-silky-matte-lipstick) | 12 |
| 唇妆 | NARS [Afterglow Sensual Shine](https://www.narscosmetics.com/USA/afterglow-sensual-shine-lipstick/0194251171722.html) | 12 |
| 腮红 | NARS [Powder Blush](https://www.narscosmetics.com/USA/powder-blush/0194251163215.html) | 12 |
| 眼影 | M·A·C [Small Eye Shadow](https://www.maccosmetics.com/products/small-eye-shadow?shade=Woodwinked) | 12 |
| 高光 | Dior [Backstage Glow Maximizer Palette](https://www.dior.com/en_us/beauty/products/dior-backstage-glow-maximizer-palette-E000000581.html)，以混合色模拟 | 6 |
| **合计** | **3 个品牌，4 个品类** | **72** |

商品名称和色号参考上述公开页面。中文色调名、材质参数和 RGB 色值为演示用途的近似值。项目与所列品牌没有合作或认证关系。

## 识别与数据处理

- 首次扫描照片或视频时，浏览器会从 jsDelivr 加载 MediaPipe Tasks Vision 0.10.21 及其 WebAssembly 组件，从 Google Storage 下载 Face Landmarker 模型。详见 [MediaPipe 文档](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js)。
- 页面在本机计算关键点和渲染彩妆，没有人脸上传接口。外部资源服务器会收到正常的下载请求。网络不可用时，可使用示范人像或手动校准照片。
- 收藏只在当前浏览器中保存商品编号、搭配名和各层设置，清除站点数据会移除收藏。照片与关键点不会写入收藏。点击保存妆照或保存对比会将图片导出到本机。
- 相机默认关闭。视频定格、关闭相机或页面进入后台时停止视频流。内置示范人像为生成的虚构成年人。
- 当前版本适合单人正脸演示。大角度侧脸、遮挡和复杂光照可能导致偏差，实际使用前仍需进行真机、不同肤色和实体样品对照测试。

## 开发与验证

`app.js` 管理交互、相机和本地收藏，`engine.js` 处理五官几何和材质混合，`catalog.js` 保存商品数据，`design.js` 生成矢量图标及产品插画，`portrait.js` 提供离线示范人像。

可用 Node.js 生成独立浏览器检查页，无需安装 npm 包。

```sh
node check.mjs
```

在浏览器中打开命令输出的临时 HTML 路径，保持前台，等待显示 **ALL OK**。测试使用内置人像、模拟视频流和独立的内存存储，不请求真实相机权限。测试覆盖渲染差异、唇缝排除、涂法、图层、撤销重做、收藏恢复、对比图片编码及视频切换。人脸识别测试需要联网下载模型。
