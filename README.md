# PTE Study Hub

PTE Academic 学习网站（英文、公开、纯静态）：原创题库（每题型 10 题，带答案和解析）、
按题型练习、完整模考、题型笔记、答题模板、计时工具和分数记录。

- 网址：https://uqsirius.github.io/pte-study-site/
- 源文件：`docs/`（无构建步骤，直接改 HTML/CSS/JS/JSON）
- 发布：推送到 GitHub `main` 后，GitHub Pages 从 `main` 分支的 `/docs` 自动发布，约 1 分钟生效。

## 结构

- `docs/data/<题型>.json`：题目。格式见 `DATA_FORMAT.md`；所有题目都是原创，不放 Pearson
  或商业题库的内容。加题只需往对应文件追加条目。
- `docs/js/engine.js`：题型定义、计时、浏览器朗读、录音、评分和解析展示。
- `docs/practice.html`：按题型练习，每题提交后显示得分和解析，进度存在浏览器 localStorage。
- `docs/mock.html`：完整模考，按真实顺序和计时，阅读、听力按分部计时，结束后统一出报告。

## 说明

- 听力和口语题的音频由浏览器自带语音朗读，音色随设备不同。
- 口语录音只保存在当前页面，不上传；口语和写作不自动打分，给出录音回放、格式检查和范文。
- 阅读、听力按真考规则自动判分（多选题和 HIW 有倒扣）。
- 网站不估算 10–90 分，因为那需要 Pearson 的评分模型。
