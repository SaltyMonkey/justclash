# Configure Outbounds, Providers, and Groups

[Documentation](../README.md)

Use **Services → JustClash → Setup → Routing** to define connection paths and the
traffic assigned to them. If this is your first installation, complete
[Getting started](../getting-started.md) first.

## How the Components Fit Together

| Component | What it defines | Where it is used |
| --- | --- | --- |
| Outbound | One connection link, Mihomo JSON definition, or named direct path | Rules can select it directly; groups can include it |
| Provider | A subscription that supplies and refreshes nodes | Groups include it under **Providers** |
| Group | A set of connections and a method of choosing between them | Rules select the group; **Nodes** selects or inspects its active member |

In LuCI, manually configured outbounds are called **Proxies**. Groups have a
**Proxies** list for individual outbounds or other groups and a **Providers** list
for subscription sources. Both lists can be used together.

Routing grids show the type before the name. The **Through** column shows an
outbound's connection proxy or interface binding. For providers, it shows
**Override** settings applied to loaded nodes; **Get subscription with** controls
the separate connection used to download the subscription. Blocking exposes
**Download through** directly in its grid.

```mermaid
flowchart LR
    Rule[Website or ruleset rule] -->|Via group| Group[Outbound group]
    Rule -->|Direct assignment| Outbound[Configured outbound]
    Group -->|Chooses| Outbound
    Group -->|Chooses| Nodes[Subscription nodes]
    Provider[Subscription provider] -. Supplies .-> Nodes
```

A standalone outbound is enough for a fixed route. Groups are usually more
convenient: rules keep pointing to the same group while you replace its members,
switch a subscription node, or add failover. A group does not add a network hop;
[Connect through](#chain-two-outbounds-with-connect-through) is the separate
setting for connection chaining.

## Add an Individual Outbound

Under **Proxies**, add an enabled entry with a unique name. Names used by routing
selectors contain letters, digits, hyphens, or underscores, up to 64 characters.

| Source | Mode | Connection definition |
| --- | --- | --- |
| Connection link | `uri` | Paste the supported link into **Link** |
| Mihomo JSON | `object` | Paste one outbound into **JSON object** |
| Direct through OpenWrt routing or an existing WAN/VPN device | `uri` | Enter exactly `direct://` into **Link** |

Leave **Connect through** and **Routing mark** empty for an ordinary setup. Save
the row before using its name in a group or rule.

### Import JSON Outbounds

Use **Add proxies in bulk (JSON)** above the form to paste an array of up to 32
Mihomo outbound objects. Each object must contain a unique `name` that also
differs from existing outbound names. The import adds enabled JSON entries to
the form without saving or applying them. Review the rows, then use **Save** or
**Save & Apply**.

### Import URI Outbounds

Use **Add proxies in bulk (URI)** to paste one connection link per line, up to
32 links. Each enabled outbound gets a generated name that you can edit before
saving.

### Bind to an Interface

For a URI entry, **Bind to interface** selects an outgoing network device. It is
not an OpenWrt logical network name or firewall zone. This works for both remote
connections and `direct://` entries.

For JSON entries, place Mihomo's `interface-name`, `ip-version`, `routing-mark`,
or `dialer-proxy` fields inside the JSON object. The separate URI controls do not
override that object. A single object wrapped in an array is accepted by LuCI
and normalized when saved.

A `direct://` entry creates a named Mihomo `direct` outbound. It requires no
server, login, port, or URI query parameters. The WAN or system VPN and its routes
must already work in OpenWrt. See [Multi-WAN](multiwan.md) for multiple bound paths.

To send selected connections to another local service through a kernel mark,
follow [direct:// and fwmark](fwmark-handoff.md). The receiving service must
provide the matching firewall or policy-routing integration.

### Chain Two Outbounds with Connect through

Suppose the router can reach a connection named `Transit`, and the final outbound
named `Exit` should establish its server connection through `Transit`.

```mermaid
flowchart LR
    Router[Router running Mihomo] --> Transit[Transit server]
    Transit --> Exit[Exit server]
    Exit --> Destination[Destination]
```

The routing rule selects **Exit**. Set **Connect through** on **Exit** to
**Transit**. The destination sees the final connection from the Exit server.
This is Mihomo's [dialer-proxy behavior](https://wiki.metacubex.one/en/config/proxies/dialer-proxy/).

1. Under **Proxies**, create an enabled URI entry named `Transit` with its working
   connection link. Leave **Connect through** empty and verify this path works.
2. Create another enabled URI entry named `Exit` with its own connection link.
   Enter `Transit` in **Connect through** and save the row.
3. Create a `select` group named `Chained_Egress`, and add `Exit` under **Proxies**.
   Assign the desired lists or manual rules to this group. A standalone rule
   targeting `Exit` works too.
4. Choose **Save & Apply**. Under **Nodes**, select `Exit` in `Chained_Egress`,
   then establish a new connection matching its rules.

| Entry | Connect through | Role |
| --- | --- | --- |
| `Transit` | Empty | Carries the connection to the Exit server |
| `Exit` | `Transit` | Handles the selected destination traffic |
| `Chained_Egress` | Group has no such field | Selects `Exit` |

Adding both outbounds as group members provides alternative paths; it does not
chain them. To make the transit path switchable, **Connect through** can name a
separate group instead of `Transit`. That group must not contain `Exit` or any
member whose chain leads back to it. Never configure `Transit` to connect
through `Exit` in this example.

Transit must support the transport used to reach the Exit server, including UDP
when that transport requires it. In JSON mode, add `"dialer-proxy": "Transit"`
to the existing Exit object; the separate URI control does not modify JSON.

Under **Connections**, check the matched rule and the outbound chain for `Exit`
and `Transit`. A destination-side address check should show the Exit server's
egress. If Transit works alone but the chain fails, check whether it can reach
the Exit server and carry its transport, then inspect the core error locally.

## Add a Subscription Provider

Under **Proxy providers**:

1. Create an enabled entry and give it a unique name.
2. Paste a Mihomo-compatible subscription into **Subscription URL**.
3. Choose **Get subscription with**. Use `DIRECT` when the source is reachable
   normally, or an already working outbound/group when it needs another path.
4. Keep the download interval and size limit appropriate for the source.
5. Use **Security** only for headers or encryption required by that source.
6. Save the row, then include its name in a group's **Providers** list.

Use **Add providers in bulk (URL)** above the form to paste up to 32 HTTP(S)
subscription URLs, one per line. Each provider gets a generated name and the
same defaults as a provider added individually. Review the rows before saving.

The downloaded nodes do not need separate UCI `proxies` entries. A provider is a
source, not a selectable website route on its own.

**Get subscription with** selects the subscription download path. **Override**
changes connections made by the imported nodes, such as their outgoing device.
Neither field assigns websites to the provider. Avoid a download path that
depends on nodes from the same subscription: they are unavailable before the
initial download.

## Create a Group

Under **Proxy groups**, add an enabled entry, give it a unique outbound name,
and add members under **Proxies**, **Providers**, or both.

| Group type | Selection | Suitable for |
| --- | --- | --- |
| `select` | You choose a member under **Nodes** | Manual switching and a first setup |
| `fallback` | First healthy member in the configured order | Primary/backup paths |
| `url-test` | Measured delay, with the configured tolerance | Automatic delay-based selection |
| `load-balance` | Configured distribution strategy | Spreading separate connections across paths |

Under **Nodes**, `url-test` and `fallback` also support manually pinning a member;
choose **Auto** to clear the pin. `load-balance` members are shown for inspection
and delay testing; individual members cannot be selected manually.

For `select`, **Default selected** is on the **Health check** tab. Leave it empty
when you do not yet know a subscription node's exact name, then choose a node
under **Nodes** after startup. The backend allows omitted check fields for
`select`; the LuCI editor supplies and requires its check presets.
Keep those presets when editing through LuCI.

For automatic selection, configure a check target reachable through every member.
Provider health checks and group checks are separate. See the
[field reference](../reference/uci.md#proxy_group) and
[failover example](multiwan.md#ordered-failover) for details.

Do not create group membership or connection-chaining cycles. Type validation
does not prove that every referenced name exists or is reachable.

## Assign Traffic

On the outbound or group that should handle the traffic:

- Under **Rulesets → Use with rules**, select existing catalog entries.
- Under **Manual rules**, add domain suffixes, TCP/UDP destination
  ports, destination addresses, or source addresses as needed.
- In Geodata mode, select the relevant Geosite/GeoIP categories.

Enter a domain suffix without a scheme or path; it also matches subdomains.
The **Domain suffix** field is a multiline editor: paste or edit the whole list,
one suffix per line. Other characters within a line are part of that entry,
not separators.
Each suffix is validated. Saved suffixes use lowercase, and duplicates are
removed on save. Entries are stored as a UCI list.

**IP CIDR** and **Source IP CIDR** appear directly after the domain field and use
the same multiline input. Each entry must include an IPv4 or IPv6 prefix length;
entries are validated individually and saved as UCI lists. Enter one CIDR per
line; the same whitespace cleanup and duplicate removal apply.

**UDP destination ports** and **TCP destination ports** accept one port per item,
from `0` to `65535`. Each entry independently matches the selected protocol and
destination port for traffic that has already reached Mihomo. Domain rules in
the same section are evaluated separately.

Within an outbound or group, source-address rules come first, followed by port
rules, domain suffixes, Geosite/domain rulesets, and destination
IP rules.

Assign a rule to either the group or its individual outbound for the same task.
Duplicating it in both places makes the result depend on rule order.

Adding a custom list source is a separate task under **Setup → Rulesets**; see
[Custom rulesets](rulesets.md). Assign matching rules or select an outbound or
group as an inbound route to send traffic through it.

### Direct Rules

Use **Routing → Direct overrides** to send selected traffic through Mihomo's
built-in `DIRECT` action. Enable the section, then choose **Rulesets**,
enter domain suffixes and destination CIDRs under **Manual rules**,
or select categories under **Geodata rules** when Geodata is enabled.
**Download through** selects the outbound for fetching the rule lists.

### Inbound Rules and Direct Fallback

`MATCH,DIRECT` sends connections that reach Mihomo and miss all preceding rules
directly. To bring additional real-address connections into Mihomo, configure a
source or destination match or an active text IP-CIDR list.

Each row under **Setup → Inbounds** controls its explicit HTTP/SOCKS clients separately. `BY RULES`
continues through normal routing; a fixed outbound takes precedence over those
rules. See [Inbound routing](inbounds.md#routing-policy).

Routing rules are generated in this order: core traffic blocking, fixed inbound
routes, address blocking, Direct rules, groups, individual outbounds, and
`MATCH,DIRECT`. Domain blocking uses DNS. Within groups and outbounds, section
order matters when matches overlap; put the intended earlier match first within
its section type.

## Change or Remove Entries

Renaming an outbound or group in LuCI updates matching group members and defaults,
connection-chain references (including `dialer-proxy` in JSON outbounds), inbound
routes, and subscription/blocklist download targets. Renaming a provider
updates groups' **Providers** lists.

When deleting an outbound or group in LuCI, JustClash removes matching group
members and selected defaults, clears matching connection-chain references, and
resets affected inbound routes to `BY RULES` and subscription/blocklist download
targets to `DIRECT`.

Deleting a provider removes it from groups' **Providers** lists. Groups are kept
even when empty; review them and provide a usable member before applying. The
cleanup updates pending LuCI changes and takes effect after **Save & Apply**.

These automatic reference updates apply to changes made in LuCI. After a manual
UCI deletion or rename, review and update references yourself.

## Verify Routing

1. Choose **Save & Apply** and confirm the service runs under **Status**.
2. Open **Nodes** and check the group membership and selected node.
3. Establish a new connection matching the rule.
4. Under **Connections**, inspect the rule and outbound chain.

If the connection stays direct, confirm that the client uses router DNS and an
intercepted interface. Clear an old DNS answer and establish a new connection.
Real-IP exceptions and encrypted client DNS can change interception; follow
[DNS and Fake-IP](dns.md) before changing more rules.
