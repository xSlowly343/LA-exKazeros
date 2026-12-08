import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

let loaded = false;

export const FONT_DISPLAY = 'OswaldLocal';
export const FONT_SANS = 'GolosLocal';
export const FONT_SERIF = 'MerriweatherLocal';

const CYRILLIC_RANGE = 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116';
const LATIN_RANGE =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

export const ensureFontsLoaded = () => {
  if (loaded) return;
  loaded = true;

  void Promise.all([
    loadFont({
      family: FONT_DISPLAY,
      url: staticFile('fonts/oswald-cyrillic.woff2'),
      weight: '700',
      unicodeRange: CYRILLIC_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_DISPLAY,
      url: staticFile('fonts/oswald-latin.woff2'),
      weight: '700',
      unicodeRange: LATIN_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SANS,
      url: staticFile('fonts/golos-cyrillic.woff2'),
      weight: '400',
      unicodeRange: CYRILLIC_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SANS,
      url: staticFile('fonts/golos-latin.woff2'),
      weight: '400',
      unicodeRange: LATIN_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SANS,
      url: staticFile('fonts/golos-cyrillic.woff2'),
      weight: '600',
      unicodeRange: CYRILLIC_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SANS,
      url: staticFile('fonts/golos-latin.woff2'),
      weight: '600',
      unicodeRange: LATIN_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SANS,
      url: staticFile('fonts/golos-cyrillic.woff2'),
      weight: '700',
      unicodeRange: CYRILLIC_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SANS,
      url: staticFile('fonts/golos-latin.woff2'),
      weight: '700',
      unicodeRange: LATIN_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SERIF,
      url: staticFile('fonts/merriweather-cyrillic.woff2'),
      weight: '700',
      unicodeRange: CYRILLIC_RANGE,
      display: 'block',
    }),
    loadFont({
      family: FONT_SERIF,
      url: staticFile('fonts/merriweather-latin.woff2'),
      weight: '700',
      unicodeRange: LATIN_RANGE,
      display: 'block',
    }),
  ]);
};
