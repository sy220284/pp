# 桌面工作台

Electron 承载本机项目，React 与 TypeScript 管理项目、素材与账号。Vite 打包复用 Web 端的案例、编辑器、原型、画布和视频播放器。只有桌面版使用 Codex。静态服务及单文件版不包含任何模型转发接口。

## 启动和打包

安装 Node.js 24，在仓库运行 `npm ci`，然后 `npm run desktop`。运行 `npm run desktop:pack` 构建当前系统与处理器的应用目录。Windows、Linux 和 macOS 要在各自系统构建，复制时保留整个目录和可执行权限。打包采用 Electron Packager，资源不封入 asar，确保原生程序可以独立启动。包体包括 Codex 官方平台资源，首次安装依赖需要网络。未做平台签名和商店分发。

## 工作区

左侧创建项目，切换时重新加载对应草稿、收藏与版本。素材导入后复制到该项目目录，点文件名可在识别窗口分析。数据放在 Electron userData 下的 projects 目录，项目和创作状态用 SQLite 保存，原件副本用随机文件名隔离。JSON 备份只含当前项目状态。要完整迁移，请关闭程序后复制整个 projects 文件夹。不要分享账户文件。

## Codex 边界

应用随包带有 @openai/codex 对应平台的 App Server，通过标准输入输出通信，使用应用独立的 CODEX_HOME。首次在侧栏登录，浏览器完成后可检查连接。授权与费用由所用账户决定。用户点击发送前可预览输入。仅发送当前方案、显式选择的图像或视频取样摘要。工作目录独立，临时会话，只读沙箱，拒绝工具审批。收取文本增量，用户决定是否采用。关闭生成对话框或点击停止会中断任务。登录、生成超时为 180 秒。应用没有第二引擎或通用 API 回退。

程序化视频、图像调整、交互原型等继续使用本机演示器。Codex 提供作品拆解、文本、脚本与制作说明。尚未开放自动执行外部脚本、任意文件读写、三维生成和系统级工具。

## 测试

`npm test` 包括 SQLite 隔离、协议模拟和数据测试。安装对应 Chromium 后运行 `npm run test:ui`。在有桌面的环境执行 `npm run test:desktop`。桌面测试使用隔离临时账户和项目，检查真实 Codex 握手、文件导入与项目切换，不发送生成请求。

## 获取构建包

在 [GitHub Actions](https://github.com/sy220284/pp/actions/workflows/desktop.yml) 选择成功的运行，登录 GitHub 后从 Artifacts 下载对应系统的压缩包。Windows 解压后打开 FindMind.exe。Linux 和 macOS 解开外层 ZIP 后再解压内部 tar.gz，分别打开 FindMind 和 FindMind.app。系统架构以包内目录为准。构建产物有保存期限，未签名，暂无商店版安装器。三个系统分别执行测试和打包，Linux 额外运行桌面及浏览器交互回归。
