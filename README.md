# YES 算法学习笔记

面向 ACM/ICPC 竞赛的中文算法笔记站。从枚举、模拟和复杂度分析入门，逐步覆盖动态规划、图论、数据结构、数论、字符串和计算几何。

**[打开在线笔记](https://666s666.github.io/yes-algo-notes/)** · [浏览学习总纲](https://666s666.github.io/yes-algo-notes/pages/acm%E5%AD%A6%E4%B9%A0%E7%AC%94%E8%AE%B0.html)

## 如何使用

- 按首页的学习路线或专题浏览，按标题和正文搜索笔记。
- 阅读算法思路、复杂度和易错点。示例代码可以从页面直接复制。
- 使用页面间的交叉链接查找前置知识。界面支持深色模式。

## 本地浏览

下载或克隆仓库后，在浏览器打开 `index.html`。仓库提供从 Obsidian 笔记导出的静态页面，浏览时无需构建。

如需在本地 HTTP 环境预览，在仓库根目录运行以下命令，再访问 <http://localhost:8000/>。此方式需要 Python 3。

```bash
python -m http.server 8000 --bind 127.0.0.1
```

| 路径 | 内容 |
| --- | --- |
| [`index.html`](index.html) | 首页、学习路线和专题导航 |
| [`pages/`](pages/) | 各篇笔记的 HTML 页面 |
| [`assets/`](assets/) | 样式、站内交互脚本和搜索索引 |

站点由 GitHub Pages 从 `main` 分支根目录发布。
