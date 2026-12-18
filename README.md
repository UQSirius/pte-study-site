# PTE Study Hub

PTE Academic 学习网站（英文、公开、纯静态）：题型笔记、答题模板、计时练习、分数记录。

- 网址：http://203.101.231.227/pte/
- 源文件：`site/`（无构建步骤，直接改 HTML/CSS/JS）
- 发布：`./deploy.sh`，rsync 到 Nectar 的 `/var/www/pte/`
- 服务器：Caddy 在 `/etc/caddy/Caddyfile` 用 `handle_path /pte/*` 提供该目录；
  个人网站仍在同一 `:80` 块的 `/`（`/var/www/site`），两者互不覆盖。
- 分数记录只存在浏览者自己浏览器的 localStorage，服务器不保存任何数据。
- 网站只有 http，所以复制按钮用 `execCommand("copy")` 而不是 `navigator.clipboard`。
