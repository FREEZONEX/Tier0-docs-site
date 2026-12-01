# 按需 PDF：开发侧交付与运维验证

日期：2026-12-01。对应运维交接《2026-12-01-文档站按需PDF开发交接.md》。此文件记录仓库实现和本机受限容器实测；生产资源数据仍须在实际 K8s Pod 中复核。

## 构建与运行

仓库根目录现有双目标 `Dockerfile`：

```bash
docker build --target static -t tier0-docs-static:verify .
docker build --target pdf -t tier0-docs-pdf:verify .
docker run --rm -p 4321:4321 --read-only --tmpfs /tmp:rw,size=2g --shm-size=256m tier0-docs-pdf:verify
```

两目标复用同一构建阶段的 `dist/`。PDF 目标基于与项目版本一致的官方 Playwright `v1.61.1-noble` 镜像，包含运行脚本、`src/lib`、PDF 封面素材和离线裁剪后的生产依赖；浏览器与系统依赖由官方镜像提供。以 uid 1000 运行，临时文件写入 `/tmp`。构建默认 `SITE_URL=https://tier0.app`、`BASE_PATH=/docs`。静态镜像需继续通过官网代理剥除 `/docs` 前缀；PDF 服务自行识别 `/docs`。

## HTTP 契约

| 路径 | 行为 |
| --- | --- |
| `GET /healthz`、`HEAD /healthz` | 200、`text/plain`、`no-store`；仅检查 Node 进程可响应，不启动 Chromium |
| `GET /docs/…` | 从镜像的 `dist/…` 提供 PDF 渲染所需页面与资源 |
| `GET /api/manual.pdf?locale=<值>&edition=<值>&title=<值>` | 200、`application/pdf`、`attachment`、`no-store`；`title` 必填，长度不超过 120 字符 |
| 无效参数 | 400 |
| 同实例已有生成任务 | 429，`Retry-After: 15`；不排队 |
| 生成超时或失败 | 500；默认超时 240 秒，可通过 `PDF_TIMEOUT_MS` 调整 |

`locale` 支持 `en`、`zh-cn`、`ja`、`es`、`ko`；`edition` 支持 `edge`、`cloud`、`enterprise`。客户端断开会终止导出子进程并清理临时文件。429 锁是**单个 Node 进程内**的；滚动发布期间或扩容后不能视为跨副本全局限流。

## 本地验证

- `npm run build` 通过：187 个页面；Docker `static` 和 `pdf` 两个 target 均构建成功。
- 本机运行 `npm run serve` 后，`GET /healthz`、`HEAD /healthz`、`/docs/`、`/docs/pdf/edge/` 均为 200；`POST /healthz` 为 405。
- 缺少 `title` 的 PDF 请求返回 400；并发请求返回 429、`Retry-After: 15`；英文 Edge 请求返回 200，文件头为 `%PDF-`，大小 2,312,476 字节。
- 中文 Enterprise 请求在客户端取消后，健康检查仍返回 200。
- 在 `--network none --read-only --tmpfs /tmp:size=2g --shm-size=256m --memory=2g --cpus=1` 容器中，以 uid 1000 成功生成中文 Enterprise 手册：378 页、8,378,692 字节、约 55.4 秒；封面、正文表格和 Mermaid 拓扑已抽样渲染检查。
- 同一无外网容器中，`en`、`ja`、`es`、`ko` 的 Edge 手册均返回 200 和有效 PDF 文件头。五语言下载链路已覆盖。
- 中文 Enterprise 生成期间，cgroup `memory.peak` 为 1,996,271,616 字节（约 1.86 GiB），`cpu.stat usage_usec` 约 54,890,372；采样 CPU 接近 1 核。完成后 `/tmp` 约 9 MiB（含保留作检查的 PDF）；**生成期间的 `/tmp` 峰值未可靠采到**。

原交接的 2 GiB 内存限额距本次峰值仅约 145 MiB，容错余量过小。建议 PDF Deployment 先采用至少 **3 GiB memory limit、1 GiB request**，再按生产实例指标调整；1 CPU 下单次中文 Enterprise 约 55 秒。已将标准部署拓扑图改为 Mermaid，消除了本次发现的 OSS 远程图片依赖。生产 K8s 的资源值、路由和滚动发布行为仍需运维核验。

## 运维首次发布前的容器验收

1. 将 PDF Deployment 的内存设定与本次峰值对齐，优先把 limit 提至至少 3 GiB、request 提至 1 GiB；在真实 K8s Pod 中复测，尤其记录 `/tmp` 峰值与 OOM/重启事件。只读根、uid 1000 和无外网本机容器测试已通过。
2. 在生产 NetworkPolicy 下复核五语言 PDF 的封面、字形、Mermaid 图、图片和完整章节；无外网容器生成五语言 PDF 已通过，但抽样视觉检查仅覆盖中文 Enterprise。
3. 按真实 Pod 数据校准 CPU、内存、临时盘和并发容量；现有 `250m/512Mi` requests、`1 CPU/2Gi` limits 不宜原样视作已验证容量。
4. 将探针改为 `GET /healthz`；官网及国内 `/api/manual.pdf` 均路由到 PDF 服务，`/docs/…` 静态路由不受影响。测试 400、429、500、断开连接和 300 秒代理超时。
5. 两个镜像用相同 tag 发布；滚动发布时注意可能短暂双实例，429 不跨实例。保存各自上一镜像 digest 以便独立回滚。
