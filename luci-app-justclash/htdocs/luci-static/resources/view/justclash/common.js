"use strict";
"require baseclass";

const makePresetValue = (value, readable) => ({
    value: String(value),
    text: String(value) + " (" + readable + ")",
});
const defaultHealthCheckStatus = "200/204";

return baseclass.extend({
    // Project constants
    justclashLuciVersion: "__COMPILED_VERSION_VARIABLE__",
    binName: "justclash",
    blockRulesetsFilePath: "/etc/justclash/block.rulesets.txt",
    rulesetsFilePath: "/etc/justclash/rulesets.txt",
    userBlockRulesetsFilePath: "/etc/justclash/user.block.rulesets.txt",
    userRulesetsFilePath: "/etc/justclash/user.rulesets.txt",
    serviceLogsMaxLines: 400,
    realtimeLogsCount: "4000",

    // ntp.server
    defaultNtpServers: [
        { value: "194.190.168.1", text: "ntp.msk-ix.ru (IPv4)" },
        { value: "89.109.251.22", text: "ntp2.vniiftri.ru (IPv4)" },
        { value: "89.109.251.23", text: "ntp3.vniiftri.ru (IPv4)" },
        { value: "216.239.35.4", text: "time2.google.com (IPv4)" },
        { value: "216.239.35.8", text: "time3.google.com (IPv4)" },
        { value: "162.159.200.1", text: "time.cloudflare.com (IPv4)" },
        { value: "162.159.200.123", text: "time.cloudflare.com (IPv4)" },
    ].map(item => makePresetValue(item.value, item.text)),
    // keep-alive-interval (Seconds)
    defaultKeepAliveSec: [15, 25, 35, 45, 60].map(v => makePresetValue(v, v === 60 ? _("1 minute") : _("%d seconds").format(v))),
    // OpenWrt NTP cron job interval (Minutes)
    defaultNtpIntervalValuesMin: [30, 60, 120, 180].map(v => ({ value: String(v), text: _("Every %d minutes").format(v) })),
    // OpenWrt init.d boot delay (Seconds)
    defaultBootDelayValuesSec: [5, 10, 20, 40].map(v => ({ value: String(v), text: _("%d seconds").format(v) })),
    // OpenWrt init.d wait for WAN (Seconds)
    defaultWaitForWanMaxValues: [10, 20, 30, 60, 90, 120, 180].map(v => ({ value: String(v), text: _("%d seconds").format(v) })),
    // dns.fake-ip-ttl (Seconds)
    defaultFakeIPTtlValues: [10, 60, 120, 180].map(v => ({ value: String(v), text: _("%d seconds").format(v) })),
    // geo-update-interval (Hours)
    defaultGeoDataIntervalH: [12, 24, 48, 96, 168].map(v => ({ value: String(v), text: _("%d hours").format(v) })),
    // JustClash/Mihomo DNS cache limit
    defaultIPDnsCache: [1024, 2048, 4096, 8192, 16384].map(v => ({ value: String(v), text: _("%d entries").format(v) })),
    // rule-providers.[*].interval (Seconds)
    defaultRuleSetUpdateIntervalSec: [12, 24, 48, 72].map(v => makePresetValue(v * 3600, _("%d hours").format(v))),
    // OpenWrt init.d Go runtime GOMEMLIMIT (Bytes/MiB string passed to env)
    defaultGoMemLimitValues: [
        { value: "0", text: _("Disabled") },
        ...[48, 64, 96, 128, 160, 192, 224, 256, 384, 512, 768, 1024, 2048].map(v => ({
            value: String(v),
            text: _("%d MiB").format(v)
        }))
    ],
    // OpenWrt init.d Go runtime GOGC (Percentage)
    defaultGoGCValues: [
        { value: "0", text: _("Default (100)") },
        { value: "25", text: _("25 (Aggressive memory saving)") },
        { value: "50", text: _("50 (Balanced)") },
        { value: "100", text: _("100 (Standard)") },
        { value: "200", text: _("200 (Relaxed GC)") },
    ],
    // OpenWrt init.d Go runtime GOMAXPROCS (Threads)
    defaultGoMaxProcsValues: [
        { value: "0", text: _("Default (All CPU cores)") },
        { value: "1", text: _("1 Thread") },
        { value: "2", text: _("2 Threads") },
        { value: "3", text: _("3 Threads") },
        { value: "4", text: _("4 Threads") },
    ],
    // proxy-groups.[*].interval (Seconds)
    defaultProxyGroupIntervalSec: [60, 120, 180, 360].map(v => makePresetValue(v, v === 60 ? _("1 minute") : _("%d minutes").format(v / 60))),
    // proxy-groups.[*].tolerance (Milliseconds)
    defaultUrlTestToleranceMs: [10, 20, 30, 40, 50, 100].map(v => ({ value: String(v), text: _("%d milliseconds").format(v) })),
    // proxy-groups.[*].expected-status & proxy-providers.[*].health-check.expected-status
    defaultHealthCheckStatus,
    defaultHealthCheckResultCode: [
        { value: "200", text: _("Response code 200") },
        { value: "204", text: _("Response code 204") },
        { value: defaultHealthCheckStatus, text: _("Response code 200 or 204") },
    ],
    // proxy-groups.[*].timeout & proxy-providers.[*].health-check.timeout (Milliseconds)
    defaultHealthCheckTimeoutMs: [1000, 2000, 3000, 5000, 10000].map(v => makePresetValue(v, v === 1000 ? _("1 second") : _("%d seconds").format(v / 1000))),
    // Connection failure thresholds for an extra group health check
    defaultMaxFailedTimes: [1, 2, 3, 4, 5, 10].map(v => ({ value: String(v), text: String(v) })),
    // proxy-providers.[*].health-check.interval (Seconds)
    defaultProxyProviderHealthCheckSec: [60, 120, 180, 360, 720].map(v => makePresetValue(v, v === 60 ? _("1 minute") : _("%d minutes").format(v / 60))),
    // proxy-providers.[*].interval (Seconds)
    defaultProxyProviderUpdateIntervalSec: [0.5, 1, 3].map(v => {
        const seconds = v * 3600;
        const readable = v < 1 ? _("%d minutes").format(v * 60) : v === 1 ? _("1 hour") : _("%d hours").format(v);
        return makePresetValue(seconds, readable);
    }),
    // rule-providers.[*].size-limit & proxy-providers.[*].size-limit (Bytes)
    defaultDownloadSizeLimits: [0, 1, 2, 3, 5, 10, 25].map(v => {
        const bytes = v === 0 ? 0 : v * 1048576;
        return makePresetValue(bytes, v === 0 ? _("Disabled") : _("%d MiB").format(v));
    }),
    // proxy-groups.[*].type (List of modes)
    defaultProxiesModes: [
        { value: "object", text: _("Object") },
        { value: "uri", text: _("URI") }
    ],
    // log-level
    defaultLoggingLevels: [
        { value: "info", text: _("Info") },
        { value: "warning", text: _("Warning") },
        { value: "error", text: _("Error") },
        { value: "debug", text: _("Debug") },
        { value: "silent", text: _("Silent") }
    ],
    // proxy-groups.[*].url & proxy-providers.[*].health-check.url
    defaultHealthCheckUrls: [
        "https://www.gstatic.com/generate_204",
        "https://clients3.google.com/generate_204",
        "https://cp.cloudflare.com/generate_204",
        "http://www.msftconnecttest.com/connecttest.txt",
        "https://captive.apple.com/hotspot-detect.html",
        "https://detectportal.firefox.com/success.txt",
        "https://connectivitycheck.platform.hicloud.com/generate_204",
        "https://connect.rom.miui.com/generate_204",
        "https://connectivity.samsung.com.cn/generate_204",
        "https://conn1.oppomobile.com/generate_204",
        "https://wifi.vivo.com.cn/generate_204",
        "https://connectivitycheck.platform.hihonorcloud.com/generate_204",
        "https://www.youtube.com/generate_204",
    ],
    // proxy-groups.[*].type
    defaultProxyGroupsTypes: [
        { value: "select", text: _("Select") },
        { value: "fallback", text: _("Fallback") },
        { value: "load-balance", text: _("Load balancer") },
        { value: "url-test", text: _("URL Test") }
    ],
    // proxy-groups.[*].strategy
    defaultProxyGroupsBalanceModeStrategies: [
        { value: "consistent-hashing", text: _("Consistent hashing") },
        { value: "round-robin", text: _("Round robin") },
        { value: "sticky-sessions", text: _("Sticky sessions") },
        { value: "least-connections", text: _("Least connections (Custom)") },
        { value: "time-rotation", text: _("Time rotation (Custom)") }
    ],
    // proxies.[*].ip-version
    defaultIPVersionValues: [
        { value: "dual", text: "dual" },
        { value: "ipv4", text: "ipv4" },
        { value: "ipv6", text: "ipv6" },
        { value: "ipv4-prefer", text: "ipv4-prefer" },
        { value: "ipv6-prefer", text: "ipv6-prefer" }
    ],
    // OpenWrt NFTables QUIC and Encrypted DNS (DoT/DoH/DoQ) handling (JustClash UI specific)
    defaultNftOptions: [
        { value: "BY RULES", text: _("By rules") },
        { value: "DROP", text: _("Drop") }
    ],
    // Plain DNS handling: TCP and UDP now get the same treatment.
    defaultNftDnsOptions: [
        { value: "BY RULES", text: _("By rules") },
        { value: "DROP", text: _("Drop") },
        { value: "HIJACK", text: _("Hijack") }
    ],
    // OpenWrt NFTables NTP interception mode (JustClash UI specific)
    defaultNftNtpOptions: [
        { value: "BY RULES", text: _("By rules") },
        { value: "DROP", text: _("Drop") },
        { value: "DIRECT", text: _("Direct") }
    ],
    // global-ua (User-Agent string for Mihomo downloads)
    defaultUaPresets: [
        { value: "__random__",   label: _("Random popular") },
        { value: "__justclash__", label: _("JustClash") },
        { value: "__mihomo__",    label: _("Mihomo") }
    ],
    // global-client-fingerprint & proxies.[*].client-fingerprint
    defaultFingerprints: [
        "chrome",
        "firefox",
        "safari",
        "android",
        "360",
        "iOS",
        "random",
        "randomized",
        "edge"
    ],
    // JustClash/Mihomo binary update channel (JustClash UI specific)
    defaultUpdateChannelOptions: [
        { value: "stable", text: _("Stable") },
        { value: "alpha", text: _("Alpha") }
    ],

    // Shared timing values
    notificationTimeout: 3000,
    defaultTimeoutForWSReconnect: 10000,
    minimalRuleSetUpdateInterval: 21600,

    // Common option sets
    endRuleOptions: [
        { value: "DIRECT", text: _("Direct") },
        { value: "BY RULES", text: _("By rules") },
        { value: "REJECT", text: _("Reject") }
    ],

    // Form helpers and validators
    hasControlChars: function (value) {
        return /[\x00-\x1F\x7F]/.test(String(value || ""));
    },
    validateIntegerRange: function (value, min, max) {
        const val = String(value || "").trim();

        if (!/^\d+$/.test(val))
            return _("Use a non-negative integer");

        const number = Number(val);
        if (!Number.isSafeInteger(number))
            return _("Number is too large");

        if (min !== null && number < min)
            return _("Value must be at least %s").replace("%s", min);

        if (max !== null && number > max)
            return _("Value must not exceed %s").replace("%s", max);

        return true;
    },
    validateHttpStatus: function (value) {
        const entries = String(value ?? "").split("/");
        const status = /^ *0*[1-5][0-9]{2} *(?:- *0*[1-5][0-9]{2} *)?$/;
        if (entries.length > 28 || this.hasControlChars(value) || !entries.every(entry => status.test(entry)))
            return _("Use up to 28 HTTP status codes or ranges from 100 to 599, separated by /.");
        return true;
    },
    validateSecondsInterval: function (value) {
        return this.validateIntegerRange(value, 1, 31536000);
    },
    validateMillisecondsTimeout: function (value) {
        return this.validateIntegerRange(value, 100, 60000);
    },
    filterOutboundDeviceSelect: function (section_id, value) {
        if (value === "lo") {
            return false;
        }

        const device = (this.devices || []).find(function (dev) {
            return dev.getName() === value;
        });

        return !device || device.getType() !== "loopback";
    },
    filterInboundDeviceSelect: function (section_id, value) {
        if (["wan", "phy0-ap0", "phy1-ap0", "pppoe-wan"].indexOf(value) !== -1) {
            return false;
        }

        const device = (this.devices || []).find(function (dev) {
            return dev.getName() === value;
        });

        if (!device) {
            return true;
        }

        const type = device.getType();
        return type !== "wifi" && type !== "wireless" && !type.includes("wlan");
    },
    isValidHttpUrl: function (value) {
        const val = String(value || "").trim();

        if (!val || /\s/.test(val) || this.hasControlChars(val))
            return false;

        try {
            const url = new URL(val);
            return ["http:", "https:"].includes(url.protocol)
                && !!url.hostname
                && !url.username
                && !url.password;
        } catch {
            return false;
        }
    },
    validateHttpUrl: function (value) {
        if (!value || value.trim() === "") return true; // Let rmempty handle required fields
        return this.isValidHttpUrl(value) ? true : _("Invalid HTTP(S) URL");
    },
    validateHttpsUrl: function (value) {
        if (!value || value.trim() === "") return true;
        return this.isValidHttpUrl(value) && new URL(value).protocol === "https:"
            ? true
            : _("Invalid HTTPS URL");
    },
    validateHttpsZipUrl: function (value) {
        if (!value || value.trim() === "") return true;
        const result = this.validateHttpsUrl(value);
        if (result !== true) return result;

        const url = new URL(value);
        return url.pathname.toLowerCase().split("/").pop().includes(".zip") ? true : _("URL must point to a .zip file");
    },
    isValidResourceFilePath: function (value) {
        const val = String(value || "").trim();

        if (val === "") return true;

        if (val.startsWith("http://") || val.startsWith("https://")) {
            if (!this.isValidHttpUrl(val))
                return false;

            try {
                const url = new URL(val);
                return url.pathname.toLowerCase().endsWith(".mrs");
            } catch {
                return false;
            }
        }

        // Local paths are consumed later by shell/YAML glue. Feeding it metacharacters would be bold, and not in a good way.
        if (val.startsWith("/")
            && val.toLowerCase().endsWith(".mrs")
            && !val.includes("..")
            && !/[\s"'`$;&|<>\\]/.test(val)
            && !this.hasControlChars(val))
            return true;

        return false;
    },
    isValidDnsServer: function (value) {
        const val = String(value || "").trim();

        if (!val || /\s/.test(val) || this.hasControlChars(val))
            return false;

        if (this.isValidIpv4(val) || this.isValidIpv6(val))
            return true;

        const ipv4PortMatch = val.match(/^([^:]+):(\d+)$/);
        if (ipv4PortMatch && this.isValidIpv4(ipv4PortMatch[1])) {
            const port = Number(ipv4PortMatch[2]);
            return Number.isInteger(port) && port >= 1 && port <= 65535;
        }

        const ipv6BracketMatch = val.match(/^\[([a-fA-F0-9:]+)\](?::(\d+))?$/);
        if (ipv6BracketMatch && this.isValidIpv6(ipv6BracketMatch[1])) {
            if (ipv6BracketMatch[2]) {
                const port = Number(ipv6BracketMatch[2]);
                return Number.isInteger(port) && port >= 1 && port <= 65535;
            }
            return true;
        }

        try {
            const url = new URL(val);
            const allowedProtocols = ["https:", "tls:", "udp:", "quic:", "dhcp:"];

            if (!allowedProtocols.includes(url.protocol)
                || !url.hostname
                || url.username
                || url.password)
                return false;

            if (url.port) {
                const port = Number(url.port);
                if (!Number.isInteger(port) || port < 1 || port > 65535)
                    return false;
            }

            return true;
        } catch {
            return false;
        }
    },
    validateDnsServer: function (value) {
        return this.isValidDnsServer(value)
            ? true
            : _("Invalid nameserver format. Allowed: quic://, https://, tls://, udp://, dhcp://, IPv4/IPv6 address or [IPv6]:port.");
    },
    isValidIpv4: function (value) {
        const val = String(value || "").trim();
        const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipv4Regex.test(val);
    },
    isValidIpv6: function (value) {
        const val = String(value || "").trim();
        const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]+|::(ffff(:0{1,4})?:)?((25[0-5]|(2[0-4]|1?[0-9])?[0-9])\.){3}(25[0-5]|(2[0-4]|1?[0-9])?[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1?[0-9])?[0-9])\.){3}(25[0-5]|(2[0-4]|1?[0-9])?[0-9]))$/;
        return ipv6Regex.test(val);
    },
    isValidCronString: function (value) {
        const val = String(value || "").trim();
        const cronRegex = /^(\*|([0-5]?\d)) (\*|([01]?\d|2[0-3])) (\*|([012]?\d|3[01])) (\*|([0]?\d|1[0-2])) (\*|[0-6])$/;

        return cronRegex.test(val);
    },
    isValidSimpleName: function (value) {
        const val = String(value || "").trim();
        const pattern = /^[a-zA-Z0-9_-]+$/;
        return val.length <= 64 && pattern.test(val);
    },
    validateSimpleName: function (value) {
        return this.isValidSimpleName(value)
            ? true
            : _("Name must contain 1-64 letters, digits, hyphens, and underscores");
    },
    validateUsernameOrUid: function (value) {
        const trimmedValue = String(value || "").trim();

        if (!trimmedValue)
            return true;

        if (/^\d+$/.test(trimmedValue))
            return this.validateIntegerRange(trimmedValue, 0, 65535);

        return /^[A-Za-z_][A-Za-z0-9_-]*[$]?$/.test(trimmedValue)
            ? true
            : _("Use a user name or numeric UID");
    },
    validateRoutingMark: function (value) {
        const val = String(value || "").trim();

        if (!val)
            return true;

        if (this.hasControlChars(val) || /\s/.test(val))
            return _("Routing mark must not contain whitespace or control characters");

        if (!/^(0[xX][0-9a-fA-F]+|\d+)$/.test(val))
            return _("Use a decimal or hex number, for example 16777216 or 0x1000000");

        const mark = Number(val);
        if (!Number.isSafeInteger(mark))
            return _("Routing mark is too large");

        if (mark < 1 || mark > 2147483647)
            return _("Routing mark must be between 1 and 2147483647");

        if ((mark & (0x4 | 0x80)) !== 0)
            return _("Routing mark bits 0x4 and 0x80 are reserved by JustClash");

        return true;
    },
    validateProxyAuthenticationEntry: function (value) {
        const val = value ? value.trim() : "";
        if (!val)
            return true;
        if (/\s/.test(val) || this.hasControlChars(val))
            return _("Value must not contain whitespace or control characters");
        const separatorIndex = val.indexOf(":");
        if (separatorIndex <= 0 || separatorIndex === val.length - 1)
            return _("Value must use the user:pass format");
        return true;
    },
    validateApiSecret: function (value) {
        const val = String(value || "").trim();

        if (!val)
            return _("API password cannot be empty");

        if (val.length < 8)
            return _("Use at least 8 characters");

        if (/\s/.test(val) || this.hasControlChars(val))
            return _("Value must not contain whitespace or control characters");

        return true;
    },
    isValidProxyLink: function (value) {
        const val = value ? value.trim() : "";

        const allowedPrefixes = [
            "direct://",
            "vless://",
            "vmess://",
            "trojan://",
            "trojan-go://",
            "hy2://",
            "hysteria2://",
            "ss://",
            "socks5://",
            "socks5+resolve://",
            "ssh://",
            "mierus://",
            "sudoku://"
        ];

        if (!val || val === "") return _("Proxy link cannot be empty!");

        if (val.length > 8192) return _("Proxy link is too long");

        if (this.hasControlChars(val)) return _("Proxy link contains control characters!");

        const prefix = allowedPrefixes.find(p => val.toLowerCase().startsWith(p));
        if (!prefix) return _("Input is not supported or incorrect!");

        if (/\s/.test(val)) return _("Proxy link contains not encoded whitespace!");

        if (prefix === "direct://")
            return val === "direct://"
                ? true
                : _("DIRECT link must be exactly direct://");

        try {
            new URL(val);

            return true;

        } catch {
            return _("Proxy link can't be parsed!");
        }
    },
    isValidDomainSuffix: function (value) {
        if (!value || String(value).trim() === "") return true;

        value = String(value).trim().toLowerCase();

        if (/\s/.test(value) || this.hasControlChars(value))
            return _("Domain must not contain spaces or control characters");

        if (/^[.-]/.test(value) || /[.-]$/.test(value))
            return _("Suffix must not start or end with a dot or hyphen");

        if (/\.\./.test(value))
            return _("Double dots are not allowed");

        const parts = value.split(".");

        if (parts.some(part => part.length === 0))
            return _("There must be no empty segments between dots");

        if (parts.some(part => part.length > 63))
            return _("Each domain segment must not exceed 63 characters");

        if (parts.some(part => !/^[a-z0-9-*]+$/.test(part)))
            return _("Domain segments may contain only letters, digits, hyphens, and asterisks");

        if (parts.some(part => part.startsWith("-") || part.endsWith("-")))
            return _("Domain segments must not start or end with a hyphen");

        if (value.length > 253)
            return _("Suffix length must not exceed 253 characters");

        return true;
    },
    isValidDomainMatcher: function (value) {
        let val = String(value || "").trim();

        if (!val)
            return true;

        if (val === "*")
            return true;

        if (val.startsWith("+.") || val.startsWith("*."))
            val = val.slice(2);

        return this.isValidDomainSuffix(val);
    },
    validateNameserverPolicy: function (value) {
        const val = String(value || "").trim();

        if (!val)
            return true;

        const separatorIndex = val.indexOf("/");
        if (separatorIndex <= 0 || separatorIndex === val.length - 1)
            return _("Invalid policy format. Use domain/nameserver.");

        const matcher = val.slice(0, separatorIndex).trim();
        const nameserver = val.slice(separatorIndex + 1).trim();
        const matcherValidation = this.isValidDomainMatcher(matcher);

        if (matcherValidation !== true)
            return matcherValidation;

        return this.validateDnsServer(nameserver);
    },
    validateHostsEntry: function (value) {
        const val = String(value || "").trim();

        if (!val)
            return true;

        const separatorIndex = val.indexOf("/");
        if (separatorIndex <= 0 || separatorIndex === val.length - 1)
            return _("Invalid host format. Use domain/ip.");

        const matcher = val.slice(0, separatorIndex).trim();
        const ip = val.slice(separatorIndex + 1).trim();

        const matcherValidation = this.isValidDomainMatcher(matcher);
        if (matcherValidation !== true)
            return matcherValidation;

        return (this.isValidIpv4(ip) || this.isValidIpv6(ip)) ? true : _("Invalid IP address");
    },

    validateProxyJsonObject: function (value) {
        let parsed;
        const hasOwn = (object, property) => Object.prototype.hasOwnProperty.call(object, property);
        const validateServer = (endpoint) => {
            if (!hasOwn(endpoint, "server") ||
                typeof endpoint.server !== "string" ||
                !endpoint.server.trim() ||
                /\s/.test(endpoint.server) ||
                this.hasControlChars(endpoint.server))
                return _("Server must be a non-empty host without whitespace");

            return true;
        };
        const validateEndpoint = (endpoint) => {
            if (!hasOwn(endpoint, "server") || !hasOwn(endpoint, "port") ||
                endpoint.port === null || endpoint.port === "")
                return _("Server and port fields are required for this proxy type.");

            const serverValidation = validateServer(endpoint);
            if (serverValidation !== true)
                return serverValidation;

            return this.validateIntegerRange(String(endpoint.port), 1, 65535);
        };

        if (!value || String(value).trim() === "")
            return _("JSON object cannot be empty");

        try {
            parsed = JSON.parse(value);
        } catch {
            return _("Invalid JSON format");
        }

        if (Array.isArray(parsed)) {
            if (parsed.length !== 1)
                return _("JSON array must contain exactly one proxy object.");

            parsed = parsed[0];
        }

        if (Object.prototype.toString.call(parsed) !== "[object Object]" || Array.isArray(parsed))
            return _("JSON must be an object");

        if (parsed.name)
            return _("Name field must not be defined in object.");

        if (parsed["routing-mark"] !== undefined) {
            const markValidation = this.validateRoutingMark(parsed["routing-mark"]);
            if (markValidation !== true)
                return markValidation;
        }

        if (parsed.type === undefined || parsed.type === null || parsed.type === "")
            return _("JSON must contain a type field.");

        if (typeof parsed.type !== "string" || !/^[a-z0-9-]+$/.test(parsed.type))
            return _("Proxy type contains unsupported characters");

        if (parsed.type === "direct") {
            if (hasOwn(parsed, "server") || hasOwn(parsed, "port"))
                return _("DIRECT proxy type must be defined without server or port fields.");

            return true;
        }

        if (["dns", "rematch", "tailscale", "zerotier"].includes(parsed.type))
            return false;

        if (parsed.type === "wireguard") {
            if (!hasOwn(parsed, "peers"))
                return validateEndpoint(parsed);

            if (!Array.isArray(parsed.peers) || parsed.peers.length === 0)
                return _("WireGuard peers must be a non-empty array.");

            for (let index = 0; index < parsed.peers.length; index++) {
                const peer = parsed.peers[index];

                if (Object.prototype.toString.call(peer) !== "[object Object]" || Array.isArray(peer))
                    return _("WireGuard peer %d must be a JSON object.").format(index + 1);

                const endpointValidation = validateEndpoint(peer);
                if (endpointValidation !== true)
                    return _("WireGuard peer %d: %s").format(index + 1, endpointValidation);
            }

            return true;
        }

        if (parsed.type === "mieru" && hasOwn(parsed, "port-range")) {
            if (hasOwn(parsed, "port"))
                return _("Mieru port and port-range fields cannot be used together.");

            const serverValidation = validateServer(parsed);
            if (serverValidation !== true)
                return serverValidation;

            const rangeMatch = String(parsed["port-range"]).match(/^(\d+)-(\d+)$/);
            if (!rangeMatch)
                return _("Port range must use START-END with ports from 1 to 65535.");

            const startPort = Number(rangeMatch[1]);
            const endPort = Number(rangeMatch[2]);
            if (startPort < 1 || endPort > 65535 || startPort > endPort)
                return _("Port range must use START-END with ports from 1 to 65535.");

            return true;
        }

        return validateEndpoint(parsed);
    },
    normalizeProxyJsonObject: function (value) {
        const parsed = JSON.parse(value);
        const proxy = Array.isArray(parsed) ? parsed[0] : parsed;

        return JSON.stringify(proxy);
    },
    validateProxyTypeFilter: function (value) {
        const val = String(value || "").trim();

        if (!val) return true;

        if (!/^[a-z0-9|]+$/.test(val))
            return _("Only lowercase letters, digits, and the '|' separator are allowed. No spaces or special symbols.");

        if (val.startsWith("|") || val.endsWith("|") || val.includes("||"))
            return _("Empty proxy types are not allowed");

        const allowedTypes = ["vmess", "vless", "ss", "ssr", "trojan", "hysteria2", "snell", "http", "socks5", "ssh", "mieru"];
        const types = val.split("|");

        for (let i = 0; i < types.length; i++) {
            if (!allowedTypes.includes(types[i]))
                return _("Unsupported type: ") + types[i];
        }

        return true;
    },
    validateExitRule: function (value) {
        const val = String(value || "").trim();

        if (!val)
            return _("This field cannot be empty");

        if (this.endRuleOptions.some(item => item.value === val))
            return true;

        return this.isValidSimpleName(val)
            ? true
            : _("Use a proxy/group name or supported action");
    },
    validateListUpdateInterval: function (value) {
        if (!value || String(value).trim() === "")
            return true;

        return this.validateIntegerRange(value, this.minimalRuleSetUpdateInterval, 31536000);
    },
    validateAgePrivateKey: function (value) {
        if (!value || String(value).trim() === "") return true;
        if (!String(value).trim().startsWith("AGE-SECRET-KEY")) {
            return _("Age key has invalid format");
        }
        return true;
    },
    validateAgePublicKey: function (value) {
        if (!value || String(value).trim() === "") return true;
        if (!String(value).trim().startsWith("age1")) {
            return _("Age key has invalid format");
        }
        return true;
    },
    isValidKeywordOrRegexList: function (value) {
        const val = value ? value.trim() : "";

        if (!val) return true;
        if (val.length > 1024)
            return _("Filter expression must not exceed 1024 characters");
        if (this.hasControlChars(val))
            return _("Filter expression must not contain control characters");

        return true;
    },
    generateRandomName: function () {
        const adjectives = [
            "silent", "rapid", "bright", "calm", "solid", "swift",
            "sharp", "steady", "wild", "clear", "bold", "smart",
            "brisk", "clean", "cool", "eager", "fine", "fresh",
            "gentle", "grand", "keen", "light", "lucky", "quick"
        ];
        const nouns = [
            "fox", "wolf", "owl", "hawk", "raven", "panda",
            "tiger", "lynx", "bear", "falcon", "yak",
            "eagle", "shark", "whale", "dolphin", "badger", "cobra",
            "moose", "rabbit", "beaver", "goose", "horse", "koala"
        ];
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        const suffix = Math.random().toString(16).substring(2, 6);
        return `${adj}-${noun}-${suffix}`;
    },
    formatBytes: function (b) {
        if (!b) return "0 B";
        // Binary units: the formatter divides by 1024, so IEC labels are required.
        const units = ["B", "KiB", "MiB", "GiB", "TiB"];
        const k = 1024;
        const i = Math.floor(Math.log(b) / Math.log(k));
        return parseFloat((b / Math.pow(k, i)).toFixed(2)) + " " + units[i];
    },
    formatConnectionSummary: function (conn) {
        const metadata = conn.metadata || {};
        const lines = [];

        lines.push(_("Connection ID: %s").format(conn.id));
        lines.push(_("Protocol: %s (%s)").format(String(metadata.network || "").toUpperCase(), metadata.type || _("N/A")));

        const src = metadata.sourceIP + ":" + metadata.sourcePort;
        lines.push(_("Source: %s").format(src));

        const dest = metadata.destinationIP
            ? `${metadata.host || ""}` + (metadata.host ? ` (${metadata.destinationIP}:${metadata.destinationPort})` : `${metadata.destinationIP}:${metadata.destinationPort}`)
            : (metadata.remoteDestination || _("N/A"));
        lines.push(_("Destination: %s").format(dest));

        if (metadata.sniffHost) {
            lines.push(_("Sniffed Host: %s").format(metadata.sniffHost));
        }

        lines.push(_("Rule: %s").format(conn.rulePayload || conn.rule || _("N/A")));
        lines.push(_("Proxy Chain: %s").format((conn.chains || []).join(" → ") || "DIRECT"));

        lines.push(_("Upload: %s").format(this.formatBytes(conn.upload)));
        lines.push(_("Download: %s").format(this.formatBytes(conn.download)));

        if (conn.start) {
            try {
                const date = new Date(conn.start);
                lines.push(_("Start Time: %s").format(date.toLocaleString()));
            } catch {
                lines.push(_("Start Time: %s").format(conn.start));
            }
        }

        return lines.join("\n");
    },
    // Tab titles.
    stub_status_tab: _("Status"),
    stub_monitor_tab: _("Monitor"),
    stub_logs_tab: _("Logs"),
    stub_setup_tab: _("Setup"),
    stub_nodes_tab: _("Nodes"),
    stub_rules_tab: _("Rules"),
    stub_rule_providers_tab: _("Rule Providers"),
    stub_service_logs_tab: _("Service logs"),
    stub_realtime_logs_tab: _("Realtime logs"),
    stub_connections_tab: _("Connections"),
    stub_service_tab: _("Service"),
    stub_proxy_tab: _("Proxy"),
    stub_dns_tab: _("DNS"),
    stub_rulesets_tab: _("Rulesets"),
    stub_routing_tab: _("Routing"),
    stub_inbounds_tab: _("Inbounds")
});
