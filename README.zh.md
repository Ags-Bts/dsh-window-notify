# Windows 任务通知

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

## 使用

安装并启用后不需要任何配置。正常给 DeepSeek 发消息，任务完成后就会收到一条静音通知；点击通知即可回到 DSH 窗口。

如果看不到通知，请检查：

- Windows **设置 → 系统 → 通知** 中是否允许 **DeepSeek Harness** 发送通知；
- 是否开启了**专注助手 / 勿扰模式**；
- 在 **Plugins / 插件** 页面确认 “Windows 任务通知” 处于启用状态。

## 系统要求

- Windows 10 或 Windows 11
- DeepSeek Harness Desktop（打包版）
- 不需要安装额外的 PowerShell 模块或第三方依赖

## 工作原理

插件监听 DSH 持久化的 `session/event` 事件，仅对顶层会话的 `turn/end` 且 `reason.kind === "completed"` 做出反应；通过系统自带的 Windows PowerShell 调用 WinRT `ToastNotificationManager` 弹出通知。点击通知时调用 DSH 注册的 `dsh://open` 协议，恢复并聚焦主窗口。

## License

[MIT](LICENSE)
