# Folium 模组市场发布与投稿指南（v0.2.5）

本文件用于指导将 `Folia-RhineLab` 0.2.5 推送到公开代码仓库并提交至 Folium 官方模组市场（`folium-compound`）。

---

## 第一步：创建公开仓库并打 Tag（只需执行一次）

1. 在 GitHub（或 GitLab / Codeberg）新建一个**公开（Public）**仓库，建议命名为 `Folia-RhineLab`（**不要勾选**自动创建 README 或 LICENSE，保持空仓库）。
2. 在本机 PowerShell 中进入项目目录，初始化 Git、提交全部文件并推送（把 `<你的GitHub用户名>` 替换成你的实际用户名）：

```powershell
# 进入本仓库根目录后执行：
git init -b main
git add .
git commit -m "release: Folia-RhineLab v0.2.5"
git tag v0.2.5
git remote add origin https://github.com/utrgdfg/Folia-RhineLab.git
git push -u origin main --tags
```

> 说明：
> - `.gitignore` 已自动排除 `node_modules/` 和 `dist/` 历史压缩包，不会上传多余大文件；
> - 仓库根目录下保留完整源码供维护者审查复现；`mod/` 子目录包含与 `Folia-RhineLab-0.2.5.zip` 完全一致的 10 个运行文件（约 10.03 MiB），供市场 CI 直接抓取和签名。
> - 如果 GitHub 推送后想给用户提供离线下载，可在仓库 Releases 页面基于 `v0.2.5` 上传 `dist/Folia-RhineLab-0.2.5.zip`。

---

## 第二步：在 Folium 模组市场开「模组提交」Issue

打开官方投稿表单：
https://github.com/chthollyphile/folium-compound/issues/new?template=mod-submission.yml

按下表直接复制填写（把仓库链接里的 `<你的GitHub用户名>` 换成你自己的）：

| 表单字段 | 建议填写内容 |
| :--- | :--- |
| **模组 ID** | `folia-rhinelab` |
| **源码仓库** | `https://github.com/utrgdfg/Folia-RhineLab` |
| **版本（Tag / Commit）** | `v0.2.5` |
| **模组目录** | `mod` |
| **发布渠道** | `正式发布 / Release`（若维护者认为读取只读内部接口需先归入先行测试，可顺从降级为 `先行测试 / Beta`） |
| **分类** | `界面与交互 / Interface (interface)` |
| **许可证** | `Apache-2.0`（含 MIT 第三方组件，完整许可证均已放在 `mod/licenses/` 与 `mod/THIRD_PARTY_NOTICES.md`） |
| **运行截图** | 将一张 Folia 0.8.2 运行本模组的实机截图直接拖进网页框上传（外部链接 CI 不认） |

### 「模组说明」可直接复制以下文案

```markdown
在 Folia 首页提供可旋转、可拆解的三维磨砂玻璃音乐档案视图，浏览并点播当前播放队列。独立非官方同人项目，与 Folia 及《明日方舟》/鹰角网络无官方关联。

主要功能：
- 三维磨砂玻璃档案阵列：卡片左上嵌件显示封面、顶边展示编号与歌名（可选开启当前播放曲目同步歌词）、选中卡常驻左侧歌曲信息标签与右侧方形大图；支持海浪入场、静置微起伏、长按拖拽惯性滑行与音律互动。
- 抽取档案与 360° 拆解：查看卡片内部精密齿轮机芯、单曲 AI 氛围色彩、专属色卡/私人备注/单曲音效记忆；双击或点播放可触发原地 6 层拆解平滑过渡到全屏歌词舞台。
- 播放控制与检索：底栏同步歌词与全文跳转、10 段声学均衡器调音台、当前队列检索，以及通过 `folium.omni` 使用用户在 Folia 已登录的平台音源进行全网搜歌并点播/入队。
- 构建复现：仓库根目录含全部源码、GLB 原始模型与 34 项单元测试（`npm ci && npm test && npm run build` 即可复现 `mod/` 产物）。
```

### 「权限与接口说明」可直接复制以下文案

```markdown
- `playback.control`：用于点播播放队列曲目、切歌、播放/暂停、拖动进度条、调节音量/静音、切换循环模式、洗牌队列、收藏当前歌曲，以及全网搜歌后点播或加入队列。
- `filesystem.data`：仅通过 `folium.storage` 在本地保存外观/画质/动效偏好以及单曲私人备注、色卡与音效预设记忆，不读写模组存储以外的本地文件，不上传任何用户数据。
- `equalizer.control`：用于在内置声学调音台切换均衡预设、调节 10 段频率增益，以及切歌时自动应用用户为该曲保存的专属音效预设。
- 平台音源访问（`folium.omni`）：在「检索 → 全网发现」标签页中，以用户在 Folia 已登录的平台账号发起只读搜歌请求，仅按用户输入触发并带有 `AbortSignal` 取消控制。
- 宿主只读兼容说明：
  1. `folium.internals?.stores?.playback`：仅只读读取队列中歌曲的封面地址（Folium 1 队列 DTO 未携带封面字段），不修改任何宿主 store 状态。
  2. `localSignals()`：仅在桌面版 Folia 0.8.2 本地协议下尝试只读加载宿主内置频谱与歌词时钟模块用于音律起伏，不可用时自动安全降级，不访问外部网络。
- 不含任何远程代码加载、遥测或数据上报，所有音频与封面均来自宿主运行时。
```

---

## 第三步：提交后的跟进

1. 提交 Issue 后，等待 `folium-compound` 的 CI 机器人自动回复格式检查结果。
2. 如 CI 通过，会提示「格式检查通过，请等待维护者审查」。**请勿在审查通过前改动或重打 `v0.2.5` Tag**（官方签名绑定的是具体 Commit）。
3. 审查通过后，维护者评论 `/sign <commit>`，CI 自动签名上架，几分钟后就能在 Folia 模组市场搜到「莱茵生命 · Folia-RhineLab」。
