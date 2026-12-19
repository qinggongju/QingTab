# 参与贡献 · Contributing to QingTab

非常欢迎你为 **QingTab · 轻标签页** 提交 Issue 和 Pull Request！

## 1. 为矢量图标库补充新网站图标（最欢迎！）
QingTab 内置了一套风格统一的 **纯白单色 SVG 图标库**（位于 `assets/icons/`），提交新图标只需两步：

1. 在 `assets/icons/<slug>.svg` 新增纯白单色 SVG 文件：
   - 统一使用 `viewBox="0 0 24 24"`；
   - 统一使用 `fill="#ffffff"`（不要包含背景底色块或渐变，底色由卡片渐变控制）；
   - 文件名使用小写英文字母、数字或连字符（如 `notion.svg`、`cat-ai.svg`）。
2. 在 `app.js` 的 `ICON_LIBRARY`（以及可选的 `SITE_LIBRARY`）中添加对应的条目与品牌渐变色。

## 2. 本地调试与构建扩展
无需任何构建工具或 `npm install`，直接用任意静态服务器打开项目根目录即可预览：

```bash
python3 -m http.server 8080
# 访问 http://localhost:8080
```

打包 Chrome / Edge 与 Firefox 扩展包：

```bash
./scripts/build-extensions.sh
# 产物输出在 dist/qingtab-chrome.zip 与 dist/qingtab-firefox.zip
```

## 3. 代码规范
- 保持**零前端构建依赖**的纯原生 HTML / CSS / JavaScript 架构；
- 提交前请确保 `node --check app.js` 无语法错误，并测试 Chrome / Firefox 扩展加载无报错；
- 所有贡献均默认遵循本仓库的 **AGPL-3.0** 协议。
