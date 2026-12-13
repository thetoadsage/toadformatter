# Toadformatter changelog

## 1.0.8

- Show Dolby Vision compatibility IDs for profile 8 and levels for all known profiles when available, such as `DV P8.1 L6`.

## 1.0.7

- Show 🔄 on streams selected for preloading.
- Show available audio details when track languages are missing and use matching subtitle languages when subtitle tracks lack language labels.
- Tightened Criterion Collection detection to reduce false matches in movie titles.
- Reduced template size and simplified title, episode and closed-caption formatting.

## 1.0.6

- Reduced the formatter to under 16 KiB to address the blank preview and disabled Install button in AIOStreams Community. Audio, Usenet age labels, and other display details should look the same.

## 1.0.5

- Show the release group first, followed by the network and any 🎟️ collector labels.

## 1.0.4

- Match subtitle preferences and show Forced and SDH/CC beside the language they belong to. Hide English subtitles on English originals while keeping any matching non-English subtitles.
- Show Criterion Collection, Masters of Cinema, Vinegar Syndrome, and Open Matte with 🎟️ after the release group.
- Add a space after the addon magnifying glass and clean up spacing between edition labels.
- Standardize `YouTube` capitalization and use 🔞 for Uncensored and 🚫 for Unrated.

## 1.0.3

- Round displayed bitrates of 10 Mbps and above to whole numbers. Keep the existing precision below 10 Mbps.
- Place the proxy lock before the service name, as in `⚡ 🔒 (RD)`.

## 1.0.2

- Add the missing space in `🔥 2160p` and hide empty source labels.
- Hide redundant `10bit` and generic `HDR` labels when more specific video labels are present.
- Show matching file and folder sizes once. Label a folder-only total as `pack` or `folder`.
- Fall back to the selected track's codec when display tags are missing.
- Recognize standalone `CC` in English subtitle titles.
- Keep the release year intact when shortening long titles.

## 1.0.1

- Shows Dolby Vision profiles such as `DV P5`, `DV P7`, and `DV P8` when media info provides them. Dolby Vision tags without a known profile still show `DV`.
- This version requires AIOStreams v2.39.0 or later.

## 1.0.0

- Published Toad's Super Formatter on AIOStreams Community.
- Shows the title and year first, with season and episode beside the resolution for TV releases.
- Shows original-language and English audio side by side when track details are available, including codec, channels, and Atmos or DTS:X. Highlights English subtitles on non-English titles, including forced and SDH/CC tracks.
- Shows video format, codec, release group, and source at a glance. Usenet ages use compact labels such as `23d`, `1.5y`, and `10y+`.
