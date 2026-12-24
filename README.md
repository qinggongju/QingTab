<div align="center">

<img src="assets/icons/favicon.svg" width="84" height="84" alt="QingTab Logo" />

# QingTab · 轻标签页

**QingTab-液态玻璃+Apple tv风格的网站标签页，简洁美观，把页面空间还给壁纸～**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Extension-Manifest_V3-34c759.svg)](manifest.json)
[![Browsers](https://img.shields.io/badge/Browser-Chrome_%7C_Edge_%7C_Firefox-0a84ff.svg)](#快速使用)
[![Icons](https://img.shields.io/badge/Vector_Icons-153%2B_SVGs-bf5af2.svg)](assets/icons)
[![Official Site](https://img.shields.io/badge/Official_Site-www.qingtab.com-38e8ef.svg)](https://www.qingtab.com)
[![Live App](https://img.shields.io/badge/Live_App-qingtab.com-ff9f0a.svg)](https://qingtab.com)

[✨ 访问官方网站 (www.qingtab.com)](https://www.qingtab.com) · [🌐 立即在线体验 (qingtab.com)](https://qingtab.com) · [🧩 安装浏览器扩展](#方式二安装浏览器扩展chrome--edge--firefox) · [🚀 静态自部署](#方式三零成本静态部署) · [🔒 隐私声明](PRIVACY.md)

<br />

<img src="docs/screenshots/home-desktop.jpg" width="100%" alt="QingTab 轻标签页主界面" />

</div>

---

## ✨ 为什么做 QingTab？

市面上大多数新标签页越来越臃肿——广告弹窗、返利劫持、强制登录、密密麻麻的信息流与用不上的小组件。  
**QingTab（轻标签页）** 反其道而行之：采用**零框架、零构建依赖**的纯原生前端实现，融合 **Apple TV + macOS Liquid Glass（液态玻璃）** 设计语言，极致克制、清爽通透，把宝贵的屏幕空间真正还给壁纸、搜索与常用网站。

---

## 🌟 核心特性

- **🫧 Liquid Glass 液态玻璃 + 自动明暗反差**
  - 实时采样壁纸局部亮度，遇到纯白或浅色壁纸时自动切换首页顶部区域为高对比深色字体；
  - 支持自定义玻璃透明度、深浅色温、背景模糊与暗角遮罩，支持切换**迷你搜索栏**、**天气胶囊显隐**以及一键**隐藏界面**纯享壁纸。

- **🎬 Apple TV 5:3 / macOS 1:1 双图标风格 & 智能光影 Dock**
  - 一键在经典的 **Apple TV 5:3 宽幅海报风格** 与精致的 **macOS 1:1 圆角方形风格** 之间自由切换；
  - 柔和克制的 3D 光影跟随与景深缩放；首页 Dock 不限添加数量，超出屏幕宽度时支持**鼠标滚轮横向丝滑滑动**，鼠标悬停 Dock 立即提示滚轮操作（触屏端自动适配滑动提示），移开后恢复轮播提示；
  - 向下滑动或点击「全部应用」进入双层桌面网格，支持关键词筛选、拖拽排序与右键快捷管理。

- **🎨 153+ 纯白矢量图标库 + 智能纯白镂空上色引擎**
  - 内置 **153+ 个**海内外高频网站纯白单色矢量 SVG 图标（覆盖 AI、开发、云服务、效率办公、设计、影音、社交、购物、游戏与通用分类）；
  - 添加/编辑网站支持**一键抓取网页标题与图标**，以及**上传本地图标**（PNG / SVG / JPG / WebP / ICO）；
  - 独创 **「同步图标颜色」智能纯白镂空引擎（256×256 Retina）**：获取或上传图标后可自主开启，针对透明图标、白底方块、徽章图标及非透明彩色/渐变图标智能执行**外框纯白 + 内部镂空**转换（类知乎 / GitHub / 百度视觉风格，自动剥离原图阴影并进行自适应 SDF 边缘锐化），同时**联动提取原图标主色调作为卡片渐变底色**；
  - 保留独立的 **「自动适配背景」** 与手动/自定义取色功能，自由切换原彩或统一纯白视觉风格。

- **🖼️ 高清静态壁纸 & 4K 动态视频壁纸**
  - 内置精选静态壁纸、Bing 每日 4K 壁纸与官方 4K 动态视频壁纸库；
  - 支持导入本地图片或 **MP4 / WebM 动态视频壁纸**，扩展端支持将动态壁纸离线缓存至 `IndexedDB`，打开新标签页**零延迟秒开**。

- **⚙️ 5 分栏液态玻璃设置中心 & 多屏比例自适应**
  - 控制中心「设置」采用清晰的 5 分栏 Tab 布局（**常规 · 应用 · 外观 · 天气 · 数据**），查找与微调一目了然；
  - 深度适配 **21:9 超宽屏、16:9 / 16:10 桌面端、4:3 平板、横屏与竖屏移动端**，全比例布局干净不溢出。

- **🔍 多引擎实时搜索联想 & 精准全球天气**
  - 支持 Bing / Google / 百度 / DuckDuckGo / GitHub / 知乎 / B站 等一键切换，实时搜索联想与键盘快捷键（`⌘/Ctrl + K`）直达；
  - 支持 GPS 定位、全球城市中文搜索、12 小时逐小时趋势与未来 7 天天气预报。

- **☁️ 可选账号云同步 & 在线反馈直达**
  - 访客免登录即可完整使用（本地存储 + JSON 导入导出备份）；注册/登录邮箱账号后即可实现多端配置实时云同步；
  - 内置**用户反馈入口**（控制中心 & 桌面右键菜单），登录用户可随时提交 Bug 或功能建议并实时查看官方回复进度。

- **🔒 隐私优先、零广告、零劫持**
  - 扩展仅申请 `unlimitedStorage` 权限（用于本地缓存高清图片与动态视频壁纸），绝不读取你的浏览历史或书签。详见 [PRIVACY.md](PRIVACY.md)。

---

## 📸 界面一览

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/apps-layer.jpg" alt="全部应用与快捷管理" />
      <p align="center"><b>下层全部应用与 153+ 纯白矢量图标卡片</b></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/panel-settings.jpg" alt="5 分栏设置中心与 Mac 1:1 图标风格" />
      <p align="center"><b>5 分栏液态玻璃设置中心 &amp; Mac 1:1 图标风格</b></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/modal-icon-sync.jpg" alt="智能纯白镂空上色与主色调背景联动" />
      <p align="center"><b>一键获取 &amp; 同步图标颜色（纯白镂空 + 主色调联动）</b></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/panel-wallpaper.jpg" alt="壁纸库与液态玻璃调节" />
      <p align="center"><b>多源壁纸库 &amp; 4K 动态壁纸离线缓存</b></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/panel-weather.jpg" alt="实时天气与预报面板" />
      <p align="center"><b>全球城市天气与逐小时 / 7 日预报</b></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/home-desktop.jpg" alt="首页沉浸液态玻璃视效" />
      <p align="center"><b>首页液态玻璃自适应反差与光影 Dock</b></p>
    </td>
  </tr>
</table>

---

## ⚖️ 开源版 vs 官方托管云版（Open-Core）

本项目采用 **Open-Core + AGPL-3.0** 开源模式：前端全部源码、三端浏览器扩展及 153+ 套纯白矢量图标库完全开源透明；官方站点 [www.qingtab.com](https://www.qingtab.com) / [qingtab.com](https://qingtab.com) 提供免折腾的云端托管与基础设施服务，用于支持项目长期迭代与服务器带宽成本。

| 功能模块 | GitHub 开源版（本仓库） | 官方云版（[qingtab.com](https://qingtab.com)） |
| :--- | :---: | :---: |
| 液态玻璃双层桌面、Apple TV 5:3 / Mac 1:1 双风格图标与多屏适配 | ✅ 完整开源 | ✅ |
| 5 分栏设置中心、迷你搜索栏、天气显隐与智能 Dock 滚轮提示 | ✅ 完整开源 | ✅ |
| 153+ 纯白矢量图标库 + 本地图标上传 + 256px 智能纯白镂空引擎 | ✅ 完整开源 | ✅ 持续收录 |
| Chrome / Edge / Firefox 三端 MV3 浏览器扩展源码 | ✅ 完整开源 | ✅ 官网一键下载 |
| 本地图片 / 本地 4K MP4 视频壁纸导入与 IndexedDB 缓存 | ✅ 完整开源 | ✅ |
| 多引擎搜索、Bing 每日壁纸、本地配置持久化与 JSON 备份 | ✅ 完整开源 | ✅ |
| 邮箱验证码账号体系、跨设备云同步与在线用户反馈 | 🔌 可选接入官方或自建 API | ✅ 开箱即用 |
| 官方精选 4K 动态视频壁纸库（高速分发 + 扩展离线下载） | 🔌 扩展版可直连官方库 | ✅ 开箱即用 |
| 国内极速天气 / 网站标题与高分 Favicon 跨域代理 | 🔌 可选接入 | ✅ 开箱即用 |
| 独立运营管理后台（含官方图标纯白适配、壁纸管理、反馈与统计） | ❌ 闭源（仅官方托管） | ✅ |

> 💡 **提示**：如果你不想折腾部署，或希望直接体验跨设备云同步、精选 4K 动态壁纸与一键抓取代理，访问官网 **[https://www.qingtab.com](https://www.qingtab.com)** 或直接打开 **[https://qingtab.com](https://qingtab.com)** 即可零配置使用。

---

## 🚀 快速使用

### 方式一：直接在线体验（推荐）
- 官方网站与扩展下载：**[https://www.qingtab.com](https://www.qingtab.com)**
- 在线网页版直达：**[https://qingtab.com](https://qingtab.com)**（支持 PWA 安装到桌面）

### 方式二：安装浏览器扩展（Chrome / Edge / Firefox）

你既可以从官网 **[www.qingtab.com](https://www.qingtab.com)** 或本仓库右侧 **Releases** 直接下载打包好的扩展压缩包，也可以从源码一键自行构建：

```bash
git clone https://github.com/qinggongju/QingTab.git
cd QingTab
chmod +x scripts/build-extensions.sh
./scripts/build-extensions.sh
# 构建完成后生成 dist/qingtab-chrome.zip 与 dist/qingtab-firefox.zip
```

- **Chrome / Edge / Brave / Arc**：打开 `chrome://extensions/`（或 `edge://extensions/`）→ 开启右上角「开发者模式」→ 点击「加载已解压的扩展程序」→ 选择项目根目录（或解压后的 `qingtab-chrome` 文件夹）。
- **Firefox**：打开 `about:debugging#/runtime/this-firefox` → 点击「临时载入附加组件」→ 选择 `dist/qingtab-firefox.zip`（或将 `manifest.firefox.json` 重命名为 `manifest.json` 后载入）。

### 方式三：零成本静态部署

本项目前端**零构建依赖**，无需 `npm install` 或任何打包器，可直接部署到任意静态托管平台：

- **GitHub Pages**：Fork 本仓库 → `Settings` → `Pages` → 选择 `main` 分支根目录即可上线；
- **Vercel / Cloudflare Pages / Netlify**：导入仓库，Build Command 留空，输出目录填 `.` 即可；
- **本地预览**：
  ```bash
  python3 -m http.server 8080
  # 浏览器访问 http://localhost:8080
  ```

---

## 📁 项目结构

```text
.
├── index.html                  # 主页面结构与 Liquid Glass 样式系统
├── app.js                      # 核心交互、壁纸引擎、智能纯白镂空引擎、Dock、天气与本地存储
├── manifest.json               # Chrome / Edge Manifest V3 扩展清单
├── manifest.firefox.json       # Firefox Manifest V3 扩展清单
├── sw.js                       # PWA Service Worker 离线缓存
├── site.webmanifest            # Web App Manifest
├── assets/
│   ├── icons/                  # 153+ 个纯白单色品牌与分类矢量 SVG + 应用图标
│   └── wallpapers/             # 精选内置高清静态壁纸与缩略图
├── scripts/
│   └── build-extensions.sh     # 一键打包 Chrome/Edge 与 Firefox 扩展脚本
├── .github/workflows/
│   └── release-extensions.yml  # Tag 推送自动构建并发布双端扩展 Release
├── PRIVACY.md                  # 隐私政策说明
├── CONTRIBUTING.md             # 贡献指南（欢迎补充新网站 SVG 图标）
└── LICENSE                     # GNU AGPL-3.0 开源协议
```

---

## 🤝 参与贡献

非常欢迎提交 Issue 和 Pull Request！尤其欢迎为 `assets/icons/` 补充更多常用网站的纯白单色矢量图标，详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 📄 开源协议

本项目采用 **[GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE)** 协议开源：

- ✅ 你可以自由学习、个人使用、Fork 修改及静态自部署；
- ⚠️ 如果你对本项目进行了修改并将其部署为**公开网络服务**或打包分发，根据 AGPL-3.0 协议，你**必须同样以 AGPL-3.0 开源你的全部修改代码**并保留原作者版权声明；
- 💼 如需闭源商业定制或企业集成授权，欢迎通过 [www.qingtab.com](https://www.qingtab.com) 或 GitHub Issue 联系作者。

如果 QingTab 让你的浏览器变得更清爽好看，欢迎点一个 **Star ⭐** 支持一下！
