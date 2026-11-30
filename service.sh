#!/bin/sh
# Ash isn't supported properly in spellcheck static analyzer
# Using debian based version signature (kind of similar)
# shellcheck shell=dash
MIHOMO_GITHUB_REPO="SaltyMonkey/justclash-core-slim"
JUSTCLASH_RELEASE_URL_API="https://api.github.com/repos/SaltyMonkey/justclash/releases/latest"
JUSTCLASH_CUSTOM_VERSION=""

CURL_CONNECT_TIMEOUT=15
CURL_MIN_SPEED_LIMIT_BYTES=5000
CURL_MIN_SPEED_TIMEOUT=15
NSLOOKUP_TIMEOUT=5

CHECK_SPACE=1
AUTOMATED=0

URL_GITHUB="github.com"
MIN_SPACE=33792 # KiB: 33 MiB of free storage for all architectures.
VERSION_NUMBER_PATTERN='v?[0-9]+\.[0-9]+\.[0-9]+(_rc[0-9]{1,2})?'
NO_DATA_STRING="N/A"
CORE_BIN_NAME="mihomo"
CORE_PATH="/usr/bin/${CORE_BIN_NAME}"
TMP_DOWNLOAD_PATH=$(mktemp -d /tmp/justclash.downloads.XXXXXX)

cleanup() {
    [ -n "$TMP_DOWNLOAD_PATH" ] && [ -d "$TMP_DOWNLOAD_PATH" ] && rm -rf "$TMP_DOWNLOAD_PATH"
}
trap cleanup EXIT INT TERM

log() {
    local level="$1" message="$2" color output_fd=1 timestamp
    local status="${3:-}" status_start="" status_end=""
    case "$level" in
    info) color="1;32" ;;
    warn)
        color="1;33"
        output_fd=2
        ;;
    err | error)
        color="1;31"
        output_fd=2
        ;;
    *) return 1 ;;
    esac

    timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    if [ -t "$output_fd" ]; then
        if [ -n "$status" ]; then
            status_start=" \033[${color}m"
            status_end="\033[0m"
        fi
        printf '\033[90m%s\033[0m \033[%sm%s:\033[0m %s%b%s%b\n' \
            "$timestamp" "$color" "$level" "$message" "$status_start" "$status" "$status_end" >&"$output_fd"
    else
        printf '%s %s: %s%s\n' "$timestamp" "$level" "$message" "${status:+ $status}" >&"$output_fd"
    fi
}

print_color() {
    local color output_fd=1
    case "$1" in
    bold_green) color="1;32" ;;
    gray) color="90" ;;
    red)
        color="0;31"
        output_fd=2
        ;;
    *) return 1 ;;
    esac
    if [ -t "$output_fd" ]; then
        printf '\033[%sm%s\033[0m\n' "$color" "$2" >&"$output_fd"
    else
        printf '%s\n' "$2" >&"$output_fd"
    fi
}

print_check_result() {
    if [ "$1" -eq 0 ]; then
        log info "$2:" OK
    else
        log err "$2:" FAIL
    fi
}

clear_screen() {
    if [ -t 1 ]; then
        printf '\033c'
    fi
}

check_dns() {
    local domain="${1}"
    local resolver="$2"
    local ip

    if [ -n "$resolver" ]; then
        ip=$(nslookup -timeout="$NSLOOKUP_TIMEOUT" "$domain" "$resolver" 2>/dev/null | awk '/^Address: / {print $2}' | tail -n1)
    else
        ip=$(nslookup -timeout="$NSLOOKUP_TIMEOUT" "$domain" 2>/dev/null | awk '/^Address: / {print $2}' | tail -n1)
    fi

    if [ -n "$ip" ]; then
        echo "${ip}"
        return 0
    else
        return 1
    fi
}

get_os_arch() {
    # shellcheck disable=SC1091
    (. /etc/openwrt_release 2>/dev/null && echo "${DISTRIB_ARCH:-$NO_DATA_STRING}") || echo "${NO_DATA_STRING}"
}

get_os_version() {
    # shellcheck disable=SC1091
    (. /etc/os-release 2>/dev/null && echo "${VERSION:-$VERSION_ID}") || echo "${NO_DATA_STRING}"
}

info_device() {
    [ -f /tmp/sysinfo/model ] && cat /tmp/sysinfo/model || echo "${NO_DATA_STRING}"
}

get_overlay_free_kib() {
    df -Pk /overlay 2>/dev/null | awk 'NR == 2 && $4 ~ /^[0-9]+$/ { print $4 }'
}

info_ram() {
    awk '
        /^MemTotal:/ { total = $2 }
        /^MemFree:/ { free = $2 }
        END {
            if (total <= 0) exit 1
            if (free == "") printf "%d MiB total\n", total / 1024
            else printf "%d MiB free / %d MiB total\n", free / 1024, total / 1024
        }
    ' /proc/meminfo 2>/dev/null || printf '%s\n' "$NO_DATA_STRING"
}

info_mihomo() {
    if [ ! -x "$CORE_PATH" ]; then
        echo "$NO_DATA_STRING"
    else
        "$CORE_PATH" -v 2>/dev/null | head -n1 | awk '{ print $3 }'
    fi
}

is_bin_installed() {
    command -v "$1" >/dev/null 2>&1
}

banner() {
    local model openwrt arch free_space ram
    model=$(info_device)
    openwrt=$(get_os_version)
    arch=$(get_os_arch)
    free_space=$(get_overlay_free_kib)
    if [ -n "$free_space" ]; then
        free_space="$((free_space / 1024)) MiB"
    fi
    ram=$(info_ram)
    print_color bold_green "JustClash Setup"
    print_color gray "System: $openwrt"
    print_color gray "Device model: $model"
    print_color gray "Architecture: $arch"
    print_color gray "Free space (/overlay): ${free_space:-$NO_DATA_STRING}"
    print_color gray "RAM: $ram"
    printf '\n'
}

pkg_is_installed() {
    local pkg="$1"

    [ -n "$pkg" ] || return 1

    if is_bin_installed apk; then
        apk info -e "$pkg" >/dev/null
    else
        opkg list-installed | grep -qw "$pkg"
    fi
}

pkg_remove() {
    local pkg="$1"

    [ -n "$pkg" ] || return 1

    if is_bin_installed apk; then
        apk del "$pkg"
    else
        opkg remove --force-depends "$pkg"
    fi
}

pkg_list_update() {
    if is_bin_installed apk; then
        apk update
    else
        opkg update
    fi
}

pkg_install() {
    [ -n "${1:-}" ] || return 1

    if is_bin_installed apk; then
        apk add --allow-untrusted "$@"
    else
        opkg install --force-reinstall "$@"
    fi
}

diagnostic_tools() {
    local ii_nft ii_logread ii_opkg ii_apk

    is_bin_installed nft
    ii_nft=$?
    is_bin_installed logread
    ii_logread=$?
    is_bin_installed opkg
    ii_opkg=$?
    is_bin_installed apk
    ii_apk=$?

    log info "[Checking toolchain]"
    print_check_result "$ii_apk" "apk command"
    print_check_result "$ii_opkg" "opkg command"
    print_check_result "$ii_nft" "nft command"
    print_check_result "$ii_logread" "logread command"

    if [ "$ii_nft" -ne 0 ] || [ "$ii_logread" -ne 0 ]; then
        log error "One or more required basic tools (nft, logread) are not available."
        log warn "This may indicate unsupported, incorrect, or custom OpenWrt firmware."
        log warn "Please verify your firmware and/or install the necessary packages."
        exit 1
    fi

    if [ "$ii_apk" -eq 1 ] && [ "$ii_opkg" -eq 1 ]; then
        log error "All package managers are missing."
        log warn "This may indicate unsupported, incorrect, or broken OpenWrt firmware."
        log warn "Please verify your firmware and/or install the necessary packages."
        exit 1
    fi
}

diagnostic_net() {
    local domain resolved_ip github_failed=0

    log info "[Resolving simple test]"
    for domain in "$URL_GITHUB" google.com; do
        if resolved_ip=$(check_dns "$domain"); then
            print_check_result 0 "$domain ($resolved_ip)"
        else
            print_check_result 1 "$domain"
            if [ "$domain" = "$URL_GITHUB" ]; then
                github_failed=1
            fi
        fi
    done

    if [ "$github_failed" -eq 1 ]; then
        log warn "Possible causes: DNS misconfiguration in OpenWrt, ISP issues, or the domain ${URL_GITHUB} is blocked."
        log warn "Please check your DNS settings and restart this script, or install JustClash manually."
        exit 1
    fi
}

diagnostic_mem() {
    local mode="${1:-}" overlay_space
    log info "[Checking free storage space]"
    overlay_space=$(get_overlay_free_kib)
    if [ -z "$overlay_space" ]; then
        print_check_result 1 "Free storage"
        log error "Could not determine free storage space on /overlay."
        [ "$mode" = check ] || exit 1
        return 1
    fi
    if [ "$overlay_space" -lt "$MIN_SPACE" ]; then
        print_check_result 1 "Free storage"
        log error "Available space: ${overlay_space} KiB; required: ${MIN_SPACE} KiB ($((MIN_SPACE / 1024)) MiB)."
        log error "Installation cannot proceed due to insufficient space."
        [ "$mode" = check ] || exit 1
        return 1
    else
        print_check_result 0 "Free storage"
    fi
}

diagnostic_conflict() {
    local pkg_name="$1" mode="$2" answer

    if pkg_is_installed "$pkg_name"; then
        log err "$pkg_name:" FOUND
        log warn "You should remove it before installing JustClash."
        if [ "$mode" = check ]; then
            return 1
        fi
        if [ "$AUTOMATED" -eq 1 ]; then
            log info "Removing conflicting package $pkg_name..."
        else
            print_color red "Do you want to remove $pkg_name? yes/no"
            read -r answer
            case "$answer" in
            [Yy] | [Yy][Ee][Ss]) ;;
            *)
                echo "Exiting."
                exit 1
                ;;
            esac
        fi
        if ! pkg_remove "$pkg_name" || pkg_is_installed "$pkg_name"; then
            log error "Failed to remove conflicting package: $pkg_name."
            return 1
        fi
    else
        log info "$pkg_name:" "NOT FOUND"
    fi
}

diagnostic_conflicts() {
    local mode="$1" pkg_name result=0

    log info "[Checking conflicting packages]"

    for pkg_name in podkop luci-app-ssclash mihomo sing-box luci-app-passwall luci-app-passwall2 banip; do
        if ! diagnostic_conflict "$pkg_name" "$mode"; then
            [ "$mode" = check ] || return 1
            result=1
        fi
    done

    return "$result"
}

detect_arch() {
    local arch_raw="$1"

    case "$arch_raw" in
    aarch64_*) echo "arm64" ;;
    mips_*)
        if [ "${arch_raw#*hardfloat}" != "$arch_raw" ]; then
            echo "mips-hardfloat"
        else
            echo "mips-softfloat"
        fi
        ;;
    mipsel_*)
        if [ "${arch_raw#*hardfloat}" != "$arch_raw" ]; then
            echo "mipsle-hardfloat"
        else
            echo "mipsle-softfloat"
        fi
        ;;
    mips64_*) echo "mips64" ;;
    mips64el_*) echo "mips64le" ;;
    x86_64) echo "amd64" ;;
    i386_*) echo "386" ;;
    riscv64_*) echo "riscv64" ;;
    loongarch64_*) echo "loong64-abi2" ;;
    *_neon-vfp*) echo "armv7" ;;
    *_neon* | *_vfp*) echo "armv6" ;;
    arm_*) echo "armv5" ;;
    *) return 1 ;;
    esac
}

core_update() {
    local requested_version="${1:-}" cur_ver selected_ver version_txt_url
    local check_url release_json arch os_arch
    local asset_name digest expected_sha256
    check_url="https://api.github.com/repos/${MIHOMO_GITHUB_REPO}/releases/latest"

    if [ -n "$requested_version" ]; then
        check_url="${check_url%/latest}/tags/v${requested_version#v}"
    fi

    log info "[Checking the Mihomo release (${requested_version:-latest stable})]"
    release_json=$(curl --connect-timeout "$CURL_CONNECT_TIMEOUT" \
        --speed-limit "$CURL_MIN_SPEED_LIMIT_BYTES" \
        --speed-time "$CURL_MIN_SPEED_TIMEOUT" \
        --proto '=https' --proto-redir '=https' -fsL -- "$check_url") || {
        log error "Failed to fetch the selected Mihomo release."
        return 1
    }

    version_txt_url=$(printf '%s' "$release_json" |
        jq -r '.assets[] | select(.name == "version.txt") | (.browser_download_url // empty)') || {
        log error "Failed to read the Mihomo release metadata."
        return 1
    }

    if [ -z "$version_txt_url" ]; then
        log error "Release asset version.txt was not found."
        log warn "This may be caused by a GitHub API rate limit or a missing release. Please check manually."
        return 1
    fi

    selected_ver=$(curl --connect-timeout "$CURL_CONNECT_TIMEOUT" \
        --speed-limit "$CURL_MIN_SPEED_LIMIT_BYTES" \
        --speed-time "$CURL_MIN_SPEED_TIMEOUT" \
        --proto '=https' --proto-redir '=https' -fsL -- "$version_txt_url") || {
        log error "Failed to download version.txt."
        return 1
    }
    selected_ver=$(printf '%s' "$selected_ver" | sed -n 1p | tr -d '\r')

    if ! printf '%s\n' "$selected_ver" | grep -Eq "^${VERSION_NUMBER_PATTERN}$"; then
        log error "The selected Mihomo release has an invalid version.txt."
        return 1
    fi
    if [ -n "$requested_version" ] && [ "${selected_ver#v}" != "${requested_version#v}" ]; then
        log error "Mihomo release metadata does not match the requested version."
        return 1
    fi

    cur_ver=$(info_mihomo)
    if [ "$cur_ver" != "$NO_DATA_STRING" ]; then
        log info "Current Mihomo version: ${cur_ver:-$NO_DATA_STRING}"
        log info "Selected Mihomo version: $selected_ver"
        if [ "${cur_ver#v}" = "${selected_ver#v}" ]; then
            log info "Mihomo is already up-to-date."
            return 0
        fi
    fi

    os_arch=$(get_os_arch)
    arch=$(detect_arch "$os_arch") || {
        log error "Unsupported OpenWrt architecture: ${os_arch:-unknown}"
        return 1
    }

    asset_name="mihomo-linux-${arch}-${selected_ver}.gz"
    digest=$(printf '%s' "$release_json" | jq -r --arg name "$asset_name" \
        '.assets[] | select(.name == $name) | (.digest // empty)') || return 1

    case "$digest" in
    sha256:*)
        expected_sha256="${digest#sha256:}"
        ;;
    *)
        log error "Release asset digest is missing or unsupported: $asset_name"
        return 1
        ;;
    esac

    if ! printf '%s' "$expected_sha256" | grep -qiE '^[0-9a-f]{64}$'; then
        log error "Release asset sha256 digest is invalid: $asset_name"
        return 1
    fi
    expected_sha256=$(printf '%s' "$expected_sha256" | tr 'A-F' 'a-f')

    if [ "$cur_ver" = "$NO_DATA_STRING" ] || [ -z "$cur_ver" ]; then
        log info "Installing Mihomo $selected_ver."
    else
        log info "Replacing Mihomo $cur_ver with $selected_ver."
    fi

    if ! core_download "$version_txt_url" "$selected_ver" "$expected_sha256" "$arch"; then
        log error "Core update failed."
        return 1
    fi

    return 0
}

core_download() {
    local file_name base_url param_version version_txt_url download_url arch
    local expected_sha256 actual_sha256 tmp_archive_path
    version_txt_url="$1"
    param_version="$2"
    expected_sha256="$3"
    arch="$4"

    mkdir -p "$TMP_DOWNLOAD_PATH" || return 1
    tmp_archive_path=$(mktemp "${TMP_DOWNLOAD_PATH}/mihomo.XXXXXX") || return 1

    file_name="mihomo-linux-${arch}-${param_version}.gz"
    base_url="${version_txt_url%/*}"
    download_url="${base_url}/${file_name}"

    log info "[Downloading Mihomo binary]"
    curl --connect-timeout "$CURL_CONNECT_TIMEOUT" \
        --speed-limit "$CURL_MIN_SPEED_LIMIT_BYTES" \
        --speed-time "$CURL_MIN_SPEED_TIMEOUT" \
        --proto '=https' --proto-redir '=https' \
        --progress-bar -f -L -o "$tmp_archive_path" -- "$download_url" || {
        log error "Failed to download the Mihomo archive."
        rm -f "$tmp_archive_path"
        return 1
    }

    actual_sha256=$(sha256sum "$tmp_archive_path" 2>/dev/null | awk '{print $1}')
    if [ -z "$actual_sha256" ] || [ "$actual_sha256" != "$expected_sha256" ]; then
        rm -f "$tmp_archive_path"
        log error "SHA256 verification failed for Mihomo archive version $param_version."
        return 1
    fi

    log info "SHA256 verification passed for Mihomo archive version $param_version"

    if ! gzip -t "$tmp_archive_path" 2>/dev/null; then
        rm -f "$tmp_archive_path"
        log error "Invalid Mihomo gzip archive."
        return 1
    fi
    if [ -x "$CORE_PATH" ]; then
        log info "Removing current Mihomo binary after archive verification..."
        if ! core_remove; then
            rm -f "$tmp_archive_path"
            return 1
        fi
    fi
    log info "Extracting to $CORE_PATH"
    if ! gunzip -c "$tmp_archive_path" >"$CORE_PATH"; then
        rm -f "$tmp_archive_path"
        log error "Failed to extract the Mihomo archive."
        return 1
    fi
    if ! chmod 755 "$CORE_PATH"; then
        rm -f "$tmp_archive_path"
        log error "Failed to install the Mihomo binary."
        return 1
    fi

    log info "Mihomo installed at $CORE_PATH"

    log info "Cleaning up temporary files"
    if ! rm -f "$tmp_archive_path"; then
        log warn "Failed to clean up temporary file: $tmp_archive_path"
    fi
    return 0
}

core_remove() {
    if [ ! -x "$CORE_PATH" ]; then
        log error "Mihomo is not installed."
        return 1
    else
        if rm -f "$CORE_PATH"; then
            log info "Mihomo is removed."
            return 0
        else
            log error "Failed to remove Mihomo binary: $CORE_PATH"
            return 1
        fi
    fi
}

packages_install() {
    local apk_file
    local ipk_file

    log info "[Installing JustClash packages]"
    pkg_list_update

    if is_bin_installed apk; then
        for apk_file in "$TMP_DOWNLOAD_PATH"/*.apk; do
            if [ -f "$apk_file" ]; then
                log info "Installing $apk_file"
                pkg_install "$apk_file" || {
                    log error "Failed to install $apk_file"
                    exit 1
                }
            fi
        done
        log info "All new .apk packages installed."
    else
        for ipk_file in "$TMP_DOWNLOAD_PATH"/*.ipk; do
            if [ -f "$ipk_file" ]; then
                log info "Installing $ipk_file"
                pkg_install "$ipk_file" || {
                    log error "Failed to install $ipk_file"
                    exit 1
                }
            fi
        done
        log info "All new .ipk packages installed."
    fi
}

justclash_packages_remove() {
    local package
    log info "[Checking installed JustClash packages]"

    for package in luci-i18n-justclash-ru luci-i18n-justclash-zh-cn luci-i18n-justclash-zh-hans luci-app-justclash justclash; do
        if pkg_is_installed "$package"; then
            log info "Removing $package..."
            if ! pkg_remove "$package" || pkg_is_installed "$package"; then
                log err "Failed to remove $package."
                return 1
            fi
        fi
    done
}

justclash_release_json_get() {
    local release_url="$JUSTCLASH_RELEASE_URL_API"

    if [ -n "$JUSTCLASH_CUSTOM_VERSION" ]; then
        release_url="${release_url%/latest}/tags/v${JUSTCLASH_CUSTOM_VERSION}"
    fi

    curl --connect-timeout "$CURL_CONNECT_TIMEOUT" \
        --speed-limit "$CURL_MIN_SPEED_LIMIT_BYTES" \
        --speed-time "$CURL_MIN_SPEED_TIMEOUT" \
        --proto '=https' --proto-redir '=https' -fsL -- "$release_url"
}

packages_download() {
    local install_lang="$1"
    local download_failed=0
    local file package_file release_json release_label urls
    if [ -z "$JUSTCLASH_RELEASE_URL_API" ] || [ -z "$TMP_DOWNLOAD_PATH" ]; then
        log error "Package download source or temporary directory is missing."
        return 1
    fi

    log info "[Downloading JustClash packages]"
    mkdir -p "$TMP_DOWNLOAD_PATH"
    release_label="${JUSTCLASH_CUSTOM_VERSION:-latest}"

    release_json=$(justclash_release_json_get) || {
        log error "Failed to fetch JustClash release information (release: $release_label)."
        return 1
    }
    if [ -z "$release_json" ]; then
        log error "No JustClash release found: $release_label."
        return 1
    fi

    if is_bin_installed apk; then
        log info "Fetching .apk links from JustClash release (release: $release_label)"
        urls=$(printf '%s\n' "$release_json" | grep -o 'https://[^"[:space:]]*\.apk')
        if [ -z "$urls" ]; then
            log error "No .apk files found in the selected release."
            return 1
        fi
    else
        log info "Fetching .ipk links from JustClash release (release: $release_label)"
        urls=$(printf '%s\n' "$release_json" | grep -o 'https://[^"[:space:]]*\.ipk')
        if [ -z "$urls" ]; then
            log error "No .ipk files found in the selected release."
            return 1
        fi
    fi

    for file in $urls; do
        package_file=$(basename "$file")
        case "$package_file" in
        justclash-*.apk | justclash-*.ipk) ;;
        luci-app-justclash-*.apk | luci-app-justclash-*.ipk) ;;
        luci-i18n-justclash-ru-*.apk | luci-i18n-justclash-ru-*.ipk)
            [ "$install_lang" = "ru" ] || continue
            ;;
        luci-i18n-justclash-zh*.apk | luci-i18n-justclash-zh*.ipk)
            [ "$install_lang" = "zh-cn" ] || continue
            ;;
        *)
            continue
            ;;
        esac

        log info "Downloading $package_file"
        curl --connect-timeout "$CURL_CONNECT_TIMEOUT" \
            --speed-limit "$CURL_MIN_SPEED_LIMIT_BYTES" \
            --speed-time "$CURL_MIN_SPEED_TIMEOUT" \
            --proto '=https' --proto-redir '=https' \
            -fsL -o "$TMP_DOWNLOAD_PATH/$package_file" -- "$file" || {
            log error "Failed to download $package_file"
            download_failed=1
            continue
        }
    done

    [ "$download_failed" -eq 0 ] || return 1
    log info "All files saved to $TMP_DOWNLOAD_PATH"
}

install_translation_interactive() {
    print_color bold_green "Select translation to install:"
    echo "1. English (Default, no extra package)"
    echo "2. Russian (RU)"
    echo "3. Simplified Chinese (ZH-CN)"

    while true; do
        printf "Enter your choice [1-3]: "
        if ! read -r choice; then
            printf "\n" >&2
            return 1
        fi
        case "$choice" in
        1) return 0 ;;
        2) return 2 ;;
        3) return 3 ;;
        *) echo "Invalid choice. Please enter 1, 2, or 3." >&2 ;;
        esac
    done
}

install_packages() {
    pkg_list_update || return 1

    log info "[Installing required packages]"
    log info "Removing standard jq to prevent conflicts..."
    pkg_remove jq >/dev/null 2>&1 || true

    log info "Installing jq-full"
    pkg_install jq-full || return 1

    log info "Installing curl"
    pkg_install curl || return 1

    rm -rf "$TMP_DOWNLOAD_PATH"
}

install_service() {
    local install_lang="none"
    mkdir -p "$TMP_DOWNLOAD_PATH" || return 1

    diagnostic_tools
    diagnostic_net
    if [ "$CHECK_SPACE" -eq 1 ]; then
        diagnostic_mem
    fi
    if [ "$AUTOMATED" -ne 1 ]; then
        install_translation_interactive
        case "$?" in
        0) ;;
        2) install_lang="ru" ;;
        3) install_lang="zh-cn" ;;
        *) return 1 ;;
        esac
    fi

    diagnostic_conflicts install || return 1
    install_packages || return 1
    core_update || return 1
    packages_download "$install_lang" || return 1
    packages_install
}

install_local_packages() {
    local source_path="$1" extension package

    case "$source_path" in
    /*) ;;
    *) source_path="./$source_path" ;;
    esac

    if is_bin_installed apk; then
        extension=apk
    elif is_bin_installed opkg; then
        extension=ipk
    else
        log err "No package manager is available."
        return 1
    fi

    set --
    if [ -d "$source_path" ]; then
        for package in "$source_path"/*."$extension"; do
            if [ -f "$package" ]; then
                set -- "$@" "$package"
            fi
        done
    elif [ -f "$source_path" ]; then
        case "$source_path" in
        *."$extension") set -- "$source_path" ;;
        esac
    else
        log err "Local package path is missing or invalid: $source_path"
        return 1
    fi

    if [ "$#" -eq 0 ]; then
        log err "Expected .${extension} packages at $source_path."
        return 1
    fi
    for package; do
        if [ ! -r "$package" ]; then
            log err "Cannot read package: $package"
            return 1
        fi
    done

    diagnostic_conflicts install || return 1
    log info "[Installing local packages]"
    pkg_install "$@"
}

uninstall_service() {
    local installed=0
    if pkg_is_installed justclash || pkg_is_installed luci-app-justclash; then
        installed=1
    fi
    justclash_packages_remove || return 1
    if [ "$installed" -eq 0 ]; then
        log info "Cleaning up known JustClash files and directories."
        rm -rf /usr/bin/justclash.sh /usr/bin/justclash /tmp/justclash /etc/init.d/justclash || return 1
    fi
    if [ -x "$CORE_PATH" ]; then
        core_remove
    fi
}

cleanup_service() {
    local backup path saved result=0
    local init_script=/etc/init.d/justclash
    local service_dir=/etc/justclash

    log info "[Cleaning up JustClash]"
    if ! is_bin_installed apk && ! is_bin_installed opkg; then
        log err "No package manager is available."
        return 1
    fi

    if [ -x "$init_script" ]; then
        log info "Stopping JustClash..."
        if ! "$init_script" stop && "$init_script" running; then
            log err "JustClash is still running."
            return 1
        fi
        if ! "$init_script" disable; then
            log err "Failed to disable JustClash."
            return 1
        fi
    fi

    set -- /etc/config/justclash "$service_dir/user.rulesets.txt" "$service_dir/user.block.rulesets.txt"
    backup=$(mktemp -d /tmp/justclash.cleanup.XXXXXX) || {
        log err "Failed to create a configuration backup for cleanup."
        return 1
    }
    for path; do
        if [ -e "$path" ] && ! cp -p "$path" "$backup/${path##*/}"; then
            log err "Failed to back up $path."
            rm -rf -- "$backup"
            return 1
        fi
    done

    justclash_packages_remove || result=1

    for path; do
        saved="$backup/${path##*/}"
        if [ -f "$saved" ] && [ ! -e "$path" ]; then
            if ! { mkdir -p "${path%/*}" && cp -p "$saved" "$path"; }; then
                log err "Failed to restore $path. The backup is in $backup."
                return 1
            fi
        fi
    done
    rm -rf -- "$backup" || return 1
    [ "$result" -eq 0 ] || return 1

    if [ -d "$service_dir" ] && [ ! -L "$service_dir" ]; then
        for path in "$service_dir"/* "$service_dir"/.[!.]* "$service_dir"/..?*; do
            case "$path" in
            "$service_dir/user.rulesets.txt" | "$service_dir/user.block.rulesets.txt") continue ;;
            esac
            rm -rf -- "$path" || return 1
        done
        rmdir "$service_dir" 2>/dev/null || :
    fi

    rm -rf -- /tmp/justclash /usr/lib/justclash /usr/bin/justclash /www/luci-static/resources/view/justclash || return 1
    rm -f -- "$CORE_PATH" "$init_script" /etc/rc.d/[SK][0-9][0-9]justclash \
        /usr/bin/justclash.sh /usr/libexec/rpcd/justclash-core /var/run/justclash_async_worker.pid \
        /etc/uci-defaults/99-justclash-migrate-config /etc/config/justclash.apk-new /etc/config/justclash-opkg \
        /usr/share/luci/menu.d/luci-app-justclash.json /usr/share/rpcd/acl.d/luci-app-justclash.json \
        /usr/lib/lua/luci/i18n/justclash.*.lmo || return 1
    log info "JustClash cleanup complete. Configuration kept."
}

diagnostic() {
    local result=0
    diagnostic_tools
    diagnostic_net
    diagnostic_mem check || result=1
    diagnostic_conflicts check || result=1
    return "$result"
}

print_menu() {
    printf '%s\n' \
        '  1. Install or update JustClash' \
        '  2. Uninstall JustClash' \
        '  3. Update Mihomo' \
        '  4. Remove Mihomo' \
        '  5. Run diagnostics' \
        '  6. Cleanup JustClash (keep configuration)' \
        '  0. Exit' \
        ''
}

run() {
    clear_screen
    banner
    while true; do
        print_menu
        printf "Enter your choice [0-6]: "
        if ! read -r choice; then
            printf "\n"
            exit 0
        fi
        case "$choice" in
        1)
            log info "[Installing JustClash]"
            install_service
            ;;
        2)
            log info "[Uninstalling JustClash]"
            uninstall_service
            ;;
        3)
            log info "[Updating the Mihomo core]"
            install_packages && core_update
            ;;
        4)
            log info "[Removing the Mihomo core]"
            core_remove
            ;;
        5)
            log info "[Starting diagnostics]"
            diagnostic
            ;;
        6)
            cleanup_service
            ;;
        0)
            echo "Exiting..."
            exit 0
            ;;
        *)
            echo "Invalid option. Please enter a number between 0 and 6."
            ;;
        esac
        printf "\n"
    done
}

print_usage() {
    cat <<'EOF'
Usage: sh service.sh [command] [options]

  (no command)        Open the interactive menu
  install             Install or update JustClash and prepare the stable Mihomo core
  install local PATH  Install a local package file or all matching packages in a directory
  core update         Install or update the Mihomo core
  check               Run installer diagnostics without removing packages
  -h, --help          Show this help

Options:
  -v, --version VERSION   Select a release for online install or core update
                          Format: [v]X.Y.Z[_rcN], with one or two digits for N
  -y, --yes               Run install without prompts
  -S, --skip-space-check  Skip the free-space check for online install or core update
  -s, --silent            Hide stdout; requires --yes for install
EOF
}

usage_error() {
    printf '%s\nRun sh service.sh --help for usage.\n' "$1" >&2
    exit 2
}

main() {
    local action="${1:-}" version="" install_path="" silent=0

    if [ "$#" -eq 0 ]; then
        run
        return $?
    fi

    shift
    case "$action" in
    install)
        if [ "${1:-}" = local ]; then
            action=install_local
            shift
        fi
        ;;
    check) ;;
    core)
        [ "${1:-}" = update ] || usage_error "Expected core update."
        shift
        ;;
    -h | --help)
        [ "$#" -eq 0 ] || usage_error "--help takes no arguments."
        print_usage
        return $?
        ;;
    *) usage_error "Unknown command." ;;
    esac

    while [ "$#" -gt 0 ]; do
        case "$1" in
        -v | --version)
            case "$action" in
            install | core) ;;
            *) usage_error "--version requires online install or core update." ;;
            esac
            [ "$#" -ge 2 ] || usage_error "--version requires a version."
            version="$2"
            case "$version" in
            *[!0123456789._rcv]*) usage_error "Invalid version format." ;;
            esac
            printf '%s\n' "$version" | grep -Eq "^${VERSION_NUMBER_PATTERN}$" || usage_error "Invalid version format."
            shift
            ;;
        -y | --yes)
            case "$action" in
            install | install_local) ;;
            *) usage_error "--yes is only supported with install." ;;
            esac
            AUTOMATED=1
            ;;
        -S | --skip-space-check)
            case "$action" in
            install | core) ;;
            *) usage_error "--skip-space-check requires online install or core update." ;;
            esac
            CHECK_SPACE=0
            ;;
        -s | --silent) silent=1 ;;
        -* | '') usage_error "Unknown option or extra argument." ;;
        *)
            [ "$action" = install_local ] && [ -z "$install_path" ] || usage_error "Unknown option or extra argument."
            install_path="$1"
            ;;
        esac
        shift
    done

    if [ "$action" = install_local ] && [ -z "$install_path" ]; then
        usage_error "install local requires a path to a package or directory."
    fi

    if [ "$silent" -eq 1 ]; then
        case "$action" in
        install | install_local)
            [ "$AUTOMATED" -eq 1 ] || usage_error "--silent requires --yes with install."
            ;;
        esac
        exec >/dev/null
    fi

    case "$action" in
    install)
        JUSTCLASH_CUSTOM_VERSION="${version#v}"
        if [ "$AUTOMATED" -eq 1 ]; then
            log info "[Starting automated installation]"
            log info "Device model: $(info_device)"
            log info "Architecture: $(get_os_arch)"
            install_service </dev/null
        else
            install_service
        fi
        ;;
    install_local)
        if [ "$AUTOMATED" -eq 1 ]; then
            install_local_packages "$install_path" </dev/null
        else
            install_local_packages "$install_path"
        fi
        ;;
    core)
        log info "[Starting Mihomo core update]"
        diagnostic_tools
        diagnostic_net
        if [ "$CHECK_SPACE" -eq 1 ]; then
            diagnostic_mem
        fi
        install_packages </dev/null || return 1
        core_update "$version" </dev/null
        ;;
    check) diagnostic ;;
    esac
}

main "$@"
