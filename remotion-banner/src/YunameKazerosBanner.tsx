import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {
  ensureFontsLoaded,
  FONT_DISPLAY,
  FONT_SANS,
  FONT_SERIF,
} from './fonts';

ensureFontsLoaded();

export type YunameKazerosBannerProps = {
  siteUrl: string;
  brandName: string;
};

const PALETTE = {
  bg: '#080f21',
  panel: '#0d1830',
  panelRaised: '#152544',
  line: '#283d62',
  ink: '#edf4ff',
  muted: '#b5c6e0',
  accent: '#a8caff',
  gold: '#e6b35c',
  crimson: '#d64538',
  marble: '#efece6',
} as const;

const TRANSITION_FRAMES = 12;
const SCENE_1_FRAMES = 84;
const SCENE_2_FRAMES = 90;
const SCENE_3_FRAMES = 84;
const SCENE_4_FRAMES = 78;
// Total: 84 + 90 + 84 + 78 - (12 * 3) = 336 - 36 = 300 frames (10.00s at 30fps)

const Pill: React.FC<{
  label: string;
  highlight?: 'accent' | 'gold' | 'crimson';
  delay?: number;
}> = ({label, highlight, delay = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({
    frame: frame - delay,
    fps,
    config: {damping: 200},
  });

  const borderColor =
    highlight === 'gold'
      ? 'rgba(230, 179, 92, 0.55)'
      : highlight === 'crimson'
        ? 'rgba(214, 69, 56, 0.65)'
        : highlight === 'accent'
          ? 'rgba(168, 202, 255, 0.55)'
          : 'rgba(40, 61, 98, 0.95)';

  const background =
    highlight === 'gold'
      ? 'rgba(230, 179, 92, 0.14)'
      : highlight === 'crimson'
        ? 'rgba(214, 69, 56, 0.16)'
        : highlight === 'accent'
          ? 'rgba(168, 202, 255, 0.14)'
          : 'rgba(13, 24, 48, 0.92)';

  const color =
    highlight === 'gold'
      ? '#f3cc82'
      : highlight === 'crimson'
        ? '#ff9d93'
        : highlight === 'accent'
          ? PALETTE.accent
          : PALETTE.ink;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        border: `1px solid ${borderColor}`,
        borderRadius: 6,
        backgroundColor: background,
        color,
        fontFamily: FONT_SANS,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: '0.01em',
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [6, 0])}px)`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
};

const Eyebrow: React.FC<{
  brandName: string;
  tag: string;
  accentColor?: string;
}> = ({brandName, tag, accentColor = PALETTE.accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 200}});

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [6, 0])}px)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '3px 9px',
          borderRadius: 4,
          backgroundColor: PALETTE.marble,
          color: '#1b1d24',
          fontFamily: FONT_SERIF,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.01em',
        }}
      >
        {brandName}
      </div>
      <span
        style={{
          fontFamily: FONT_SANS,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: accentColor,
        }}
      >
        {tag}
      </span>
    </div>
  );
};

/* Scene 1: Full Kazeros Guide Hook + Kazeros Key Art + Live 2-1 Action Clip */
const SceneHook: React.FC<{brandName: string}> = ({brandName}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titleSpring = spring({
    frame: frame - 4,
    fps,
    config: {damping: 200},
  });
  const subSpring = spring({
    frame: frame - 11,
    fps,
    config: {damping: 200},
  });
  const clipSpring = spring({
    frame: frame - 8,
    fps,
    config: {damping: 200},
  });
  const bgScale = interpolate(frame, [0, SCENE_1_FRAMES], [1.04, 1.12], {
    extrapolateRight: 'clamp',
  });
  const sweepX = interpolate(frame, [0, 48], [-120, 460], {
    easing: Easing.out(Easing.quad),
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: PALETTE.bg, overflow: 'hidden'}}>
      {/* Atmospheric Kazeros key art on the right half */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: 560,
          height: 240,
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile('art/kazeros.webp')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '55% 28%',
            transform: `scale(${bgScale})`,
            opacity: 0.42,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, #080f21 0%, #080f21e8 24%, #080f2155 62%, #080f2130 100%)',
          }}
        />
      </div>

      {/* Left editorial copy column */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          top: 22,
          width: 520,
          height: 196,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 2,
        }}
      >
        <Eyebrow
          brandName={brandName}
          tag="Lost Ark Raids · Полный справочник"
          accentColor={PALETTE.gold}
        />

        <div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              color: PALETTE.ink,
              opacity: titleSpring,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [14, 0])}px)`,
            }}
          >
            Гайд всего{' '}
            <span style={{color: PALETTE.gold}}>Казероса</span>
          </div>

          <div
            style={{
              marginTop: 8,
              fontFamily: FONT_SANS,
              fontSize: 15,
              fontWeight: 400,
              lineHeight: 1.38,
              color: PALETTE.muted,
              maxWidth: 485,
              opacity: subSpring,
              transform: `translateY(${interpolate(subSpring, [0, 1], [8, 0])}px)`,
            }}
          >
            Все фазы обычной и героической сложности, механики, гифки атак и
            шпаргалки на русском.
          </div>
        </div>

        <div style={{display: 'flex', gap: 7, flexWrap: 'nowrap'}}>
          <Pill label="Фаза 1" delay={14} />
          <Pill label="Фаза 2.1" highlight="accent" delay={18} />
          <Pill label="Фаза 2.2–2.3" highlight="accent" delay={22} />
          <Pill label="Шпаргалка" highlight="gold" delay={26} />
        </div>
      </div>

      {/* Right framed live mini-video preview */}
      <div
        style={{
          position: 'absolute',
          right: 26,
          top: 22,
          width: 344,
          height: 194,
          borderRadius: 10,
          overflow: 'hidden',
          border: `1px solid rgba(230, 179, 92, 0.55)`,
          backgroundColor: '#050a16',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
          opacity: clipSpring,
          transform: `translateX(${interpolate(clipSpring, [0, 1], [22, 0])}px)`,
          zIndex: 2,
        }}
      >
        <OffthreadVideo
          src={staticFile('clips/kazeros-clash.mp4')}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(8,15,33,0.18) 0%, transparent 45%, rgba(8,15,33,0.82) 100%)',
          }}
        />
        {/* Subtle highlight sweep */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: sweepX,
            width: 80,
            background:
              'linear-gradient(90deg, transparent, rgba(230, 179, 92, 0.18), transparent)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 12,
            bottom: 10,
            right: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#f3cc82',
            }}
          >
            Финал · Судный день
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 11,
              fontWeight: 600,
              color: PALETTE.ink,
              backgroundColor: 'rgba(8, 15, 33, 0.78)',
              border: `1px solid ${PALETTE.line}`,
              borderRadius: 4,
              padding: '2px 7px',
            }}
          >
            Разбор боя
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 2: Yuname's Official Kazeros Phase Cards + Extreme (2.1 / 2.2-2.3) Callout */
const ScenePhases: React.FC<{brandName: string}> = ({brandName}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titleSpring = spring({
    frame: frame - 3,
    fps,
    config: {damping: 200},
  });
  const subSpring = spring({
    frame: frame - 10,
    fps,
    config: {damping: 200},
  });

  const cards = [
    {src: 'art/kazeros-p1.png', label: '1', featured: false},
    {src: 'art/kazeros-p2-1.png', label: '2.1', featured: true},
    {src: 'art/kazeros-p2-23.png', label: '2.2–2.3', featured: true},
    {src: 'art/kazeros-cheatsheet.png', label: 'Шпаргалка', featured: false},
  ];

  const headerTag = spring({
    frame: frame - 22,
    fps,
    config: {damping: 200},
  });

  return (
    <AbsoluteFill style={{backgroundColor: PALETTE.bg, overflow: 'hidden'}}>
      {/* Subtle dark-tinted Yuname marble texture on right */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: 470,
          height: 240,
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile('art/yuname-marble.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.11,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, #080f21 0%, #080f21c8 25%, #080f2160 100%)',
          }}
        />
      </div>

      {/* Left copy */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          top: 22,
          width: 485,
          height: 196,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 2,
        }}
      >
        <Eyebrow
          brandName={brandName}
          tag="Обычка и героик · Все фазы"
          accentColor={PALETTE.accent}
        />

        <div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 42,
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              color: PALETTE.ink,
              opacity: titleSpring,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [14, 0])}px)`,
            }}
          >
            Все фазы:{' '}
            <span style={{color: PALETTE.accent}}>1 · 2.1 · 2.2–2.3</span>
          </div>

          <div
            style={{
              marginTop: 8,
              fontFamily: FONT_SANS,
              fontSize: 15,
              fontWeight: 400,
              lineHeight: 1.38,
              color: PALETTE.muted,
              maxWidth: 465,
              opacity: subSpring,
              transform: `translateY(${interpolate(subSpring, [0, 1], [8, 0])}px)`,
            }}
          >
            Подробный разбор{' '}
            <strong style={{color: PALETTE.ink, fontWeight: 700}}>
              обычной и героической
            </strong>{' '}
            версии Казероса — от первых врат до финала и шпаргалки.
          </div>
        </div>

        <div style={{display: 'flex', gap: 7}}>
          <Pill label="Обычка" highlight="accent" delay={14} />
          <Pill label="Героик" highlight="gold" delay={18} />
          <Pill label="Все фазы + Шпаргалка" delay={22} />
        </div>
      </div>

      {/* Right Yuname real card deck */}
      <div
        style={{
          position: 'absolute',
          right: 24,
          top: 24,
          width: 416,
          height: 192,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          zIndex: 2,
        }}
      >
        {/* Clean full-deck header bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: `1px solid rgba(168, 202, 255, 0.35)`,
            backgroundColor: 'rgba(13, 24, 48, 0.72)',
            borderRadius: 6,
            opacity: headerTag,
            transform: `translateY(${interpolate(headerTag, [0, 1], [-6, 0])}px)`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: PALETTE.accent,
              whiteSpace: 'nowrap',
            }}
          >
            Обычка и Героик · Фазы 1, 2.1, 2.2–2.3 и Шпаргалка
          </span>
        </div>

        {cards.map((card, i) => {
          const cardEnter = spring({
            frame: frame - (6 + i * 5),
            fps,
            config: {damping: 200},
          });

          return (
            <div
              key={card.src}
              style={{
                width: 98,
                height: 152,
                borderRadius: 8,
                overflow: 'hidden',
                border: card.featured
                  ? `1.5px solid rgba(230, 179, 92, 0.65)`
                  : `1px solid rgba(168, 202, 255, 0.35)`,
                boxShadow: '0 10px 24px rgba(0, 0, 0, 0.48)',
                backgroundColor: PALETTE.marble,
                opacity: cardEnter,
                transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
              }}
            >
              <Img
                src={staticFile(card.src)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* Scene 3: Beginners & Returning Players + Live 2-2 Mini-Video + Guide Features */
const SceneAudience: React.FC<{brandName: string}> = ({brandName}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titleSpring = spring({
    frame: frame - 3,
    fps,
    config: {damping: 200},
  });
  const subSpring = spring({
    frame: frame - 10,
    fps,
    config: {damping: 200},
  });
  const videoEnter = spring({
    frame: frame - 6,
    fps,
    config: {damping: 200},
  });

  const features = [
    {title: 'Гифки всех атак', sub: 'Видно каждый сейф-спот'},
    {title: 'Колоды и расходка', sub: 'Готовый сетап под рейд'},
    {title: 'Краткая шпаргалка', sub: 'Удобно на 2-м экране'},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: PALETTE.bg, overflow: 'hidden'}}>
      {/* Subtle arena backdrop on left */}
      <Img
        src={staticFile('art/arena-backdrop.webp')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.16,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, #080f21f5 0%, #080f21e8 52%, #080f21a8 100%)',
        }}
      />

      {/* Left copy */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          top: 22,
          width: 500,
          height: 196,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 2,
        }}
      >
        <Eyebrow
          brandName={brandName}
          tag="Понятный старт без воды"
          accentColor={PALETTE.gold}
        />

        <div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 38,
              fontWeight: 700,
              lineHeight: 1.0,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              color: PALETTE.ink,
              whiteSpace: 'nowrap',
              opacity: titleSpring,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [14, 0])}px)`,
            }}
          >
            Новичкам и{' '}
            <span style={{color: PALETTE.gold}}>вернувшимся</span>
          </div>

          <div
            style={{
              marginTop: 8,
              fontFamily: FONT_SANS,
              fontSize: 15,
              fontWeight: 400,
              lineHeight: 1.38,
              color: PALETTE.muted,
              maxWidth: 480,
              opacity: subSpring,
              transform: `translateY(${interpolate(subSpring, [0, 1], [8, 0])}px)`,
            }}
          >
            Пошаговые разборы для тех, кто впервые идёт на Казероса или
            вернулся в Lost Ark после перерыва.
          </div>
        </div>

        <div style={{display: 'flex', gap: 7}}>
          <Pill label="Механики по HP" highlight="accent" delay={14} />
          <Pill label="Обычные паттерны" delay={19} />
          <Pill label="Колоды и расходка" highlight="gold" delay={24} />
        </div>
      </div>

      {/* Right split: Live 2-2 Mini-Video + Feature Callouts */}
      <div
        style={{
          position: 'absolute',
          right: 26,
          top: 22,
          width: 376,
          height: 194,
          display: 'flex',
          gap: 10,
          zIndex: 2,
        }}
      >
        <div
          style={{
            flex: '1 1 56%',
            borderRadius: 10,
            overflow: 'hidden',
            border: `1px solid ${PALETTE.line}`,
            position: 'relative',
            opacity: videoEnter,
            transform: `scale(${interpolate(videoEnter, [0, 1], [0.96, 1])})`,
          }}
        >
          <OffthreadVideo
            src={staticFile('clips/kazeros-commands.mp4')}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, transparent 50%, rgba(8,15,33,0.88) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 10,
              bottom: 8,
              fontFamily: FONT_SANS,
              fontSize: 11,
              fontWeight: 700,
              color: PALETTE.accent,
            }}
          >
            2-2 · Паттерны в бою
          </div>
        </div>

        <div
          style={{
            flex: '1 1 44%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {features.map((feat, i) => {
            const fEnter = spring({
              frame: frame - (12 + i * 7),
              fps,
              config: {damping: 200},
            });
            return (
              <div
                key={feat.title}
                style={{
                  padding: '8px 10px',
                  borderRadius: 7,
                  border: `1px solid ${PALETTE.line}`,
                  backgroundColor: 'rgba(13, 24, 48, 0.94)',
                  opacity: fEnter,
                  transform: `translateX(${interpolate(fEnter, [0, 1], [16, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 12,
                    fontWeight: 700,
                    color: PALETTE.ink,
                    lineHeight: 1.2,
                  }}
                >
                  {feat.title}
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 10.5,
                    color: PALETTE.muted,
                    marginTop: 2,
                    lineHeight: 1.2,
                  }}
                >
                  {feat.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 4: Strong CTA + Live Finale Mini-Video + Yuname Cards */
const SceneCTA: React.FC<{siteUrl: string; brandName: string}> = ({
  siteUrl,
  brandName,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titleSpring = spring({
    frame: frame - 3,
    fps,
    config: {damping: 200},
  });
  const btnSpring = spring({
    frame: frame - 11,
    fps,
    config: {damping: 20, stiffness: 200},
  });
  const cardSpring = spring({
    frame: frame - 7,
    fps,
    config: {damping: 200},
  });
  const sheenX = interpolate(frame, [20, 62], [-90, 360], {
    easing: Easing.inOut(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: PALETTE.bg, overflow: 'hidden'}}>
      {/* Live finale clip as dramatic atmospheric right backdrop */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: 480,
          height: 240,
          overflow: 'hidden',
        }}
      >
        <OffthreadVideo
          src={staticFile('clips/kazeros-final.mp4')}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.52,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, #080f21 0%, #080f21f0 22%, #080f2168 62%, #080f2140 100%)',
          }}
        />
      </div>

      {/* Left CTA column */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          top: 22,
          width: 550,
          height: 196,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 2,
        }}
      >
        <Eyebrow
          brandName={brandName}
          tag="Открыть гайд по Казеросу"
          accentColor={PALETTE.accent}
        />

        <div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 42,
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              color: PALETTE.ink,
              opacity: titleSpring,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [12, 0])}px)`,
            }}
          >
            Весь Казерос{' '}
            <span style={{color: PALETTE.accent}}>у Yuname</span>
          </div>

          <div
            style={{
              marginTop: 7,
              fontFamily: FONT_SANS,
              fontSize: 14.5,
              lineHeight: 1.38,
              color: PALETTE.muted,
              maxWidth: 480,
              opacity: titleSpring,
            }}
          >
            Сохрани ссылку — полный гайд обычной и героической сложности для
            новичков и вернувшихся.
          </div>
        </div>

        {/* Solid CTA button matching LA-exKazeros button-primary */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            alignSelf: 'flex-start',
            position: 'relative',
            overflow: 'hidden',
            padding: '10px 18px',
            borderRadius: 8,
            backgroundColor: PALETTE.accent,
            color: '#080f21',
            fontFamily: FONT_SANS,
            fontSize: 15,
            fontWeight: 700,
            opacity: btnSpring,
            transform: `scale(${interpolate(btnSpring, [0, 1], [0.94, 1])})`,
          }}
        >
          <span>{siteUrl}</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            style={{display: 'block'}}
          >
            <path
              d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
              stroke="#080f21"
              strokeWidth="2"
              strokeLinecap="square"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: sheenX,
              width: 64,
              background:
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)',
            }}
          />
        </div>
      </div>

      {/* Right paired Kazeros cards over live finale */}
      <div
        style={{
          position: 'absolute',
          right: 28,
          top: 26,
          width: 244,
          height: 186,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 12,
          zIndex: 2,
          opacity: cardSpring,
          transform: `translateX(${interpolate(cardSpring, [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            width: 112,
            height: 166,
            borderRadius: 8,
            overflow: 'hidden',
            border: `1.5px solid rgba(230, 179, 92, 0.7)`,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.55)',
            backgroundColor: PALETTE.marble,
          }}
        >
          <Img
            src={staticFile('art/kazeros-p1.png')}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
        <div
          style={{
            width: 112,
            height: 166,
            borderRadius: 8,
            overflow: 'hidden',
            border: `1.5px solid rgba(168, 202, 255, 0.75)`,
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.55)',
            backgroundColor: PALETTE.marble,
          }}
        >
          <Img
            src={staticFile('art/kazeros-p2-1.png')}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const YunameKazerosBanner: React.FC<YunameKazerosBannerProps> = ({
  siteUrl,
  brandName,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const progressPct = interpolate(frame, [0, durationInFrames - 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Determine active scene step (0..3) for subtle editorial indicator dots
  const activeStep =
    frame < 78 ? 0 : frame < 156 ? 1 : frame < 228 ? 2 : 3;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bg,
        overflow: 'hidden',
      }}
    >
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_1_FRAMES}>
          <SceneHook brandName={brandName} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({durationInFrames: TRANSITION_FRAMES})}
        />
        <TransitionSeries.Sequence durationInFrames={SCENE_2_FRAMES}>
          <ScenePhases brandName={brandName} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({durationInFrames: TRANSITION_FRAMES})}
        />
        <TransitionSeries.Sequence durationInFrames={SCENE_3_FRAMES}>
          <SceneAudience brandName={brandName} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({durationInFrames: TRANSITION_FRAMES})}
        />
        <TransitionSeries.Sequence durationInFrames={SCENE_4_FRAMES}>
          <SceneCTA siteUrl={siteUrl} brandName={brandName} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Persistent crisp outer border + step indicators + 10s progress bar */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          border: `1px solid ${PALETTE.line}`,
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />

      {/* Top-right compact scene step dots */}
      <div
        style={{
          position: 'absolute',
          right: 12,
          top: 9,
          display: 'flex',
          gap: 5,
          zIndex: 11,
        }}
      >
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            style={{
              width: idx === activeStep ? 18 : 6,
              height: 4,
              borderRadius: 2,
              backgroundColor:
                idx === activeStep
                  ? PALETTE.gold
                  : 'rgba(168, 202, 255, 0.35)',
            }}
          />
        ))}
      </div>

      {/* Bottom 3px 10-second progress track */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          backgroundColor: 'rgba(40, 61, 98, 0.45)',
          zIndex: 11,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: `linear-gradient(90deg, ${PALETTE.accent}, ${PALETTE.gold})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
