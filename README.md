# Toadformatter

A clean, compact formatter for AIOStreams. See the title, video quality, original-language and English audio, and source at a glance.

This revision requires **AIOStreams v2.39.0 or later** for Dolby Vision profiles. See the [custom formatter reference](https://aiostreams.org/reference/custom-formatter/).

[Emoji changelog](CHANGELOG.md) · [Emoji-free changelog](CHANGELOG-emoji-free.md)

## The layout

Title first, details underneath. For shows, season and episode follow the resolution.

[Download formatter JSON](https://raw.githubusercontent.com/thetoadsage/toadformatter/main/formatter.json)

```text
🎬 Example Show (2026)
🔥 2160p 🍂 S02 · E03 🎚️ Web T1
🎥 WEB-DL 📺 DV P7 · HDR10+ 🧬 HEVC
🎧 JA TrueHD 7.1 · EN TrueHD 5.1
💬 EN Subs · Forced
📦 20 GiB 📊 25 Mbps
🏷️ GROUP 🎭 Prime Video
⚡ (AIO) 🔍 Example addon
```

This is a sample preview. Available details, spacing, and wrapping depend on the release and your player, which may add its own size line.

## How to use

In AIOStreams v2.39, open **Streams → Formatter** and choose the **Community** tab in the formatter browser. Apply [Toad's Super Formatter](https://community.aiostreams.org/i/qwegvp31kz/toad-s-super-formatter) or [Toad's Super (Boring) Formatter](https://community.aiostreams.org/i/pbegavc388/toad-s-super-boring-formatter) for the emoji-free version. AIOStreams offers published compatible updates for Community installs when you open Configure.

### Import from GitHub

1. In AIOStreams, open **Formatter** and select **Custom**.
2. Click **Import → Import from URL**, then paste:

   ```text
   https://raw.githubusercontent.com/thetoadsage/toadformatter/main/formatter.json
   ```

3. Preview it, then save your configuration.

You can also download the JSON and import the file. Use the formatter's Import button; this is a formatter definition, not a full configuration template.

To update a direct GitHub import, import it again.

## Emoji-free version

In AIOStreams, select **Formatter → Custom → Import from URL** and paste:

```text
https://raw.githubusercontent.com/thetoadsage/toadformatter/main/formatter-emoji-free.json
```

You can also import [formatter-emoji-free.json](formatter-emoji-free.json) from a file or paste [description-emoji-free.txt](description-emoji-free.txt) into the description field.

```text
Example Show (2026)
2160p · S02E03 · Web T1
WEB-DL · DV P7 · HDR10+ · HEVC
JA TrueHD 7.1 / EN TrueHD 5.1
EN Subs + Forced
20 GiB · 25 Mbps
GROUP · Prime Video
[AIO] Example addon
```

The source row adds `Uncached` when the service explicitly reports that state. Parenthesized language codes such as `(JA / EN)` are aggregate hints shown when detailed tracks are unavailable. Text supplied by addons, including names and other status messages, can still contain emoji.

## Reading the details

| Symbol | Meaning |
| --- | --- |
| 🎬 | Movie or show title and year |
| 🔥 / ✨ / 🚀 / 💿 | 2160p / 1440p / 1080p / 720p |
| 📼 | 576p / 480p / 360p / 240p |
| 🥔 | 144p or unknown resolution |
| 🍂 | Season and episode |
| 🎚️ | Release ranking |
| 🌊 | SeaDex Best/Alternative |
| 🎥 | Release quality, such as WEB-DL or BluRay REMUX |
| 📺 | Video format, such as DV P7 or HDR10+ |
| 🧬 | Video codec, such as HEVC, AVC, AV1, or VC-1 |
| 🎞️ | Edition labels on the release row |
| 🎟️ | Criterion Collection, Masters of Cinema, Vinegar Syndrome, or Open Matte |
| 🎧 | Audio format and channels when available |
| 🌐 | Language hints when detailed audio tracks are unavailable |
| 💬 | Matching subtitles and per-language Forced or SDH/CC labels |
| 📦 / 📊 | File or folder size / average overall bitrate |
| 🌱 / 📅 | Seeders / Usenet release age |
| 🏷️ / 🎭 | Release group / streaming service or network |
| ⚡ / ⏳ | Cached / uncached |
| 📌 | In your library |
| 🔒 / 🔑 | Proxied / private stream |
| 🔍 | Source addon |
| ℹ️ | Additional status message |

- **EN, JA, etc.** are language codes. Detailed audio shows at most one original-language track and one English track. English originals appear once.
- **T1, T2, etc.** come from your AIOStreams ranking rules.
- **IMAX** appears on the video row when both the video and edition metadata report it.
- The release row shows the release group, the network, then any collector or Open Matte labels. Labels come from filenames or edition metadata. The emoji-free version shows the label as plain text.
- **DV P5**, **DV P7**, and **DV P8** show the Dolby Vision profile when media info supplies it. A release tagged Dolby Vision shows **DV** when the profile is unavailable. The `10bit` tag is hidden when DV P7, HDR10, or HDR10+ already indicates 10-bit video. A generic `HDR` tag is hidden when `HDR10` or `HDR10+` is present.
- The subtitle row uses the language preferences AIOStreams supplies. Each language gets its own **Forced** and **SDH/CC** labels. English subtitle labels are hidden for English originals and when the original language is unknown. Matching non-English subtitles can still appear. When AIOStreams supplies no subtitle preferences, English subtitles are shown for known non-English originals.
- Sizes use binary units, such as **GiB**. Different file and folder sizes appear together, as in `📦 6.95 GiB / 211 GiB`. When only the folder total is known, the size is labeled `pack` or `folder`.
- Both versions show Usenet ages in hours for releases under a day and days through `364d`. At `365d` the label switches to `1y`, then `1.5y` at `545d` and `2y` at `730d`. Releases at least 10 years old show `10y+`.
- Missing optional details are left out. A missing subtitle row doesn't necessarily mean there are no subtitles.

Moon scores, container labels, chapters, and runtime are omitted to keep cards concise. Library and uncached status appear once on the service/addon row.

<details>
<summary>More about titles, audio, and status handling</summary>

Titles and years prefer the requested movie/show's catalog metadata, falling back to filename-derived values. Punctuation and capitalization are preserved. Titles are shortened after 45 characters. A matching parenthesized release year is displayed once, after the title.

Video codec uses `stream.encode`, which AIOStreams can populate from probed media info or filename parsing. Probed `vc1`, `vc-1`, and `wvc1` normalize to `VC-1`. Missing codec information is omitted; an absent label does not establish playback compatibility. See the [upstream media-info normalization](https://github.com/Viren070/AIOStreams/blob/main/packages/core/src/utils/media-info.ts) and [media-info application](https://github.com/Viren070/AIOStreams/blob/main/packages/core/src/media-info/apply.ts).

Audio selection prefers an eligible default track, then the first matching track in source order. This is not a quality ranking. Commentary and audio-description tracks are excluded using flags and specific track-title phrases. Explicit original-track flags resolve ties after default-track preference.

Original audio is identified using original-language metadata or an explicit original-track flag. If both are missing, the formatter does not guess. When detailed tracks are unavailable, a short aggregate audio/language summary is used. Filename-derived language hints can include subtitle-only languages.

Detailed audio includes Atmos or DTS:X when reported on the selected track, for example `🎧 EN TrueHD Atmos 7.1`. If a selected track has no display tags, the formatter falls back to its own codec name. Release-wide tags are not attributed to individual tracks. Other mixes and codecs are intentionally omitted without an ellipsis.

SDH/CC detection recognizes track flags, SDH and Closed Caption title phrases, and standalone CC in subtitle track titles. When only aggregate subtitle metadata is available, the formatter lists matching languages without track flags. Empty optional rows are removed. Other status messages, including Download messages, are preserved.

</details>

## Files and verification

- [`formatter.json`](formatter.json): importable name and description templates.
- [`description.txt`](description.txt): description template for manual paste.

Run the local regression checks from this repository with the formatter engine from an AIOStreams v2.39.0 checkout.

```sh
npx --yes tsx@4.23.15 tests/formatter.ts /path/to/AIOStreams/packages/core/src/formatters/engine/index.ts
```

The checks validate both templates, compare the import and paste versions, and render cases for titles, resolution, HDR, audio, subtitles, sizes, and source labels.

## Credits

Built for [AIOStreams](https://docs.aiostreams.viren070.me/). README structure and presentation adapted from [Jeor's formatter](https://github.com/Jeor/formatter), with permission.

Formatter behavior follows the [official custom formatter reference](https://docs.aiostreams.viren070.me/reference/custom-formatter/). Import instructions follow AIOStreams' [formatter selection](https://github.com/Viren070/AIOStreams/blob/main/packages/frontend/src/components/menu/formatter/formatter-selection.tsx) and [URL import](https://github.com/Viren070/AIOStreams/blob/main/packages/frontend/src/components/shared/import-modal.tsx) implementations.
