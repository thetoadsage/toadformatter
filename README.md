# Toadformatter

Compare AIOStreams releases at a glance. Both versions show video quality, original and English audio, matching subtitles, size, and source. The updated templates require an AIOStreams build with [Dolby Vision compatibility and level fields](https://github.com/Viren070/AIOStreams/commit/95adda419705ca17a0de4c35883a8e22b48471d6).

## Install

In **Configure → Streams → Formatter**, open **Community**, search for `toad`, and click **Install** on your preferred version. Preview it and save your configuration.

| Version | Community | Direct download | Changes |
| --- | --- | --- | --- |
| Emoji | [Toad's Super Formatter](https://community.aiostreams.org/i/qwegvp31kz/toad-s-super-formatter) | [formatter.json](https://raw.githubusercontent.com/thetoadsage/toadformatter/main/formatter.json) | [Changelog](CHANGELOG.md) |
| Emoji-free | [Toad's Super (Boring) Formatter](https://community.aiostreams.org/i/pbegavc388/toad-s-super-boring-formatter) | [formatter-emoji-free.json](https://raw.githubusercontent.com/thetoadsage/toadformatter/main/formatter-emoji-free.json) | [Changelog](CHANGELOG-emoji-free.md) |

**Manual import** — Under **Formatter → Custom → Import**, load the downloaded JSON file or choose **Import from URL** and paste the direct download link. Community installs get update prompts in Configure. For manual installs, repeat the import to update.

## Preview

### Emoji

```text
🎬 Example Show (2026)
🔥 2160p 🍂 S02 · E03 🎚️ Web T1
🎥 WEB-DL 📺 DV P7 L6 · HDR10+ 🧬 HEVC
🎧 JA TrueHD 7.1 · EN TrueHD 5.1
💬 EN Subs · Forced
📦 20 GiB 📊 25 Mbps
🏷️ GROUP 🎭 Prime Video
⚡ (AIO) 🔍 Example addon
```

### Emoji-free

```text
Example Show (2026)
2160p · S02E03 · Web T1
WEB-DL · DV P7 L6 · HDR10+ · HEVC
JA TrueHD 7.1 / EN TrueHD 5.1
EN Subs + Forced
20 GiB · 25 Mbps
GROUP · Prime Video
[AIO] Example addon
```

## Reading a release

- **Video** distinguishes `DV P8.1` from `DV P8.4` and adds the level when available, as in `DV P8.1 L6`. With less metadata you’ll see just the profile or `DV`. Rankings like `Web T1` come from your AIOStreams rules.
- **Audio** shows up to one original track and one English track, preferring defaults and skipping commentary and audio descriptions. 🌐 or `(JA / EN)` indicates language hints when track details are missing.
- **Subtitles** follow your language preferences, with Forced and SDH/CC labels per language. English subtitles appear only for known non-English originals. A missing row can mean no tracks matched.
- **Size** shows file and folder totals when they differ. Usenet ages switch from days to years at 365 days and top out at `10y+`.
- **Release** lists the group, network, then labels such as Criterion Collection or Open Matte.
- **Source** uses ⚡ for cached, ⏳ for uncached, 🔒 for proxied, 🔑 for private, and 📌 for library items. Addon names and messages can contain emoji in either version.

<details>
<summary>Manual paste and regression tests</summary>

The description field is available separately for [emoji](description.txt) and [emoji-free](description-emoji-free.txt). Import the JSON to set both the name and description.

Run the checks with the AIOStreams formatter engine from `95adda4` or later. They cover rendering, template validation, matching paste files, and a 16 KiB size budget per JSON file for Community installs.

```sh
npx --yes tsx@4.23.15 tests/formatter.ts /path/to/AIOStreams/packages/core/src/formatters/engine/index.ts
```

</details>

## Credits

Built for [AIOStreams](https://aiostreams.org/) using its [custom formatter reference](https://aiostreams.org/reference/custom-formatter/). README structure and presentation adapted from [Jeor's formatter](https://github.com/Jeor/formatter) with permission.
