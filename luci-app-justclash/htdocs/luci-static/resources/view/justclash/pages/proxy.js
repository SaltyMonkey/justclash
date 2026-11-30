"use strict";
"require form";
"require uci";
"require view";
"require view.justclash.common as common";
"require view.justclash.lib.form as formConstants";
"require view.justclash.components.multiline_list as multilineList";
"require tools.widgets as widgets";

return view.extend({
    render: function () {
        let m, s, o, tabname;

        const primitives = formConstants.boolean;
        const datatypes = formConstants.datatypes;

        m = new form.Map(common.binName);

        s = m.section(form.NamedSection, "proxy", "proxy", _("Proxy settings"), _("Main proxy settings used by Mihomo."));

        tabname = "coresettings_tab";
        s.tab(tabname, _("Basic settings"));

        o = s.taboption(tabname, form.ListValue, "log_level", _("Logging level:"));
        common.defaultLoggingLevels.forEach(item => {
            o.value(item.value, item.text);
        });
        o.description = _("Choose how much information Mihomo writes to the log. Higher levels help with debugging, but create more log entries.");
        o.default = common.defaultLoggingLevels[0].value;
        o.rmempty = false;

        o = s.taboption(tabname, widgets.DeviceSelect, "interface_name", _("Bind all outbound connections to interface:"));
        o.description = _("Bind Mihomo outbound connections to a specific network device by default. Leave empty to let the system choose the outgoing interface. Per-proxy and per-provider interface settings should override this value when set.");
        o.optional = true;
        o.noaliases = true;
        o.nobridges = true;
        o.noinactive = false;
        o.multiple = false;
        o.filter = common.filterOutboundDeviceSelect;

        o = s.taboption(tabname, form.Value, "tproxy_port", _("Transparent proxy port:"));
        o.description = _("Port used for redirected TCP/UDP traffic. Change it only if this port is already used by another service.");
        o.datatype = datatypes.PORT;
        o.placeholder = _("Example: %s").format("7893");
        o.default = "7893";
        o.rmempty = false;

        o = s.taboption(tabname, form.Flag, "unified_delay", _("Unified delay:"));
        o.description = _("Measure proxy latency with less influence from connection handshakes.");
        o.default = primitives.TRUE;
        o.rmempty = false;

        o = s.taboption(tabname, form.Flag, "tcp_concurrent", _("Try resolved IP addresses in parallel:"));
        o.description = _("When a destination resolves to multiple IP addresses, Mihomo tries them in parallel to open one outbound connection. It uses the first successful attempt, taking any configured IP version preference into account.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Value, "global_ua", _("User-Agent for downloads:"));
        o.description = _("User-Agent sent when downloading external files such as subscriptions or rule lists. Select a preset or type your own. Choose \"Random\" to pick a browser User-Agent when the configuration is generated.");
        o.default = common.defaultUaPresets[2].value;
        o.rmempty = false;
        common.defaultUaPresets.forEach(p => o.value(p.value, p.label));
        o.validate = function (section_id, value) {
            if (!value || value.trim() === "")
                return _("User-Agent cannot be empty.");
            if (/[\r\n]/.test(value))
                return _("Newlines (CR/LF) are not allowed in HTTP headers.");
            return true;
        };


        o = s.taboption(tabname, form.Flag, "etag_support", _("Check whether files changed:"));
        o.description = _("Only download external files again when the server says they changed. This saves bandwidth and avoids unnecessary updates.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Value, "keep_alive_idle", _("Idle time before connection check:"));
        o.placeholder = _("Example: %s").format("15");
        o.description = _("How long to wait with no activity before checking whether the connection is still alive, in seconds. Presets show the equivalent duration in parentheses. Shorter values detect dead connections sooner.");
        o.datatype = datatypes.UINTEGER;
        o.rmempty = false;
        common.defaultKeepAliveSec.forEach(item => {
            o.value(item.value, item.text);
        });
        o.default = common.defaultKeepAliveSec[0].value;
        o.validate = function (section_id, value) {
            return common.validateIntegerRange(value, 1, 3600);
        };

        o = s.taboption(tabname, form.Value, "keep_alive_interval", _("Connection check interval:"));
        o.placeholder = _("Example: %s").format("15");
        o.description = _("How often to repeat that check after the connection becomes idle, in seconds. Presets show the equivalent duration in parentheses.");
        o.datatype = datatypes.UINTEGER;
        o.rmempty = false;
        common.defaultKeepAliveSec.forEach(item => {
            o.value(item.value, item.text);
        });
        o.default = common.defaultKeepAliveSec[0].value;
        o.validate = function (section_id, value) {
            return common.validateIntegerRange(value, 1, 3600);
        };

        o = s.taboption(tabname, form.Flag, "profile_store_selected", _("Save profile data:"));
        o.description = _("Keep profile data when possible, so selected items can be restored after a restart.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Flag, "profile_store_fake_ip", _("Save fake IP addresses:"));
        o.description = _("Keep assigned fake IP addresses when possible, which can reduce repeated DNS work after restarts.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        tabname = "geodatasettings_tab";
        s.tab(tabname, _("GeoData settings"));

        o = s.taboption(tabname, form.Flag, "geodata_mode", _("Enable:"));
        o.description = _("Use the .dat format for GeoIP data and show Geosite and GeoIP rule fields on the Routing page.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.Flag, "geodata_autoupdate", _("Enable autoupdate:"));
        o.description = _("Automatically update geosite and GeoIP databases at the configured interval while geodata mode is enabled.");
        o.rmempty = false;
        o.retain = true;
        o.default = primitives.FALSE;
        o.depends("geodata_mode", primitives.TRUE);

        o = s.taboption(tabname, form.Value, "geodata_autoupdate_interval", _("Update interval:"));
        o.description = _("Geodata update interval in hours.");
        o.rmempty = false;
        o.default = common.defaultGeoDataIntervalH[1].value;
        common.defaultGeoDataIntervalH.forEach(item => {
            o.value(item.value, item.text);
        });
        o.rmempty = false;
        o.retain = true;
        o.depends("geodata_autoupdate", primitives.TRUE);

        tabname = "apicontrollersettings_tab";
        s.tab(tabname, _("Controller/API settings"));

        // copypasted from Podkop devs
        o = s.taboption(tabname, widgets.NetworkSelect, "controller_bind_interface", _("Controller bind:"), _("Bind the API controller and dashboard to the selected network's address, preferring IPv4 over IPv6. Choose unspecified to listen on all available addresses."));
        o.default = "lan";
        o.optional = false;
        o.rmempty = true;
        o.nocreate = true;
        o.multiple = false;
        o.cfgvalue = function (section_id) {
            const value = uci.get(common.binName, section_id, this.option);
            return value === "-" ? "" : value;
        };
        o.remove = function (section_id) {
            return uci.set(common.binName, section_id, this.option, "-");
        };

        o = s.taboption(tabname, form.Value, "api_password", _("API password:"));
        o.password = true;
        o.description = _("Password or token required to access the API controller.");
        o.rmempty = false;
        o.validate = function (section_id, value) {
            return common.validateApiSecret(value);
        };

        o = s.taboption(tabname, form.Flag, "use_dashboard", _("Enable dashboard:"));
        o.description = _("Enable an additional external web dashboard for Mihomo. Turn this on only if you need a separate dashboard interface.");
        o.default = primitives.FALSE;
        o.rmempty = false;

        o = s.taboption(tabname, form.ListValue, "dashboard_repo", _("Web dashboard:"));
        o.description = _("Choose which web dashboard Mihomo should download and serve. If a dashboard has already been downloaded, manually remove all contents of /etc/justclash/dashboard before switching to another dashboard, then restart JustClash to download it.");
        o.value("zashboard", _("Zashboard"));
        o.value("metacubexd", _("MetaCubeXD"));
        o.value("yacd-meta", _("YACD-meta"));
        o.default = "metacubexd";
        o.rmempty = false;
        o.retain = true;
        o.depends("use_dashboard", primitives.TRUE);

        o = s.taboption(tabname, form.Flag, "api_tls", _("Enable API TLS"));
        o.description = _("Enable secure HTTPS/WSS protocol for the Mihomo API controller.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.Value, "api_tls_cert", _("API TLS certificate path"));
        o.description = _("Path to the PEM-encoded SSL/TLS certificate file.");
        o.placeholder = _("Example: %s").format("/etc/justclash/api-cert.pem");
        o.default = "/etc/justclash/api-cert.pem";
        o.rmempty = false;
        o.retain = true;
        o.depends("api_tls", primitives.TRUE);

        o = s.taboption(tabname, form.Value, "api_tls_key", _("API TLS key path"));
        o.description = _("Path to the PEM-encoded SSL/TLS private key file.");
        o.placeholder = _("Example: %s").format("/etc/justclash/api-key.pem");
        o.default = "/etc/justclash/api-key.pem";
        o.rmempty = false;
        o.retain = true;
        o.depends("api_tls", primitives.TRUE);

        tabname = "sniffersettings_tab";
        s.tab(tabname, _("Sniffer settings"));

        o = s.taboption(tabname, form.Flag, "sniffer_enable", _("Enable sniffer:"));
        o.description = _("Enable Mihomo traffic sniffing.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Flag, "sniffer_parse_pure_ip", _("Parse pure IP:"));
        o.description = _("Force domain detection for traffic without resolved domain names.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Flag, "sniffer_override_destination", _("Override destination:"));
        o.description = _("Override connection destination address with sniffed domain name.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, multilineList.Value, "sniffer_exclude_domain", _("Excluded from sniffer domains:"));
        o.description = _("Domains excluded from detailed analysis when possible. Sometimes this can help with errors in apps.") + " " + _("Enter one entry per line.");
        o.rmempty = false;
        o.editable = true;
        o.optional = true;
        o.parseEntries = function (value) {
            return String(value || "").toLowerCase().split(/[\r\n]+/).map(entry => entry.trim()).filter(Boolean);
        };
        o.validateEntry = function (value) {
            return common.isValidDomainMatcher(value);
        };

        o = s.taboption(tabname, multilineList.Value, "sniffer_force_domain", _("Forcefully sniff domains:"));
        o.description = _("Domains included for detailed analysis when possible. Sometimes this can help with errors in apps.") + " " + _("Enter one entry per line.");
        o.rmempty = false;
        o.editable = true;
        o.optional = true;
        o.validateEntry = function (value) {
            return common.isValidDomainMatcher(value);
        };

        o = s.taboption(tabname, form.DynamicList, "sniffer_skip_src_address", _("Exclude from sniffer SRC CIDR traffic:"));
        o.description = _("Source address ranges excluded from sniffing.");
        o.rmempty = false;
        o.editable = true;
        o.optional = true;
        o.datatype = datatypes.CIDR4;

        o = s.taboption(tabname, form.DynamicList, "sniffer_skip_dst_address", _("Exclude from sniffer DST CIDR traffic:"));
        o.description = _("Destination address ranges excluded from sniffing.");
        o.rmempty = false;
        o.editable = true;
        o.optional = true;
        o.datatype = datatypes.CIDR4;

        tabname = "ntpsettings_tab";
        s.tab(tabname, _("NTP settings"));

        o = s.taboption(tabname, form.Flag, "core_ntp_enabled", _("Enable NTP client:"));
        o.description = _("Enable the built-in Mihomo NTP client.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Value, "core_ntp_server", _("Endpoint NTP server:"));
        o.description = _("Upstream NTP server used by Mihomo.");
        o.datatype = datatypes.IPADDR;
        common.defaultNtpServers.forEach(item => {
            o.value(item.value, item.text);
        });
        o.default = common.defaultNtpServers[0].value;
        o.rmempty = false;

        o = s.taboption(tabname, form.Value, "core_ntp_port", _("NTP port:"));
        o.description = _("Upstream NTP server port.");
        o.datatype = datatypes.PORT;
        o.rmempty = false;

        o = s.taboption(tabname, form.Value, "core_ntp_interval", _("NTP check interval:"));
        o.description = _("How often Mihomo should sync time, in minutes.");
        o.datatype = datatypes.UINTEGER;
        o.rmempty = false;
        common.defaultNtpIntervalValuesMin.forEach(item => {
            o.value(item.value, item.text);
        });
        o.default = common.defaultNtpIntervalValuesMin[1].value;
        o.validate = function (section_id, value) {
            return common.validateIntegerRange(value, 1, 1440);
        };

        o = s.taboption(tabname, form.Flag, "core_ntp_write_system", _("Write to system:"));
        o.description = _("Allow Mihomo to write corrected time to the system clock.");
        o.default = primitives.FALSE;
        o.rmempty = false;

        const style = E("style", {}, `
             ul.dropdown { max-height:320px !important; }
            .cbi-value[data-name="tproxy_port"] .cbi-value-title,
            .cbi-value[data-name="controller_bind_interface"] .cbi-value-title,
            .cbi-value[data-name="api_password"] .cbi-value-title,
            .cbi-value[data-name="sniffer_enable"] .cbi-value-title,
            .cbi-value[data-name="core_ntp_enabled"] .cbi-value-title,
            .cbi-value[data-name="core_ntp_write_system"] .cbi-value-title {
                color: var(--error-color-medium, #f44336) !important;
            }
        `);

        return m.render().then(formEl => {
            return E("div", {}, [
                style,
                formEl
            ]);
        });
    }
});
