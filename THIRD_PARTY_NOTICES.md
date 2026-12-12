# 第三方声明

本独立同人模组与 Folia、鹰角网络及下列项目无官方关联。开源许可仅覆盖各作者有权许可的部分。

- [Rhine Lab Music](https://github.com/RelaxFish01/rhine-lab-music/tree/973e5988f505fc15a69e1609897f43d8621d7d0c) 的 scene、inspection-overlay、startup、types 和 RhineScene.vue 的接线逻辑按 Apache-2.0 复用。见 LICENSE 和 licenses/Rhine-Lab-Music-NOTICE.txt。修改了数据来源、标签、资源寻址、标志和启动文字，未引入 LX Music 播放器。
- [RhineLabUI](https://github.com/LBEILC/RhineLabUI/tree/12cc5e4013acb9408f753ff71de6b8492299b7c8) © 2026 LBEILC（含 PR #15 渲染裁剪与 AO/阴影复用优化，贡献者 PacificSauryMan）。两份原始 GLB、建模与材质、开场 25fps 轨迹、同步文档解密、视锥裁剪及模型查看器均按 MIT 复用，见 licenses/RhineLabUI-MIT.txt。查看器适配 Shadow DOM，移除手柄、壁纸、原版角色名及独立商业字形文件。
- [3D 专辑墙](https://github.com/3559422548-hub/album-wall-folia/tree/f160b9606b67ea7226bbe0e8261e7eeff23d8754) © 2026 Zr!no-Genzy。参考并改写入口、延迟加载、队列和清理方式，见 licenses/Album-Wall-MIT.txt。
- [Three.js](https://github.com/mrdoob/three) 0.183.2 含 addons，见 licenses/Three-MIT.txt。
- Folia 和 Folium 仅作为外部宿主。歌曲、封面、歌词均来自运行时宿主，安装包不含音乐、游戏 PV、采样音频、MiSans 或 Novecento 字形文件。
- **终端标志与官方视觉素材独立声明**：
  - 默认终端标志（双六边形示波器）与极简风格标志（光学双环十字）均为本项目原创几何图形。
  - 「原作风格」为**非默认可选同人预设**，其标志矢量轮廓源自《明日方舟》官方莱茵生命视觉设计（矢量路径重建引自 RhineLabUI `12cc5e40`）。该官方标志视觉设计版权归**鹰角网络（Hypergryph）**等相关权利人所有，**不纳入本项目 Apache-2.0 代码许可授权范围**；本项目为独立非官方同人模组，与《明日方舟》/鹰角网络无官方关联。
  - 上述可选原作风格素材已独立隔离存放在 `src/scene/brand-official-fan.ts`（将 `OFFICIAL_FAN_MARK` 置为 `null` 即可在不影响任何功能的情况下一键移除并自动回退默认标志），方便市场审核或权利方提出要求时快速处理。
  - 用户通过「自定义」导入的本地 SVG / PNG 仅保存在本机 `folium.storage`，SVG 经严格白名单清洗（禁止脚本、事件处理器与外部资源加载），PNG 经离屏画布重编码后仅本地使用，不上传至任何服务器。
- 明日方舟、莱茵生命、游戏视觉设计和模型中可能保留的文字标识等权利属于各自权利人。公开分发前须复核品牌和同人授权，代码许可证不授予这些权利。
