## [0.160.0_rc1] - 29112026

This release groups the LuCI navigation, brings back direct routing overrides,
simplifies real-IP exclusions, and updates the online installer.

### Routing and Health Checks

- **Setup → Routing → Direct overrides** sends matching traffic through
  Mihomo's built-in `DIRECT` action. It accepts routing rulesets, domain
  suffixes, destination CIDRs, and Geosite or GeoIP categories. Address-based
  **Block overrides** take precedence over **Direct overrides**, which run
  before group and individual outbound rules. Upgrades create an empty
  `direct_rules` section when it is missing.
  [Routing guide](info/guides/routing.md#direct-rules)
- Added **Time rotation (Custom)** to **Group strategy** for load-balancing
  groups. **Least connections** is also marked **(Custom)**. Both options
  require a core build that supports the selected strategy.
  [Load-balance strategies](info/reference/uci.md#load-balance-strategies)
- Added YouTube's `/generate_204` to **Nodes → Test URL** and to the health-check
  URL presets for groups and providers.

### LuCI

- JustClash opens on **Status**. **Monitor** contains Nodes, Connections, Rules,
  and Rule Providers. **Logs** contains Service logs and Realtime logs.
  **Setup** contains Service, Proxy, DNS, Routing, Rulesets, and Inbounds.
  Update bookmarks for pages moved into these groups.
  [LuCI pages](info/troubleshooting/luci.md)
- **Monitor → Connections** shows upload and download per connection in two new
  columns. **Speed** shows the rate between snapshots. **Traffic** shows the
  cumulative volume. Both columns put upload above download.
- **Connections**, **Rules**, and **Rule Providers** use more compact mobile
  cards. The **Close connection** and **Update** buttons span the card width.
- The Connections table uses the LuCI theme's text size. Rule payloads,
  provider names, JSON dialogs, and multiline forms use the theme's font.
  **Service logs** and **Realtime logs** use a monospace font.
- Renamed **Go runtime** to **Kernel Environment** under **Setup → Service**.
  The tab adds **Disable system CA** and **Disable embedded CA**. Both are off
  by default and apply when JustClash starts Mihomo.
  [UCI settings](info/reference/uci.md#scheduling-core-and-downloads)
- Updated the Russian and Simplified Chinese translations and the navigation
  paths in the documentation.

### DNS

- Removed **Force real IP geosites**. Upgrades remove the saved Geosite
  exclusions. Geosite categories assigned to routing can now receive Fake-IP
  answers even if they were previously excluded. **Force real IP rules** still
  accepts domain suffixes and wildcards.
  [DNS and Fake-IP](info/guides/dns.md#understand-the-fake-ip-rules)

### CLI

- `resources core check` shows the installed and available Mihomo versions,
  `config validate` checks the saved UCI configuration, and `logs follow`
  streams JustClash entries from the OpenWrt system log.
  [CLI reference](info/reference/cli.md)

### Online Installer

- The installer uses `install`, `core update`, and `check`. In automation,
  replace `--automated` with `install --yes`, `--update-core` with `core update`,
  and `--custom_version` with `--version` on `install`. Run `--help` (`-h`)
  for usage.
  [Online installer commands](info/guides/maintenance.md#update-with-the-online-installer)
- `install local PATH` installs a local package file or a directory of packages
  for the router's package manager. It accepts `--yes` for unattended conflict
  removal. [Local installation](info/guides/maintenance.md#using-the-installer)
- `--version` (`-v`) selects a JustClash release with `install` or a Mihomo
  release with `core update`. It accepts an optional leading `v` and an optional
  `_rc` suffix with one or two digits. By default, `core update` selects the
  latest stable release and replaces the installed core when the versions differ.
- Running the installer without arguments opens the menu. The banner shows the
  architecture, free storage on `/overlay`, and free and total RAM. Enter `0`
  to exit. Installer logs show timestamps and severity levels, with colors in a
  terminal. The `check` command reports package conflicts and tests DNS for two
  domains using the system resolver.
- **Cleanup JustClash (keep configuration)** stops and disables the service,
  removes installed packages and Mihomo, and deletes leftover JustClash files.
  It keeps the UCI configuration and both user-managed ruleset catalogs.
  [Removal options](info/guides/maintenance.md#online-installer-menu)

## [0.157.0_rc1] - 24112026

This release includes general fixes and improvements, removes obsolete features,
and makes LuCI easier to use.

### DNS and Download Defaults

- **Respect routing rules** under **Setup → DNS → Basic** lets you apply routing
  rules to upstream DNS connections. It defaults to off, including on upgrade
  when no value was saved. See
  [Choose Upstreams by Their Role](info/guides/dns.md#choose-upstreams-by-their-role).
- The default **DNS cache size** increased from 4096 to 8192 entries.
- Removed **Force real IP rulesets**. Upgrading clears the setting, so
  previously excluded domain rulesets can trigger Fake-IP when assigned to an
  outbound or group.
- Extended the built-in IPv4 and IPv6 DoH resolver lists. JustClash creates and
  fills the nftables sets only when **Client DoH traffic** is set to **Drop**.
  [DoH-IP-blocklists](https://github.com/dibdot/DoH-IP-blocklists)
- **User-Agent for downloads** now defaults to **Mihomo** (`Mihomo/<core-version>`).
  Removed the example text that appeared as a choice in the preset list. See
  [Download User-Agents](info/guides/security.md#download-user-agents).

### Generated Configuration

- Entries from **Nameserver policy** and **Hosts mapping** use a one-line array
  for a single resolver or address. Entries with multiple values use one value
  per line.
- DNS block entries appear before custom **Nameserver policy** entries. The
  block entry takes precedence when both use the same matcher.
- The IPv6 flag and controller address appear on consecutive lines. A blank
  line separates host mappings from NTP settings.

### Routing and Health Checks

- Added **Add proxies in bulk (URI)** and **Add providers in bulk (URL)**.
  Paste one connection link or HTTP(S) subscription URL per line. LuCI generates
  editable names and uses the standard defaults for new providers. Review the
  imported rows and save to keep them. All three bulk import formats accept up
  to 32 entries per batch. The previous JSON limit was 128. See the
  [Routing Guide](info/guides/routing.md#import-json-outbounds).
- **Connect through** now suggests configured outbounds and groups when editing
  an outbound or setting a provider's connection override.
- **Enable X25519-MLKEM768 for Reality** now defaults to on for proxy providers
  with no saved override. It applies to nodes that already use Reality.
- LuCI and UCI validate **Check status** for providers and groups. The field
  accepts a single HTTP status code, a range such as `200-299`, or a
  slash-separated list such as `204/300-399`. Lists can contain up to 28 codes
  or ranges, with codes from 100 to 599. With no saved value, provider and
  automatic group checks accept either HTTP 200 or 204. See the
  [UCI Reference](info/reference/uci.md#proxy_provider).

### LuCI

- Removed the **Mode** selector (Rule, Global, Direct) from **Nodes**. Loading
  and refreshing the page now skips the Mihomo configuration request.
- **Force real IP rules**, **Force real IP geosites**, and **Forcefully sniff
  domains** now use the same multiline input as **Nameserver policy**, with one
  entry per line.
- Restored LuCI's validation feedback for invalid entries in inbound
  **Authentication** and aligned the widths of **Active** on **Rules** and
  **Action** on **Rule Providers**.
- The **Test URL:** label in **Nodes** now matches **Interval:** in
  **Connections**. On **Rulesets**, **Hide built-in rulesets** uses the same
  checkbox layout as **Newest first** on the log pages.
- Clarified that **Try resolved IP addresses in parallel** tries addresses for
  one outbound connection. Updated **Routing** and **Inbounds** descriptions to
  explain subscription download paths, provider overrides and check intervals,
  rule order, and listener access. Updated the Russian and Simplified Chinese
  translations.

### Configuration and Diagnostics

- **Mihomo config raw** on **Status** opens the generated configuration with a
  warning about unmasked credentials and private connection details. CLI access
  requires `config show mihomo --unsafe`. In ubus, use `config_show_unsafe` with
  write permission. The `config_show` method now accepts only the `service`
  target. [CLI Reference](info/reference/cli.md#configuration-diagnostics) ·
  [ubus Methods](info/reference/ubus.md#methods)
- **Show service config** and `config show service` now display the NTP server,
  API TLS key path, health-check URLs, and provider User-Agent without masking.
- The JustClash configuration section of `check full --unsafe` contains only
  the redacted UCI configuration. Its nftables section lists rules and set
  definitions and omits set elements. Use
  `check nft --unsafe` to inspect the elements.
  [Local Diagnostics](info/reference/cli.md#local-diagnostics)

### Packaging

- Shared shell defaults, character constants, and DoH lists now ship in
  `/usr/lib/justclash/constants/` as `constants.sh`, `chr.sh`, and `doh.sh`.

## [0.140.0_rc1] - 19112026

This release removes legacy routing options and simplifies setup for networks
with a mix of proxied and direct traffic. JustClash now uses selective
interception, can redirect DNS from bypassed clients and entire networks such
as guest VLANs to a separate resolver, and makes inbound authentication optional.

### Routing and Upgrade

- Removed **Full Interception** and the routing mode selector. JustClash now
  uses the existing **Partial Interception** behavior for transparent routing.
  Upgrading removes the obsolete `routing_mode` setting. See
  [Traffic Interception](info/concepts/routing.md).
- Removed **Default rule**. Mihomo uses `MATCH,DIRECT` for connections that miss
  every earlier rule, including traffic from inbounds set to **By rules**.
  Upgrade removes the old `final_rules` section. Connections that previously
  fell back to a custom outbound, group, or `REJECT` now go directly.
- Client IP exclusions now accept IPv6 addresses and CIDRs when IPv6 support is
  enabled. Text IP-CIDR rulesets correctly classify IPv6 addresses with an
  embedded IPv4 suffix.

### DNS Redirects

- **Bypassed DNS redirect port** sends TCP and UDP queries on port 53 from
  IP/MAC-excluded clients on **Client traffic interfaces** to a separate
  resolver on the router, including queries addressed to the router itself.
  **Additional DNS redirect interfaces** applies the same redirect to every
  client on selected interfaces outside transparent interception. This covers
  IPv4 and, with IPv6 support enabled in JustClash, IPv6. See
  [Traffic Exclusions](info/guides/traffic-exclusions.md#fake-ip-and-bypassed-clients).
- JustClash logs a warning when DNS redirect targets are configured and the
  redirect port is empty. The other nftables rules still apply.
- **Client DNS traffic → Hijack** matches TCP/UDP destination port 53
  independently of **Client bypassed ports**. Port exclusions still apply
  before **Client DNS traffic → Drop**.

### Inbounds

- An enabled inbound with an empty **Authentication** list now accepts
  connections without credentials and logs a warning during YAML generation.
  This also applies to existing enabled rows with an empty list after upgrade.
  Any malformed account entry still causes JustClash to skip that inbound.
  See [Inbound Authentication](info/guides/inbounds.md#authentication-format).
- Generated listener names use `inbound_<NAME>` from the configured inbound
  name. The LuCI grid no longer offers reordering.

### Core and LuCI

- VLESS, VMess, and Trojan Reality URIs enable X25519-MLKEM768 by default.
  Set `support-x25519mlkem768=false` in the URI to disable it for that
  connection. See [Reality in URI Mode](info/reference/uci.md#reality-in-uri-mode).
- **Update core** explains that the running process uses the previous binary
  until JustClash restarts. Reload **Status** after restarting to see the new
  version.
- Added missing LuCI tab labels to the translation catalogs and updated Russian
  and Simplified Chinese translations.

## [0.130.0_rc1] - 13112026

This release replaces the global Mixed Port configuration with independent
inbounds, adds QUIC blocking inside Mihomo, and updates routing references when
entries are renamed in LuCI. It also preserves custom dnsmasq forwarding zones
and improves provider request defaults and manual port rules.

### Inbounds and Routing

- Added **Setup: Inbounds** after **Setup: Routing**. Its grid supports adding,
  editing, cloning, reordering, and removing anonymous `inbound` sections.
  Each entry has its own port, users, and outbound route. Supported protocols are
  Mixed Port (`mixed`), SOCKS (`socks`), and HTTP (`http`); UDP is enabled for
  Mixed Port and SOCKS. LuCI requires a name and prefills it with a generated value.
  Disabled entries and entries without a name are skipped with a log warning.
  Generated listeners use line breaks and indentation for readable configuration blocks.
- The inbound table follows Routing's layout: a compact **Enabled** column,
  badges for type, port, and route, and the name immediately before row actions.
- LuCI rejects enabled inbound ports that match JustClash DNS, TProxy, the API
  controller, or another enabled inbound, including when enabling an existing row.
- Authentication uses one `user:pass` entry per account. The first colon
  separates the fields; additional colons remain part of the password. LuCI
  requires at least one entry with a nonempty user and password. Entries and
  draft input are masked by default, with a reveal/hide button. Saving retains
  a valid entry still in the input field without requiring **Add** first. Empty
  authentication or any invalid entry in UCI skips the entire inbound with a log warning.
- Each inbound uses one wildcard listener with `listen: 0.0.0.0`. Access is
  controlled by the OpenWrt firewall. **Client traffic interfaces** controls
  transparent interception and does not restrict inbound access. Dual-stack
  systems may also accept IPv6 regardless of JustClash's IPv6 setting.
- **Send traffic to** supports an outbound, group, `DIRECT`, `REJECT`, or
  `BY RULES`. Fixed inbound routes precede ordinary routing rules; core traffic
  blocking rules are applied first. `BY RULES` follows normal routing without
  adding an inbound-specific rule.
- Renaming outbounds or groups in LuCI updates group membership and defaults,
  connection chains, JSON `dialer-proxy` references, inbound and final routes,
  and subscription/blocklist download targets. Provider renames update group
  provider lists. Reference updates run after form parsing to preserve other
  edits made during the same save.
- Inbound port conflicts are left to Mihomo's listener handling rather than
  blocking service startup in preflight. Existing checks for DNS, TProxy, and
  controller ports remain.

### QUIC Blocking

- Added **Drop in core** under **Client QUIC traffic**. It generates UDP
  destination-port `REJECT-DROP` rules for ports 443 and 8443 before other Mihomo
  rules, including fixed inbound routes.
- The option applies to all traffic reaching Mihomo and works with
  **Create nftables** disabled. **Drop** continues to block client traffic
  through nftables when nftables generation is enabled.

### DNS, Providers, and LuCI

- Generated DNS blocking policies use a separate key for each ruleset,
  Geosite category, and domain suffix instead of combining selectors into long keys.
- dnsmasq management preserves domain-specific forwarding rules while replacing
  default upstreams. Stop and restore retain zone edits made while JustClash
  was active, including deletion of a zone rule.
- Provider User-Agent headers default to the Mihomo preset, including empty
  values. The global User-Agent defaults to **Random**. Browser presets and
  related LuCI descriptions have been updated.
- Manual TCP/UDP destination rules for outbounds and groups now accept port
  ranges. Example placeholders are marked with **Example:**, and Russian and
  Simplified Chinese translations have been updated.
- Added zapret2 to the non-blocking service conflict warnings.
- **Setup: Rulesets** uses LuCI's themed dropdown for custom ruleset types,
  with location validation refreshed when the selected type changes.

### Documentation

- Renamed the listener guide to [Inbounds](info/guides/inbounds.md) and updated
  incoming links, protocol descriptions, authentication, and UCI examples.
- Reworked the [Quick Start](info/getting-started.md) around the first website
  rule, with clearer connection and subscription steps and a portable installer command.
- Expanded [Security and access](info/guides/security.md) with separate LuCI,
  controller, and inbound credentials; fresh-install defaults; and the reasons
  for wildcard inbound listening. It also explains IPv4/IPv6 firewall input
  restrictions, unencrypted proxy authentication, and access to private destinations.

### Upgrade Notes

- Update JustClash and its LuCI package together, then reload LuCI.
- The old global Mixed Port options and `mixed_port_rules` section are no
  longer read or generated and are removed during upgrade without conversion
  to inbounds. Recreate required listeners
  under **Setup: Inbounds**, configure their authentication and routes, and use
  **Save & Apply**. See the [Inbounds guide](info/guides/inbounds.md).
- Review firewall access to every inbound port for IPv4 and IPv6. JustClash
  does not create inbound access rules automatically. Default configuration
  and configuration reset create no inbounds; API credential generation remains.

## [0.121.0_rc2] - 06112026

This release fixes XHTTP URI conversion and adds custom-core controls for local
SOCKS5 destination resolution and least-connections load balancing.

### XHTTP URI Parsing

- Numeric values and string ranges are converted consistently for upload,
  download, and XMUX reuse settings. Ranges such as `2048-4096` no longer abort
  parsing of the outbound.
- An explicit URI path takes precedence over `extra.path`, followed by `/`.
  Query parameters within the path remain intact.
- Download `xhttpSettings.extra.xmux` takes precedence over ordinary download
  XMUX settings. Empty objects or settings without recognized values allow
  fallback to the next available configuration.
- Explicit `false` flags and zero reuse values are preserved. Download padding
  and GRPC-header settings are now imported. Padding and `sc-*` defaults remain
  the core's responsibility.

### SOCKS5 and Load Balancing

- Added `socks5+resolve://` in URI mode and LuCI validation. It generates a
  SOCKS5 outbound with `resolve-destination: true`, allowing the custom core to
  resolve TCP destinations before sending their addresses to the SOCKS5 server.
  Authentication, interface binding, marks, address-family settings, and
  connection chaining use the existing SOCKS5 controls.
- Added **Least connections** (`least-connections`) to load-balance groups in
  LuCI and UCI validation. The custom core distributes new TCP and UDP
  connections using each member's active and pending connection counts.
  Updated Russian and Simplified Chinese translations for the strategy.
- Documented both features in the [UCI reference](info/reference/uci.md).

### Upgrade Notes

- Update JustClash and its LuCI package together, then reload LuCI. The new
  SOCKS5 option and balancing strategy require a compatible custom core.
- The `socks://` alias is no longer accepted. Replace that prefix with
  `socks5://` in existing URI entries. Both official Hysteria 2 schemes,
  `hy2://` and `hysteria2://`, remain supported.

## [0.121.0_rc1] - 04112026

This release adds a Rule Providers page and kernel cache maintenance controls,
improves the Rules interface, and reduces repeated work in Connections and
Realtime logs. Nodes gains latency sorting and P50 history readings.

### Rule Providers

- Added **Rule Providers** immediately after **Rules** in the LuCI menu. The
  page lists the name, source type, behavior, format, rule count, and last
  provider update reported by Mihomo.
- Search filters the list by name, source type, behavior, or format. **Refresh**
  reloads the list and updates the **Last updated** timestamp. The query stays
  in place after refreshing the list or updating a provider.
- Each row starts with a compact **Update** button. Updating a provider reloads
  the list afterward; overlapping updates and refreshes are blocked. A failed
  update preserves the displayed list. A successful update followed by a failed
  list refresh is reported separately.

### Status and Maintenance

- **Maintenance** now has two action blocks. Diagnostics, core updates, and
  built-in data updates remain in the first block. **Update active rulesets**,
  **Clear Fake-IP cache**, and **Clear DNS cache** are in the second block.
- The three kernel actions are disabled while Mihomo is stopped and share a
  busy state while a request is running. Built-in data updates remain available
  independently of the kernel state.
- Cache clearing uses Mihomo's POST endpoints and accepts their empty HTTP 204
  responses. Both clear buttons use the theme's negative button style and show
  progress, completion, or errors in the existing Status popup.
- Status polling starts after the view is mounted, fixing the initial schedule
  being skipped by the mounted-page check. Kernel action availability follows
  subsequent service status updates.

### Rules and Mobile Layout

- Rules columns now appear as **Active**, **Payload**, **Type**, and
  **Proxy / Group**. Active controls use LuCI's checkbox widget and the current
  theme's styling.
- Rules search responds to input changes, including pasted text, and remains
  applied after **Refresh**. Refreshes and rule toggles cannot overlap, keeping
  toggle requests tied to the displayed rule indices. A failed toggle restores
  the checkbox state; an initial list-loading failure can be retried with
  **Refresh**.
- Rules and Rule Providers use mobile card padding, field spacing, and base
  text sizing consistent with Connections. Provider dates retain the normal
  mobile text size, and the desktop update-date column has a fixed width.
- Updated Russian and Simplified Chinese translations for the new controls.

### Connections and Realtime Logs

- Connections skips cell and badge replacement when displayed fields have not
  changed. Search data is normalized again only when its source fields change.
  Host and sniffed-host fields are compared separately, preserving search
  behavior even when the combined cell text looks identical. Raw data continues
  to update for connection details and copying.
- Realtime logs inserts incoming messages in batches once per animation frame.
  The display and copy buffer retain up to 4000 entries, and oversized bursts
  create rows only for the entries that will remain visible. Reversing display
  order includes pending messages once; hiding the page flushes pending rows
  before rendering stops.

### Nodes and Latency

- Core history readings include the median, for example `80 ms (P50: 95 ms)`.
  P50 is calculated from successful core measurements for the same node and
  test URL. Failed, zero, and invalid readings are excluded. An even number of
  successful readings uses the mean of the two middle values. The latest failed
  check remains **X**, with P50 shown when successful history is available.
  Manual test results remain a single reading.
- Group and provider headings have a blue **Sort** button that cycles through
  the original order, ascending latest core latency, and descending latest core
  latency. Sorting uses the latest reading, independently of P50 and manual
  results. Failed and unmeasured nodes stay last, equal readings retain their
  original order, and the **Auto** action stays first. **GLOBAL** retains its
  original order.
- Sorting affects only the displayed cards, resets when the page is reloaded,
  and does not change configuration or Mihomo's selection order. Long group and
  provider names wrap within the header.

### Upgrade Notes

- Update JustClash and its LuCI package together, then reload LuCI. No UCI
  migration is required.
- The node-history and manual-result limitations documented for rc3 remain.
  This release does not add background latency polling or change Mihomo's
  configured health-check schedule.

## [0.120.0_rc3] - 04112026

This release separates health-check history and manual latency results on Nodes,
prevents overlapping page actions, and fixes mode display after a failed state
refresh. LuCI also accepts `.lst` text rulesets.

### Nodes and Latency Display

- Node cards show the manual test result in the upper-right corner and the
  configured health-check history in the lower-right corner. Missing readings
  are hidden. Failed tests and zero-delay history entries display **X** instead
  of **Timeout**.
- Both readings use the same color scale: green up to 200 ms, orange from
  201 to 500 ms, and red above 500 ms. **X** is also red.
- Provider history is read for the provider's configured `testUrl`. Group
  cards use the applicable configured check URL and can resolve nested
  selections. History is selected by recency, not by the highest delay;
  unrelated manual-test URLs are not used as a fallback.
- **GLOBAL** member cards show only manual results. The **Auto** action card
  inside `url-test` and `fallback` groups shows the current member without
  latency readings; the member cards retain their own readings.
- History loads when the page opens and is refreshed after page actions,
  including manual tests and provider updates. Nodes does not periodically
  poll the API or start background probes; Mihomo's configured health checks
  continue independently.
- Individual node test requests allow at least 20 seconds for the HTTP
  response while retaining the existing five-second probe budget. This gives
  Mihomo time to return the result before the browser aborts the request.
- Group and provider tests refresh the displayed node state after completion.
  Zero, missing, or invalid manual results are treated as failed tests.

### Page Actions and Mode Changes

- Mode changes, member selection, group tests, provider tests, and provider
  updates now share one busy state. Other action buttons and dropdowns are
  disabled until the operation and its state refresh finish. Handler checks
  also reject queued actions, preventing overlapping requests from replacing
  newer page state with an older response.
- A confirmed mode change remains selected if subsequent state loading fails.
  LuCI reports the refresh error instead of reverting the dropdown while
  Mihomo continues using the new mode. Failure to close existing connections
  likewise does not revert a confirmed mode change.

### Rulesets

- Added `.lst` alongside `.txt` and `.list` for local domain and IP CIDR text
  rulesets and remote IP CIDR source validation. Domain source paths ending in
  `.lst` are saved with the `text` format. Extension checks are case-insensitive;
  URL query parameters and fragments do not affect format detection.
- Updated the [rulesets guide](info/guides/rulesets.md), validation messages,
  and Russian and Simplified Chinese translations.

### Upgrade Notes and Known Limitations

- Update JustClash and its LuCI package together, then reload LuCI. Existing
  UCI settings and ruleset IDs require no migration.
- Manual group results are not invalidated when a nested selector changes its
  selected node. Run the manual test again after changing the route.
- A nested selector's cached history can still represent an earlier selected
  route and take precedence over its current member's older history. A recent
  timestamp alone does not establish that the measurement used the current
  route.
- Mihomo history identifies the test URL, not whether a background or manual
  action initiated the probe. A manual test using the configured health-check
  URL can therefore update the reading shown as automatic history.

## [0.120.0_rc2] - 03112026

This release moves manual group delay tests to Mihomo's batch API, increases
provider testing concurrency, and fixes a recursive dropdown event on the Nodes
page. It also restores a lightweight connection counter on Status, corrects
load-balancer controls, makes Routing badges and dropdown choices easier to
distinguish, and lowers the installer's free-space requirement to 33 MiB on all
architectures.

### Nodes and Manual Delay Tests

- Manual group tests use one `GET /group/{name}/delay` request instead of a
  browser-managed queue of requests for individual members. Mihomo runs the
  member tests and returns their delays together. Group testing no longer has
  the previous client-side limit of three concurrent probes; the core controls
  how members are tested.
- Group requests allow at least 30 seconds for the HTTP response while passing
  the existing five-second test budget to Mihomo. The client deadline is
  calculated as the greater of 30 seconds and twice the test budget plus
  10 seconds, giving the core time to return the batch result.
- Missing or invalid member results display **Timeout**. If the whole group
  request fails, all its member cards display **Timeout**. The page refreshes
  the core's state after the attempt and rerenders only the affected group.
- Provider tests now run in batches of up to 10 nodes instead of three
  continuously running workers. Each batch finishes before the next starts;
  failed or timed-out nodes do not stop the remaining batches. Results continue
  to appear in the provider section when the run completes.
- Fixed repeated **Test URL** change events while the page is busy. Restoring
  the selected value now first checks whether it differs, preventing
  `setValue()` from repeatedly triggering its own change handler during delay
  tests, provider updates, and other operations that lock the control.
- Mihomo JSON API timeouts now remain active while the response body is read.
  Receiving HTTP headers no longer removes the deadline before JSON loading
  finishes, preventing an incomplete response from keeping a request pending
  indefinitely.

### Group Selection and Load Balancing

- `load-balance` member cards are informational rather than selectable buttons.
  Removed their **Auto** action and blocked unsupported selection/reset
  requests. All member cards use active coloring with dashed borders, showing
  participation in the group without presenting one member as a manual choice.
- The current member comes from Mihomo's reported `now` or `current` value.
  An absent value no longer selects the first member for display, fixing the
  misleading current-member badge and highlight on load-balancing groups.
- Manual selection remains available for `select`, `url-test`, and `fallback`.
  **Auto** remains available for `url-test` and `fallback` to clear a manual
  pin. Other group types are displayed without unsupported selection controls.
  See [group selection](info/guides/routing.md#create-a-group).
- Hover, focus, and pointer styling now apply selection effects to clickable
  cards. Informational cards retain their normal appearance when hovered,
  including in dark mode.

### Status and Kernel Metrics

- Restored **Connections** in **Status → Kernel**, using the slim core's
  `GET /connections/count` endpoint. The response contains only the active
  connection count; Status does not download full connection snapshots.
- The count loads with the page and refreshes through the existing three-second
  status poll. Polling pauses while the page is hidden and resumes when it
  becomes visible. The separate one-minute rules refresh remains unchanged.
- A stopped core shows `0`. An unavailable endpoint or invalid response shows
  `—`, including on cores that do not provide the count endpoint. These failures
  leave service controls and the other status fields usable.

### Routing and Dropdown Choices

- Empty **Through** cells for individual outbounds and providers now show a
  **Default** badge. This replaces the previous **Direct** label for outbounds
  and dash for providers, avoiding a claim that missing connection overrides
  necessarily mean a direct connection.
- **Default** badges use the theme's warning color; **Bind to interface** badges
  use its success color. The text, border, and background share the badge's
  color, while dialer-proxy badges retain the primary color.
- Clarified **Connect through** and provider interface-override help. Empty
  provider overrides preserve each node's own connection and interface settings.
- Dynamic routing dropdowns prefix outbounds with `(P)`, groups with `(G)`, and
  providers with `(SUB)`. Prefixes affect labels only: saved names and routing
  references keep their existing values. Built-in routing actions retain their
  existing labels.
- Updated Russian and Simplified Chinese translations and the related routing
  and installation guides.

### Installer and Free Space

- Reduced the online installer's minimum free space in `/overlay` from 40 MiB
  to **33 MiB** (`33792` KiB), uniformly across supported architectures.
- The storage check uses `df -Pk` so its numeric comparison explicitly uses
  1 KiB blocks. Failure output shows the available and required space in KiB
  and the minimum in MiB. Renamed the check's message from memory requirements
  to free storage space.
- The compressed core archive is still downloaded to RAM-backed `/tmp` and
  extracted directly to the core path. Keep additional RAM for the archive and
  storage for optional dashboards, geodata, and rulesets; the 33 MiB threshold
  covers the installer's storage gate. See the [quick start](info/getting-started.md).

### Upgrade Notes

- Update JustClash and its LuCI package together, then reload LuCI so the page
  and its shared modules use the same installed version. Existing UCI entries
  and outbound names need no migration for these changes.
- Manual group tests now require Mihomo's `/group/{name}/delay` endpoint.
  Its [group-test handler](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/hub/route/groups.go#L58)
  clears manual pins on automatic groups such as `url-test` and `fallback`.
  After testing, these groups resume automatic selection; pin a member again
  if you need to keep a manual choice.
- Native `url-test` group tests use the group's configured check URL, as defined
  by [Mihomo's URLTest implementation](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/adapter/outboundgroup/urltest.go#L179).
  The page's **Test URL** selection does not override that group-specific URL.
  Provider node tests continue to use the target selected on the page.

## [0.120.0_rc1] - 31102026

This release adds multiline editors for routing and DNS lists, support for text
and YAML domain rulesets in LuCI, and selectable targets for manual delay tests.
It also updates packet-mark matching and diagnostic reports. The installer now
downloads release metadata and packages with curl, and package upgrades restart
the service to apply the installed version.

### Routing and Packet Marks

- Replaced the internal marks `0x3` and `0xff` with `0x4` for interception and
  `0x80` for Mihomo's own traffic. Firewall and policy-routing checks now match
  the relevant bits, allowing other bits to coexist. Interception assigns
  `0x4` directly.
- Bypass rules collected from outbound `routing_mark` and provider
  `override_routing_mark` now require all bits of the configured mark instead
  of an exact packet-mark match. Custom marks must leave internal bits `0x4`
  and `0x80` clear; LuCI and service validation enforce this, including the
  `routing-mark` field in JSON outbounds.
- Policy-route cleanup and diagnostics recognize masked marks for both IP
  families. Cleanup failures propagate to the caller. Both internal marks are
  included in the YAML cache fingerprint so changed marks regenerate the
  configuration. See [fwmark handoff](info/guides/fwmark-handoff.md).

### LuCI and Manual Rules

- Routing grids show uppercase proxy/provider types, group types, and compact
  connection badges before the name. Provider **Through** shows outbound
  overrides; **Get subscription with** remains a separate setting. Blocking
  exposes **Download through** directly in its grid. Removed the single Basic
  tabs from Mixed Port and Default rule.
- Renamed the existing JSON import button and modal to **Add proxies in bulk
  (JSON)**.
- **Nodes → Test URL** selects the target for manual group and provider delay
  tests on the current page. Changing it clears previous manual results and
  does not modify configured automatic health checks.
- Expanded shared health-check presets with Microsoft, Apple, Mozilla, Huawei,
  Xiaomi, Samsung, OPPO, Vivo, and Honor; removed the Google CN presets.
  Added both Cloudflare IPv4 NTP presets and marked IPv4 NTP labels explicitly.
- The Connections page no longer displays success notifications after closing
  one or all connections. Error notifications and confirmation for **Close all**
  remain.
- Domain rulesets in LuCI now select `text` for `.txt`/`.list`, `yaml` for
  `.yaml`/`.yml`, and `mrs` for other remote paths. Local domain paths accept
  those five extensions. IP CIDR URLs and local paths accept only `.txt`/`.list`
  and use `text`. URL query parameters do not affect format selection. Manually
  edited catalogs still supply the format explicitly to the service.
- **Domain suffix** uses multiline fields for outbounds, groups, and blocking.
  **IP CIDR** and **Source IP CIDR** use the same widget for outbounds and groups,
  directly after the domain field and before port rules. This changes the form
  layout while preserving generated rule precedence.
- Lists accept one entry per line. Entries are validated
  individually, converted to lowercase, and deduplicated on save. Errors identify
  the invalid entry. CIDR fields use LuCI's standard IPv4/IPv6 CIDR validator.
  Existing UCI lists remain lists and need no migration; clearing a field removes
  its option.
- **Hosts mapping**, **Nameserver policy**, and **Excluded from sniffer domains**
  use multiline editors with 12 visible rows and per-entry validation. Mappings
  and policies preserve DNS URLs intact. All three fields accept one entry per
  line and preserve existing UCI lists.
- Provider headers in LuCI default to real HWID and the JustClash User-Agent
  preset, which sends `JustClash/<installed-version>`. Disabled HWID is stored
  explicitly as `-`. Upgrade migration converts empty or missing HWID settings
  in existing providers to `-`, preserving their disabled state. Explicit real
  and spoofed HWID settings are retained.
- **GitHub repository** presets display their literal `owner/repo` values.
  Routing-mark help includes a zapret2 `FILTER_MARK` example, and destination
  and source CIDR placeholders show concrete examples. Updated Russian and
  Simplified Chinese translations and the related configuration guides.

### Diagnostics

- The default report retains **Versions**, **Service Status**, and **Runtime**,
  and adds device model, architecture, OpenWrt version, and Linux kernel version.
  The full report also includes architecture and kernel information.
- Both reports show whether the first dnsmasq instance has the configured
  Mihomo DNS upstream and whether `noresolv` is enabled. These checks read UCI;
  they do not confirm that dnsmasq has reloaded the settings. The default report
  omits the upstream list and hardware identifiers.
- Replaced the reports' previous connectivity and DNS checks with **RU
  Connectivity** and **Non-RU Connectivity**. Each group runs three HTTPS checks:
  Yandex, Mail.ru, and Rutube for RU; GitHub, Cloudflare, and
  Google for Non-RU. HTTPS checks verify certificates, follow HTTPS redirects
  only, and have bounded connection and total timeouts. Individual DNS commands
  remain available.
- Removed the `check ping` command and the installer's ICMP connectivity gate.
- Commands under `check` skip the routine configuration-validation start
  message. Configuration loading and validation errors are still logged normally.

### Installer and Service

- Package upgrades with `PKG_UPGRADE=1` explicitly restart JustClash in the
  post-install hook, so the service applies the installed code and recreates its
  runtime state. First installations and offline image builds skip this restart.
- The online installer uses curl instead of wget for GitHub release metadata
  and package files, with HTTPS-only requests and redirects, connection timeouts,
  and low-speed limits. These downloads no longer depend on OpenWrt's
  wget/uclient-fetch implementation.
- Configuration reload triggers use procd's default delay instead of the custom
  delay. Updated installation and maintenance examples with direct installer
  execution and a documented file-based alternative.
- Refreshed the bundled desktop browser User-Agent snapshot from top-user-agents
  to 80 entries dated October 31, 2026. Random selection remains local.

### Upgrade Notes

- Update JustClash and its LuCI package together. If an earlier update left the
  old service running, restart JustClash once to apply the installed version.
- Review external firewall and policy-routing integrations that use JustClash's
  marks. Custom marks containing `0x4` or `0x80` must be changed to leave both
  reserved bits clear.
- Existing providers with disabled HWID remain disabled through migration. New
  providers default to real HWID in LuCI; choose **Disable** to keep identity
  headers off. The new User-Agent default also applies when editing a provider
  without an explicit User-Agent setting.

## [0.113.0_rc1] - 19102026

This release adds destination-port routing, independent Mixed Port binding,
IPv6 listener support, and controller certificate management. Performance
improvements reduce repeated API transfers and process launches in LuCI Status
and repeated work during YAML generation.

### Performance

- Reduced recurring Status RPC work: package and core versions are read on page
  load and after a core update, separately from service-state polling. Regular
  refreshes no longer launch the version CLI commands or `mihomo -v`, and the
  state-only response uses built-in shell `printf` instead of starting jq.
- Full rule-list downloads use a separate one-minute interval while the core is
  running. The **Rules** counter replaces **Mode** and caches only the count
  between requests. It also refreshes on page load and after a start
  or restart from Status. A stopped service shows `0`; an unavailable count
  shows `—`.
- Removed the **Connections** counter and its one-second connection-snapshot
  stream from Status, eliminating full connection-list transfers used only to
  count entries. Live traffic and memory metrics retain their separate streams.
- Fake-IP filter deduplication now checks a `seen` index instead of repeatedly
  scanning the growing result array. This reduces lookup work on large filters
  while preserving the order of first occurrence.
- HWID and device-model caches are initialized in the main startup shell, so
  subscription providers reuse successfully detected values instead of repeating
  hardware detection and hashing in separate subshells.
- Four YAML JSON-composition helpers now pass large fragments to jq through stdin,
  preventing generation failures caused by oversized command arguments. Rule
  order, recursive provider merge precedence, DNS selector escaping, and failure
  on empty or malformed JSON fragments are preserved.

### Routing Rules

- Added **UDP destination ports** and **TCP destination ports** to outbound and
  group manual rules. Each item accepts one port from `1` to `65535` and generates
  a protocol-and-destination-port match for that outbound or group. These are
  independent matches, not extra conditions on domain rules. Within each section,
  they follow source-address rules and precede domain and destination-address rules.
- IP CIDR rulesets now offer **(no-resolve)** and **(resolve)** choices for
  outbounds, groups, and blocklists. The default keeps `no-resolve`; selecting
  **(resolve)** allows a DNS lookup when Mihomo needs a destination address for
  matching. Both choices share the same provider, downloaded file, and nftables set.
  See [IP ruleset resolution](info/guides/rulesets.md#dns-resolution-for-ip-rulesets).
- Resolve selections are stored as `ID:resolve`. Catalog lookup and the DNS page's
  active-ruleset choices recognize the underlying ID without creating another
  provider or file.
- Renamed the Routing **Lists** tabs to **Rulesets** and aligned the blocklist
  action controls. Port rules and resolve selections affect traffic already
  received by Mihomo; they do not expand Partial Interception coverage.

### Mixed Port and Controller Binding

- Moved Mixed Port controls into **Setup: Proxy → Mixed proxy settings** and added
  **Mixed proxy bind**. Its `mixed_port_bind_interface` setting is independent of
  controller binding and defaults to `lan` in templates, validation, and migration.
  Existing explicit values are preserved.
- Both listeners prefer the selected network's IPv4 address and fall back to IPv6.
  A selected network without either address stops startup; the Mixed Port address
  is resolved only when that listener is enabled. IPv6 controller endpoints use
  bracketed address syntax.
- The unspecified value `-` selects wildcard listening. Controller output now
  uses an empty host instead of an IPv4-only wildcard; IPv6 listening depends on
  the system. Mixed Port generates its own `bind-address` rather than inheriting
  unrestricted listening.
- Both resolved listener addresses participate in the YAML cache fingerprint, so
  address changes invalidate cached configuration on the next startup.

### Controller TLS and Credentials

- Added `justclash.sh cert uhttpd` to copy the configured LuCI/uhttpd certificate
  and key to the controller's separate PEM files. It converts DER input, preserves
  existing PEM certificate chains, and leaves the source files unchanged.
- Added `justclash.sh cert generate SAN [SAN ...]` for a self-signed ECDSA P-256
  certificate valid for 3650 days. Supply the required identities explicitly as
  `DNS:<HOSTNAME>` or `IP:<ADDRESS>` SAN entries.
- Both commands check that the certificate and private key match before replacing
  the configured destination files. Private keys are written with mode `600`.
  See [Controller TLS](info/guides/controller-tls.md).
- Package installation and upgrades try `cert uhttpd` when either controller TLS
  file is missing or empty. Existing non-empty pairs are kept. An unavailable
  uhttpd certificate produces a warning with the command to retry later.
- Added the `openssl-util` runtime dependency, including the Docker Compose APK
  and IPK dependency lists. API and Mixed Port credential generation now uses
  separate `openssl rand -base64 24` calls, retaining the 32-character output and
  failure checks. Existing credentials are not rotated by this generator change.

### LuCI, DNS, and Diagnostics

- LuCI DNS-server validation now accepts `dhcp://` upstreams.
- Added IPv6 coverage to 16 bundled static DNS host mappings in the installation
  and reset templates. Refreshed the random browser User-Agent snapshot.
- `justclash.sh check nft` now checks table existence without printing rules or
  set contents. Use `check nft --unsafe` for the full table, including counters;
  `check full --unsafe` retains the full nftables output.
- Suppressed Mihomo HTTP TLS handshake messages ending in
  `remote error: tls: unknown certificate` in service logging to reduce noise from
  browser certificate-error handling and retries with self-signed certificates,
  which can occur while live pages work. Other TLS failures and core errors remain
  visible; certificate validation is unchanged. See [certificate log noise](info/guides/controller-tls.md#self-signed-certificates-and-log-noise).
- Updated English interface text, Russian and Simplified Chinese translations,
  and documentation for port rules, IP ruleset resolution, listener bindings,
  certificate commands, and explicit unsafe diagnostics.

### Maintenance

- Centralized the Mixed Port bind default and shared listener address resolution.
  Moved procd resource limits, priority, and boot/stop defaults into named constants
  without changing their values.
- Updated repository contribution guidance and removed unused source artwork.

### Upgrade Notes

- Review **Mixed proxy bind** after upgrading. A configuration without this option
  receives `lan`, which can narrow access compared with the previous wildcard
  listener. Select the intended network or explicitly choose unspecified.
- Review IPv4 and IPv6 firewall restrictions for wildcard listeners, especially
  an existing unspecified controller binding. Binding to an address does not
  restrict which clients can reach it.
- Certificate conversion preserves the original SANs and trust properties. The
  certificate must cover the hostname or address used by LuCI, and clients must
  trust it. Copying or generating files does not establish browser trust.
- Certificate commands replace both configured destination files. Repeat
  `cert uhttpd` after renewing the source certificate; enable controller TLS and
  restart JustClash separately. See [TLS setup](info/guides/controller-tls.md).
- Template DNS additions do not rewrite existing saved configurations. Apply the
  mappings manually if needed; resetting configuration replaces settings and
  generates new credentials.
- Version fields moved from the `justclash-core.status` RPC to
  `justclash-core.versions`. Update the JustClash and LuCI packages together.
- Refresh LuCI after upgrading and update diagnostic commands that relied on
  `check nft` printing the table to include `--unsafe`.

## [0.100.16] - 13102026

Stabilization release, focused on reliable startup, core updates,
ruleset editing, and safer resource downloads.

### Stability Fixes

- A failed scheduled-task update now logs a warning and allows startup to
  continue. Scheduling is refreshed after the optional system-time synchronization,
  before YAML and network preparation. Failed schedules still require correction.
- Manual core startup preserves failures from the core/logging pipeline instead
  of reporting success when only the logger succeeds.
- The installer stops when package-index refresh, required dependency installation,
  or core installation fails.
- Base64 Shadowsocks credentials are no longer URL-decoded a second time,
  preserving literal plus signs and percent sequences in passwords.
- Partial-routing nftables identifiers preserve underscores, encode hyphens as
  `_d_`, and no longer truncate names to 31 characters. This reduces naming
  collisions; custom IDs must still avoid conflicting generated names.

### Security and Core Updates

- Core version metadata, archives, and checksum downloads require HTTPS and
  reject redirects to HTTP. Archives are checked with SHA-256 and validated as
  gzip before extraction. GitHub updates use release asset digests; custom
  sources require a shared `checksums.txt` in `sha256sum` format.
- Ruleset catalog, dashboard, and GeoIP/Geosite source settings now require
  HTTPS. Catalog downloads also reject HTTP redirects; dashboard and geodata
  downloads remain handled by Mihomo.
- The LuCI User-Defined Rulesets editor requires HTTPS for remote routing and
  blocking sources. Absolute local paths remain supported. This additional
  restriction is enforced only in LuCI, not in the server-side catalog parser.
- Expanded [Security concerns](info/guides/security.md#external-resources-and-https)
  to cover downloaded software, dashboards, subscriptions, and routing data.
  HTTPS and core archive checks reduce transport and integrity risks; they do
  not guarantee safe third-party content or protect against a compromised source.
  Documented where HTTPS is enforced and where downloads use separate policies.
- Core updates always download the archive and verify SHA-256 and gzip before
  removing the installed core. The package updater and standalone installer use
  this fixed order; the mode selector and UCI setting have been removed. See
  [core update procedure](info/guides/maintenance.md#core-update-procedure).
- Core and service-data update commands stop on invalid configuration. The
  package core update sequence is consolidated in one runtime procedure.
- Documented the [trusted-administrator access model](info/guides/security.md#luci-access-assumption-trusted-administrators).
  A JustClash read ACL does not provide an isolated view-only controller role.

### LuCI and Maintenance

- All four ruleset files are read through CGI-IO, supporting empty and large
  catalogs. This bypasses an rpcd `file.read` bug that returns `No data received`
  for empty files, including when reading previous user ruleset contents for
  rollback before saving. The [upstream fix](https://github.com/openwrt/rpcd/commit/4062f666ecd17a03a153a40e76af6904d3eb6a78)
  was committed on September 17, 2026 and is included in
  [current OpenWrt snapshots](https://github.com/openwrt/openwrt/blob/master/package/system/rpcd/Makefile).
  As of October 13, 2026, the latest stable release, **OpenWrt 25.12.5**, still
  [uses an affected rpcd revision](https://github.com/openwrt/openwrt/blob/v25.12.5/package/system/rpcd/Makefile),
  so the CGI-IO workaround remains necessary for that release.
- Session access checks use JustClash's own status permission instead of
  unrelated UCI access. Removed console debug output from session checks and
  page lifecycle handlers.
- Added a dashboard-switching note: previously downloaded panel files must be
  removed manually before another panel can be downloaded into the shared directory.
- Fixed the migration filename in the shfmt workflow and updated English,
  Russian, and Simplified Chinese interface text.

### Upgrade Notes

- Replace HTTP overrides for the affected resource sources with HTTPS. Custom
  core servers must supply matching archive entries in `checksums.txt`.
- Review default and custom external sources before updating. A valid HTTPS
  connection and matching source-supplied checksum do not establish that the
  downloaded resource is trustworthy.
- The obsolete `mihomo_core_update_mode` option is ignored. Updates keep
  the old core through download and archive-verification failures, but do not
  provide rollback after removal or a failed extraction/write.
- Check custom partial-routing ruleset IDs for generated-name conflicts; see
  [Partial Interception](info/guides/rulesets.md#partial-interception).
- Refresh LuCI after upgrading. Follow [dashboard switching](info/guides/maintenance.md#switching-the-web-dashboard)
  when changing an already downloaded panel.

## [0.100.0] - 09102026

Stable release following **0.96.0**, consolidating the **0.98.0_rc1** and
**0.98.0_rc2** changes and the final IP-CIDR and Nodes fixes.

### Configuration Validation

- Configuration is validated once during initialization with OpenWrt's
  `/sbin/validate_data`, for both manual commands and procd. Schemas cover service,
  proxy, blocking, Mixed Port, final rules, and anonymous outbound/provider/group
  sections. Failures stop initialization before YAML or networking changes.
- Missing or empty options recover schema defaults in memory where available;
  saved UCI files are not rewritten. Invalid non-empty values are rejected,
  and optional fields without defaults remain optional.
- Centralized checks cover ports, numeric settings, modes, selectors, outbound
  names, routing marks, and five-field cron structure. Decimal and hexadecimal
  marks are accepted, reserved marks are rejected, and subscription/health-check
  URLs accept HTTP and HTTPS. Errors identify section types and option names
  without exposing values; runtime checks such as port availability stay separate.

### Firewall, DNS & Rulesets

- Client DNS **Drop** and **Hijack** now cover TCP and UDP in both routing modes,
  including enabled IPv6. The migration renames `nft_dns_udp_mode` to
  `nft_dns_mode`, preserving an explicitly configured new value.
- Conntrack reply traffic bypasses interception in prerouting and output.
  The bridge workaround disables IPv4/IPv6 bridge iptables hooks only when
  `br_netfilter` is loaded and the IPv4 hook is enabled, without unloading it.
- Refreshed resolver defaults and static host mappings, removed redundant
  DNS-policy/sniffer entries, and expanded the embedded DoH firewall lists.
- Fixed partial-routing IP-CIDR sets: 17 built-in entries, including Telegram and
  Discord voice, now use dual-stack text `.list` sources instead of binary MRS,
  matching the nftables loader and update watcher. IPv6 remains controlled by
  the IPv6 setting. Removed `antifilter-community-ipcidr`, `apple-ipcidr`, and
  `cloudfront-ipcidr` from the catalog.

### Hardware Identity & Credentials

- Real HWIDs prefer OpenWrt's label MAC, with validated active-interface MAC
  fallbacks, and use a full SHA-256 digest instead of a 14-character MD5 prefix.
  `sha256sum` is checked at startup. Failed generation omits real identity headers.
- Subscription identity headers now use `x-device-os` and `x-ver-os` in real and
  spoofed modes. Real OS versions and CLI status use OpenWrt's `VERSION_ID`.
  Custom identity values are preserved.
- API and Mixed Port passwords share a generator using separate random reads
  from `/dev/urandom`, producing 32 Base64 characters each. Pipeline and output
  checks detect generation failures; existing credentials remain unchanged.

### LuCI

- Deleting an outbound, group, or provider cleans up group membership and
  affected selections. Deleted outbound/group targets reset final rules and
  download paths to `DIRECT`, Mixed Port to `BY RULES`, and clear `Connect through`
  references, including JSON `dialer-proxy`. Empty groups remain for review.
  Cleanup uses pending LuCI changes and takes effect after **Save & Apply**.
- Group-node delay tests use the provider-specific API for provider nodes,
  fixing lookup failures previously displayed as timeouts. Standalone outbounds
  retain their existing test path.
- Select groups no longer receive invented health-check or lazy defaults;
  explicitly saved values remain supported. List-update controls, download
  limits, group check timeout/failure count, DNS port, and client interfaces have
  consistent non-empty settings. Download-limit defaults match LuCI's 10 MiB preset.
- Blocklist download choices are **DIRECT** and configured outbounds/groups;
  subscription downloads no longer offer **By rules**. Fake-IP exceptions warn
  about partial-routing bypass, and the Fake IP tab precedes Policies.
- Simplified status headings and OpenWrt version display, refreshed desktop
  User-Agent presets, and synchronized Russian and Simplified Chinese translations.

### Documentation & Maintenance

- Reorganized `info` around the [documentation index](info/README.md), with a
  rewritten quick start, task guides, concepts, references, and troubleshooting.
  Explained outbounds/providers/groups, connection chaining, `direct://` with
  interface binding and fwmark handoff, DNS/Fake-IP, and configuration lifecycle.
- Added `ubox` to package and container build dependencies for native validation.
  Removed duplicate validation and obsolete scanning, improved startup errors
  and scheduler failure handling, renamed the UCI migration, and cleaned YAML spacing.
- Updated the electronic cat logo and switched the README image to PNG.

### Upgrade Notes

- Back up your configuration. Newly enforced checks may reject previously
  tolerated invalid values, including those in disabled anonymous sections.
  Default recovery happens in memory and does not repair invalid saved values.
- Real HWIDs change, so subscription device limits may count the router as a new
  device. Spoofed HWIDs and existing passwords are unchanged.
- DNS **Drop**/**Hijack** now also affect TCP. Update scripts/backups to use
  `nft_dns_mode`; resolver-template changes apply to fresh installations and resets.
- Replace saved selections of the three removed IP-CIDR entries or add custom
  text rulesets; those selections are not migrated automatically.
- Custom images need `/sbin/validate_data` from `ubox`. Refresh LuCI after upgrading.

## [0.98.0_rc2] - 09102026

### HWID Headers

- **Correct header names:** Subscription requests now send `x-device-os` and
  `x-ver-os` instead of `x-os` and `x-os-version`, in both real and spoofed HWID
  modes. Existing custom identity values are preserved.
- **Version only:** Real-HWID requests use OpenWrt's `VERSION_ID` for `x-ver-os`,
  without the OS name or build description. The CLI status report also uses
  this version-only value.
- **Documentation:** Updated the UCI reference with the corrected header names
  and OS-version source.

## [0.98.0_rc1] - 08102026

### Configuration Validation

- **Native validation:** UCI configuration is checked once during initialization
  through OpenWrt's `/sbin/validate_data`. Schemas cover service, proxy, block,
  Mixed Port, final-rule, and anonymous proxy/provider/group sections. Manual
  startup and procd use the same path; failures stop initialization before
  YAML generation or networking changes.
- **Configuration self-recovery:** The new flow reconstructs missing or empty
  options from schema defaults wherever possible. Recovered values are
  available to readers and generators in memory for the current command;
  the saved UCI file is not rewritten. Invalid non-empty values are rejected
  rather than replaced, and optional fields without defaults remain optional.
- **Centralized checks:** Ports, numeric settings, modes, network selectors,
  outbound names, routing marks, and five-field cron structure are validated
  centrally. Decimal and hex routing marks remain supported, with reserved
  marks rejected. Subscription and health-check URLs accept HTTP and HTTPS.
  Repeated checks and fallback logic were removed from configuration readers.
- **Diagnostics:** Validation announces its start and reports failing section
  types and option names without exposing values. A failing anonymous section
  cannot be hidden by a later successful check. Runtime checks such as port
  availability remain separate.

### Firewall & DNS

- **TCP and UDP DNS:** Client **Drop** and **Hijack** modes now cover both
  transports on port 53, for IPv4 and enabled IPv6 in full and partial routing.
  Existing local-destination, interface, client, and source-port exclusions
  remain in place.
- **DNS migration:** `nft_dns_udp_mode` becomes `nft_dns_mode`. Migration carries
  forward the old selection when the new option is absent, preserves an
  explicitly configured new selection, and removes the retired option.
- **Reply bypass:** Both routing modes now bypass conntrack reply traffic in
  prerouting and output to avoid unnecessary interception of return traffic.
- **Bridge compatibility:** The workaround disables IPv4 and IPv6 bridge
  iptables hooks only when `br_netfilter` is loaded and the IPv4 hook is on.
  Changes apply to the current runtime; the module is not unloaded.
- **Resolver defaults:** Bootstrap defaults now include Google, Cloudflare,
  and DNS SB; main and proxy-server DoH defaults use Cloudflare and Google.
  Host mappings were expanded and redundant DNS-policy/sniffer entries removed
  in both templates. Embedded DoH firewall lists were also expanded.

### Hardware Identity & Credentials

- **HWID generation:** Real hardware identity now prefers OpenWrt's label MAC,
  with validated active-interface MAC fallbacks. Malformed, all-zero, and
  multicast values are rejected. HWIDs use a full 64-character SHA-256 digest
  instead of a 14-character MD5 prefix; `sha256sum` is checked at startup.
- **Identity failure:** If no valid real HWID can be generated, subscription
  requests omit the real device-identity headers instead of sending an empty
  or compiled placeholder identity.
- **Password generation:** API and Mixed Port credentials share one generator,
  drawing separate 24-byte random values from `/dev/urandom` and encoding each
  as 32 Base64 characters. `pipefail` and output checks detect read or encoding
  failures. Existing saved credentials are retained on upgrade.

### LuCI & Defaults

- **Routing cleanup:** Deleting an outbound, group, or provider in LuCI removes
  its group references and affected selected defaults. Deleted outbound/group
  targets reset final rules and download paths to `DIRECT`, and Mixed Port to
  `BY RULES`; matching `Connect through` references are cleared, including JSON
  `dialer-proxy` fields. Empty groups are retained for review. Changes take
  effect after **Save & Apply**; manual UCI deletions and renames are not covered.
- **Select groups:** The backend no longer invents missing health-check or lazy
  settings for `select` groups. Absent values are omitted from YAML; explicitly
  saved values remain supported. Other group types retain their defaults.
- **Fake-IP guidance:** Real-IP exception fields warn that changes in partial
  routing may make traffic bypass Mihomo. The Fake IP tab precedes Policies.
- **Required fields:** List-update controls, download limits, group check
  timeout/failure count, DNS listening port, and client interfaces now have
  consistent non-empty LuCI settings. Download-limit schema defaults match
  LuCI's 10 MiB preset; explicit limits remain unchanged.
- **Download choices:** Blocklist downloads offer **DIRECT** and configured
  proxies/groups, without **By rules** or **REJECT**. Subscription downloads
  no longer offer **By rules**.
- **Status page:** OpenWrt status shows the release version directly. Removed
  the redundant **Current status** heading and introductory description.
- **Presets:** Refreshed the embedded desktop User-Agent snapshot. Documented
  the three Mihomo memory/GC/thread settings as required.

### Packaging & Maintenance

- **Build dependencies:** Package dependencies, IPK/APK container, and Compose
  build definitions now declare `ubox` alongside `rpcd` for native validation.
- **Service cleanup:** Removed obsolete DHCP-pattern scanning and duplicate
  validation helpers, propagated schedule-installation failures, and clarified
  startup errors. Renamed migration to `99-justclash-migrate-config` and cleaned
  up generated YAML spacing.
- **Translations and version:** Synchronized Russian and Simplified Chinese
  translations. Both packages are version `0.98.0_rc1`.

### Documentation & Branding

- **Navigation:** Reorganized `info` around a single [documentation index](info/README.md),
  with configuration guides, concepts, references, and troubleshooting. Updated
  README links and reduced repeated explanations.
- **Configuration guides:** Reworked the quick start and explained how outbounds,
  providers, and groups fit together. Added DNS/Fake-IP guidance, a two-outbound
  `Connect through` example, and `direct://` plus fwmark handoff to another local
  service. Split controller TLS into its own guide and documented configuration
  validation, applying changes, and generated YAML reuse.
- **Reference and troubleshooting:** Corrected UCI descriptions against the
  implementation and clarified boot-only WAN waits, controller availability,
  and API/TLS failures.
- **Logo:** Replaced the project logo with the updated electronic cat design
  and switched the README image to PNG.

### Upgrade Notes

- **Review HWID-based device limits:** Real HWIDs change in source selection
  and digest format, so subscription servers may count the router as a new
  device. Custom spoofed HWIDs are unchanged.
- **Review DNS expectations:** Migrated **Drop**/**Hijack** settings now cover
  TCP as well as UDP. Update scripts and restored backups to use
  `nft_dns_mode`. Resolver-template changes apply to fresh installations and
  resets rather than replacing custom DNS settings.
- **Check validation errors:** Previously tolerated invalid values can stop
  initialization, including values in disabled anonymous sections. Defaults
  recover missing settings in memory, but do not repair invalid saved values.
  No reset is required for the DNS migration; back up manual configuration.
- **Custom images and UI:** Ensure `/sbin/validate_data` is available from
  `ubox`, and refresh LuCI after upgrading. Existing credentials remain valid;
  the new password format applies only when credentials are generated.

## [0.96.0] - 01102026

### Features & Enhancements

- **Reality ML-KEM override:** Routing → Proxy providers → Override now has an
  X25519-MLKEM768 switch for each provider. The switch is off by default. When
  enabled, JustClash emits a single `override-expr` entry in a JSON array. The
  expression sets `support-x25519mlkem768` only on imported nodes that already
  contain `reality-opts`; it does not create Reality settings on other nodes.

  For manually defined proxies under Routing → Proxies:

  - **URI mode:** A VLESS or VMess URI with a Reality public key gets the option
    when its query contains `support-x25519mlkem768=1`. The aliases
    `x25519mlkem768=1` and `support-x25519-mlkem768=1` also work.
  - **JSON object mode:** Add `"support-x25519mlkem768": true` inside the
    existing `"reality-opts"` object while keeping the other Reality fields.

- **Built-in lists:** Refreshed the shipped ruleset and blocklist catalogs used
  for built-in service data.
- **Desktop User-Agents:** Updated the generated desktop User-Agent snapshot
  used by the built-in presets.

### Security & Reliability

- **Service data source:** The packaged download location now points to the
  current ruleset and blocklist catalogs. An existing UCI setting is updated
  only when it exactly matches the previous packaged default, with or without
  a trailing slash. Custom sources remain unchanged.
- **Update errors:** RPC messages now include the failing command's numeric
  exit code, so LuCI no longer shows only a generic service-data failure. The
  standalone `resources data update` command logs the underlying curl exit
  code when a catalog download fails, without echoing the download URL in that
  message.
- **Upgrade migration:** Cleaned up legacy migrations and kept support for
  upgrades from the last four tags (`v0.90.13_rc4` through `v0.95.0_rc2`).
- **Package cleanup:** Removed the unused runtime loader; commands import their
  required runtime modules directly. Removed the invalid CI workflow.
- **Proxy provider User-Agent internals:** Refactored the existing preset
  resolution in the provider config generator without changing its behavior.

## [0.95.0_rc2] - 15092026

### Proxy URI Parsing

- **VLESS and VMess HTTP transports:** `type=tcp&headerType=http` now produces Mihomo HTTP transport with `http-opts`; `type=http` produces H2 transport with `h2-opts`. Link `path` and `host` are passed to the matching transport options, and `method` is passed to `http-opts` when present.
- **Certificate pinning:** VLESS, VMess, and Trojan links now accept `pcs` as an alias for `pinSHA256` and `fingerprint`.
- **Reality ML-KEM:** VLESS and VMess links emit `support-x25519mlkem768` only when a Reality public key is present. Trojan links no longer emit this option.
- **Parser state:** Shared host-and-port parsing now returns its result to each protocol parser instead of writing global variables, including for bracketed IPv6 hosts.

### Defaults & Configuration

- **Mihomo core source:** Fresh installations, configuration resets, and the standalone installer now use the slim kernel version by default. LuCI also offers the upstream repository as a preset and accepts custom `username/repo` entries. Existing repository selections remain unchanged on upgrade.

### Logging

- **Service logs:** JustClash and piped Mihomo messages now use the OpenWrt system log only. The separate runtime log file is no longer written; the CLI and RPC log commands read system-log entries.

## [0.95.0_rc1] - 10092026

### Features & Enhancements
- **Unified traffic interception:** A single **Create nftables** switch now enables interception for both client devices and traffic generated by the router. Client and router exclusions remain independently configurable.
- **Reliable DNS recovery:** JustClash now remembers the DNS settings it actually changed and restores that saved state before applying a new configuration. DNS recovery also works after DNS management is disabled or its listening port is changed.
- **DNS restoration:** Each JustClash DNS apply configures Mihomo as the only upstream. DNS servers added manually afterwards are preserved when JustClash restores the previous dnsmasq configuration.
- **Mixed Port authentication:** Fresh installations and configuration resets now create a default user with a random 64-character password. Existing installations keep their current authentication settings.
- **Command-line interface:** Commands are now grouped by purpose for resources, schedules, logs, versions, diagnostics, and configuration. Arguments are validated more strictly, and destructive actions require confirmation.
- **RPC API:** Diagnostics, hardware identity, configuration display, and resource updates now use a smaller, consistent set of methods. The RPC service is included with the main JustClash package, including installations without LuCI, and is reloaded automatically after package changes.
- **LuCI JSON proxies:** Object mode now accepts either one proxy object or an array containing exactly one proxy object and removes the array wrapper when saving. A new **Add in bulk** toolbar action imports an array into separate unsaved proxy entries for review before the configuration is saved or applied.

### Security & Reliability
- **Core downloads:** HTTP errors, damaged archives, decompression failures, storage errors, and permission failures now stop an update instead of leaving an invalid file marked as executable.
- **Installer checks:** The standalone installer now uses the same strict download and archive checks while retaining checksum verification.
- **DNS recovery:** If the previous DNS configuration cannot be restored safely, JustClash stops before applying new DNS settings and preserves the saved state for manual recovery.
- **Startup checks:** JustClash now verifies all required routing, port-inspection, process-management, and archive tools before starting.
- **Safer maintenance commands:** Core removal and configuration reset prompt for confirmation; unattended scripts must confirm explicitly.
- **Safer logs:** Unsupported or invalid proxy links are identified by proxy name without writing the full link, which may contain credentials, to the service log.
- **Service exit status:** Startup and shutdown now report DNS restoration and core-stop failures instead of returning success after incomplete cleanup.

### Bug Fixes
- **Router traffic:** Fixed configurations where router interception was enabled without the complete transparent-proxy and policy-routing path.
- **IPv6 partial routing:** Fixed interception of IPv6 Fake-IP traffic, destinations, and source networks for both clients and the router in partial routing mode.
- **IP blocklists:** Text-based IP blocklists are now included in partial interception, allowing their block actions to take effect.
- **Local rulesets:** Fixed local ruleset files being rejected after they were selected in routing or blocking settings.
- **Provider identity spoofing:** Fixed spoofed identity mode exposing real router information when custom fields were empty. Hardware ID, operating system, operating-system version, and device model can now be configured independently.
- **Mixed Port:** A saved but disabled Mixed Port no longer causes false port-conflict errors.
- **Proxy group checks:** LuCI and the backend now use the same health-check interval setting.
- **VMess links:** LuCI now accepts VMess links already supported by the backend.
- **IPv6 proxy links:** VMess, VLESS, Trojan, Hysteria2, SOCKS5, and Shadowsocks links preserve bracketed IPv6 server addresses. Ambiguous unbracketed IPv6 addresses are rejected with an error.
- **Shadowsocks links:** Fixed a parsing error that could make valid Shadowsocks nodes disappear.
- **Generated configuration:** Escaped backslashes and control sequences are preserved instead of being interpreted a second time while JSON is assembled.
- **URI parsing:** Temporary parser state no longer leaks from one parsed link into later operations.
- **Diagnostics:** Failed ping checks now return a failure status instead of appearing successful because logging completed.
- **Time synchronization:** LuCI now treats a missing time-synchronization setting as disabled, matching the existing service and reset defaults.
- **Connection display:** Mihomo connections with the `Inner` type are now shown as internal endpoints rather than ordinary address-and-port pairs.
- **LuCI rendering:** Fixed minor style-ordering issues on the rules, realtime log, and service log pages.
- **LuCI proxy objects:** Raw proxy objects are validated according to their Mihomo type, including WireGuard's simplified and multi-peer forms, endpointless proxy types, and Mieru port ranges.
- **LuCI status:** The status page no longer waits for Mihomo controller timeouts or opens monitoring sockets while the service is stopped.

### Defaults & Configuration
- **Firewall actions:** The **Reject** choice was removed from QUIC, DoT, DoH, and DoQ firewall settings. Existing values are migrated to **Drop**. Mihomo routing and blocklist actions named `REJECT` are unchanged.
- **IPv6 validation:** An IPv6 Fake-IP range is now required when IPv6 interception is enabled.
- **Direct proxy links:** Generated direct proxy entries no longer enable TCP Fast Open automatically.
- **User-Agent presets:** The bundled desktop browser identity list has been refreshed, and fixed browser-version presets were removed from LuCI. Custom values remain supported.

### Packaging, Migration & Documentation
- **Automatic migration:** The retired router-specific nftables switch is removed while the existing **Create nftables** value is preserved. If that remaining switch was enabled, it now covers both clients and the router.
- **DNS backup migration:** Complete dnsmasq backups created by earlier JustClash versions are restored and removed automatically when their active settings still match the legacy applied state; ambiguous or externally modified states remain untouched for manual recovery.
- **Package dependencies:** The main package and container build definitions now include the RPC service dependency, preventing incomplete backend installations.
- **RPC package compatibility:** The main package installs its RPC helper under the separate `justclash-core` object name, so it can coexist with the helper shipped by older LuCI packages during upgrades.
- **CI and formatting:** Automated checks now cover the current RPC location and the configuration migration script.
- **Maintenance:** Duplicate download paths, small one-purpose modules, and unnecessary wrappers were consolidated to reduce maintenance overhead without changing user configuration.
- **Documentation:** Updated the quick start, routing, DNS, rulesets, blocking, Mixed Port, security, updates, removal, command-line, configuration, and RPC documentation. LuCI translations were synchronized.
- **Version:** Both JustClash packages are now version `0.95.0_rc1`.

### Upgrade Notes
- **No configuration reset is required.** Existing settings are migrated automatically.
- **Review router interception.** If the former client **Create nftables** switch was enabled, it now enables interception for both clients and the router. A router-only legacy setting is not carried forward; review the unified switch and router exclusions before restarting.
- **Review firewall actions.** Restoring an older configuration backup may reintroduce retired **Reject** values; replace them with **Drop** in the four firewall settings.
- **Review Mixed Port authentication.** Existing credentials are intentionally unchanged. Generated credentials appear only on a fresh installation or after configuration reset.
- **Update scripts and integrations.** Scripts using the former flat command names and third-party clients using old RPC methods must be updated. See `info/13_ubus-api.md` for the current interface.
- **Refresh LuCI in the browser** after upgrading so updated pages and translations replace cached assets.


## [0.92.0] - 30082026

### Features & Enhancements
- **DNS enforcement:** Added configurable handling for external client UDP DNS traffic with **By rules**, **Drop**, and **Hijack** modes. Hijack redirects requests to the router DNS service for both IPv4 and IPv6 while preserving router-local, private-network, excluded-interface, excluded-client, and excluded-port traffic.
- **LuCI / DNS:** Moved Mihomo DNS configuration out of the Proxy page into a dedicated top-level **DNS** page and navigation entry, keeping DNS settings easier to find and maintain.
- **LuCI / Controller:** Added an explicit unspecified controller-bind state for listening on all IPv4 interfaces while retaining logical-network selection for restricted access.
- **Logging:** Added a private runtime log at `/tmp/justclash/justclash.log` with directory ownership, symlink, and permission checks while continuing to mirror messages to OpenWrt syslog. The separate file preserves JustClash and Mihomo history during long uptimes within the current boot when OpenWrt `logd` evicts older entries from its bounded ring buffer.
- **LuCI / Logs:** Renamed **System logs** to **Service logs**, switched the page to the dedicated JustClash/Mihomo runtime log, and increased page retrieval from the CLI default of 40 to the most recent 400 lines.
- **CLI / Logs:** Split `logs` (`log`, `l`) for the dedicated runtime file from `systemlogs` for filtered OpenWrt syslog output, with an optional line-count argument for both commands.
- **Routing UX:** Added dynamic proxy, proxy-group, and provider choices to proxy-group editors and excluded the group currently being edited to prevent accidental self-references.
- **YAML generation:** Added multi-value support for repeated `hosts` and `nameserver-policy` matchers, deduplicating values and emitting valid arrays instead of overwriting earlier entries.
- **YAML cache:** Expanded regeneration tracking to include the generator revision, resolved controller address, dashboard URL settings, and built-in and user ruleset file contents, preventing stale YAML reuse after package or ruleset updates.

### Security & Reliability
- **Controller exposure:** Invalid controller networks and selected networks without an IPv4 address now abort startup instead of silently exposing the API controller on every interface. Listening on all interfaces requires the explicit unspecified value.
- **Controller regeneration:** Refreshed network state before resolving the controller bind address and included that address in the runtime configuration hash, so the next service start or reload regenerates YAML after an address change instead of reusing a stale bind address.
- **Custom rulesets:** Strengthened location validation with length limits, control-character rejection, credential-free HTTP(S) URLs, safe absolute local paths, and file extensions appropriate for domain or IP-CIDR rulesets.
- **Custom rulesets:** Added length and control-character validation for Authorization values and normalized editable fields before validating and saving them.
- **Custom rulesets:** Replaced parallel two-file writes with sequential writes backed by both original files; a failed save now restores previous content and reports an incomplete rollback separately.
- **Startup checks:** Removed the option to skip environment checks so compatibility fixes and non-critical conflict detection always run before service startup.
- **Core updates:** Unsupported OpenWrt architectures now fail explicitly instead of falling back to an AMD64 download, and architecture validation happens before an existing Mihomo binary is removed.
- **Installer:** Applied the same strict architecture detection to the maintenance installer and update workflow.
- **Downloads:** Consolidated curl invocation and added an explicit option terminator so download URLs cannot be interpreted as command-line options.
- **API TLS:** Moved default controller certificate and key locations into the package-owned configuration directory and updated migration defaults accordingly.

### Bug Fixes
- **Routing:** Removed the invalid `no-resolve` suffix from generated `SRC-IP-CIDR` rules so source-address routing is emitted in Mihomo-compatible form.
- **Controller bind:** Corrected the unspecified-network sentinel so it intentionally generates an all-IPv4 bind address instead of failing interface lookup.
- **Firewall bypasses:** Extended both full and partial interception paths with explicit bypasses for router-local destinations and private IPv6 ranges so this traffic does not fall through to TProxy processing. Private IPv4 ranges were already bypassed.
- **YAML formatting:** Fixed proxy-group indentation to match the surrounding generated document.
- **LuCI / CIDR:** Aligned the client bypass validator with its description by accepting either an IPv4 address or an IPv4 CIDR subnet.
- **LuCI / Filters:** Stopped splitting and compiling filter expressions on `|`, which is a valid regular-expression operator; validation now enforces only a length limit and rejects control characters.
- **LuCI / Cron:** Clarified that scheduled tasks accept a simple five-field cron form with only `*` or one numeric value per field, matching the implemented validator.
- **LuCI / Geodata:** Replaced copied descriptions with separate proxy, proxy-group, and block explanations and corrected the geodata auto-update description.
- **LuCI / Clipboard:** Localized connection summaries and switched byte formatting to IEC units that match the formatter's base-1024 calculations.
- **LuCI / Text:** Corrected built-in, GitHub, and dashboard naming; removed a duplicate sniffer CSS selector; and replaced a dynamically constructed gettext key with extractable preset labels.
- **LuCI / Presets:** Made numeric preset values visible alongside readable units and localized log-level choices without changing the stored values.
- **Logging:** Updated realtime-log level handling for localized option objects and kept file and syslog severity labels consistent.

### Defaults & Configuration
- **DNS defaults:** Expanded bootstrap host records to retain multiple resolver addresses for one matcher and aligned DNS cache and Fake-IP defaults between UCI, runtime fallbacks, and LuCI.
- **DNS policy:** Expanded and reorganized resolver policies for Russian public, government, regulated, payment, fiscal, POS, and media services without exposing individual entries in release notes.
- **Compatibility lists:** Expanded and sorted Fake-IP and sniffer compatibility exclusions, mirrored applicable resolver-policy services into sniffer exclusions, and removed NTP/time entries from sniffer where protocol sniffing cannot use them.
- **Runtime defaults:** Changed the new-install defaults to a DNS cache size of 4096 entries, Fake-IP TTL of 10 seconds, `GOGC=50`, 15-second keep-alive idle time, and a 60-minute core NTP interval.
- **Update defaults:** Changed the default built-in ruleset refresh interval to 48 hours, geodata refresh interval to 24 hours, and delayed-start preset to 10 seconds.
- **User-Agent:** Refreshed the bundled desktop browser User-Agent snapshot and changed array construction so the random selector cannot target uninitialized entries.
- **Translations:** Rebuilt and cleaned the Russian, Simplified Chinese, and gettext template catalogs, including previously fuzzy or untranslated UI strings.

### Packaging, Migration & Documentation
- **Dependencies:** Added the nftables NAT and FIB kernel modules required by DNS hijacking and local-destination checks to package and container-build dependencies.
- **Conflicts:** Declared Forkop service and LuCI packages as conflicts with JustClash transparent routing.
- **Post-install:** Removed duplicate legacy API-password randomization while preserving placeholder-based password generation through the shared configuration reset module for installation and migration.
- **Migration:** Added the UDP DNS mode with a safe **By rules** default, removed the deprecated environment-check bypass, and supplied package-owned TLS paths when those options are missing.
- **Documentation:** Updated routing, ruleset, UCI, CLI, security, log-page, installation, and upgrade documentation for the new DNS, controller, logging, and generated-YAML cache behavior.

### Upgrade Notes
- **Configuration:** No UCI reset is required. Migration adds missing options and removes only the deprecated environment-check bypass; existing user-selected runtime values remain unchanged.
- **Controller:** Verify the selected controller network before upgrading. A missing or address-less selected network now blocks startup rather than broadening API exposure; choose the unspecified option only when listening on every IPv4 interface is intentional.
- **Firewall:** DNS hijack requires the newly declared nftables NAT and FIB dependencies. Package managers should install them automatically with the service package.
- **LuCI:** A browser hard refresh is recommended after upgrading because DNS navigation, translated labels, and the logs page changed.

## [0.90.13_rc4] - 14082026

### Features & Enhancements
- **Partial routing:** Added source-address interception for manual per-proxy and proxy-group source CIDR rules, with dedicated IPv4 and IPv6 nftables sets populated from a generated source-IP cache.
- **LuCI / Routing:** Extended manual source and destination CIDR fields to accept both IPv4 and IPv6 networks and updated their labels, descriptions, and validation accordingly.
- **LuCI / Service:** Restored the **Enable on boot** / **Disable on boot** action on the Status page through dedicated RPC methods protected by the JustClash write ACL.

### Bug Fixes
- **LuCI / Nodes:** Applied Mihomo mode changes consistently by normalizing mode values, suppressing duplicate change requests, closing existing connections after a successful switch, and refreshing node state.
- **LuCI / Realtime logs:** Prevented redundant log-stream reconnections and resets when the selected log level is empty or unchanged.

### Refactoring & Maintenance
- **Runtime:** Added an atomically promoted, sorted, and deduplicated source-IP sidecar cache and included it in generated-workdir cache validation and nftables cold-start population.
- **Translations:** Synchronized Russian, Simplified Chinese, and template catalogs for the new routing and service controls.

### Upgrade Notes
- **Configuration:** No UCI migration or configuration reset is required. The new source-IP runtime cache is generated automatically when the service configuration is rebuilt.
- **LuCI:** A browser hard refresh is recommended after upgrading to load the updated interface assets.

## [0.90.13_rc3] - 07082026

### Features & Enhancements
- **LuCI / Configuration:** Restored **Show Mihomo config** and **Show service config** actions on the Status page.
- **LuCI / Configuration:** Added redacted configuration previews with **Copy JSON**, plus an explicit **Copy JSON unsafe** action that fetches the unredacted configuration only when requested and copies it without rendering it in the dialog.
- **RPC / ACL:** Added dedicated safe and unsafe configuration-dump RPC methods; redacted methods are available through the read ACL, while unredacted methods require the JustClash write ACL.
- **Installer:** Restricted release downloads to the expected JustClash service, LuCI, and selected translation packages instead of treating every release asset as installable.

### Bug Fixes
- **LuCI / Proxy providers:** Fixed the provider delay-test button by using Mihomo's provider-specific per-proxy health-check endpoint and filtering out proxy types that cannot be tested.
- **Installer:** Fixed English/no-translation selection, propagated package download failures, and avoided continuing into installation after an incomplete download.
- **Service:** Replaced ambiguous proxy-provider name/subscription validation with an explicit condition and documented callback-only helper functions for ShellCheck.

### Refactoring & Maintenance
- **URI:** Renamed the generic `simple_proxy` parser module to `socks5` while preserving SOCKS/SOCKS5 URI behavior.
- **Translations:** Synchronized Russian, Simplified Chinese, and template catalogs for the restored configuration actions and unsafe-copy label.

### Security & Upgrade Notes
- **Unsafe config copy:** The unredacted JSON may contain credentials and other secrets. It is restricted to the write ACL and is retrieved only after the explicit **Copy JSON unsafe** action.
- **Upgrade:** No UCI migration or configuration reset is required for these changes. A browser hard refresh is recommended after upgrading LuCI assets.

## [0.90.13_rc2] - 31072026

### Features & Enhancements
- **CI/CD:** Pinned all GitHub Actions to full 40-character commit SHAs in `release.yml` for supply chain security (Second try).
- **CI/CD:** Added automated `SHA256SUMS` checksum generation for published `.ipk` and `.apk` release assets.
- **Mihomo:** Enhanced `lib/nodes.js` proxy normalization to merge provider nodes following upstream Mihomo `/proxies` API changes.
- **LuCI:** Restored the dedicated **System logs** (`logread`) view in `pages/system_logs.js` and reinstated its LuCI navigation menu item.
- **RPC:** Migrated system log retrieval to a native `ubus` RPC endpoint (`justclash.systemlogs`) with explicit `rpcd` exec plugin and ACL declarations.
- **Config:** Updated REST API password placeholder generation logic to ensure strong, unique credentials.

### Bug Fixes
- **LuCI:** Fixed `ReferenceError` during connection list export in `pages/connections.js` by invoking `connectionsModel.matchesFilters`.
- **LuCI:** Fixed filtered rows copying and resolved ACL permissions for `ubus`/`rpcd` calls.
- **LuCI:** Fixed "Unknown nodes" info rendering following Mihomo core v1.19.28 API updates.
- **Service:** Refactored `config_reset` routine to guarantee proper configuration resets and clean fallback defaults.
- **Docs:** Updated OpenWrt version compatibility statements in `README.md` to explicitly declare support for both OpenWrt 25.x (APK) and OpenWrt 24.x (IPK).

### Refactoring & Code Quality
- **Architecture:** Standardized domain function prefixing across all shell modules (`str_*`, `sysinfo_*`, `val_*`, `file_*`, `fmt_*`, `preflight_*`, `core_*`, `_dnsmasq_*`, `nft_*`, `uri_*`, `user_agent_*`, `ntpd_*`) to eliminate global function namespace pollution in BusyBox `ash`.
- **Linting:** Consolidated repetitive `# shellcheck disable=` directives across `justclash.sh`, `helpers.sh`, `config.sh`, and `strings.sh`.
- **Translations:** Synchronized translation catalogs (`ru`, `zh_Hans`) for System logs, RPC, and UI updates.

## [0.90.13_rc1] - 29072026

### Features & Enhancements
- **IPv6:** Added end-to-end optional IPv6 support across DNS, Fake-IP, policy routing, TProxy interception, nftables sets, static IPs, and IP-CIDR rulesets.
- **IPv6:** Added IPv6-aware DNS validation and configuration controls, including a dedicated Fake-IP range and IPv4/IPv6 ruleset population.
- **Routing:** Added per-proxy, proxy-group, and proxy-provider IP version selection together with interface and routing-mark overrides.
- **Routing:** Changed the default routing mode from full interception to partial interception for new installations.
- **URI:** Added VMess URI support and substantially expanded Shadowsocks, Trojan, VLESS, Hysteria2, and plugin option compatibility with upstream parser behavior.
- **URI:** Added support for additional transports and TLS extensions, including WebSocket, gRPC, HTTP upgrade, Reality, ShadowTLS, ReTLS, JLS, ALPN, fingerprints, and packet encoding options.
- **Headers:** Added dynamic User-Agent presets for random popular browsers, JustClash, and Mihomo, plus real or spoofed provider HWID headers.
- **Runtime:** Added configurable `GOMEMLIMIT`, `GOGC`, and `GOMAXPROCS` controls for balancing router memory and CPU usage.
- **Runtime:** Raised the service process priority and improved startup environment variable naming and propagation through procd.
- **API:** Allowed local loopback clients to bypass mixed-port authentication while preserving authentication for remote clients.
- **LuCI:** Added IPv6 service, DNS, Fake-IP, outbound, group, and provider controls with client-side validation.
- **LuCI:** Redesigned status, connections, nodes, routing, rules, rulesets, and log views with responsive layouts and consistent styling.
- **LuCI:** Added connection detail export, provider traffic and expiry information, manual provider updates, WebSocket-backed live data, and clearer status summaries.
- **LuCI:** Added kernel tuning controls and standardized interval, timeout, cache, and memory presets.
- **LuCI:** Changed the default ruleset update interval to 24 hours.
- **Release:** Added `_rcN` prerelease tag support to the release workflow while keeping package versions synchronized with tags.
- **Installer:** Replaced release-channel discovery with exact release selection through `--custom_version`, avoiding the need to download and process the full release list.
- **Service:** Added the synthetic `direct://` outbound parser as an isolated `virtual_direct` URI module.
- **LuCI:** Added a dedicated Override group for proxy-provider options and made the Mihomo User-Agent preset the default.
- **LuCI:** Renamed status actions to clearly distinguish active ruleset updates from built-in data updates.

### Bug Fixes
- **IPv6:** Replaced the default ULA Fake-IP6 pool with the dedicated IPv6 benchmarking prefix to avoid dnsmasq rebind filtering and client routing failures.
- **URI:** Fixed `dialer-proxy` propagation for direct outbound links and aligned parser edge cases with supported Mihomo fields.
- **Firewall:** Fixed IPv6 nftables and policy-routing handling and simplified TProxy rule generation for dual-stack operation.
- **Diagnostics:** Expanded secret redaction for generated YAML and UCI output while preserving non-secret DNS diagnostics.
- **Service:** Prevented maintenance-only scheduling and update settings from unnecessarily invalidating the generated runtime configuration.

### Refactoring
- **Service:** Replaced the legacy top-level TProxy port with explicit IPv4 and IPv6 listeners and simplified the associated nftables integration.
- **Service:** Simplified command dispatch, added the proxy-add command entry point, and removed obsolete standalone cron-management CLI commands.
- **Service:** Consolidated runtime variable naming, IPv6 resolver handling, diagnostic output, ruleset caches, and generated configuration buffers.
- **Service:** Split the main shell controller into focused configuration, runtime, YAML, URI, compatibility, and helper modules with shared constants and explicit entry points.
- **LuCI:** Reorganized views into `pages`, reusable `lib`, and backend `api` modules, reducing page-level coupling and duplicated lifecycle logic.
- **LuCI:** Centralized realtime and system log normalization, row creation, and bounded buffering in a shared log helper.

### Packaging, Migration & Documentation
- **Packaging:** Added certificate bundle and timezone data dependencies to containerized IPK and APK builds and installed the shared User-Agent module with the service package.
- **Migration:** Added upgrade handling for IPv6 defaults, kernel tuning options, provider header renames, and the new real/spoofed HWID modes.
- **Translations:** Updated Russian, Simplified Chinese, and translation template catalogs for the expanded LuCI interface.
- **Docs:** Updated routing, UCI, CLI, and installer documentation, including exact stable and release candidate selection.

## [0.73.0] - 10072026

### Bug Fixes
- **Service:** Fixed missing `SAFE_PATHS` registration for user-defined local rulesets and API TLS keys when startup configuration regeneration is skipped.

### Refactoring
- **Service:** Centralized safe path resolution into a single startup routine (`core_prepare_safe_paths`) that dynamically resolves paths from UCI configurations and user ruleset databases on startup, removing redundant directory resolution logic from ruleset compilation.
- **LuCI:** Cleaned up the main status page layout by commenting out redundant section titles and description texts.

## [0.72.13] - 07072026

### Features & Enhancements
- **Service:** Added support for Partial Interception Mode (Partial Route), selectively redirecting only Fake-IP ranges and matched IP-CIDR rulesets to the proxy.
- **Service:** Implemented an event-driven ruleset synchronizer using `inotifywait` to monitor changes in the ruleset cache folder and dynamically stream IP updates to active `nftables` sets in under 1ms.
- **Service:** Added physical symlink resolution support to the ruleset monitor to ensure `inotify` correctly tracks updates when persistent flash rulesets are enabled.
- **Service:** Added script-level checking to prevent starting multiple duplicate instances of `justclash.sh start` and recursive termination of background monitoring processes on stop.
- **LuCI:** Redesigned the realtime logs and system logs pages to cap terminal heights at `65vh` with scroll-lock prevention logic.
- **LuCI:** Added "Routing mode" selector (Full vs. Partial Interception) in service settings and restructured interface option dependencies for router-level traffic rules.
- **Service:** Updated default ruleset URLs in `rulesets.txt` and `block.rulesets.txt` to explicitly target the `@main` branch on jsdelivr CDN.
- **Service:** Added support for configuring custom DNS hosts maps (`hosts` UCI list) in the proxy configuration and pre-populated bootstrap mappings for major DNS providers.
- **Docs:** Updated internal documentation guides and README compatibility statements to explicitly guarantee support only for OpenWrt 25.x or newer.
- **Docs:** Deprecated the standalone `direct_rules` configuration section, consolidating all direct bypass routing rules under the standard `DIRECT` outbound in the Routing tab.
- **Service:** Suppressed ShellCheck linting warnings (`SC2086` and `SC2181`) inside the main controller script to ensure 100% clean static analysis.
- **Service:** Fixed `/etc/openwrt_release` and `/etc/os-release` sourcing warnings (`SC1091`) inside the maintenance utility script.

## [0.60.0] - 27062026

### Features & Enhancements
- **Service:** Added full support for AGE encryption (parsing keys and injecting headers into provider requests).
- **Service:** Added customizable GeoData database download source URLs and options.
- **Service:** Added a scheduled start and stop feature governed by custom cron string configurations.
- **Service:** Refactored service start process: implemented validation check for port configurations and a dynamic waiting loop to check when busy ports become available.
- **Service:** Added package conflict resolution checks to automatically remove standard JSON processing tools before installing extended versions.
- **Service:** Rolled back per-section custom Fake-IP logic, removing obsolete parameters and introducing simplified global Fake-IP exclusions.
- **Service:** Added controlled Fake-IP generation logic based on excluded rulesets in the DNS configuration section.
- **Service:** Added default node fallback routing logic and controls for proxy groups.
- **Service:** Refactored and optimized request headers generation (supporting HWID, Authorization token, User-Agent, and AGE public keys).
- **Service:** Simplified temporary file and directory management in configuration generation.
- **Service:** Added base64 utility dependency validation to the required tools checks.
- **Service:** Optimized the diagnostic report viewer, adding detailed descriptions for other active DPI bypass tools.
- **Helpers:** Optimized list formatting in helpers to run completely in-memory without spawning subprocesses.
- **URI:** Optimized proxy link parsing by replacing external command subprocesses and forks with native shell string expansion methods.
- **Logging:** Aligned Mihomo log severity and facility levels directly with syslog priorities (`user.info`, `user.warning`, `user.err`, `user.debug`), formatting them to match the standard JustClash syslog style and enabling native LuCI status badge color mapping.
- **Logging:** Implemented a unified streaming pipeline `log_piped` supporting both logrus key-value formats (`time="..." msg="..."`) and standard bracket formats (`INFO[...]`) for robust log parsing under any runtime mode.
- **Logging:** Added automatic error and warning keyword classification for fallback log lines.
- **LuCI:** Added user interface controls, input fields, and validation rules for AGE encryption keys.
- **LuCI:** Added new interface options for scheduled cron tasks (start, stop, and updates schedules).
- **LuCI:** Added input fields for custom GeoData database URLs in the service settings tab.
- **LuCI:** Added default node selection controls for proxy groups.
- **LuCI:** Added a group type selector for proxy group settings.
- **LuCI:** Redesigned the connections page layout: grouped control options on the left, changed test delay button color to green, and improved readability of the "Current" status badges.
- **LuCI:** Refactored main navigation tab positions and adjusted layout designs for consistency across screens.
- **LuCI:** Enhanced search logic and result matching filters on the rules tab.
- **LuCI:** Fixed mobile responsive layout rendering, aligning font sizes and visual elements for consistent viewing on mobile browsers.
- **LuCI:** Disabled inline editing for proxies, proxy providers, and proxy group names in routing tables to prevent accidental reference breaks.
- **Makefile:** Added `zoneinfo-all` dependency to ensure correct timezone and local time resolution inside the Go binary.
- **Makefile:** Corrected install filenames and file copy procedures.
- **Migration:** Added migrations to clean up reverted Fake-IP configurations and automatically remove obsolete UCI ruleset exclusions.
- **Translations:** Refactored translation scripts and updated Russian (`ru`) and Chinese (`zh_Hans`) translation files.
- **Docs:** Updated all documentation manuals, normalizing terminologies to refer to "generating" configurations rather than "compiling" them.

### Bug Fixes
- **Service:** Fixed system log reading filters in diagnostics.
- **Service:** Fixed fake trigger checking logic for `/etc/resolv.conf` file changes.
- **Service:** Fixed incorrect exit behavior on nftables errors and resolved redundant firewall stop calls.
- **Service:** Resolved a "ruleset not found" warning message in configuration generation.
- **InitD:** Silenced console output verbosity during service stop commands.
- **Makefile:** Fixed `/postrm` post-removal script to ensure `/tmp` directories are cleaned up correctly.
- **LuCI:** Fixed a bug where a disabled state would get stuck in the nodes tab.
- **LuCI:** Fixed form input validators to properly allow empty/optional fields.
- **LuCI:** Fixed visibility conditional dependencies on the realtime logs page and preserved hidden GeoData/TLS configuration options on save.
- **LuCI:** Solved input validation bugs in the security tab.

## [0.50.3] - 14062026

### Bug Fixes
- **LuCI:** Fixed Hardware ID option visibility and layout rendering in the Proxy Provider edit modal by marking it as modal-only and binding it to the correct tab.

## [0.50.2] - 14062026

### Security
- **Service:** Added TLS encryption support for the Mihomo REST API controller along with automatic settings migration.
- **Service:** Added CORS control configuration for secure connections from external web dashboards.
- **LuCI:** Added a TLS toggle switch for the Mihomo REST API controller in the user interface.

### Features & Enhancements
- **Service:** Expanded the bypassed ports feature in firewall configuration to filter both destination and source ports.
- **Service:** Improved configuration generator robustness by implementing strict type, port range, and integer validation check functions with fallback defaults for all user settings.
- **Service:** Refactored cron scheduled tasks management on startup, resolving out-of-sync cron logic and implementing automatic verification and correction of crontab entries.
- **Service:** Added checks to prevent starting multiple concurrent instances of the service script.
- **Service:** Added a static virtual hosts section inside the generated configuration containing local resolution mappings for DNS-over-HTTPS and DNS-over-TLS bootstrap domains to prevent resolution loop issues during cold starts.
- **Service:** Added a setting to the DNS configuration to ensure that the inline hosts section is utilized.
- **Service:** Optimized configuration generation by passing section handlers' values using global variables instead of spawning multiple temporary files, preventing CPU-heavy file creation and removal fork cycles on low-resource routers.
- **Service:** Refactored configuration builders to use local in-memory templates within the main service script instead of inline string-building complexity.
- **Service:** Removed external command calls and subshell forks in device hardware header formatting by refactoring it to use local template helpers.
- **Service:** Added a standalone CLI command to generate and display the device's unique Hardware ID.
- **Service:** Refactored diagnostic report view and added support for detecting active DPI bypass applications alongside other bypass tools.
- **Service:** Added automatic clearing of global variables and caches at the end of configuration generation to free RAM on memory-constrained router platforms.
- **Service:** Optimized Hardware ID generation by caching network interface dump and device status outputs in local shell variables, avoiding duplicate external query calls, and replacing multiple piped subprocesses with native filter logic.
- **Service:** Added fallback checks in Hardware ID generation to handle edge cases where physical interfaces or MAC addresses return empty or null values.
- **Service:** Optimized configuration assembly by skipping expensive ruleset compilation and parsing steps for configuration sections that contain no active or enabled rulesets.
- **Service:** Removed obsolete, unused custom ruleset compilation functions from the service script.
- **Service:** Enforced exit code preservation when trapping signals during manual foreground service execution.
- **Helpers:** Replaced slow external command subprocess calls in list formatting with native shell in-memory replacements to avoid forks.
- **Helpers:** Rewrote JSON escaping and quoting helper functions to run completely in-memory using native shell string substitutions with zero subprocess forks, and removed the duplicate quoting helper function.
- **Helpers:** Optimized path validation by rewriting the path uniqueness checks and list concatenation entirely within native shell string operations without subprocesses.
- **Helpers:** Introduced global constants for carriage return, line feed, and tab characters to avoid repeating character allocation commands in helper functions.
- **Logging:** Simplified and optimized the internal logging framework by removing redundant log level conversion and normalization helpers, resolving log facility names directly using native conditional statements.
- **LuCI:** Fixed visibility of the Hardware ID option inside the Proxy Provider editing modal by placing it under the correct tab settings.
- **LuCI:** Updated port bypass option descriptions to reflect source and destination port matching, simplified controllers, and fixed the visibility of the Hardware ID input field.
- **LuCI:** Replaced duplicate formatting helper functions with shared helper module calls, reducing browser script size and unifying user interface formatters.
- **xhttp:** Extended the URI parser to handle all custom transport configuration parameters.
- **xhttp:** Resolved potential YAML unmarshalling issues by ensuring that session length parameters are parsed and stored as string values rather than numbers.
- **xhttp:** Refactored local variable declarations and assignments in the URI parser by separating them, preventing shell keywords from masking command failure exit codes.
- **xhttp:** Cleaned up parser namespace pollution by removing duplicate and redundant helper functions that were already defined globally.
- **Makefile:** Added bundle package to package dependencies to ensure out-of-the-box HTTPS downloads work properly.
- **Development:** Normalized line-endings to enforce LF for all shell scripts, preventing carriage return parser errors on the target operating system when checked out or built on other platforms.
- **Migration:** Updated the post-install/upgrade configuration migration script to populate new REST API TLS settings and clean up deprecated, obsolete options.

### Bug Fixes
- **Service:** Fixed global scope leakage of the authorization variable inside ruleset compilation.
- **Service:** Fixed a typo where routing mark was checked before being parsed.
- **Service:** Resolved out-of-sync cron validation bugs on startup.
- **Service:** Cleaned up unused configuration builder variables and simplified global logging logic.

### Documentation & Translations
- **Docs:** Added secure access information.
- **Translation:** Updated Russian and Chinese translation catalogs to support the new features, UI controls, and settings.

## [0.30.0] - 12062026

### Features & Enhancements
- **Service:** Added client routing exclusions (bypasses) by MAC address (`nft_mac_exclude`) and IP address/subnet (`nft_ips_exclude`).
- **Service:** Added support for automatic updating of the built-in rulesets and blocklists (`rulesets.txt` and `block.rulesets.txt`) via `mihomo_service_data_autoupdate` and custom cron schedule strings (`mihomo_cron_service_data_update_string`).
- **Service:** Refactored cron task management, implementing automated verification, sync, correction, and creation of scheduled tasks for both Mihomo auto-restart and ruleset updates on service startup.
- **Service:** Added memory limit option (`mihomo_mem_limit`) for Mihomo core to prevent kernel OOM killer events on low-resource routers.
- **Service:** Re-implemented direct proxy nameservers options (`direct_nameserver` with optional fallback resolution logic).
- **Service:** Added optional sniffer destination overrides support (`sniffer_override_destination`).
- **Service:** Optimized block rules DNS behavior to return proper RCODE answers for blocked domains, preventing incorrect caching on clients.
- **Service:** Added support for parsing `packet-encoding` parameter from proxy URIs.
- **Service:** Added support for both decimal and hexadecimal routing mark (`fwmark`) values, auto-converting hex values to decimal.
- **Service:** Added support for specifying a custom `Authorization` header for external ruleset providers using a delimiter in the URL list (e.g., `url|Bearer token`).
- **Service:** Added `REJECT` action option for traffic control to reject blocked client connections instead of silently dropping them.
- **Service:** Overhauled sniffer destination overrides behavior to properly manage destination overrides.
- **Service:** Removed deprecated `global_client_fingerprint` options in favor of parsing client fingerprints dynamically from proxy connection strings.
- **Service:** Removed unused virtual hosts files logic.
- **Service:** Added automatic compilation of wildcard domain entries (containing `*`) as `DOMAIN-WILDCARD` rules in fake-IP bypass and inclusion lists.
- **Service:** Optimized rulesets compilation process by sorting `IP-CIDR` rules to be matched first, and `DOMAIN` rules later, enhancing overall routing performance.
- **Service:** Disabled path expansion (globbing) globally with `set -f` in `justclash.sh` to prevent errors when handling wildcard characters in user configuration lists.
- **Service:** Optimized RAM/CPU usage during configuration generation by preventing redundant copy operations of large ruleset arrays between functions.
- **UCI:** Updated default update channel from alpha to stable.
- **UCI:** Updated default dns resolvers, switching `proxy_server_nameserver` and default `nameservers` to IP-based DoH endpoints (`45.11.45.11`, `185.222.222.222`) to prevent bootstrap/resolution loop issues.
- **UCI:** Added more out-of-the-box domain exclusions for sniffer and fake-IP filters (optimized STUN/NTP rules using wildcards), and updated default User-Agent.
- **LuCI:** Added a new dedicated **Rules** tab utilizing the Mihomo API to view active routing rules and matched traffic policies in real time.
- **LuCI:** Refactored **Connections** action bar layout: grouped interval control and copy buttons on the left, and isolated the destructive "Close all" button on the far right.
- **LuCI:** Improved connections and logs clipboard copying, adding detailed plain-text formatting (includes ID, Protocol, Source, Destination, rule name, proxy chain, upload/download speed/bytes, and start time) matching active UI search/filters.
- **LuCI:** Simplified and polished **Nodes** and **Rulesets** views for better readability.
- **LuCI:** Added hexadecimal formatting support and validation for routing marks (`fwmarks`) in UI forms.
- **LuCI:** Refactored main navigation tabs position and naming.
- **LuCI:** Improved tab styling, adjusted font sizes across pages, and removed redundant success notifications.
- **LuCI:** Updated domain validators to allow asterisks (`*`) in domain suffixes to support wildcard matching entries.
- **Makefile:** Updated conflicts list to include `sing-box-tiny`, `netshift`, `luci-app-netshift`, `nikki`, `luci-app-nikki`, and `luci-app-ssclash` to prevent packaging conflicts.
- **Migration:** Updated post-install migration script to automatically replace the deprecated `+.` prefix in fake-IP domain lists using the `uci` CLI tool, correct obsolete default `fake_ip_ttl` values from `1` to `60`, and add `*` to `sniffer_exclude_domain` lists if not present.

### Bug Fixes
- **LuCI:** Fixed custom core source URL validator (`mihomo_custom_core_url`) triggering validation errors and blocking save when the custom source type is disabled.
- **Service:** Fixed missing UCI config hash generation on first start or post-boot, resolving false-positive configuration change detections.
- **Service:** Fixed `/tmp/justclash` folder ownership check on systems without the `stat` utility.
- **Service:** Fixed incorrect formatting of fake-IP domain list configuration files.
- **Service:** Fixed a bug where language package variables were invisible when run in nested subshells.
- **Service:** Fixed Mihomo core installation and update flow on x86_64 architecture platforms.
- **Service:** Fixed busybox compatibility issues in download pipelines.
- **Service:** Fixed error messages in `nftables` by piping route check command output to `/dev/null`.

### Documentation & Translations
- **Docs:** Extensively updated multiple documentation guides including UCI structure config, CLI commands, traffic exclusions, direct rules, and Multi-WAN load balancing/failover.
- **Translation:** Updated Russian (`ru`) and Chinese (`zh_Hans`) translation catalogs to support the new features, UI controls, and settings.

**This version requires:**
- Browser cache should be cleaned up after LuCI update

## [0.20.4] - 30052026

### Legal & Licensing
- **General:** Added `TRADEMARK.md` and `TRADEMARK_RU.md` policy strictly prohibiting commercial hardware sales, SaaS services, and merchandise using the JustClash name or logo.
- **General:** Removed all "questionable words" from `README.md` and added a clear disclaimer distancing the project from commercial routing node sellers.

### Features & Enhancements
- **Service:** Added "None" option for `global_client_fingerprint` to completely omit it from the Mihomo YAML config. Changed default value from `random` to empty.

### Bug Fixes
- **LuCI:** Fixed an issue where the "Name" field for proxies, providers, and groups would regenerate randomly on popup render by isolating the input strictly to the "Basic" modal tab.

## [0.20.2] - 26052026

### Security
- **Medium:** Service: Security fix for main `/tmp/justclash` folder.

### Features & Enhancements
- **Service:** Complete overhaul for inbuilt rulesets, mihomo core, and dashboard links downloads with support for custom sources (github and custom url for home labs).
- **Service:** Removed automatic core update functionality.
- **Service:** Config provider by default includes `udp: true` in override object.
- **Service:** Added support for enable/disable toggle in block/direct sections.
- **Service:** In mihomo config, `rule-providers` are now placed above main structures for readability improvements.
- **Service:** Added migration script after update for UCI config.
- **Service:** Added support for new user-defined rulesets logic.
- **Service:** Added support for `use-hosts` logic.
- **Service:** Added `nft_doh_mode` switch for popular public DoH resolvers.
- **Service:** Big refactoring, cleanup, and new options support.
- **InitD:** Refactored init.d script and implemented new logic for WAN awaiting.
- **LuCI:** Overhauled styling, synced styles between pages, removed monospace style in connections, and synced sizes.
- **LuCI:** Improved rulesets with validators and mobile view.
- **LuCI:** Refactored helpers and overhauled user-defined rulesets logic, removed incorrect ACLs.
- **LuCI:** Added `use-hosts` option.
- **LuCI:** Extended "highlighted" titles and added new UCI controls for WAN await logic.
- **LuCI:** Compacted view in status tab for OpenWrt and hardware versions.
- **LuCI:** Compacted view in routing tab, added `Enabled` field for direct/block rules.
- **LuCI:** Added more validators.
- **Installer:** Added support for `zh_CN` language selector.
- **Translation:** Added `zh_CN` translation and updated existing translations.

### Performance & Optimizations
- **Build:** Optimized docker building and github workflow.
- **Build:** Added and fixed `zh_CN` build in CI/CD.
- **LuCI:** Added linter.

### Bug Fixes
- **Service:** Logical fixes.
- **LuCI:** Fixed regressed validator.
- **General:** Minor fixes, `.gitignore` and README updates.

**This version requires:**
- Browser cache should be cleaned up after LuCI update

## [0.15.0] - 10052026

### Security
- **Critical:** Fixed a privilege escalation vulnerability in LuCI ACL that allowed arbitrary writes to `/etc/crontabs/root`.
- **High:** Fixed severe information disclosure in diagnostic reports. `diag_report` now properly redacts system network secrets (WireGuard, PPPoE, WiFi keys) and all proxy tokens/passwords.
- **Medium:** Mitigated Symlink Attack vectors by using `mktemp` with randomized names for all temporary downloads and rule files.
- **Medium:** Secured the temporary working directory (`/tmp/justclash`) with strict `root:root` ownership and `700` permissions.
- **Medium:** Secured generated `config.yaml` with `600` permissions to prevent unauthorized access to API and proxy passwords.

### Features & Enhancements
- **Service:** Renamed main binary from `justclash` to `justclash.sh` for better consistency (requires manual update of custom user scripts/aliases if any).
- **Service:** Added highly requested port bypass feature for both router and client traffic (`nft_ports_exclude_router` and `nft_ports_exclude`).
- **Service:** Synchronized blocked QUIC and DoQ ports with sniffer settings (added ports 8443, 784, 8853).
- **Service:** Simplify external controller logic.
- **Service:** Updated `procd` parameters to safely handle high connection loads (`nofile="65535 65535"`).
- **Service:** Added support for parsing `direct://` URIs in proxy configurations.
- **Service:** Added support for custom `routing-mark` (fwmark) overrides for individual proxies and proxy providers.
- **LuCI:** Replaced CPU-heavy `fs.exec` polling with lightweight `ubus call service list` RPC calls for the status page.
- **LuCI:** Unified UI naming for bypass ports.
- **LuCI:** Added `Routing mark` configuration fields in Proxy and Proxy Provider sections.
- **LuCI:** Added `direct://` scheme to the proxy link validator.
- **Docs:** Updated `uci-structure` documentation.

### Performance & Optimizations
- **Service:** Completely redesigned `nftables` architecture. Merged `prerouting` and `proxy` chains into a single high-performance pipeline.
- **Service:** Massive shell script performance optimizations. Eliminated unnecessary `fork`/`exec` calls by replacing `cat <<EOF` and some `awk`/`grep` calls with shell built-ins (`echo`, `printf`, `source`).
- **Service:** Optimized `nftables` rules application to use a single atomic `nft -f -` transaction, drastically reducing CPU load during service start/restart.
- **URI:** Cleanup unused `xhttp` fields to optimize parsing logic.
- **Service:** Added lightning-fast hardware bypass for IPv6 (`meta nfproto ipv6 return`).
- **Service:** Removed artificial 2-second delay during NTP synchronization.
- **Service:** Optimized API password and MAC variable randomization in post-install script using `/proc/sys/kernel/random/uuid` and native shell pipes.

### Bug Fixes
- **Service:** Fixed logic bugs in `stop_core` and `start_core` that caused false crash reports during graceful reloads (now correctly handling exit codes 130, 137, 143).
- **Service:** Fixed JSON corruption during config generation caused by `echo` interpreting escape characters (replaced with `printf '%s\n'`).
- **Service:** Fixed `dnsmasq` configuration parsing and restoration bugs that caused duplicate or malformed DNS servers.
- **LuCI:** Fix duplication for auth header and query param in HTTP (Mihomo API calls).
- **Service:** Fixed handling of spaces in UCI lists by switching to `config_list_foreach`.
- **Service:** Fixed caching bug in OS/Hardware detection where variables were lost in subshells.

**This version requires:**
- Browser cache should be cleaned up after LuCI update

## [0.11.0] - 20042026

- Service: Added proper `pipefail` handling for Mihomo startup and release metadata/version fetch pipelines
- Service: Reworked fake-IP generation around Mihomo `fake-ip-filter-mode: rule` instead of the old include/exclude mode split
- Service: Added manual fake/real IP override support for `RULE-SET` and `DOMAIN-SUFFIX` entries via `fake_ip_include_*` and `fake_ip_exclude_*`
- Service: Auto-generates fake-IP rules from `direct`, `proxy_groups` and `proxies`, while leaving block-policy lists for `nameserver-policy`
- Service: Simplified the related shell generation flow and removed duplicate fake-IP assembly logic
- Service: Reduced noisy conflict logging for external DNS warnings
- Parser: Updated `vless`/`xhttp` URI parsing with additional `sc-*` and `h-keep-alive-period` fields in main and download settings
- Config: Updated default `global_ua` to a realistic current Chrome-on-Linux User-Agent
- UCI: Removed obsolete `fake_ip_filter_mode` option from shipped config and structure docs
- UCI: Added `fake_ip_include_rulesets` and `fake_ip_exclude_rulesets` examples to `info/uci-structure`
- Docs: Updated shipped config examples and `info/uci-structure` for the new fake-IP layout and default UA value
- Data: Expanded bundled `rulesets.txt` and `block.rulesets.txt` catalogs with many new domain and CIDR lists
- LuCI: Added shared `helper_fs_api.js` for safe file reads, ruleset list parsing and service status helpers
- LuCI: Reworked fake-IP controls around rule-based fake/real IP overrides
- LuCI: Added ruleset suggestions for fake-IP ruleset override fields from `rulesets.txt`
- LuCI: Simplified fake-IP field wording to match actual `DOMAIN-SUFFIX` behavior instead of the previous interpretive dance
- LuCI: Removed the old fake-IP filter mode selector and replaced it with explicit fake/real IP override fields
- LuCI: Refactored `routing.js` and `status.js` to use shared filesystem/service helpers instead of duplicating parsing and init.d status logic
- LuCI: Added confirmation dialogs for `Update core` and `Update service data` actions
- LuCI: Refreshed bundled screenshots/assets for the current page set and removed the old `logs` image
- LuCI: Updated the default `global_ua`
- Translation: Updated `pot` and `ru.po` entries for the new fake-IP UI and current LuCI wording
- Build: Removed tracked `wiki` submodule from git metadata and ignored local `wiki/`

**This version requires:**
- Browser cache should be cleaned up after LuCI update

## [0.10.0] - 12042026

- Service: Added logic for `size_limit`
- Service: Added global `interface_name` bind logic
- Service: Improved script usability and fixed `curl not found` handling
- Service: Fixed incorrect proxy group type handling for `load-balancer`
- Service: Big refactor, removed duplicate code and cleaned up implementation details
- Service: Optimize routing rules generation
- Service: Updated service internals and related shell helpers
- Service: Updated runtime `jq` checks to use `jq-full`
- Service: Removed unused `migration.sh`
- UCI: Added and updated settings for `size_limit` and global `interface_name`
- UCI: Improved default settings
- UCI: Changed default mixed port configuration to `1080`
- UCI: Updated config/default config layout and values
- LuCI: Added global `interface_name` control
- LuCI: Added `size_limit` controls
- LuCI: Set default `size_limit` to `10MB`
- LuCI: Fixed minor NTP interval issues
- LuCI: Added new `connections` page with live updates, filters and connection details popup
- LuCI: Added new `realtime logs` tab with Mihomo API stream output
- LuCI: Added new `system logs` page with local log rendering, refresh and copy controls
- LuCI: Added new `nodes` controller tab for Mihomo mode, groups, providers and delay checks
- LuCI: Refactored log page structure and split old logs UI into dedicated views
- LuCI: Reworked `status` page structure, styling and live update logic
- LuCI: Removed old `logs` page in favor of dedicated realtime/system log views
- LuCI: Removed old `statistic` page
- LuCI: Added shared helper modules for Mihomo API, clipboard, section names and LuCI session checks
- LuCI: Improved frontend lifecycle handling for websockets, hidden tabs and browser page cleanup, memory leaks
- LuCI: Updated visuals, highlighted main fields, fixed regressions and refreshed wording across pages
- URI: Updated `sudoku` parser for newer alpha builds
- URI: Added support for newer `xhttp` transport options
- URI: Updated parsers, fixed incorrect `path` / `spider-x`, and improved `grpc` / `httpupgrade` handling
- Build: Switched package dependency usage from `jq` to `jq-full`
- Build: Moved related URLs to Makefile variables
- Docs: Updated `info/uci-structure` and related structure notes
- Translation: Updated translations

**This version requires:**
- Browser cache must be cleaned up

## [0.9.9] - 04032026

- Service: Fixed regressions
- Service: Added `pbr_priority` support for policy routing rules
- Service: Added support for `nft_dscp_exclude_router`
- Service: Added support for `interface-name` in proxy and provider logic
- Service: Added support for mixed-port `proxy-authentication`
- Service: Fixed proxy-group generation after `trim()` refactor
- Service: Fixed dangerous controller IP handling
- Service: Fixed dangerous cron injection and improved cron validation
- Service: Fixed wrong `nf_tables_add` behavior in some cases
- Service: Moved URI parsing to `jq` for safer parsing
- Service: Removed incorrected `socks4` and `https` proxy schemes
- Service: Switched Mihomo auto-update default channel to `stable`
- Service: Added SHA256 verification for Mihomo core downloads
- Service: Added cache for helper lookups
- Service: Minor code refactors
- Service: Minor codebase optimization
- LuCI: Added `pbr_priority` setting
- LuCI: Added bind-to-interface support for proxies and providers
- LuCI: Added router DSCP exclusions setting
- LuCI: Added separate Mihomo persistent settings for external rules and cache
- LuCI: Added mixed-port authentication field with basic `user:pass` validation
- LuCI: Removed unsupported schemes from proxy link validator
- LuCI: Improved log coloring for `user.err`
- Docs: Renamed `info/uci-routing` to `info/uci-structure` and updated example structure
- Translation: Updated translations

**This version requires:**
- Browser cache must be cleaned up
- Existing configs using `mihomo_persistent_temp_files` must be updated manually to `mihomo_persistent_ext_rules` and `mihomo_persistent_cache`

## [0.9.1] - 03032026

- Config: Added predefined `nameserver policy` entries for special domains in default config
- Config: Added additional special domains to `sniffer ignore` list
- Build: Improved randomization for API password placeholders
- Build: Improved randomization for MAC placeholders
- Parser: Updated `sudoku` parser with missing `udp: true`
- Parser: Updated `vless` parser from URL with `tfo`
- Init.d: Fixed delayed boot logic
- Init.d: Fixed locked `init.d` loop when delayed boot is enabled
- Service: Added support for `nameserver policy`
- Service: Added `enabled` logic for `proxy`, `proxy-groups` and `proxy-providers`
- Service: Added `nslookup` timeout in calls
- Service: Fixed stucked `nslookup` in edge cases
- Service: Improved dashboard selection handling
- Service: Fixed incorrect config generation when `dashboard` and `mixed port` are enabled
- Service: Fixed `socks` proxy generation
- Service: Fixed `dnsmasq restore` function
- Service: Fixed incorrect logic in `stop core`
- Service: Fixed manual foreground start trap handling
- Service: Fixed `proxy group generation` logic
- Service: Fixed edge case for `get_os_name` function
- Service: Do not save downloaded error pages as valid files
- Service: Improved `service data update` cleanup
- Service: Improved cleanup for `core download` and `service data update` files if interrupted
- Service: Improved hardening for custom data
- Service: Improved logging and removed unsupported millisecond logging for BusyBox
- Service: Improved some lookup performance in sections
- Service: Refactored `dnsmasq` functions
- Service: Refactored logging messages and various text messages
- Service: Simplified some file operation logic
- LuCI: Added support for multiple dashboards
- LuCI: Added support for user defined `nameserver policy`
- LuCI: Added `Enabled` flags for main sections
- LuCI: Added `sticky-sessions` support for balance mode strategies
- LuCI: Improved error handling for pages
- LuCI: Improved text fields structure and naming consistency
- LuCI: Improved overall code quality and page wording
- Translation: Updated translations

**This version requires:**
- Browser cache must be cleaned up

## [0.8.4] - 21022026

- LuCI: Fix `status` page possible parallel fetches in case of removed popup by blockers
- LuCI: Fix `status` page possible parallel fetches for service data
- LuCI: Fix `status` page possible memory leaks
- LuCI: Minor `status` page refactor
- LuCI: Removed `connections` page
- LuCI: Added `statistic` page
- LuCI: Added to `statistic` page basic mihomo api data output
- LuCI: Fix `statistic` page possible memory leaks
- LuCI: Fix `logs` page possible parallel fetches for service data
- LuCI: Minor `logs` page refactor

**This version requires:**
- Browser cache must be cleaned up

## [0.8.1] - 10022026

- Service: Fix DNS record generation

## [0.8.0] - 07022026

- Config: Changed default `log_level`
- Config: Changed default NTP route logic for traffic from router
- Service: Fixed error in JSON generation for `proxy-providers` when using HWID
- Service: Fixed error in JSON generation for `proxy-providers` in some cases
- Service: ECH data will be removed from DNS responses automatically
- LuCI: Updated `status` page with modernized look
- LuCI: Updated `logs` page with modernized look
- LuCI: Updated `connections` page with modernized look
- LuCI: Added `Copy button` in popups with text at `status` page
- LuCI: Added proper `Copy button` at `logs` page
- LuCI: `Reversed logs` is enabled by default for better readability at `logs` page
- LuCI: Multicolored logs content for better readability
- LuCI: Raw JSON from Mihomo API can be checked with click at desired row
- LuCI: Overall better structure for `connection` page
- LuCI: Overall better structure for `logs` page
- LuCI: Added `Last fetch` for `logs` page
- LuCI: Changed how `status` page looks at phone screen
- LuCI: Changed how `connections` page looks at phone screen
- LuCI: Move `Controller/API` controls to additional tab in

- Translation: Update

**This version requires:**
- Browser cache must be cleaned up

## [0.7.6] - 19012026

- Config: Removed predefined tls DNS servers from configs
- Config: Optimize predefined DNS servers count
- Config: Added back in predefined DNS servers cloudflare
- Service: Simplify some code parts
- Service: Added sudoku link parser
- Service: Refactored core download function for alpha mihomo channel support
- Service: Refactored core_update function - support for manual override for channel (parameter `alpha` or `stable`)
- Service: Bump official Open WRT releases images for build
- Service: Fix broken cURL timeouts
- Service: Fix some bugs when important settings can be empty
- Service: Optimize some code
- LuCI: Allowed sudoku links in UI
- LuCI: Added mihomo download channel selector in UI
- LuCI: Minor changes for connection taB
- LuCI: Do not hide proxy URI link behind password type field
- LuCI: Hide behind password type field API password value
- LuCI: Fix incorrect visible text values for DNS entries
- Translation: Fix wrong ru translation for DNS entries
- Rulesets: Added predefined `nintendo` list
- Rulesets: Added predefined `category-containers` list
- Rulesets: Added predefined `Datacamp CIDR`(CDN77) list

**This version requires:**
- Browser cache must be cleaned up
- UCI config must be reset

## [0.7.1] - 01012026

- LuCI: Fix incorrect change for use_zashboard

## [0.7.0] - 30122025

- Config: Added more inbuild connection check links for fake ip/sniffer ignore
- Config: Added inbuild local asus link for fake ip/sniffer ignore
- Config: Added inbuild ntp.ix.ru link for fake ip ignore
- Config: Changed inbuild default NTP server ip
- Service: Added ntpd in requiments checks
- Service: Stop script logic load when files are missing
- Service: Update internal server IPs for ntpd binary call
- Service: Minor code changes
- Service: Changed compat fixes behavior - will not check for loaded br_netfilter
- Service: Generated config includes `prefer-h3: false` now
- Service: Generated config includes  `direct-nameserver-follow-policy: true` now
- LuCI: Added back `silent` log option
- LuCI: Fixed bunch of controls with incorrect data visibility
- LuCI: Added back random section names generation
- LuCI: Added better section names generation
- LuCI: Translate some non translated fields
- LuCI: Do not use translation engine for ssome already translated fields

**This version requires:**
- Browser cache must be cleaned up
- UCI config must be reset

## [0.6.6] - 06122025

- Service: Fixed "unlimited timeout" for curl requests with bad connection
- Service: Fixed stucked LuCI default page with bad connection
- UCI: Changed default cron strings
- Service: Exclude link-local and etc IPv6 addresses from tproxy route
- Service: Added some special domains for default fake_ip_exclude_domains
- Service: Improved DNS blocking for blocked section
- Service: Added randomization for default keys in files/config (improved security)

**This version requires:**
- Browser cache must be cleaned up
- UCI config must be reset

## [0.6.2] - 03122025

- Service: Fixed trojan link parser
- Service: Added hysteria2 parser
- Service: Fixed SS link parser
- Service: Added ech parameters parse for links
- Service: Added aliases support for hy2/trojan/ss links
- Service: Remove unused port range parse from links
- Service: Added fake IP TTL support
- Service: Added Clash API controller bearer auth
- Service: Clash API controller bind to local interface instead of 0.0.0.0
- LuCI: Added clash API token for Bearer authentication in UI
- LuCI: Added clash API controller bind interface selector in UI
- LuCI: Added fake IP ttl in UI
- LuCI: Greatly improved UI with predefined values for some options
- LuCI: Connections page WebSocket using Bearer auth token for data read
- LuCI: Fix for hidden in UI options losing data in UCI config

**This version requires:**
- Browser cache must be cleaned up
- UCI config must be reset

## [0.5.4] - 22112025

- Service: Changed resources links to jsdelivr
- UCI: Changed default fingerprint to 'random'
- LuCI: Added 'randomized` in fingerprints list

**This version requires:**
- Browser cache must be cleaned up
- UCI config must be reset

## [0.5.3] - 22112025

- Service: Added simple proxy URI links (socks4://, https://, socks://)
- UCI: Fixed Yandex DNS in config
- UCI: Excluded mobile providers from sniffer and fake ip
- UCI: Added Quad9 default DNS
- Service: Funcs refactor

**This version requires:**
- Browser cache must be cleaned up
- UCI config must be reset

## [0.5.2] - 16112025

- Service: Minor changes
- Service: Refactor HWID into ubus calls
- Service: Make HWID failover value unique
- Service: Cleanup server port from incorrect values
- Service: Update default user agent
- Install: Sync codebase with script funcs
- Install: Fix --skip-space-check key
- UCI: Block QUIC by default

**This version requires:**
- Browser cache must be cleaned up

## [0.5.0] - 29102025

- Service: Refactor diagnostic
- Service: Added github ping in diagnostic
- Service: Wording change for some messages
- Service: Better look in generated mihomo config
- Service: Fix incorrect fake ip generation
- Service: Fix incorrect config generating
- Service: Fix broken fake ip code for manual domains in some cases
- Service: Added no-resolve for srcip_route cidrs
- Service: Added fake ip for direct rulesets
- Service: Remove wrong and unused uri parse check
- Service: remove doubled stop function calls in some cases
- Service: Fix doubled messge in system journal
- Service: Update inbuild rulesets
- LuCI: Status page minor refactor
- LuCI: Fix for "not visible" last line in Logs text area
- LuCI: Better inbuild rule-sets selector look in Routing page
- LuCI: Color text in red for status page modal window
- UCI: Change some defaults
nft_apply_changes_router  ->
fake_ip_range  -> 198.18.0.1/21
use_system_hosts  -> 0
fake_ip_filter_mode  -> 'whitelist'
default_nameserver -> + default_nameserver
fake_ip_exclude_domains  -> added some connection urls
sniffer_exclude_domain -> added some connection urls

**This version requires:**
- UCI config must be reset
- Browser cache must be cleaned up

## [0.4.9] - 17102025

- Service: Minor refactor
- Service: Correct priority for rulesets generation
- Service: Fix broken service_data_update when /tmp/justclash was not created before
- Service: Added diag_service_config to print service config
- Service: Added diag_mihomo_config to print generated mihomo config
- LuCI: Status page minor refactor
- LuCI: Fix calls for modal windows
- LuCI: Added online versuion check for status page
- LuCI: Changed basic string validation in some cases
- UCI: Doubled fake ip cache size
- UCI: Change default NTP server
- UCI: Added rule for NTP traffic from router

**This version requires:**
- UCI config must be reset
- Browser cache must be cleaned up

## [0.4.6] - 17102025

- Service: Minor refactor
- Service: Update netfilter tables
- Service: Added optional routing for traffic from roure itself
- Service: Fixed drop AAAA entries from dns responses
- LuCI: Fixed incorrect excluded domains from sniffer in UI
- LuCI: Added nft_apply_changes_router in UI
- Translation: update
- UCI: Sync keep_alive_idle/keep_alive_interval with default values in UI
- Install-script: Removed localuse usage

**This version requires:**
- UCI config must be reset
- Browser cache must be cleaned up

## [0.4.0] - 16102025

- Build: Update docker files and build process
- Readme: Remove OpenWRT 23 from supported OS
- Service: Do not call filesystem when required to check script version
- Service: Static version will be inbuild in script itself
- Service: Remove magic numbers in nf tables work
- Service: Move to /etc/os-release in checks functions
- Service: Remove telegram logic
- Service: Remove telegram notification logic
- Service: Refactor check_for_conflicts function so script will not panic
- Service: Decrease calls amount for info_ functions logic
- Service: Overall codebase refactor
- Service: Fix incorrect DEFAULT_RULESET_INTERVAL
- Service: Fix safe_paths_add for local rulesets
- Service: Added skip_environment_checks
- Service: Refactor fake ip filter whitelist logic - added block domains in fake nip too
- Service: Added &disable-ipv6=true so mihomo will drop AAAA entries from dns responses
- Service: Remove keywords/regexp domains handling from direct section
- Translation: Refactor translation files generation with automatic script
- Translation: Big update
- LuCI: More descriptions for fields
- LuCI: Refactor default values
- LuCI: Refactor status page codebase to be more readable
- LuCI: Fix incorect buttons state at load at status page
- LuCI: Refactor a bit status page visuals
- LuCI: Decrease calls amount to filesystem when check statuses
- LuCI: Refactor logs page codebase to be more readable
- LuCI: Refactor visual style for log page
- LuCI: Load logs at tabs page activation
- LuCI: Added back connections page
- LuCI: Refactor connections page codebase to be more readable
- LuCI: Refactor unused requires
- LuCI: Remove unused settings from service tab
- LuCI: Improved overall errors handling in UI
- Config: Removed mihomo_cron_update_telegram_notify
- Config: Removed mihomo_cron_autorestart_telegram_notify
- Config: Removed telegram_chat_id
- Config: Removed telegram_bot_token
- Config: Renamed ignore_fake_ip_domains  -> fake_ip_exclude_domains
- Config: Renamed sniffer_skip_domain -> sniffer_exclude_domain
- Config: Renamed custom_fake_ip_domains  -> fake_ip_include_domains
- Config: Removed external_controller_port

**This version requires:**
- UCI config must be reset
- Browser cache must be cleaned up

## [0.2.5] - 30092025

- Install-script: Only stable core download
- Install-script: Rename
- Install-script: Refactor and bugfixes
- Install-script: Added `--force-space` flag
- Workflow: Refactor GitHub workflow with matrix mode
- Service: Optimized config file hash (hash only for mihomo config related sections)
- Service: Added Mieru simple URL support
- Service: Big refactor for file structure
- Service: Big refactor for code structure
- Service: Added migration support
- Service: Updated generated YAML structure (removed options: tracing, use-hosts)
- Service: Better input data cleanup and sanitization
- Service: Minor netfilter tables optimization
- Service: Updated default ruleset lists
- Service: Fixed MIPS arch detection for mihomo download
- Service: Fixed amd64/default arch detection for mihomo download (amd64-v3 now)
- Service: Fixed cron functions logic
- Service: Optimized logging functions
- Service: Removed unused `info_conns_console` functions
- Service: Optimized `apk` check calls in main script
- Service: Optimized `apk` check calls in info script
- Service: Added mixed-port support
- Service: Added simple custom routing for mixed-port
- Service: Added sniffer options tab
- Service: Added max_failed_times support
- Service: Added URL decoding for `alph` part in URL
- Service: Added support for `encryption` part in URL
- Service: Added skip_environment_checks logic
- Service: Removed connection tab
- Service: Update mihomo download logic with GitHub API usage
- Service: Removed multi-channel download for mihomo
- Service: Added zashboard support
- Service: Added zashboard optional logic
- Service: Added HWID support for proxy-providers
- Service: Added `SAFE_PATHS` logic support
- Service: Fixed `SAFE_PATHS` usage for custom local rule-set with CIDR
- Service: Fixed local rule-set list configuration
- Service: Fixed custom rule-set with CIDR configuration
- Service: Added custom behavior for NTP/DoT/DoQ/QUIC traffic
- InitD: Minor refactor
- InitD: Fixed incorrect delayed boot
- UCI: Updated default DNS in config
- UCI: Updated `ignore_fake_ip_domains` with "+.cudy.net"
- UCI: Added new options
- UCI: Update default keep alive options
- LuCI: Translation rework
- LuCI: Added sniffer tab
- LuCI: Minor changes in widget positions
- LuCI: Fixed optional field for some widgets
- LuCI: Added widgets for new features
- Makefile: Minor changes

**This version requires:**
- UCI config must be reset
- Browser cache must be cleaned up

## [0.1.0] - 29082025

- Service: nf tables optimization
- Service: Fix non working tproxy_input_interfaces option
- Service: Refactor UCI settings options naming
- Service: Refactor code
- Service: Optimize delays for start/restart (speedup load process)
- Service: Optimize internal checks in code
- Service: Added tproxy_excluded_ip for nf tables reject
- Service: Fix block_rule_section_handler
- Service: Added skip for config.yaml rebuild if possible
- Service: Improve diagnostic function with more data being shown
- Service: Fix broken fakeip dns server check in diagnostic
- Service: Fix broken service autostart check in diagnostic
- Service: Added warnings for incorrect custom cidr/domain lists parsers
- LuCI: Update form elements for refactored UCI options
- LuCI: Simplification for Status page code
- LuCI: Better visuals for Status page start button

This version requires:
- UCI config must be reset

## [0.0.89] - 18082025

- LuCI: Fix typo

This version requires:
- Browser cache must be cleaned up

## [0.0.88] - 18082025

- Service: Optimize greps
- Service: Refacting
- Service: Update diagnostic
- Service: Fix rulesets handling in proxies
- Service: Added custom logic for delayed vstart
- Service: Added custom fake-ip logic
- Service: Remove unused code
- Init.d: Fix restart logic
- Init.d: Added autoreload with UCI config update
- LuCI: Added back restart button
- LuCI: Minor dropdown height change
- LuCI: Added fake ip mode controls
- LuCI: Added delayed boot controls

This version requires:
- Browser cache must be cleaned up
- UCI config must be reset

## [0.0.73] - 16082025

- Service: Optimize reading from persistent storage
- Service: Added custom resourcs handlers (support https/http links and local files, only MRS)
- Install: Added banip in conflicts
- Install: Added banip in removable options
- LuCI: Changed validation for Object proxy mode
- LuCI: Added custom resource fields for direct section (only MRS)
- LuCI: Added custom resource fields for proxy groups sections (only MRS)
- LuCI: Added custom resource fields for proxies sections (only MRS)
- LuCI: Fixed dropdown height for FINAL match
- LuCI: Changed tabbing position for direct rules
- LuCI: Top level tabs translation
- LuCI: Updated predefined fingerprints list
- UCI: Changed default keep alive values

This version requires:
- Browser cache must be cleaned up
- UCI config must be reset

## [0.0.68] - 13082025

- Service: Logic implementation for block NTP
- Service: Fix for DoQ block option
- Service: Optimize reading from persistent storage
- Service: Refactoring
- LuCI: Added predefined values to final_destination as list
- LuCI: Added RULE-SETS to DIRECT rules
- LuCI: change visual forms for some values
- UCI: Block DoQ and QUIC by default
- UCI: Update default config

This version requires:
- Browser cache must be cleaned up
- UCI config must be reset

## [0.0.65] - 08082025

- Config: Default DNS settings update
- Service: Dns-failsafe-proxy added in conflicts
- Service: Updated default rulesets
- Service: Added `dns-cache-max-size` for mihomo
- LuCI: Translation update

## [0.0.64] - 29072025

- New feature: keep downloaded RULE-SETs at NAND optionally
- Bugfix: Incorrect rules generation if no RULE-SET was selected

## [0.0.62] - 29072025

- LuCI: Reworked Logs tab with new features
- LuCI: Doubled logs required with button in Logs tab
- Fix core updater for new changes in Mihomo repository
- LuCI: Logs page translation

## [0.0.61] - 28072025

- Fixed incorrect boot

## [0.0.6] - 27072025

- Locked back `Relay group type` until next release - some changes required
- Added `NextDNS` to conflicts
- Updated default ruleset lists
- Added `boot delay` functionality (8 sec delay before service start after route boot)
- Generating more valid proxy-groups in config file (without unused fields)
- Added `tolerance` field for `url-test proxy group`
- LuCI: Added `global-ua` and `etag-support` fields for user change
- LuCI: Rearrange top tabs in service: will be `status -> conns -> logs -> etc` for better UX
- LuCI: Translated a lot resources for RU language
- Minor changes

This version requires:
- Browser cache must be cleaned up
- UCI config file required new field `delayed_boot ` to be set
```
config main 'settings'
    option delayed_boot '0'
```
You must reset config file or to add option manually

## [0.0.52] - 24072025

- Unlocked url-test groups
- Unlocked relay groups
- Better dropdown at routing page
- Updated default ruleset lists

## [0.0.5] - 23072025

- Mihomo binary will not be removed with main package
- Sync default uci configs
- Moved proxy links URI parse to ASH
- Added json object view for proxy field (untested)
- Moved to jq and coreutils-base64 when required
- Dynamic ruleset lists with rules
- Added more inbuild ruleset lists
- Fixed config reset action
- Fixed incorrect filepaths linked to /var
- Removed initd interface watch trigger to do service restart
- LuCI: Added warning dialog before config reset start
- LuCI: Added missed horizontal scrollbar for logs page
- LuCI: removed bloated logic for settings save
- LuCI: Removed hardcoded rulesets lists
- LuCI: Added RuleSets update button
- LuCI: Tabbed view for routing items

## [0.0.3] - 17072025

- LuCI: Added proxy-providers
- LuCi: Log page slight change
- LuCi: FakeIP readonly
- LuCi: Translation fix
- Service: Update stable core update
- Rule-Set: Optimize list
- Rule-Set: Do not merge in JustDomains list all parsed services

## [0.0.2] - 16072025

- LuCI: Fix connections page
- Justclash: Fix reports function
- RuleSets: Fix no-russia-hosts

## [0.0.1] - 15072025

First JustClash alpha released!
Bunch of features included as:

- Multi proxies support
- Proxy-group support
- Ready to use mrs RULE-SETs
- Easy to use config generation for Mihomo core
- Mihomo Auto update
- User Friendly UI
and etc

### Known issues

- Installer: automatically install RU language for LuCi interface
- Installer: automatically install Mihomo alpha only
- LuCi: Validation is missing for some fields in Routing tab
- LuCI: Missing proxy-providers feature
- LuCi: Main pages (first-level) can't be translated (owrt "feature")
- LuCI: Service must be restarted manually after settings change

### Caveats:

- Every router reboot FakeIP cache will be cleaned
- Every route reboot RULE-SETs will be downloaded again
- All unsaved changes will be lost when switching top level pages unless the "Save" or "Apply" button is pressed.
