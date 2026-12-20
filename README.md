<div align="center">

<img src="assets/icons/favicon.svg" width="84" height="84" alt="QingTab Logo" />

# QingTab · 轻标签页

**QingTab-液态玻璃+Apple tv风格的网站标签页，简洁美观，把页面空间还给壁纸～**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Extension-Manifest_V3-34c759.svg)](manifest.json)
[![Browsers](https://img.shields.io/badge/Browser-Chrome_%7C_Edge_%7C_Firefox-0a84ff.svg)](#快速使用)
[![Icons](https://img.shields.io/badge/Vector_Icons-153_SVGs-bf5af2.svg)](assets/icons)
[![Live Demo](https://img.shields.io/badge/Official_Cloud-qingtab.com-ff9f0a.svg)](https://qingtab.com)

[🌐 立即体验官方云版 (qingtab.com)](https://qingtab.com) · [🧩 安装浏览器扩展](#方式二安装浏览器扩展chrome--edge--firefox) · [🚀 静态自部署](#方式三零成本静态部署) · [🔒 隐私声明](PRIVACY.md)

<br />

<img src="docs/screenshots/home-desktop.jpg" width="100%" alt="QingTab 轻标签页主界面" />

</div>

---

## ✨ 为什么做 QingTab？

市面上大多数新标签页越来越臃肿——广告弹窗、返利劫持、强制登录、几百个用不上的花哨卡片。  
**QingTab（轻标签页）** 反其道而行之：采用零框架、零构建依赖的纯原生前端实现，参考 **macOS / Apple TV Liquid Glass（液态玻璃）** 视觉语言，把新标签页还给「壁纸、搜索与常用网站」。

### 核心特性

- **🫧 Liquid Glass 液态玻璃 + 自动明暗反差**：实时采样壁纸局部亮度，遇到纯白或浅色壁纸时自动切换首页顶部区域为高对比深色字体；支持自定义玻璃透明度、深浅色温、背景模糊与暗角遮罩。
- **🎬 Apple TV 级沉浸 Dock & 下层全部应用**：
  - 鼠标悬停带 3D 光影跟随与景深缩放；
  - 首页 Dock 不限添加数量，超出视口自动转为**鼠标滚轮横向丝滑滑动**并智能轮播提示；
  - 向下滚动或点击「全部应用」平滑切换至完整应用网格，支持拖拽排序与右键快捷管理。
- **🎨 153+ 知名网站纯白矢量图标库 + 智能抓取**：
  - 内置 **153 个**海内外高频网站纯白单色 SVG 图标（涵盖 AI、开发、云服务、效率办公、设计、影音、社交、购物、游戏与通用分类）；
  - 添加新网站时支持一键自动匹配品牌图标与配色，或从 Favicon 智能提取协调渐变底色，也可自定义双色渐变与 Emoji。
- **🖼️ 高清静态壁纸 & 本地 4K 动态视频壁纸**：
  - 内置精选静态壁纸 + Bing 每日 4K 壁纸；
  - 支持直接导入本地图片或 **MP4 / WebM 动态视频壁纸**，通过 `IndexedDB` 无损缓存实现打开新标签页**零延迟秒开**。
- **🔍 多引擎搜索与实时联想**：支持 Bing / Google / 百度 / DuckDuckGo / GitHub / 知乎 / B站 等一键切换，键盘快捷键直达。
- **🌤️ 精准天气定位与 7 日预报**：支持 GPS 定位 / 全球城市搜索 / 12 小时逐小时趋势与未来 7 天天气详情。
- **🖱️ 网页专属右键菜单 & 快捷键**：支持快速换壁纸、添加网站、沉浸隐藏界面、全屏切换等。
- **🔒 隐私优先、零广告、零劫持**：扩展仅申请 `unlimitedStorage`（用于本地缓存高清图片与视频壁纸），绝不读取你的浏览历史或书签。详见 [PRIVACY.md](PRIVACY.md)。

---

## 📸 界面一览

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/apps-layer.jpg" alt="全部应用与快捷管理" />
      <p align="center"><b>下层全部应用与 153+ 矢量图标卡片</b></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/panel-wallpaper.jpg" alt="壁纸库与液态玻璃调节" />
      <p align="center"><b>多源壁纸库 & 本地 4K 动态壁纸缓存</b></p>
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

本项目采用 **Open-Core + AGPL-3.0** 开源模式：前端全部源码、三端浏览器扩展及 153 套纯白矢量图标库完全开源透明；官方站点 [qingtab.com](https://qingtab.com) 提供免折腾的云端托管与增值基础设施服务，用于支持项目长期迭代与服务器带宽成本。

| 功能模块 | GitHub 开源版（本仓库） | 官方云版（[qingtab.com](https://qingtab.com)） |
| :--- | :---: | :---: |
| 完整液态玻璃 UI、光影 Dock 与全部前端交互 | ✅ 完整开源 | ✅ |
| Chrome / Edge / Firefox 三端 MV3 浏览器扩展源码 | ✅ 完整开源 | ✅ 一键下载 |
| 153+ 知名网站纯白矢量图标库 (`assets/icons/`) | ✅ 完整开源 | ✅ 持续收录 |
| 本地图片 / 本地 4K MP4 视频壁纸导入与 IndexedDB 缓存 | ✅ 完整开源 | ✅ |
| 多引擎搜索、Bing 每日壁纸、本地配置持久化 | ✅ 完整开源 | ✅ |
| 账号体系（邮箱验证码登录）与跨设备实时云同步 | 🔌 可选接入官方或自建 API | ✅ 开箱即用 |
| 官方精选 4K 动态视频壁纸库（高速分发 + 扩展离线下载） | 🔌 扩展版可直连官方库 | ✅ 开箱即用 |
| 免配置国内极速天气 / Favicon / 网站信息抓取代理 | 🔌 可选接入 | ✅ 开箱即用 |
| 服务端后台管理系统与运营统计 | ❌ 闭源（仅官方托管） | ✅ |

> 💡 **提示**：如果你不想折腾部署，或需要跨设备云同步与精选 4K 动态壁纸库，直接访问 **[https://qingtab.com](https://qingtab.com)** 或安装官方打包好的浏览器扩展即可零配置使用。

---

## 🚀 快速使用

### 方式一：直接在线体验（推荐）
打开 **[https://qingtab.com](https://qingtab.com)** 即可免安装使用，支持 PWA 添加到桌面。

### 方式二：安装浏览器扩展（Chrome / Edge / Firefox）

你既可以从本仓库右侧 **Releases** 下载自动构建好的压缩包，也可以从源码一键自行构建：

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

本项目前端**零构建依赖**，无需 `npm install` 或 `webpack`，可直接部署到任意静态托管平台：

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
├── app.js                      # 核心交互、壁纸引擎、光影 Dock、天气、搜索与本地存储
├── manifest.json               # Chrome / Edge Manifest V3 扩展清单
├── manifest.firefox.json       # Firefox Manifest V3 扩展清单
├── sw.js                       # PWA Service Worker 离线缓存
├── site.webmanifest            # Web App Manifest
├── assets/
│   ├── icons/                  # 153 个纯白单色品牌与分类矢量 SVG + 应用图标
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
- 💼 如需闭源商业定制或企业集成授权，欢迎通过 [qingtab.com](https://qingtab.com) 或 GitHub Issue 联系作者。

如果 QingTab 让你的浏览器变得更清爽好看，欢迎点一个 **Star ⭐** 支持一下！
