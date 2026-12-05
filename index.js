/**
 * Windows task notifications for DeepSeek Harness.
 *
 * The Host plugin listens for the durable `turn/end` event. When a top-level
 * session finishes a turn cleanly, it shows one Windows toast so the user
 * notices completion while the app is in the background. It makes no model
 * requests and writes no session events.
 */

import { spawn } from 'node:child_process'

/** AUMID registered by the DeepSeek Harness Desktop Start-menu shortcut. */
const DESKTOP_APP_ID = 'com.deepseek.dsh'

/** PowerShell's own AUMID, used when DSH runs outside the packaged Desktop app. */
const POWERSHELL_APP_ID = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe'

/**
 * Escape one value for a Toast XML text node.
 * @param {string} value - raw display text.
 * @returns {string} XML-safe text.
 */
function xmlText(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  })[character])
}

/**
 * Show one Windows toast through Windows PowerShell and the built-in WinRT notifier.
 * Fire-and-forget: a missing or blocked notification never affects the turn.
 * @param {string} text - the only toast line, normally the session title.
 * @param {{ warn: (message: string) => void } | undefined} logger - owning context logger.
 * @returns {void}
 */
function showToast(text, logger) {
  const chinese = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('zh')
  const line = text.trim() || (chinese ? '任务已完成' : 'Task completed')
  const xml = '<toast activationType="protocol" launch="dsh://open"><visual><binding template="ToastGeneric">'
    + `<text>${xmlText(line)}</text></binding></visual><audio silent="true"/></toast>`
  const script = [
    "$ErrorActionPreference = 'Stop'",
    '[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null',
    '[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null',
    '$doc = New-Object Windows.Data.Xml.Dom.XmlDocument',
    '$doc.LoadXml($env:DSH_TOAST_XML)',
    '$toast = New-Object Windows.UI.Notifications.ToastNotification $doc',
    'try { [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($env:DSH_TOAST_APPID).Show($toast) }',
    'catch { [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($env:DSH_TOAST_FALLBACK_APPID).Show($toast) }',
  ].join('\n')
  const encoded = Buffer.from(script, 'utf16le').toString('base64')
  const executable = `${process.env.SystemRoot ?? 'C:\\Windows'}\\System32\\WindowsPowerShell\\v1.0\\powershell.exe`
  try {
    const child = spawn(executable, [
      '-NoProfile',
      '-NonInteractive',
      '-WindowStyle',
      'Hidden',
      '-EncodedCommand',
      encoded,
    ], {
      env: {
        ...process.env,
        DSH_TOAST_XML: xml,
        DSH_TOAST_APPID: DESKTOP_APP_ID,
        DSH_TOAST_FALLBACK_APPID: POWERSHELL_APP_ID,
      },
      stdio: 'ignore',
      windowsHide: true,
    })
    child.on('error', (error) => {
      logger?.warn(`windows-task-notify: could not start PowerShell: ${String(error)}`)
    })
    child.unref()
  } catch (error) {
    logger?.warn(`windows-task-notify: notification failed: ${String(error)}`)
  }
}

/**
 * Last path component of the session's working directory, as a fallback task name.
 * @param {import('@deepseek-ai/dsh-session').Session} session - completed session.
 * @returns {string} folder name, or an empty string.
 */
function folderName(session) {
  const cwd = session.header.cwd
  if (typeof cwd !== 'string') return ''
  const parts = cwd.split(/[\\/]/).filter(Boolean)
  return parts.at(-1) ?? ''
}

/**
 * Apply the plugin to the Host.
 * @param {import('@deepseek-ai/cordis').Context} root - plugin context.
 * @returns {void}
 */
export function apply(root) {
  if (process.platform !== 'win32') return
  root.inject(['sessions'], (ctx) => {
    /** Latest folded title per live session; `session/title` is log-only state. */
    const titles = new WeakMap()

    /**
     * Read a session's current title. The event cache covers this process's own
     * lifetime; the optional title service also covers resumed sessions, whose
     * seeded `session/title` events never publish on `session/event`.
     * @param {import('@deepseek-ai/dsh-session').Session} session - session to name.
     * @returns {string | undefined} latest title text.
     */
    function titleOf(session) {
      const cached = titles.get(session)
      if (cached !== undefined) return cached
      try {
        return ctx.get('sessionTitle')?.get(session)?.title
      } catch {
        return undefined
      }
    }

    ctx.on('session/event', (session, event) => {
      if (event.type === 'session/title') {
        titles.set(session, event.data.title)
        return
      }
      if (event.type !== 'turn/end') return
      if (event.data.reason?.kind !== 'completed') return
      if (session.header.origin === 'subagent') return
      showToast(titleOf(session) ?? folderName(session), ctx.logger)
    })
  })
}
