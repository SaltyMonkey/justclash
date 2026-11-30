"use strict";
"require form";
"require view";
"require view.justclash.common as common";
"require view.justclash.lib.form as formConstants";
"require tools.widgets as widgets";

return view.extend({
    render: function () {
        let m, s, o, tabname;

        const primitives = formConstants.boolean;
        const datatypes = formConstants.datatypes;

        m = new form.Map(common.binName);
        s = m.section(form.NamedSection, "settings", "main", _("Service settings:"), _("Main service settings and scheduled tasks."));

        tabname = "servicestartup_tab";
        s.tab(tabname, _("Startup"));

        o = s.taboption(tabname, form.Flag, "wait_for_wan", _("Wait for WAN connection on boot:"));
        o.description = _("Pause the startup process until the router establishes an active Internet connection (default route).");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.ListValue, "wait_for_wan_max", _("Maximum wait time for WAN (s):"));
        common.defaultWaitForWanMaxValues.forEach(item => {
            o.value(item.value, item.text);
        });
        o.datatype = datatypes.UINTEGER;
        o.default = "90";
        o.retain = true;
        o.depends("wait_for_wan", primitives.TRUE);
        o.description = _("Maximum time in seconds to wait for WAN connection before proceeding with the current state.");
        o.rmempty = false;

        o = s.taboption(tabname, form.Flag, "delayed_boot", _("Delay startup after boot:"));
        o.description = _("Start the service a little later after the router boots. Useful if the router needs extra time to bring up storage, WAN, or other services.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.Value, "delayed_boot_value", _("Startup delay:"));
        o.datatype = datatypes.UINTEGER;
        common.defaultBootDelayValuesSec.forEach(item => {
            o.value(item.value, item.text);
        });
        o.default = common.defaultBootDelayValuesSec[1].value;
        o.retain = true;
        o.depends("delayed_boot", primitives.TRUE);

        o.rmempty = false;
        o.description = _("Choose how many seconds to wait before the first service start after boot.");

        o = s.taboption(tabname, form.Flag, "ntpd_start", _("Sync system time at startup:"));
        o.description = _("Run the OpenWrt system ntpd once before starting Mihomo to synchronize the router clock.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        tabname = "servicestorage_tab";
        s.tab(tabname, _("Storage"));

        o = s.taboption(tabname, form.Flag, "mihomo_persistent_ext_rules", _("Store Mihomo external rules persistently:"));
        o.description = _("Keep Mihomo external rule files in persistent router storage instead of temporary memory. Use this only if you need faster recovery after restart, because frequent writes can wear out built-in flash memory faster.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.Flag, "mihomo_persistent_cache", _("Store Mihomo cache persistently:"));
        o.description = _("Keep Mihomo cache data such as selected groups and fake-IP mappings in persistent router storage instead of temporary memory. Use this only if you need it, because frequent writes can wear out built-in flash memory faster.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        tabname = "servicetraffic_tab";
        s.tab(tabname, _("Traffic rules"));

        o = s.taboption(tabname, form.Flag, "dnsmasq_apply_changes", _("Change DNS settings at startup:"));
        o.description = _("Update DNS settings automatically when the service starts. Use this if you want JustClash to manage dnsmasq DNS settings for you.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Flag, "ipv6_enabled", _("Enable IPv6 support:"));
        o.description = _(
            "Enable IPv6 traffic handling and AAAA resolution in Mihomo. " +
            "When Create nftables is enabled, JustClash also sets up " +
            "transparent interception for IPv6 traffic."
        );
        o.default = primitives.FALSE;
        o.rmempty = false;

        o = s.taboption(tabname, form.Flag, "nft_apply_changes", _("Create nftables:"));
        o.description = _("Create nftables rules and policy routing for both client and router traffic. Disable this only if you manage traffic redirection outside JustClash.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Value, "pbr_priority", _("PBR priority:"));
        o.description = _("Priority for the policy routing rule that sends marked traffic to the local TPROXY table. Lower numbers run earlier.");
        o.datatype = datatypes.UINTEGER;
        o.default = "169";
        o.rmempty = false;
        o.retain = true;
        o.depends("nft_apply_changes", primitives.TRUE);
        o.validate = function (section_id, value) {
            return common.validateIntegerRange(value, 1, 32766);
        };

        o = s.taboption(tabname, form.DynamicList, "nft_skuid_exclude_router", _("Router socket owner exclusions:"));
        o.description = _("User names or numeric UIDs for router-originated sockets that should bypass proxy redirection rules. Useful for services like byedpi or https-dns-proxy that must reach the internet directly.");
        o.placeholder = _("Example: %s").format("byedpi");
        o.rmempty = true;
        o.retain = true;
        o.depends("nft_apply_changes", primitives.TRUE);
        o.validate = function (section_id, value) {
            return common.validateUsernameOrUid(value);
        };

        o = s.taboption(tabname, form.DynamicList, "nft_ports_exclude_router", _("Router bypassed ports:"));
        o.description = _("Ports (destination or source, e.g., 22 or 80) for router traffic to bypass the proxy.");
        o.placeholder = _("Example: %s").format("22");
        o.rmempty = true;
        o.retain = true;
        o.datatype = datatypes.PORT;
        o.depends("nft_apply_changes", primitives.TRUE);

        o = s.taboption(tabname, widgets.DeviceSelect, "tproxy_input_interfaces", _("Client traffic interfaces:"));
        o.default = "br-lan";
        o.rmempty = false;
        o.retain = true;
        o.noaliases = true;
        o.nobridges = false;
        o.noinactive = false;
        o.multiple = true;
        o.depends("nft_apply_changes", primitives.TRUE);
        o.description = _("Select client traffic interfaces for transparent interception. This selection does not restrict access to inbounds.");
        o.filter = common.filterInboundDeviceSelect;

        o = s.taboption(tabname, form.DynamicList, "nft_ports_exclude", _("Client bypassed ports:"));
        o.description = _("Ports (destination or source, e.g., 22 or 80) for client traffic to bypass the proxy.");
        o.placeholder = _("Example: %s").format("22");
        o.rmempty = true;
        o.retain = true;
        o.datatype = datatypes.PORT;
        o.depends("nft_apply_changes", primitives.TRUE);

        o = s.taboption(tabname, form.DynamicList, "nft_mac_exclude", _("Client bypassed MAC addresses:"));
        o.description = _("MAC addresses of clients that should bypass the proxy.");
        o.placeholder = _("Example: %s").format("00:11:22:33:44:55");
        o.rmempty = true;
        o.retain = true;
        o.datatype = datatypes.MACADDR;
        o.depends("nft_apply_changes", primitives.TRUE);

        o = s.taboption(tabname, form.DynamicList, "nft_ips_exclude", _("Client bypassed IP addresses:"));
        o.description = _("IP addresses or subnets (CIDR) of clients that should bypass the proxy.");
        o.placeholder = _("Example: %s").format("192.168.1.100");
        o.rmempty = true;
        o.retain = true;
        o.datatype = "or(ipaddr,cidr4,cidr6)";
        o.depends("nft_apply_changes", primitives.TRUE);

        o = s.taboption(tabname, form.Value, "nft_excluded_hijack_dns_port", _("Bypassed DNS redirect port:"));
        o.description = _("Send DNS queries from clients bypassed by IP or MAC and from additional DNS redirect interfaces to this port on the router.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.datatype = "and(port,min(1))";
        o.rmempty = true;
        o.retain = true;

        o = s.taboption(tabname, widgets.DeviceSelect, "nft_excluded_hijack_dns_interfaces", _("Additional DNS redirect interfaces:"));
        o.description = _("Redirect TCP and UDP port 53 from all clients on these interfaces. Select interfaces outside Client traffic interfaces and set the Bypassed DNS redirect port.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.rmempty = true;
        o.retain = true;
        o.noaliases = true;
        o.nobridges = false;
        o.noinactive = false;
        o.multiple = true;
        o.filter = common.filterInboundDeviceSelect;

        o = s.taboption(tabname, form.ListValue, "nft_quic_mode", _("Client QUIC traffic:"));
        o.description = _("By rules follows Mihomo routing. Drop blocks client UDP ports 443 and 8443 in nftables when Create nftables is enabled. Drop in core silently drops these ports before other Mihomo rules for all traffic reaching the core, including inbounds, and works independently of Create nftables.");
        o.retain = true;
        o.rmempty = false;
        o.default = common.defaultNftOptions[0].value;
        common.defaultNftOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });
        o.value("DROP IN CORE", _("Drop in core"));

        o = s.taboption(tabname, form.ListValue, "nft_dns_mode", _("Client DNS traffic:"));
        o.description = _("Choose how to handle external DNS requests from clients. Hijack redirects TCP and UDP port 53 to the router DNS service. Drop blocks these requests; local destinations and bypassed clients remain unchanged.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.retain = true;
        o.rmempty = false;
        o.default = common.defaultNftDnsOptions[0].value;
        common.defaultNftDnsOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });

        o = s.taboption(tabname, form.ListValue, "nft_dot_mode", _("Client DoT traffic:"));
        o.description = _("By rules applies the usual traffic policy. Drop blocks client TCP traffic to the DoT port in nftables.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.retain = true;
        o.rmempty = false;
        o.default = common.defaultNftOptions[0].value;
        common.defaultNftOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });

        o = s.taboption(tabname, form.ListValue, "nft_doh_mode", _("Client DoH traffic:"));
        o.description = _("By rules applies the usual traffic policy. Drop blocks client traffic to known DoH servers on the HTTPS port in nftables.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.retain = true;
        o.rmempty = false;
        o.default = common.defaultNftOptions[0].value;
        common.defaultNftOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });

        o = s.taboption(tabname, form.ListValue, "nft_dot_quic_mode", _("Client DoQ traffic:"));
        o.description = _("By rules applies the usual traffic policy. Drop blocks client UDP traffic to DoQ ports in nftables.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.retain = true;
        o.rmempty = false;
        o.default = common.defaultNftOptions[0].value;
        common.defaultNftOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });

        o = s.taboption(tabname, form.ListValue, "nft_ntp_mode", _("Client NTP traffic:"));
        o.description = _("Choose how to handle time sync requests from devices on your network. The selected mode decides whether these requests are redirected, bypassed, or blocked.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.retain = true;
        o.rmempty = false;
        o.default = common.defaultNftNtpOptions[0].value;
        common.defaultNftNtpOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });

        o = s.taboption(tabname, form.ListValue, "nft_ntp_mode_router", _("Router NTP traffic:"));
        o.description = _("Choose how to handle time sync requests from the router itself. The selected mode decides whether these requests are redirected, bypassed, or blocked.");
        o.depends("nft_apply_changes", primitives.TRUE);
        o.retain = true;
        o.rmempty = false;
        o.default = common.defaultNftNtpOptions[0].value;
        common.defaultNftNtpOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });

        tabname = "serviceautomation_tab";
        s.tab(tabname, _("Scheduled tasks"));

        o = s.taboption(tabname, form.Flag, "mihomo_autorestart", _("Restart Mihomo automatically:"));
        o.description = _("Restart Mihomo on a schedule, for example once a week or once a day.");
        o.rmempty = false;
        o.default = primitives.TRUE;

        o = s.taboption(tabname, form.Value, "mihomo_cron_autorestart_string", _("Restart schedule:"));
        o.placeholder = _("Example: %s").format("0 5 * * 0");
        o.default = "0 5 * * 0";
        o.rmempty = false;
        o.retain = true;
        o.depends("mihomo_autorestart", primitives.TRUE);
        o.description = _("Use a simple five-field cron schedule to choose when Mihomo should restart automatically. Each field accepts only * or one numeric value; lists, ranges, and steps are not supported.");
        o.validate = function (section_id, value) {
            return (common.isValidCronString(value)) ? true : _("Invalid schedule format. Use: 'minute hour day month weekday' (for example, '0 3 * * 0')");
        };

        o = s.taboption(tabname, form.Flag, "mihomo_service_data_autoupdate", _("Update built-in ruleset catalogs automatically:"));
        o.description = _("Refresh the built-in routing and blocking ruleset catalogs on a schedule.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.Value, "mihomo_cron_service_data_update_string", _("Update schedule:"));
        o.placeholder = _("Example: %s").format("0 4 * * 0");
        o.default = "0 4 * * 0";
        o.rmempty = false;
        o.retain = true;
        o.depends("mihomo_service_data_autoupdate", primitives.TRUE);
        o.description = _("Use a five-field cron schedule to refresh the built-in ruleset catalogs. Enter * or one number in each field.");
        o.validate = function (section_id, value) {
            return (common.isValidCronString(value)) ? true : _("Invalid schedule format. Use: 'minute hour day month weekday' (for example, '0 3 * * 0')");
        };

        o = s.taboption(tabname, form.Flag, "mihomo_scheduled_work", _("Enable scheduled work:"));
        o.description = _("Start and stop the proxy core on a daily schedule.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.Value, "mihomo_cron_scheduled_work_start_string", _("Start schedule:"));
        o.placeholder = _("Example: %s").format("0 5 * * *");
        o.default = "0 5 * * *";
        o.rmempty = false;
        o.retain = true;
        o.depends("mihomo_scheduled_work", primitives.TRUE);
        o.description = _("Use a simple five-field cron schedule to choose when the core should start. Each field accepts only * or one numeric value; lists, ranges, and steps are not supported.");
        o.validate = function (section_id, value) {
            return (common.isValidCronString(value)) ? true : _("Invalid schedule format.");
        };

        o = s.taboption(tabname, form.Value, "mihomo_cron_scheduled_work_stop_string", _("Stop schedule:"));
        o.placeholder = _("Example: %s").format("0 23 * * *");
        o.default = "0 23 * * *";
        o.rmempty = false;
        o.retain = true;
        o.depends("mihomo_scheduled_work", primitives.TRUE);
        o.description = _("Use a simple five-field cron schedule to choose when the core should stop. Each field accepts only * or one numeric value; lists, ranges, and steps are not supported.");
        o.validate = function (section_id, value) {
            return (common.isValidCronString(value)) ? true : _("Invalid schedule format.");
        };

        tabname = "external_resources_tab";
        s.tab(tabname, _("External resources"));

        o = s.taboption(tabname, form.ListValue, "mihomo_core_source_type", _("Core update source:"));
        o.value("github", _("GitHub"));
        o.value("custom", _("Custom URL"));
        o.description = _("Choose where Mihomo core should be downloaded from. 'GitHub' will automatically fetch the latest release, while 'Custom URL' allows downloading directly from your specified link.");
        o.rmempty = false;
        o.retain = true;
        o.default = "github";

        o = s.taboption(tabname, form.Value, "mihomo_github_repo", _("GitHub repository:"));
        o.value("SaltyMonkey/justclash-core-slim");
        o.value("MetaCubeX/mihomo");
        o.description = _("GitHub repository for Mihomo core updates. Must be in the format 'username/repo'. Example: 'MetaCubeX/mihomo'.");
        o.placeholder = _("Example: %s").format("MetaCubeX/mihomo");
        o.default = "SaltyMonkey/justclash-core-slim";
        o.depends("mihomo_core_source_type", "github");
        o.rmempty = false;
        o.retain = true;

        o = s.taboption(tabname, form.ListValue, "mihomo_github_channel", _("Update channel:"));
        common.defaultUpdateChannelOptions.forEach(item => {
            o.value(item.value, `${item.text}`);
        });
        o.description = _("Choose which release channel to use for Mihomo updates. Stable is safer, while newer channels may include newer features and newer bugs.");
        o.depends("mihomo_core_source_type", "github");
        o.rmempty = false;
        o.retain = true;
        o.default = common.defaultUpdateChannelOptions[0].value;

        o = s.taboption(tabname, form.Value, "mihomo_custom_core_url", _("Custom core base URL:"));
        o.description = _("Base HTTPS URL of the server hosting the core files. The server MUST contain 'version.txt', the corresponding 'mihomo-linux-arch-version.gz' archives, and 'checksums.txt' with SHA-256 hashes and archive filenames in sha256sum format.");
        o.placeholder = _("Example: %s").format("https://example.com/mihomo");
        o.depends("mihomo_core_source_type", "custom");
        o.rmempty = true;
        o.retain = true;
        o.validate = function (section_id, value) {
            return common.validateHttpsUrl(value);
        };

        o = s.taboption(tabname, form.Value, "mihomo_rulesets_files_download_url", _("Rulesets download URL:"));
        o.description = _("HTTPS URL to download built-in rulesets from. Leave empty to use the default.");
        o.placeholder = _("Example: %s").format("https://...");
        o.rmempty = true;
        o.validate = function (section_id, value) {
            return common.validateHttpsUrl(value);
        };

        o = s.taboption(tabname, form.Value, "mihomo_geosite_url", _("Geosite download URL:"));
        o.description = _("HTTPS URL to download geosite.dat from. Leave empty to use the default.");
        o.placeholder = _("Example: %s").format("https://...");
        o.rmempty = true;
        o.validate = function (section_id, value) {
            return common.validateHttpsUrl(value);
        };

        o = s.taboption(tabname, form.Value, "mihomo_geoip_url", _("GeoIP download URL:"));
        o.description = _("HTTPS URL to download geoip.dat from. Leave empty to use the default.");
        o.placeholder = _("Example: %s").format("https://...");
        o.rmempty = true;
        o.validate = function (section_id, value) {
            return common.validateHttpsUrl(value);
        };

        o = s.taboption(tabname, form.Value, "mihomo_dashboard_zashboard_url", _("Zashboard download URL:"));
        o.description = _("HTTPS URL to download Zashboard dashboard from. Leave empty to use the default.");
        o.placeholder = _("Example: %s").format("https://...");
        o.rmempty = true;
        o.validate = function (section_id, value) {
            return common.validateHttpsZipUrl(value);
        };

        o = s.taboption(tabname, form.Value, "mihomo_dashboard_metacubexd_url", _("MetaCubeXD download URL:"));
        o.description = _("HTTPS URL to download the MetaCubeXD dashboard from. Leave empty to use the default.");
        o.placeholder = _("Example: %s").format("https://...");
        o.rmempty = true;
        o.validate = function (section_id, value) {
            return common.validateHttpsZipUrl(value);
        };

        o = s.taboption(tabname, form.Value, "mihomo_dashboard_yacd_meta_url", _("YACD-meta download URL:"));
        o.description = _("HTTPS URL to download YACD-meta dashboard from. Leave empty to use the default.");
        o.placeholder = _("Example: %s").format("https://...");
        o.rmempty = true;
        o.validate = function (section_id, value) {
            return common.validateHttpsZipUrl(value);
        };

        tabname = "serviceresources_tab";
        s.tab(tabname, _("Kernel Environment"));

        o = s.taboption(tabname, form.Value, "mihomo_mem_limit", _("GOMEMLIMIT (Soft memory limit):"));
        common.defaultGoMemLimitValues.forEach(item => {
            o.value(item.value, item.text);
        });
        o.description = _("Set a soft limit in MiB for memory managed by Go. Use 0 for the runtime default.");
        o.datatype = datatypes.UINTEGER;
        o.rmempty = false;
        o.default = common.defaultGoMemLimitValues[0].value;

        o = s.taboption(tabname, form.Value, "mihomo_gogc", _("GOGC (GC Target):"));
        common.defaultGoGCValues.forEach(item => {
            o.value(item.value, item.text);
        });
        o.description = _("Set the Go garbage collector target percentage. Lower values (e.g., 25 or 50) reduce RAM usage but increase CPU load. Select 0 for default (100).");
        o.datatype = datatypes.UINTEGER;
        o.placeholder = _("Example: %s").format("100");
        o.rmempty = false;
        o.default = "50";

        o = s.taboption(tabname, form.Value, "mihomo_gomaxprocs", _("GOMAXPROCS (Parallel execution):"));
        common.defaultGoMaxProcsValues.forEach(item => {
            o.value(item.value, item.text);
        });
        o.description = _("Limit the number of threads that can execute Go code simultaneously. Use 0 for automatic selection.");
        o.datatype = datatypes.UINTEGER;
        o.rmempty = false;
        o.default = common.defaultGoMaxProcsValues[0].value;

        o = s.taboption(tabname, form.Flag, "mihomo_disable_system_ca", _("Disable system CA:"));
        o.description = _("Skip OpenWrt's CA store for TLS verification. Mihomo can still use CA certificates built into the core.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        o = s.taboption(tabname, form.Flag, "mihomo_disable_embed_ca", _("Disable embedded CA:"));
        o.description = _("Skip adding Mihomo's built-in CA certificates to its TLS trust store.");
        o.rmempty = false;
        o.default = primitives.FALSE;

        const style = E("style", {}, `
            .cbi-value[data-name="dnsmasq_apply_changes"] .cbi-value-title,
            .cbi-value[data-name="nft_apply_changes"] .cbi-value-title,
            .cbi-value[data-name="tproxy_input_interfaces"] .cbi-value-title,
            .cbi-value[data-name="mihomo_github_channel"] .cbi-value-title,
            .cbi-value[data-name="wait_for_wan"] .cbi-value-title,
            .cbi-value[data-name="wait_for_wan_max"] .cbi-value-title,
            .cbi-value[data-name="ipv6_enabled"] .cbi-value-title,
            .cbi-value[data-name="mihomo_core_source_type"] .cbi-value-title,
            .cbi-value[data-name="delayed_boot"] .cbi-value-title {
                color: var(--error-color-medium, #f44336) !important;
            }
        `);

        return m.render().then(formEl => { return E("div", {}, [ style, formEl ]);
        });
    }
});
