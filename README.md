# Windows 任务通知（Windows task notifications）

给 DeepSeek Harness 用的轻量插件：**DeepSeek 每完成一次任务，就弹一条 Windows 系统通知**，方便你在窗口最小化或被其他窗口挡住时知道任务已经完成。

- 通知**只显示会话名称**，不显示多余文案
- 通知**默认静音**，不会打扰你
- **点击通知**会直接切回 DeepSeek Harness 窗口
- 子代理会话会被忽略，避免委派任务反复打扰
- 失败、取消、阻塞或截断的回合不会通知
- 不额外调用模型，不写入会话记录，不向任何服务器发送数据

> 仓库地址：<https://github.com/Ags-Bts/dsh-window-notify>

> 已在 DeepSeek Harness Desktop `0.2.2-rc.5`（Windows 11）上验证。

## 安装

### 方式一：从本仓库安装（推荐）

1. 在本仓库页面点击 **Code → HTTPS**，复制仓库地址；
2. 打开 DSH，进入 **Plugins / 插件** 页面；
3. 点击 **Add plugin / 添加插件**，粘贴仓库地址；
4. 点击 **Install / 安装**，保持插件启用。

### 方式二：下载 ZIP

1. 在本仓库页面点击 **Code → Download ZIP**；
2. 解压下载的文件；
3. 打开 DSH → **Plugins / 插件** → **Add plugin / 添加插件**；
4. 选择解压后的文件夹（里面应能看到 `package.json`），点击 **Install / 安装**。

### 方式三：本地目录

克隆本仓库后，在 DSH 的 **Add plugin** 中选择克隆下来的目录即可。

## 使用

安装并启用后不需要任何配置。正常给 DeepSeek 发消息，任务完成后就会收到一条静音通知；点击通知即可回到 DSH 窗口。

如果看不到通知，请检查：

- Windows **设置 → 系统 → 通知** 中是否允许 **DeepSeek Harness** 发送通知；
- 是否开启了**专注助手 / 勿扰模式**；
- 在 **Plugins / 插件** 页面确认 “Windows 任务通知” 处于启用状态。

## 系统要求

- Windows 10 或 Windows 11
- DeepSeek Harness Desktop（打包版）
- 不需要安装额外的 PowerShell 模块或第三方依赖；通知使用系统自带的 Windows Runtime 通知器

## 工作原理

插件是一个 Host-only bundle：

- 监听 DSH 持久化的 `session/event` 事件；
- 仅对顶层会话的 `turn/end` 且 `reason.kind === "completed"` 做出反应；
- 通过系统自带的 Windows PowerShell 调用 WinRT `ToastNotificationManager` 弹出通知；
- 点击通知时调用 DSH 注册的 `dsh://open` 协议，恢复并聚焦主窗口。

## 开发与打包

```bash
# 语法检查
node --check index.js

# 打包成可分享的 npm tarball
pnpm pack
```

插件没有构建步骤，也没有运行时依赖。

## License

[MIT](LICENSE)

---

# Windows task notifications

A tiny plugin for DeepSeek Harness: **show a Windows toast whenever DeepSeek
finishes a task**, so you notice completion while the app is minimized or
behind another window.

- Shows **only the session title** in the toast
- **Silent** by default
- **Click the toast** to bring the DeepSeek Harness window back to the front
- Subagent sessions are ignored
- Failed, cancelled, blocked, and truncated turns do not notify
- No extra model request, no session writes, no data sent anywhere

> Repository: <https://github.com/Ags-Bts/dsh-window-notify>

> Tested with DeepSeek Harness Desktop `0.2.2-rc.5` on Windows 11.

## Install

1. On this repository page, click **Code → HTTPS** and copy the repository URL.
2. Open DSH and go to **Plugins**.
3. Click **Add plugin**, paste the repository URL, and click **Install**.
4. Keep the plugin enabled.

Alternatively, download the repository ZIP, extract it, and select the
extracted folder in **Add plugin**. You can also clone the repository and
select the cloned directory.

## Usage

No configuration is needed. Send a normal message to DeepSeek; when the turn
completes you get a silent toast. Click it to return to the DSH window.

If you do not see notifications, check Windows **Settings → System →
Notifications** for **DeepSeek Harness**, and make sure Focus Assist /
Do Not Disturb is off.

## Requirements

- Windows 10 or Windows 11
- DeepSeek Harness Desktop (packaged build)
- No extra PowerShell modules or third-party dependencies

## How it works

The plugin is a Host-only bundle. It listens for the durable `session/event`
feed, reacts only to a top-level session's `turn/end` with
`reason.kind === "completed"`, and shows a WinRT toast through the built-in
Windows PowerShell. Clicking the toast opens DSH's registered `dsh://open`
protocol, which restores and focuses the main window.

## License

[MIT](LICENSE)
