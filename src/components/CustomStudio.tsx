import { useRef, useState } from 'react';
import { Download, RotateCcw, Sparkles } from 'lucide-react';
import {
  CharacterData,
  CharacterId,
  OFFICIAL_LOGO_PATH,
} from '../data/characters';
import { ScrollReveal } from './ScrollReveal';

type FinishMode = 'original' | 'acid' | 'chrome' | 'night';
type LayoutMode = 'diagonal' | 'grid' | 'split';
type StickerId = 'halo' | 'anger' | 'heart' | 'spark' | 'stamp';

interface CustomStudioProps {
  characters: CharacterData[];
  selectedId: CharacterId;
  customImages: Partial<Record<CharacterId, string>>;
  onSelectId: (id: CharacterId) => void;
}

const FINISH_OPTIONS: { id: FinishMode; label: string; cssFilter: string }[] = [
  { id: 'original', label: '오리지널 매트', cssFilter: 'none' },
  {
    id: 'acid',
    label: '애시드 레이저',
    cssFilter: 'hue-rotate(145deg) saturate(1.55) contrast(1.18)',
  },
  {
    id: 'chrome',
    label: '크롬 스틸',
    cssFilter: 'grayscale(1) contrast(1.38) brightness(1.08)',
  },
  {
    id: 'night',
    label: '네온 나이트',
    cssFilter: 'hue-rotate(-35deg) contrast(1.15) saturate(1.25)',
  },
];

const STICKER_OPTIONS: { id: StickerId; label: string }[] = [
  { id: 'halo', label: '헤일로 링' },
  { id: 'anger', label: '분노 마크' },
  { id: 'heart', label: '하트 아우라' },
  { id: 'spark', label: '별빛 스파크' },
  { id: 'stamp', label: 'F-BOT 공식 로고' },
];

const BG_PRESETS = [
  { name: '애시드 라임', bg: '#0A0A0C', accent: '#C8F928' },
  { name: '사이버 핑크', bg: '#0A0A0C', accent: '#D642F0' },
  { name: '시그널 레드', bg: '#111115', accent: '#D63326' },
  { name: '아이스 시안', bg: '#0F172A', accent: '#7EE8F5' },
  { name: '버터 옐로우', bg: '#18181B', accent: '#ECE077' },
];

export function CustomStudio({
  characters,
  selectedId,
  customImages,
  onSelectId,
}: CustomStudioProps) {
  const char = characters.find((c) => c.id === selectedId) ?? characters[1];

  const [finish, setFinish] = useState<FinishMode>('original');
  const [layout, setLayout] = useState<LayoutMode>('diagonal');
  const [bgColor, setBgColor] = useState<string>('#0A0A0C');
  const [accentColor, setAccentColor] = useState<string>(char.panelBg);
  const [stickers, setStickers] = useState<StickerId[]>(['spark', 'stamp']);
  const [headline, setHeadline] = useState<string>(char.code);
  const [tagline, setTagline] = useState<string>(
    `${char.archetype} · ${char.role}`
  );
  const [scale, setScale] = useState<number>(1);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const exportLockRef = useRef(false);

  const handleSelectChar = (id: CharacterId) => {
    onSelectId(id);
    const next = characters.find((c) => c.id === id) ?? characters[0];
    setAccentColor(next.panelBg);
    setHeadline(next.code);
    setTagline(`${next.archetype} · ${next.role}`);
  };

  const toggleSticker = (id: StickerId) => {
    setStickers((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const activeFinish =
    FINISH_OPTIONS.find((f) => f.id === finish) ?? FINISH_OPTIONS[0];
  const charImageSrc = customImages[char.id] ?? char.image;

  const handleExportPng = async () => {
    if (exportLockRef.current) return;
    exportLockRef.current = true;
    setExportStatus('포스터 이미지 생성 중...');

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = accentColor;
      if (layout === 'diagonal') {
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.42, 0);
        ctx.lineTo(canvas.width, 0);
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(canvas.width * 0.14, canvas.height);
        ctx.closePath();
        ctx.fill();
      } else if (layout === 'split') {
        ctx.fillRect(0, canvas.height * 0.56, canvas.width, canvas.height * 0.44);
      } else {
        ctx.strokeStyle = `${accentColor}44`;
        ctx.lineWidth = 2;
        for (let x = 0; x < canvas.width; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 48) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 120px Archivo, sans-serif';
      ctx.fillText(headline.slice(0, 12), 56, 150);

      ctx.fillStyle = layout === 'diagonal' ? '#FFFFFF' : accentColor;
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tagline.slice(0, 32), 58, 200);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = charImageSrc;
      });

      const drawSize = 760 * scale;
      const dx = (canvas.width - drawSize) / 2;
      const dy = (canvas.height - drawSize) / 2 + 70;

      ctx.save();
      ctx.filter = activeFinish.cssFilter;
      ctx.drawImage(img, dx, dy, drawSize, drawSize);
      ctx.restore();

      if (stickers.includes('stamp')) {
        const logoImg = new Image();
        logoImg.crossOrigin = 'anonymous';
        await new Promise<void>((resolve) => {
          logoImg.onload = () => resolve();
          logoImg.onerror = () => resolve();
          logoImg.src = OFFICIAL_LOGO_PATH;
        });
        if (logoImg.naturalWidth > 0) {
          const logoW = 210;
          const logoH = (logoImg.naturalHeight / logoImg.naturalWidth) * logoW;
          ctx.drawImage(logoImg, 52, canvas.height - logoH - 42, logoW, logoH);
        }
      }

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `fbot-${char.code.toLowerCase()}-custom.png`;
      link.href = dataUrl;
      link.click();
      setExportStatus('PNG 포스터 저장 완료');
    } catch {
      setExportStatus('저장 중 오류가 발생했습니다');
    } finally {
      exportLockRef.current = false;
      setTimeout(() => setExportStatus(null), 2400);
    }
  };

  return (
    <section id="custom" className="scroll-mt-16 py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <ScrollReveal direction="up">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-6">
            <div>
              <p className="font-mono text-xs font-bold tracking-widest text-[#D9F93D] uppercase">
                CUSTOM STUDIO
              </p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                컬러·피규어 질감 &amp; 포스터 커스텀
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                레퍼런스 무드의 컬러웨이, 배경 그래픽, 공식 로고 스탬프를 조합해 나만의 F-BOT 아트워크 카드를 만들고 PNG로 내려받을 수 있습니다.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportPng}
              className="inline-flex items-center gap-2 bg-[#D9F93D] px-5 py-2.5 text-xs font-bold text-[#0A0A0C] transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" />
              <span>{exportStatus ?? '커스텀 포스터 PNG 저장'}</span>
            </button>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Live Poster Preview */}
          <ScrollReveal
            direction="left"
            className="lg:col-span-6 flex items-center justify-center border border-white/15 bg-[#111116] p-6 sm:p-8"
          >
            <div
              className="relative aspect-[4/5] w-full max-w-[500px] overflow-hidden border border-white/20 shadow-2xl select-none"
              style={{ backgroundColor: bgColor }}
            >
              {layout === 'diagonal' && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundColor: accentColor,
                    clipPath: 'polygon(42% 0%, 100% 0%, 100% 100%, 14% 100%)',
                  }}
                  aria-hidden="true"
                />
              )}

              {layout === 'split' && (
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%]"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
              )}

              {layout === 'grid' && (
                <div
                  className="pointer-events-none absolute inset-0 opacity-45"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${accentColor}55 1px, transparent 1px), linear-gradient(to bottom, ${accentColor}55 1px, transparent 1px)`,
                    backgroundSize: '32px 32px',
                  }}
                  aria-hidden="true"
                />
              )}

              {/* Poster Typography */}
              <div className="relative z-20 p-6 sm:p-8">
                <div className="font-display text-5xl sm:text-6xl font-black tracking-tight text-white truncate">
                  {headline || char.code}
                </div>
                <div
                  className="mt-1 text-sm font-bold tracking-wide truncate"
                  style={{
                    color: layout === 'diagonal' ? '#FFFFFF' : accentColor,
                  }}
                >
                  {tagline}
                </div>
              </div>

              {/* Character Layer */}
              <div className="relative z-10 flex h-[68%] items-center justify-center">
                <div
                  className="relative flex items-center justify-center transition-transform duration-150"
                  style={{ transform: `scale(${scale})` }}
                >
                  <img
                    src={charImageSrc}
                    alt={`${char.code} 커스텀 프리뷰`}
                    referrerPolicy="no-referrer"
                    className="h-80 w-80 sm:h-[390px] sm:w-[390px] object-contain"
                    style={{ filter: activeFinish.cssFilter }}
                  />

                  {stickers.includes('halo') && (
                    <div
                      className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2"
                      aria-hidden="true"
                    >
                      <svg width="110" height="32" viewBox="0 0 110 32" fill="none">
                        <ellipse
                          cx="55"
                          cy="16"
                          rx="46"
                          ry="10"
                          stroke="#D9F93D"
                          strokeWidth="5"
                        />
                      </svg>
                    </div>
                  )}

                  {stickers.includes('anger') && (
                    <div
                      className="pointer-events-none absolute top-10 right-4"
                      aria-hidden="true"
                    >
                      <svg width="42" height="42" viewBox="0 0 46 46" fill="none">
                        <path
                          d="M17 6V15C17 16.5 15.5 18 14 18H5M29 6V15C29 16.5 30.5 18 32 18H41M17 40V31C17 29.5 15.5 28 14 28H5M29 40V31C29 29.5 30.5 28 32 28H41"
                          stroke="#EF4444"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  )}

                  {stickers.includes('heart') && (
                    <div
                      className="pointer-events-none absolute top-14 left-2"
                      aria-hidden="true"
                    >
                      <svg width="42" height="42" viewBox="0 0 24 24" fill="#EF4444">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                    </div>
                  )}

                  {stickers.includes('spark') && (
                    <div
                      className="pointer-events-none absolute bottom-12 right-2"
                      aria-hidden="true"
                    >
                      <Sparkles className="h-9 w-9 text-[#D9F93D]" />
                    </div>
                  )}
                </div>
              </div>

              {/* Official Logo Stamp */}
              {stickers.includes('stamp') && (
                <div className="absolute bottom-4 left-5 z-20">
                  <img
                    src={OFFICIAL_LOGO_PATH}
                    alt="F-BOT 공식 로고"
                    referrerPolicy="no-referrer"
                    className="h-12 w-auto object-contain"
                  />
                </div>
              )}

              <div className="absolute bottom-5 right-6 z-20 font-mono text-[11px] font-bold text-white/80">
                CUTE &amp; FIGHT
              </div>
            </div>
          </ScrollReveal>

          {/* Right Controls */}
          <ScrollReveal direction="right" delay={0.08} className="lg:col-span-6 space-y-6">
            {/* 1. Character Pick */}
            <div className="border border-white/12 bg-[#121216] p-5">
              <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
                01. 베이스 캐릭터
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {characters.map((c) => {
                  const active = c.id === char.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectChar(c.id)}
                      className={`border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D9F93D] bg-[#D9F93D]/12 text-white'
                          : 'border-white/10 bg-black/30 text-zinc-400 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <div className="font-mono text-sm font-bold">{c.code}</div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        {c.archetype}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Material Finish */}
            <div className="border border-white/12 bg-[#121216] p-5">
              <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
                02. 피규어 코팅 &amp; 컬러웨이
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {FINISH_OPTIONS.map((opt) => {
                  const active = finish === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFinish(opt.id)}
                      className={`border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'border-white bg-white text-[#0A0A0C]'
                          : 'border-white/10 bg-black/30 text-zinc-300 hover:border-white/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Backdrop Layout & Colors */}
            <div className="border border-white/12 bg-[#121216] p-5">
              <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
                03. 포스터 그래픽 &amp; 배경 컬러
              </h3>

              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'diagonal', label: '사선 분할' },
                    { id: 'split', label: '하단 블록' },
                    { id: 'grid', label: '애시드 그리드' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLayout(item.id)}
                    className={`border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      layout === item.id
                        ? 'border-[#D9F93D] bg-[#D9F93D] text-[#0A0A0C]'
                        : 'border-white/10 bg-black/30 text-zinc-300 hover:border-white/30'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {BG_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setBgColor(preset.bg);
                      setAccentColor(preset.accent);
                    }}
                    className="inline-flex items-center gap-1.5 border border-white/15 bg-black/30 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:border-white/40 cursor-pointer"
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: preset.accent }}
                      aria-hidden="true"
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <label className="flex items-center justify-between border border-white/10 bg-black/30 px-3 py-2 text-xs text-zinc-300">
                  <span>베이스 배경</span>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-6 w-8 cursor-pointer bg-transparent"
                  />
                </label>
                <label className="flex items-center justify-between border border-white/10 bg-black/30 px-3 py-2 text-xs text-zinc-300">
                  <span>포인트 그래픽</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="h-6 w-8 cursor-pointer bg-transparent"
                  />
                </label>
              </div>
            </div>

            {/* 4. Stickers & Typography */}
            <div className="border border-white/12 bg-[#121216] p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
                  04. 스티커 파츠 &amp; 타이포그래피
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setFinish('original');
                    setLayout('diagonal');
                    setBgColor('#0A0A0C');
                    setAccentColor(char.panelBg);
                    setStickers(['spark', 'stamp']);
                    setHeadline(char.code);
                    setTagline(`${char.archetype} · ${char.role}`);
                    setScale(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>초기화</span>
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {STICKER_OPTIONS.map((st) => {
                  const active = stickers.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => toggleSticker(st.id)}
                      className={`border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D9F93D] bg-[#D9F93D]/15 text-[#D9F93D]'
                          : 'border-white/10 bg-black/30 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-medium text-zinc-400">
                    포스터 타이틀
                  </span>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    maxLength={14}
                    className="mt-1 w-full border border-white/15 bg-black/40 px-3 py-2 font-display text-sm font-bold text-white focus:border-[#D9F93D] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-zinc-400">
                    서브 카피
                  </span>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    maxLength={32}
                    className="mt-1 w-full border border-white/15 bg-black/40 px-3 py-2 text-sm font-medium text-white focus:border-[#D9F93D] focus:outline-none"
                  />
                </label>
              </div>

              <label className="mt-4 block">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>캐릭터 스케일</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {Math.round(scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.2}
                  step={0.02}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#D9F93D] cursor-pointer"
                />
              </label>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
