# MirrorMe 妆镜

一个直接在浏览器中运行的中文试妆间。内置示范人像，也可以选择单人正脸照片或开启实时相机。支持 9 类彩妆叠加、局部手涂底妆、按肤色选粉底、整套试妆及同帧色号对比。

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
2. 切换品牌和品类，点击色号。首次进入底妆或更换粉底品牌时，会尝试选中该品牌里接近原图肤色的一款。唇妆提供满唇、渐变与咬唇。每层都可调整浓度或单独移除。
3. 用「妆前对比」拖动分界线查看同一光照下的妆前与妆后。「色号对比」固定当前画面、其他图层和涂法，支持双图与四宫格。点击「保存对比」可导出带商品信息和光照名称的 JPEG。
4. 点击爱心收藏单品，或用「保存搭配」为整套组合命名。在「我的收藏 → 搭配」可预览清单、试用和删除。应用后可撤销或重做。
5. 识别不准时，点击画面右上角的五官图标，调整嘴角、唇峰、唇缝及眼角。视频需先定格。切换回示范模特会清除当前试妆画面。

## 从空白底妆开始练习

1. 点击品类区的「手涂」，或在「底妆」下切换到「手动上妆」。首次切入会去掉自动铺满的粉底，保留其他彩妆。实时相机会先定格并停止视频流。使用照片或示范人像时可以直接涂抹。
2. 选粉底和笔触大小，用鼠标或手指在两颊靠近鼻翼处轻点粉扑，少量多次向脸侧拍开。反复按压可增加遮盖。改用刷子从面中向外短扫。鼻翼与嘴角附近可以调小笔触。
3. 在笔触边缘使用「晕染」，把已有的粉底推匀。用「擦除」减淡局部，用「清空笔触」重新开始。每次按下到抬起记作一笔，可以撤销或重做，每套底妆最多 256 笔。
4. 点击「查看覆盖」检查漏涂区域。玫红色表示粉扑或刷子经过的范围与叠加程度，实际颜色还会根据局部皮肤明暗调整。提示色只出现在操作画面中。点击「查看妆效」返回。
5. 换色、色号对比和保存搭配都会保留涂抹位置。「完成」收起工具，「继续涂抹」可以补妆。点「一键全脸」恢复整脸试色。切换人物后笔触按眼角位置和间距映射，可清空再画。

## 眼影、唇妆和搭配

- 眼影可选「日常晕染」「眼尾加深」「烟熏」。沿上眼睑构造眼窝过渡、外眼角和睫毛根部，再按质地调整眼皮中央的反光。下眼影仅延伸至下眼睑外侧。手动五官校准时，下眼睑和眉形由眼角估计。
- 选择唇膏后，浓度控制上色用量，「唇纹遮盖」控制细纹反差。即使相同数值，丝绒、哑光和镜面唇蜜的遮盖与反光也会不同。调整前后可以放大检查唇部。
- 「推荐妆容」包含雾粉通勤、杏金日落和丝绒红毯。每套都使用同一张当前画面预览。试用时保留当前底妆，没有底妆且取样有效时加入相近色。其余彩妆会替换，可整套撤销。
- 视频模式对微小抖动进行平滑，大幅动作和重新定位时优先使用新检测结果。

以下教程的公开步骤和章节用于设计操作顺序与上妆分区，未嵌入视频或使用视频帧作为色值依据。

- [底妆点拍和边缘过渡](https://www.youtube.com/watch?v=Y6Cnq28TCiE)
- [Charlotte Tilbury 眼窝晕染及外眼角加深](https://www.youtube.com/watch?v=NESkrAV-mrY)
- [M·A·C 柔雾唇妆画法](https://www.youtube.com/watch?v=8ODbGLeTLW4)

## 粉底选色与光照

1. 在均匀的自然光下拍摄，尽量保持素颜并露出额头与两侧脸颊。打开「底妆 → 肤色选色」，查看原图中三处的取样色。切换照片或拍摄环境后，请重新选色。
2. 每个品牌提供一个相近色。选择「四宫格对比」会加入第四款候选，并固定取样时的画面。可以替换任意一格，也可以直接使用其中一款。
3. 点击画面左上角的太阳图标，在原光、窗边日光、冷白灯、室内暖光和黄昏之间切换。预览通过调整画面的亮度和色温模拟光照，无法重建现场的光源方向和阴影。保存妆照会包含当前光照，保存搭配只记录妆容。

选色使用未叠加彩妆和模拟光照的原图。先对额头与两侧脸颊分别取 RGB 中位数，再对三处结果取中位数，按 OKLab 色彩空间中的距离排序。人脸过小、取样区域缺失、过暗、过曝、明显偏色或两侧受光不均时暂停推荐。检测依靠经验阈值，发丝、遮挡、已有妆容和相机白平衡都可能造成误差。建议将结果用于初筛，购买前在下颌处试色。

粉底在其他彩妆之前渲染，沿脸部轮廓避开眼眉和嘴唇，根据原图明暗与皮肤纹理模拟柔雾、自然光泽或水光。手动校准模式根据眼角和嘴唇估计脸部轮廓。唇妆参考原有唇纹、反光与唇形，分别模拟哑光、丝绒和亮泽等质感。

## 商品数据

| 类别 | 品牌与系列页面 | 选项数 |
| --- | --- | ---: |
| 底妆 | Dior [Forever Skin Glow](https://www.dior.com/en_us/beauty/products/dior-forever-skin-glow-E000001203.html) | 24 |
| 底妆 | M·A·C [Studio Fix Fluid SPF 15](https://www.maccosmetics.com/products/studio-fix-fluid-spf-15-24hr-matte-foundation-oil-control) | 12 |
| 底妆 | NARS [Light Reflecting Foundation](https://www.narscosmetics.com/USA/deauville-light-reflecting-foundation/0194251070469.html) | 12 |
| 唇妆 | Dior [Rouge Dior](https://www.dior.com/en_us/beauty/products/rouge-dior-C035500849.html) 和 [Lip Maximizer](https://www.dior.com/en_id/beauty/products/dior-addict-lip-maximizer-C031900001.html) | 18 |
| 唇妆 | M·A·C [M·A·Cximal Silky Matte](https://www.maccosmetics.com/products/m-a-cximal-silky-matte-lipstick) | 12 |
| 唇妆 | NARS [Afterglow Sensual Shine](https://www.narscosmetics.com/USA/afterglow-sensual-shine-lipstick/0194251171722.html) | 12 |
| 腮红 | NARS [Powder Blush](https://www.narscosmetics.com/USA/powder-blush/0194251163215.html) | 12 |
| 眼影 | M·A·C [Small Eye Shadow](https://www.maccosmetics.com/products/small-eye-shadow?shade=Woodwinked) | 12 |
| 高光 | Dior [Backstage Glow Maximizer Palette](https://www.dior.com/en_us/beauty/products/dior-backstage-glow-maximizer-palette-E000000581.html)，以混合色模拟 | 6 |
| 眼线 | CHANEL [Stylo Yeux Waterproof](https://www.chanel.com/us/makeup/p/187016/stylo-yeux-waterproof-long-lasting-eyeliner/) | 3 |
| 眉笔 | CHANEL [Stylo Sourcils Waterproof](https://www.chanel.com/us/makeup/p/183804/stylo-sourcils-waterproof-defining-longwear-eyebrow-pencil/) | 5 |
| 睫毛膏 | YSL [Lash Clash](https://www.yslbeautyus.com/our-news/drop-the-look/episode-2.html) | 2 |
| 修容 | Armani [Luminous Silk Glow Liquid Bronzer](https://www.giorgioarmanibeauty-usa.com/makeup/face/luminous-silk-collection/luminous-silk-glow-liquid-bronzer/A2600.html) | 3 |
| 修容 | CHANEL [Les Beiges Healthy Glow Bronzing Cream](https://www.chanel.com/us/makeup/p/185395/les-beiges-healthy-glow-bronzing-cream/) | 2 |
| **合计** | **6 个品牌，9 个品类** | **135** |

商品名称和色号参考上述公开页面。Dior 的 24 款粉底取自品牌色样 JPEG 中央区域，横向取 20% 至 80%，纵向取 20% 至 85%，分通道计算 RGB 中位数。点击商品名可查看参考色值、色样原图链接或估算说明。其他色值、中文色调名和材质参数均为演示用近似值。图片取色没有经过真人上脸或仪器校准。项目与所列品牌没有合作或认证关系。

## 识别与数据处理

- 首次扫描照片或视频时，浏览器会从 jsDelivr 加载 MediaPipe Tasks Vision 0.10.21 及其 WebAssembly 组件，从 Google Storage 下载 Face Landmarker 模型。详见 [MediaPipe 文档](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js)。
- 页面在本机计算关键点和渲染彩妆，没有人脸上传接口。外部资源服务器会收到正常的下载请求。网络不可用时，可使用示范人像或手动校准照片。
- 收藏只在当前浏览器中保存商品编号、搭配名、各层设置和相对笔触。手涂搭配会记录工具类型、笔触半径与相对轨迹，清除站点数据会移除收藏。照片、关键点和肤色取样不会写入收藏。点击保存妆照或保存对比会将图片导出到本机。
- 相机默认关闭。视频定格、关闭相机或页面进入后台时停止视频流。内置示范人像为生成的虚构成年人。
- 当前版本适合单人正脸演示。大角度侧脸、遮挡和复杂光照可能导致偏差，实际使用前仍需进行真机、不同肤色和实体样品对照测试。

## 开发与验证

`app.js` 管理交互、相机和本地收藏，`practice.js` 管理手涂工具、整套妆容和视频平滑，`brush.js` 处理局部遮罩和晕染，`eyes.js` 处理眼妆与眉毛，`engine.js` 处理五官几何和材质混合，`complexion.js` 负责肤色取样、粉底排序、底妆渲染和光照预览，`catalog.js` 保存商品数据，`design.js` 生成矢量图标及产品插画，`portrait.js` 提供离线示范人像。

可用 Node.js 生成独立浏览器检查页，无需安装 npm 包。

```sh
node check.mjs
```

在浏览器中打开命令输出的临时 HTML 路径，保持前台，等待显示 **ALL OK**。测试使用内置人像、合成色块、模拟视频流和独立的内存存储，不请求真实相机权限。测试覆盖 135 个选项的渲染差异、唇纹反差、三种眼影画法、手动涂抹与撤销、覆盖提示隔离、整套搭配、取样与排序、异常光照、局部裁切、底妆边界、材质反光、妆前妆后光照一致性、唇缝排除、涂法、图层、撤销重做、收藏恢复、对比图片编码及视频切换。人脸识别测试需要联网下载模型。仅需离线验证渲染和交互时，可在检查页地址末尾加上 `#offline`，此时跳过模型下载与动态追踪测试。
