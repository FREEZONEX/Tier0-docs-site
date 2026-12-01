# 文档站域名切换：运维 AI 执行交接

日期：2026-12-01。目标主地址：`https://tier0.app/docs/`。本文件基于文档站当前源码与本地构建产物，供运维侧实施网关和旧域名变更。发布前仍须以待发布镜像实际内容复核。

## 已完成的站点侧改动

- Astro 构建默认 `SITE_URL=https://tier0.app`、`BASE_PATH=/docs`；canonical、hreflang、sitemap、llms 链接以此生成。
- 五语言首页的提示词、站内链接，robots sitemap、PDF 外链和相关组件链接已改。
- 构建产物的文件布局仍是 `dist/index.html`、`dist/_astro/…`、`dist/zh-cn/index.html`，**不是** `dist/docs/…`。浏览器看到的 URL 则以 `/docs/` 开头。

## 必须修正原交接方案的一点

**保留 `tier0.app` 入口的 `/docs` 剥前缀反代。** 例如浏览器请求 `/docs/_astro/x.js`，上游文档服务应收到 `/_astro/x.js`；浏览器请求 `/docs/zh-cn/`，上游应收到 `/zh-cn/`。如果直接改为透传，当前镜像中的静态服务器会对 `/docs/…` 返回 404。

新产物已自行生成带 `/docs` 的链接，因此需要**移除原本给 HTML/CSS 加 `/docs` 的 `sub_filter`**，防止二次改写为 `/docs/docs/…`。请先检查实际代理配置，确认是否还有其他 URL 重写规则。国内 `tier0.cn/docs` 如继续反代，也应保留剥前缀并取消同类 `sub_filter`。

## 切换步骤

1. 从待发布镜像抽查首页 HTML，确认 canonical 为 `https://tier0.app/docs/`、静态资源为 `/docs/_astro/…`；抽查 sitemap、robots 和 llms 文件。确认镜像不再有旧域名引用。
2. 在预发布或隔离路由上，以**保留剥前缀、去掉 sub_filter**的代理配置联调同一镜像。检查 `/docs/`、`/docs/zh-cn/`、`/docs/ja/`、`/docs/es/`、`/docs/ko/`、`/docs/reference/api-reference/`、`/docs/llms.txt`、`/docs/sitemap-index.xml`、`/docs/robots.txt` 及页面实际引用的 CSS/JS/图片均 200。
3. 在同一切换窗口发布新镜像与代理规则。单独先发布新镜像而保留旧 `sub_filter`，可能把资源 URL 改成双重 `/docs`；单独先关闭 `sub_filter` 而保留旧镜像，也可能使旧资源 URL 失效。切换窗口内要准备快速回滚。
4. 验证主入口后，把 `docs.tier0.app/<path>` 做 301 到 `https://tier0.app/docs/<path>`，保留 query string；测试旧深链与语言路径。国内入口保反代或改 301 尚待产品决定，未决定前维持可用。
5. 观察 1–2 周后再考虑清理旧域名的 DNS、HTTPRoute host、证书和拨测项。机器人 `DOCS_SITE_BASE_URL` 与 CORS 白名单需要另行联调。

## 生产验收

```bash
curl -fsS https://tier0.app/docs/ | grep -o 'rel="canonical"[^>]*\|href="/docs/_astro/[^"]*'
curl -fsS https://tier0.app/docs/zh-cn/ | grep -o 'rel="canonical"[^>]*'
curl -fsS https://tier0.app/docs/robots.txt
curl -fsS https://tier0.app/docs/sitemap-index.xml | head
curl -fsS https://tier0.app/docs/llms.txt | head
curl -sSI https://docs.tier0.app/zh-cn/ | grep -iE 'HTTP/|location:'
```

期望：首页 canonical 为 `https://tier0.app/docs/`；资源实际请求 200 且类型正确；robots、sitemap、llms 的绝对地址均为 `https://tier0.app/docs/…`；旧深链 301 到对应新路径。还要用浏览器 Network 检查跨语言导航、API 参考页及 PDF 下载。

## 回滚

如资源或页面出现 404，回滚**镜像和代理重写规则这一对配置**，恢复旧镜像与旧 `sub_filter`；旧域名 301 单独回滚。保留切换前的镜像 digest、代理 ConfigMap 和路由配置。回滚后再次检查主入口首页、语言页和静态资源。

## 独立待办

- `docsbot.tier0.app/chat` 据运维 2026-12-01 交接实测为 404。先由机器人服务负责人确认路由与服务，再加 `https://tier0.app`、`https://tier0.cn` 的 CORS 允许源并做 OPTIONS/POST 联调。文档站的 `data-prod-api-url` 目前仍指该端点。
- `tier0.cn/docs` 最终保留反代还是转跳主域，需产品确认。
- 站点源码已让 GA4 在 `tier0.cn` 不加载；Cloudflare Insights 若由边缘注入，请在边缘配置按 host 处理。
