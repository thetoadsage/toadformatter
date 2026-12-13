import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

type Fields = Record<string, unknown>;
type Card = Record<string, Fields>;
type Expected = readonly [emoji: string, emojiFree: string];

const gib = 1024 ** 3;
const cases: { label: string; fields: Card; line: Expected }[] = [
  {
    label: 'IMAX does not swallow the separator before Repack',
    fields: { stream: { releaseGroup: 'G', visualTags: ['IMAX'], repack: true } },
    line: ['🏷️ G 🔁 Repack', 'G · Repack'],
  },
  {
    label: 'IMAX with collector from filename and network',
    fields: { stream: { network: 'Netflix', visualTags: ['IMAX'], filename: 'Movie.[Criterion].mkv' } },
    line: ['🎭 Netflix 🎟️ Criterion Collection', 'Netflix · Criterion Collection'],
  },
  {
    label: 'IMAX with collector from editions and a release flag',
    fields: { stream: { releaseGroup: 'G', visualTags: ['IMAX'], editions: ['IMAX', 'Open Matte'], proper: true } },
    line: ['🏷️ G 🎟️ Open Matte ✅ Proper', 'G · Open Matte Proper'],
  },
  {
    label: 'episode only keeps its original prefix',
    fields: { stream: { resolution: '1080p', formattedEpisodes: 'E03', seasonEpisode: ['E03'] } },
    line: ['🚀 1080p E03', '1080p · E03'],
  },
  {
    label: 'season only',
    fields: { stream: { resolution: '1080p', formattedSeasons: 'S02', seasonEpisode: ['S02'] } },
    line: ['🚀 1080p 🍂 S02', '1080p · S02'],
  },
  {
    label: 'season and episode range',
    fields: { stream: { resolution: '1080p', formattedSeasons: 'S02', formattedEpisodes: 'E03-05', seasonEpisode: ['S02', 'E03-05'] } },
    line: ['🚀 1080p 🍂 S02 · E03-05', '1080p · S02E03-05'],
  },
  {
    label: 'unknown cache status does not imply uncached',
    fields: { service: { shortName: 'RD', cached: null }, stream: { seasonEpisode: [] } },
    line: ['(RD)', '[RD]'],
  },
  {
    label: 'unidentified track uses its own tags and channels',
    fields: { stream: { audioTracks: [{ tags: ['DD'], channels: '5.1' }], languages: ['English'] } },
    line: ['🎧 DD 5.1', 'DD 5.1'],
  },
  {
    label: 'unidentified original falls back to codec without a language label',
    fields: { stream: { audioTracks: [{ original: true, codec: 'aac', channels: '2.0' }] } },
    line: ['🎧 AAC 2.0', 'AAC 2.0'],
  },
  {
    label: 'unidentified commentary is skipped',
    fields: { stream: { audioTracks: [{ title: 'Commentary', codec: 'aac' }, { tags: ['TrueHD','Atmos'] }] } },
    line: ['🎧 TrueHD Atmos', 'TrueHD Atmos'],
  },
  {
    label: 'unidentified subtitles fall back without guessing forced flags',
    fields: { user: { subtitles: ['English'] }, stream: { subtitleTracks: [{ forced: true }], uSubtitles: ['English'] } },
    line: ['💬 English Subs', 'English Subs'],
  },
  {
    label: 'Criterion in a title is not an edition',
    fields: { stream: { filename: 'The.Criterion.2025.mkv', releaseGroup: 'G' } },
    line: ['🏷️ G', 'G'],
  },
  {
    label: 'year followed by a standalone Criterion marker',
    fields: { stream: { filename: 'Movie.2025.Criterion.1080p.mkv' } },
    line: ['🎟️ Criterion Collection', 'Criterion Collection'],
  },
  {
    label: 'explicit Criterion Collection in filename',
    fields: { stream: { filename: 'Movie.Criterion_Collection.mkv' } },
    line: ['🎟️ Criterion Collection', 'Criterion Collection'],
  },
  { label: 'preload alone', fields: { stream: { preloading: true } }, line: ['🔄', 'Preloading'] },
  {
    label: 'preloading uncached stream',
    fields: { stream: { preloading: true }, service: { shortName: 'RD', cached: false } },
    line: ['⏳ Uncached (RD) 🔄', '[RD] · Preloading · Uncached'],
  },
  { label: '2160p spacing', fields: { stream: { resolution: '2160p' } }, line: ['🔥 2160p', '2160p'] },
  {
    label: 'Dolby Vision DV P8.1 L6',
    fields: { stream: { dvProfile: 8, dvCompatibilityId: 1, dvLevel: 6 } },
    line: ['📺 DV P8.1 L6', 'DV P8.1 L6'],
  },
  {
    label: 'Dolby Vision DV P8.4',
    fields: { stream: { dvProfile: 8, dvCompatibilityId: 4 } },
    line: ['📺 DV P8.4', 'DV P8.4'],
  },
  {
    label: 'Dolby Vision DV P7 L6',
    fields: { stream: { dvProfile: 7, dvCompatibilityId: 6, dvLevel: 6 } },
    line: ['📺 DV P7 L6', 'DV P7 L6'],
  },
  {
    label: 'Dolby Vision DV P8 L6',
    fields: { stream: { dvProfile: 8, dvCompatibilityId: null, dvLevel: 6 } },
    line: ['📺 DV P8 L6', 'DV P8 L6'],
  },
  {
    label: 'Dolby Vision DV P8',
    fields: { stream: { dvProfile: 8, dvCompatibilityId: 0, dvLevel: 0 } },
    line: ['📺 DV P8', 'DV P8'],
  },
  {
    label: 'Dolby Vision DV',
    fields: { stream: { visualTags: ['DV'], dvLevel: 6, dvCompatibilityId: 1 } },
    line: ['📺 DV', 'DV'],
  },
  {
    label: 'redundant visual tags',
    fields: { stream: { visualTags: ['DV', 'HDR', 'HDR10', '10bit'], dvProfile: 7 } },
    line: ['📺 DV P7 · HDR10', 'DV P7 · HDR10'],
  },
  {
    label: 'distinct visual tags',
    fields: { stream: { visualTags: ['SDR', '10bit'] } },
    line: ['📺 10bit · SDR', '10bit · SDR'],
  },
  {
    label: 'subtitles with forced track',
    fields: { stream: { subtitleTracks: [{ lang: 'English' }, { lang: 'English', forced: true }] } },
    line: ['💬 EN Subs · Forced', 'EN Subs + Forced'],
  },
  {
    label: 'audio without a display tag',
    fields: { stream: { audioTracks: [{ lang: 'English', codec: 'mp3', channels: '2.0' }] } },
    line: ['🎧 EN MP3 2.0', 'EN MP3 2.0'],
  },
  {
    label: 'audio display tags still take precedence',
    fields: { stream: { audioTracks: [{ lang: 'English', codec: 'eac3', tags: ['DD+', 'Atmos'] }] } },
    line: ['🎧 EN DD+ Atmos', 'EN DD+ Atmos'],
  },
  {
    label: 'normalized legacy tags take precedence over the codec',
    fields: { stream: { audioTracks: [{ lang: 'English', codec: 'ac3', tags: ['DD'] }] } },
    line: ['🎧 EN DD', 'EN DD'],
  },
  {
    label: 'original-only audio is retained without a companion English track',
    fields: { stream: { audioTracks: [{ lang: 'Japanese', codec: 'aac', channels: '2.0' }] } },
    line: ['🎧 JA AAC 2.0', 'JA AAC 2.0'],
  },
  {
    label: 'folder-only season pack',
    fields: { stream: { folderSize: 200 * gib, seasonPack: true } },
    line: ['📦 200 GiB pack', '200 GiB pack'],
  },
  {
    label: 'folder-only result',
    fields: { stream: { folderSize: 200 * gib, seasonPack: false } },
    line: ['📦 200 GiB folder', '200 GiB folder'],
  },
  {
    label: 'same rounded file and folder sizes',
    fields: { stream: { size: 5 * gib, folderSize: 5 * gib + 1 } },
    line: ['📦 5 GiB', '5 GiB'],
  },
  {
    label: 'different file and folder sizes',
    fields: { stream: { size: 5 * gib, folderSize: 6 * gib } },
    line: ['📦 5 GiB / 6 GiB', '5 GiB / 6 GiB'],
  },
  {
    label: 'bitrate below the cutoff keeps smart precision',
    fields: { stream: { size: gib, bitrate: 9_990_000 } },
    line: ['📦 1 GiB 📊 9.99 Mbps', '1 GiB · 9.99 Mbps'],
  },
  {
    label: 'bitrate at the cutoff is a whole number',
    fields: { stream: { size: gib, bitrate: 10_000_000 } },
    line: ['📦 1 GiB 📊 10 Mbps', '1 GiB · 10 Mbps'],
  },
  {
    label: 'bitrate above the cutoff rounds up',
    fields: { stream: { size: gib, bitrate: 10_500_000 } },
    line: ['📦 1 GiB 📊 11 Mbps', '1 GiB · 11 Mbps'],
  },
  {
    label: 'bitrate above the cutoff rounds down',
    fields: { stream: { size: gib, bitrate: 18_400_000 } },
    line: ['📦 1 GiB 📊 18 Mbps', '1 GiB · 18 Mbps'],
  },
  {
    label: 'unrecognized service abbreviation',
    fields: { service: { id: 'unrecognized', cached: true }, addon: { name: 'Example' } },
    line: ['⚡ 🔍 Example', 'Example'],
  },
  {
    label: 'cached proxy lock comes before the service',
    fields: { stream: { proxied: true }, service: { cached: true, shortName: 'RD' }, addon: { name: 'Meteor' } },
    line: ['⚡ 🔒 (RD) 🔍 Meteor', '[RD] Meteor · Proxied'],
  },
  {
    label: 'uncached proxy lock comes before the service',
    fields: { stream: { proxied: true }, service: { cached: false, shortName: 'RD' } },
    line: ['⏳ Uncached 🔒 (RD)', '[RD] · Proxied · Uncached'],
  },
  {
    label: 'cached direct stream omits the lock',
    fields: { stream: { proxied: false }, service: { cached: true, shortName: 'RD' }, addon: { name: 'Meteor' } },
    line: ['⚡ (RD) 🔍 Meteor', '[RD] Meteor'],
  },
  {
    label: 'addon name padding does not double the icon spacing',
    fields: { addon: { name: '  Meteor  ' } },
    line: ['🔍 Meteor', 'Meteor'],
  },
  {
    label: 'YouTube uses its official capitalization in both variants',
    fields: { stream: { type: 'youtube' } },
    line: ['▶️ YouTube', 'YouTube'],
  },
  {
    label: 'forced-only subtitles use the same wording',
    fields: { stream: { subtitleTracks: [{ lang: 'English', forced: true }] } },
    line: ['💬 EN Forced Subs', 'EN Forced Subs'],
  },
  {
    label: 'Criterion filename and edition produce a single badge',
    fields: { stream: { filename: 'Example.2025.Criterion.1080p.mkv', editions: ['Criterion Collection'] } },
    line: ['🎟️ Criterion Collection', 'Criterion Collection'],
  },
  {
    label: 'boutique filename markers handle common separators and mixed case',
    fields: { stream: { filename: 'Example.masters.Of.CINEMA.Vinegar_Syndrome.Open-Matte.mkv', releaseGroup: 'GROUP', network: 'Example' } },
    line: ['🏷️ GROUP 🎭 Example 🎟️ Masters of Cinema 🎟️ Vinegar Syndrome 🎟️ Open Matte', 'GROUP · Example · Masters of Cinema Vinegar Syndrome Open Matte'],
  },
  {
    label: 'release group precedes the network without a collector badge',
    fields: { stream: { releaseGroup: 'Kitsune', network: 'Crunchyroll' } },
    line: ['🏷️ Kitsune 🎭 Crunchyroll', 'Kitsune · Crunchyroll'],
  },
  {
    label: 'collection edition stays visible alongside regular editions and network',
    fields: { stream: { network: 'Example', editions: ['Vinegar Syndrome', 'Special Edition', 'Extended Edition'] } },
    line: ['🎭 Example 🎟️ Vinegar Syndrome 🎞️ Special · Extended', 'Example · Vinegar Syndrome Special · Extended'],
  },
  {
    label: 'IMAX stays as an edition when it is absent from the video row',
    fields: { stream: { editions: ['IMAX', 'Open Matte'] } },
    line: ['🎟️ Open Matte 🎞️ IMAX', 'Open Matte IMAX'],
  },
];

const captionTitles: [string, boolean][] = [
  ['Cc/English', true], ['English_CC', true], ['English-cc.Full', true], ['CC', true], ['English CC', true], ['CC English', true], ['English CC Full', true],
  ['English (CC)', true], ['English [CC]', true], ['English CC, Full', true],
  ['English CCidental', false],
  ['CCidental English', false], ['English Occidental', false],
];

for (const [title, isCaption] of captionTitles) {
  cases.push({
    label: 'subtitle title ' + title,
    fields: { stream: { subtitleTracks: [{ lang: 'English', title }] } },
    line: isCaption ? ['💬 EN Subs · SDH/CC', 'EN Subs + SDH/CC'] : ['💬 EN Subs', 'EN Subs'],
  });
}

const titleAtLimit = 'A'.repeat(45);
const longTitle = 'A Very Long Example Title That Is Forty Two And Even Longer';
const titleCases: [Card, string][] = [
  [{ metadata: { title: 'Example (2025)', year: 2025 } }, 'Example (2025)'],
  [{ metadata: { title: 'Example ()', year: 2025 } }, 'Example () (2025)'],
  [{ metadata: { title: 'Example (2024)', year: 2025 } }, 'Example (2024) (2025)'],
  [{ metadata: { title: '2025: Example (2025)', year: 2025 } }, '2025: Example (2025)'],
  [{ metadata: { title: titleAtLimit + ' (2025)', year: 2025 } }, titleAtLimit + ' (2025)'],
  [{ metadata: { title: longTitle + ' (2025)', year: 2025 } }, longTitle.slice(0, 45).trimEnd() + '… (2025)'],
  [{ stream: { title: longTitle + ' (2025)', year: '2025' } }, longTitle.slice(0, 45).trimEnd() + '… (2025)'],
  [{ metadata: { title: 'Example' }, stream: { year: '2025' } }, 'Example (2025)'],
  [{ metadata: { title: 'Example' } }, 'Example'],
];

async function main() {
  const enginePath = process.argv[2];
  assert.ok(enginePath, 'Pass the path to AIOStreams packages/core/src/formatters/engine/index.ts.');
  const engine = await import(pathToFileURL(resolve(enginePath)).href);
  const { canonicaliseField, comparatorFunctions, compileTemplate, FIELD_REGISTRY,
    NEW_LINE_SENTINEL, REMOVE_LINE_SENTINEL, validateTemplate } = engine;

  const readField = (source: string, values: Card) => {
    const [section, property] = source.trim().split('.');
    const canonical = canonicaliseField(section, property);
    return canonical ? values[canonical[0]]?.[canonical[1]] : undefined;
  };
  const hooks = {
    comparators: comparatorFunctions,
    resolveVariable(source: string, values: Card) {
      const value = readField(source, values);
      return value == null ? undefined : String(value);
    },
    resolveValues(source: string, values: Card) {
      const value = readField(source, values);
      if (value == null) return undefined;
      return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [String(value)];
    },
    onDepthExceeded(depth: number) {
      assert.fail('Formatter exceeds the engine nesting limit of ' + depth);
    },
  };

  const blankFields = (section: string): Fields =>
    Object.fromEntries(FIELD_REGISTRY[section].map((key: string) => [key, null]));
  const context = (fields: Card): Card => {
    const stream = { ...blankFields('stream'), ...fields.stream };
    for (const key of ['audioTracks', 'subtitleTracks']) {
      const tracks = (stream[key] ?? []) as Fields[];
      stream[key] = tracks.map(track => ({ ...blankFields('track'), ...track }));
    }
    return {
      stream,
      metadata: { ...blankFields('metadata'), originalLanguage: 'Japanese', ...fields.metadata },
      service: { ...blankFields('service'), ...fields.service },
      addon: { ...blankFields('addon'), ...fields.addon },
      user: { ...blankFields('user'), ...fields.user },
    };
  };

  let subtitleChecks = 0;
  for (const [variant, suffix] of ['', '-emoji-free'].entries()) {
    const source = readFileSync('formatter' + suffix + '.json', 'utf8');
    // Keep the full UTF-8 file below the suspected Community card limit.
    assert.ok(Buffer.byteLength(source) < 16 * 1024, 'Community formatter size budget exceeded');
    const { name, description } = JSON.parse(source);
    assert.equal(description + '\n', readFileSync('description' + suffix + '.txt', 'utf8'));
    for (const template of [name, description]) {
      assert.ok(template.length <= 15000, 'Template must fit the default AIOStreams length limit.');
      assert.deepEqual(validateTemplate(template), []);
    }
    const renderName = compileTemplate(name, hooks);
    const renderDescription = compileTemplate(description, hooks);
    const renderLines = (fields: Card): string[] =>
      renderDescription(context(fields))
        .split('\n')
        .filter((line: string) => line.trim() && !line.includes(REMOVE_LINE_SENTINEL))
        .join('\n')
        .replaceAll(NEW_LINE_SENTINEL, '\n')
        .split('\n')
        .map((line: string) => line.trimEnd());

    assert.doesNotMatch(description, /track\.tag\b/);
    const ageCutoffs = [
      8760, 13080, 17520, 21840, 26280, 30600, 35040, 39360, 43800, 48120,
      52560, 56880, 61320, 65640, 70080, 74400, 78840, 83160, 87600,
    ];
    const ageLabel = (index: number) =>
      index < 0 ? '364d' : index === 18 ? '10y+' : (1 + index / 2) + 'y';
    ageCutoffs.forEach((hours, index) => {
      for (const offset of [-1, 0]) {
        const stream = { type: 'usenet', age: '364d', ageHours: hours + offset };
        const expected = ' ' + ageLabel(index + offset);
        assert.ok(renderLines({ stream }).some(line => line.endsWith(expected)),
          'Unexpected age at ' + stream.ageHours + ' hours');
      }
    });

    const findSubtitles = (lines: string[]) => lines.find(line =>
      variant === 0 ? line.startsWith('💬') : /\bSubs\b|SDH\/CC/.test(line));
    const display = (line?: string) => variant === 0 ? line : line?.replace('💬 ', '');
    const user = { subtitles: ['English', 'Portuguese (Brazil)'] };
    const checkSubtitles = (stream: Fields, expected?: string) => {
      const lines = renderLines({ user, stream });
      subtitleChecks++;
      assert.equal(findSubtitles(lines), display(expected), JSON.stringify(lines));
    };
    checkSubtitles({ subtitleTracks: [
      { lang: 'English' },
      { lang: 'Portuguese (Brazil)', forced: true },
      { lang: 'English', hearingImpaired: true },
      { lang: 'English', hearingImpaired: true },
      { lang: 'Spanish', forced: true, hearingImpaired: true },
    ] }, '💬 English Subs + SDH/CC / Portuguese (Brazil) Forced Subs');
    checkSubtitles({ subtitleTracks: [
      { lang: 'English' }, { lang: 'English', forced: true },
      { lang: 'Portuguese (Brazil)', title: 'Portuguese (CC)' },
    ] }, '💬 English Subs + Forced / Portuguese (Brazil) Subs + SDH/CC');
    checkSubtitles({ subtitleTracks: [{ lang: 'Spanish', forced: true }], uSubtitles: ['English'] });
    checkSubtitles({ uSubtitles: ['English', 'Portuguese (Brazil)'] }, '💬 English / Portuguese (Brazil) Subs');
    checkSubtitles({});
    for (const [title, isCaption] of captionTitles) {
      checkSubtitles({ subtitleTracks: [{ lang: 'English', title }] }, isCaption ? '💬 English Subs + SDH/CC' : '💬 English Subs');
    }
    const checkEnglishOriginal = (fields: Card, expected?: string) => {
      const lines = renderLines({ ...fields, metadata: { originalLanguage: 'English', ...fields.metadata } });
      subtitleChecks++;
      assert.equal(findSubtitles(lines), display(expected), JSON.stringify(lines));
    };
    for (const originalLanguage of ['English', 'en', 'en-US', 'English (UK)']) {
      checkEnglishOriginal({
        user, metadata: { originalLanguage },
        stream: { subtitleTracks: [
          { lang: 'English' },
          { lang: 'English', hearingImpaired: true },
          { lang: 'Portuguese (Brazil)', forced: true },
        ] },
      }, '💬 Portuguese (Brazil) Forced Subs');
    }
    checkEnglishOriginal({ user, stream: { subtitleTracks: [{ lang: 'English' }, { lang: 'English', forced: true }] } });
    checkEnglishOriginal({ user, stream: { subtitleTracks: [{ lang: 'Portuguese (Brazil)' }] } }, '💬 Portuguese (Brazil) Subs');
    checkEnglishOriginal({ stream: { subtitleTracks: [{ lang: 'English', title: 'English (CC)' }] } });
    checkEnglishOriginal({ stream: { subtitleTracks: [{ lang: 'English' }] } });
    checkEnglishOriginal({ user, stream: { uSubtitles: ['English'] } });
    checkEnglishOriginal({ user, stream: { uSubtitles: ['English', 'Portuguese (Brazil)'] } }, '💬 PT-BR Subs');
    const regionalUser = { subtitles: ['English (US)', 'en-GB', 'Portuguese (Brazil)'] };
    checkEnglishOriginal({ user: regionalUser, stream: { subtitleTracks: [
      { lang: 'English (US)' }, { lang: 'en-GB' }, { lang: 'Portuguese (Brazil)', forced: true },
    ] } }, '💬 Portuguese (Brazil) Forced Subs');
    checkEnglishOriginal({ user: regionalUser, stream: { subtitleTracks: [
      { lang: 'English (US)', hearingImpaired: true }, { lang: 'en-GB', title: 'CC' },
    ] } });
    checkEnglishOriginal({ user: regionalUser, stream: { uSubtitles: ['English (US)', 'en-GB', 'Portuguese (Brazil)'] } }, '💬 PT-BR Subs');
    checkEnglishOriginal({ user, metadata: { originalLanguage: null }, stream: { subtitleTracks: [
      { lang: 'English' }, { lang: 'Portuguese (Brazil)' },
    ] } }, '💬 Portuguese (Brazil) Subs');
    const englishOnly = { subtitles: ['English'] };
    const release = { subtitleTracks: [{ lang: 'English', hearingImpaired: true }, { lang: 'English', forced: true }] };
    checkEnglishOriginal({ user: englishOnly, stream: release });
    const japaneseOriginal = renderLines({ user: englishOnly, metadata: { originalLanguage: 'Japanese' }, stream: release });
    subtitleChecks++;
    assert.equal(findSubtitles(japaneseOriginal), display('💬 English Subs + Forced + SDH/CC'));

    for (const { label, fields, line } of cases) {
      const lines = renderLines(fields);
      assert.ok(lines.includes(line[variant]), label + ': ' + JSON.stringify(lines));
    }
    for (const [fields, expected] of titleCases) {
      assert.equal(renderName(context(fields)).trimEnd(), (variant === 0 ? '🎬 ' : '') + expected);
    }
    assert.deepEqual(renderLines({ stream: { audioTracks: [{ title: 'Main' }] } }), renderLines({}));
    assert.deepEqual(renderLines({ stream: { audioTracks: [{ lang: 'English', tags: ['DD'] }, { codec: 'aac' }] } }),
      renderLines({ stream: { audioTracks: [{ lang: 'English', tags: ['DD'] }] } }));
    for (const track of [{ commentary: true }, { visualImpaired: true }, { title: 'Audio Description' }]) {
      assert.deepEqual(renderLines({ stream: { audioTracks: [{ ...track, codec: 'aac' }] } }), renderLines({}));
    }
    assert.deepEqual(renderLines({}), variant === 0 ? ['🥔 Unknown', '📦 Size ?'] : ['Unknown resolution', 'Size ?']);
    assert.deepEqual(
      renderLines({ stream: { releaseGroup: 'GROUP', editions: ['IMAX'], visualTags: ['IMAX'] } }),
      variant === 0 ? ['🥔 Unknown', '📺 IMAX', '📦 Size ?', '🏷️ GROUP'] : ['Unknown resolution', 'IMAX', 'Size ?', 'GROUP'],
    );
  }

  console.log(`${2 * (cases.length + titleCases.length + 7)} formatter regressions, 76 age boundary checks and ${subtitleChecks} subtitle preference checks passed, plus template validation and JSON/paste parity.`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
