# LuCI Pages and Core Availability

[Documentation](../README.md)

JustClash has two kinds of LuCI pages: saved configuration and service management, and live data from Mihomo. Live data requires a running core and a reachable controller API. A live page may still open while its data is unavailable; an error or an empty list does not mean the saved UCI configuration has disappeared.

## What Works While Mihomo Is Stopped

| Page | Usable with the core stopped | Data and actions |
| --- | --- | --- |
| Status | Service controls remain usable | Service state, start/stop, diagnostics, and core/data updates. Traffic, memory, rules, connection count, and updating active rulesets need the core API. |
| Monitor → Nodes | Page opens | Active groups and providers, node selection, and delay tests. |
| Monitor → Connections | Page opens | Active core connections and actions to close them. |
| Monitor → Rules | Page opens | Rules loaded into the running core and their runtime enabled/disabled state. |
| Monitor → Rule Providers | Page opens | Loaded rule providers and manual ruleset updates. |
| Logs → Service logs | Yes | JustClash's startup and service log through rpcd. Use this page to investigate a core that fails to start. |
| Logs → Realtime logs | Page opens | The live Mihomo log stream through WebSocket. |
| Setup → Service | Yes | Saved startup, firewall, and service settings. |
| Setup → Proxy | Yes | Saved core, listener, and controller settings. |
| Setup → DNS | Yes | Saved DNS settings. |
| Setup → Routing | Yes | Saved outbounds, providers, groups, and routing assignments. |
| Setup → Rulesets | Yes | Saved ruleset definitions. |
| Setup → Inbounds | Yes | Saved HTTP, SOCKS, and mixed listeners and their routing assignments. |

**Page opens** means LuCI can display the page while its live data and actions
require a running core.

Use **Setup → Routing** and **Setup → Rulesets** to edit saved routing configuration while the core is stopped. **Rules** shows the current runtime rules; it is not the saved-configuration editor. Likewise, **Nodes** controls active selections, while **Setup → Routing** defines saved outbounds and groups.

## What the Current UI Shows

In **Nodes**, choose **Test URL** before using **Test delay** on a group or
provider. The selection applies to manual delay tests on the current page.
Changing it clears previous manual results. The selector is disabled while a
test is running; configured automatic health-check URLs stay unchanged.

- **Nodes and Rules:** an API request failure produces a load-error notification, but the page can still render an empty list. Check Status before assuming that there are no groups or rules.
- **Connections and Realtime logs:** the page can open without an active stream. It may remain empty, or retain the last received entries after a disconnect.
- **Closing connections:** successful closure does not show a notification.
  Errors still do, and **Close all** asks for confirmation. Rows disappear when
  the next live update no longer includes those connections.
- **Status:** **Kernel → Connections** reads the slim core's `/connections/count`
  endpoint with the three-second status poll. A stopped core shows `0`; an
  unavailable endpoint or invalid count shows `—`. Status does not download the
  full connection list for this field. Rules refresh separately once a minute
  while the core is running. Traffic and memory can retain their last received
  values after a disconnect; service controls remain available.
- **Status → Configuration → Mihomo config raw** opens the generated config
  without masking and requires write permission. The window warns that the
  output can contain credentials and private connection details. **Show service
  config** opens the JustClash UCI configuration with known credential fields
  masked.

## When a Live Page Is Unavailable

- **Mihomo is not running:** open **Status** and start JustClash. Reload **Nodes** or **Rules** afterwards; the streaming pages reconnect as described below. If startup fails, inspect **Service logs** first.
- **API access was denied:** check the API password under **Setup → Proxy**, apply the intended settings, and reload the page. A running service does not guarantee that the browser has valid API credentials.
- **The API cannot be reached or times out:** confirm the service state, controller access, and API TLS settings. The browser connects directly to the Mihomo controller using the host used to open LuCI; rpcd does not relay these live requests.
- **LuCI uses HTTPS:** the controller needs HTTPS/WSS and a trusted certificate.
  Follow [controller TLS setup](../guides/controller-tls.md#recommended-topologies)
  if the browser blocks mixed content or rejects the certificate.
  Browser exceptions for self-signed certificates can produce rejected attempts
  before a successful retry. JustClash suppresses the specific certificate-rejection
  message to reduce log noise; see [self-signed certificates and log noise](../guides/controller-tls.md#self-signed-certificates-and-log-noise).
- **The API reports an HTTP error or an invalid response:** check the installed Mihomo version and **Service logs**. Check LuCI error notifications when Nodes or Rules cannot load their data.
- **JustClash settings cannot be loaded:** reload LuCI and check the account's configuration permissions. Changing the core state will not repair a LuCI configuration-access failure.

Opening a live page does not start the service or modify saved settings.

Connections and Realtime logs retry ordinary connection failures while the page
is open. Until reconnection, existing entries remain a stale snapshot. Reload
after changing API credentials or TLS settings, or after correcting a browser
connection block.

An empty live list is meaningful only after the API connection succeeds: the core may have no active connections, no log events at the selected level, or no selectable groups/providers.
