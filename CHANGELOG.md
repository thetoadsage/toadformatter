# Toadformatter changelog

## 1.0.1

- Both formatters show Dolby Vision profiles such as `DV P5`, `DV P7`, and `DV P8` when media info provides them. Dolby Vision tags without a known profile still show `DV`.
- This version requires AIOStreams v2.39.0 or later.

## 1.0.0

- Published the original and emoji-free formatters on AIOStreams Community.
- Shows the title and year first, with season and episode beside the resolution for TV releases.
- Shows original-language and English audio side by side when track details are available, including codec, channels, and Atmos or DTS:X. Highlights English subtitles on non-English titles, including forced and SDH/CC tracks.
- Shows video format, codec, release group, and source at a glance. Usenet ages use compact labels such as `23d`, `1.5y`, and `10y+`.
