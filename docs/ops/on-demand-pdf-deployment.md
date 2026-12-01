# Tier0 文档站按需 PDF 部署说明

适用代码：`Tier0-docs-site` 的 `main` 分支。目标：用户在文档站点击“导出 PDF”后，服务端按当前已部署的文档内容、所选语言和版本生成文件并直接下载。构建不再预生成手册 PDF。

## 1. 部署前确认

- 运行环境为 Node.js 22.12+、npm 9.6.5+，可执行 Playwright Chromium。Linux 容器还需 Chromium 的系统依赖及可写的系统临时目录。
- 文档站的构建配置默认 `SITE_URL=https://tier0.app`、`BASE_PATH=/docs`。如果实际域名或路径不同，在构建时设置这两个环境变量；服务进程的 `BASE_PATH` 要与构建时一致。
- PDF 生成会启动 Chromium，并对全部章节排版。请给服务留足 CPU、内存及临时磁盘空间；当前接口一次只处理一个生成请求，并发请求返回 HTTP 429。不要对该接口启用短超时、响应缓存或静态文件回退。
- 如果现有部署只把 `dist/` 放在 Nginx/CDN 上，必须额外运行本仓库的 Node 服务，并把 `/api/manual.pdf` 代理到它。仅发布静态文件无法使用导出按钮。

## 2. 安装、构建和启动

在服务器或镜像构建阶段，从已发布提交执行：

```bash
npm ci
npx playwright install chromium
npm run build
```

Linux 环境如果缺少 Chromium 系统库，按基础镜像选择安装方式；Debian/Ubuntu 镜像可在构建阶段使用 `npx playwright install --with-deps chromium`。生产运行时执行：

```bash
HOST=127.0.0.1 PORT=4321 BASE_PATH=/docs npm run serve
```

容器内供其他容器或网关访问时将 `HOST` 设为 `0.0.0.0`。服务会读取同一版本的 `dist/`，提供静态页面和 `GET /api/manual.pdf`。建议由现有进程管理器或容器编排负责重启和日志采集。每次更新文档后重新构建并发布同一版本的代码与 `dist/`；不需要执行 `npm run pdf`，也不需要上传 `public/downloads` 中的旧 PDF。

## 3. 网关路由

浏览器请求的 API 路径是**域名根路径** `/api/manual.pdf`，不是 `/docs/api/manual.pdf`。请把它转发到 Node 服务的 `/api/manual.pdf`，并保持 query string。即使 `/docs/` 页面由现有静态服务提供，也必须单独配置这条路由。以 Nginx 为例：

```nginx
location = /api/manual.pdf {
    proxy_pass http://127.0.0.1:4321/api/manual.pdf;
    proxy_http_version 1.1;
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
    proxy_buffering off;
}
```

如果让 Node 服务同时提供页面，可把 `/docs/` 及其资源路由也转发过去。它能识别 `/docs` 前缀并映射到 `dist/`。保留现有域名切换方案中关于 canonical、资源 URL 和旧域名重定向的规则；详见 `docs/ops/2026-12-01-docs-domain-cutover-handoff.md`。若另有 CDN，确保 `/api/manual.pdf` 不被缓存。

## 4. 上线验收

1. 打开 `https://tier0.app/docs/zh-cn/`，确认页面、CSS/JS 和“导出 PDF”按钮正常。
2. 在弹窗选择“简体中文 / 企业版 / Tier0 用户手册”，点击“下载 PDF”。浏览器应直接得到 `.pdf` 文件，响应为 HTTP 200、`Content-Type: application/pdf`、`Content-Disposition: attachment`。
3. 检查下载文件能打开，标题和中文正文正常；企业版 MCP 地址应为 `https://enterprise_address/mcp`，不应出现 Cloud 的 `https://dev.mcp.tier0.cn/mcp`，Cloud 专属的“访问控制”章节不应进入企业版手册。
4. 再选择 Cloud 与 Edge 各下载一次，确认语言和版本与弹窗选择一致。Edge 不应包含 Cloud/Enterprise OpenAPI 附录。
5. 可直接检查接口：

```bash
curl -fL --get 'https://tier0.app/api/manual.pdf' \
  --data-urlencode 'locale=zh-cn' \
  --data-urlencode 'edition=enterprise' \
  --data-urlencode 'title=Tier0 用户手册' \
  -o /tmp/tier0-manual-check.pdf
file /tmp/tier0-manual-check.pdf
```

接口参数：`locale` 为 `en`、`zh-cn`、`ja`、`es`、`ko`；`edition` 为 `edge`、`cloud`、`enterprise`；`title` 必填且最长 120 字符。无效参数返回 400，生成中重复请求返回 429，生成失败返回 500。失败时查看 Node 服务日志及 Chromium 安装状态。生成中的 PDF 使用系统临时目录，下载结束后删除，不会积累成静态 PDF。

## 5. 回滚

如果 PDF 接口异常，回滚到上一个可用的**代码与 `dist/` 成对版本**，同步恢复对应的网关配置。不要只回滚静态页面：新页面的下载按钮依赖 `/api/manual.pdf`。保留生成接口的访问日志和服务错误日志，便于定位 Chromium 启动、超时或资源不足的问题。
