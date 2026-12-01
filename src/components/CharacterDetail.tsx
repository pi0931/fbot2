import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import {
  CharacterData,
  CharacterId,
  OFFICIAL_LOGO_PATH,
  SiteCopy,
} from '../data/characters';
import { ChevronStrip } from './ChevronStrip';
import { EditableText } from './EditableText';
import { PageView } from './Navbar';
import { ScrollReveal } from './ScrollReveal';

type TurntableAngleKey = 'front' | 'left' | 'back' | 'right';

interface CharacterDetailProps {
  characters: CharacterData[];
  siteCopy: SiteCopy;
  editMode: boolean;
  selectedId: CharacterId;
  customImages: Partial<Record<CharacterId, string>>;
  onSelectId: (id: CharacterId) => void;
  onUploadCustomImage: (id: CharacterId, dataUrl: string) => void;
  onUpdateCharacter: (
    id: CharacterId,
    updater: (prev: CharacterData) => CharacterData
  ) => void;
  onUpdateSiteCopy: (patch: Partial<SiteCopy>) => void;
  onNavigate: (page: PageView) => void;
}

export function CharacterDetail({
  characters,
  siteCopy,
  editMode,
  selectedId,
  customImages,
  onSelectId,
  onUploadCustomImage,
  onUpdateCharacter,
  onUpdateSiteCopy,
  onNavigate,
}: CharacterDetailProps) {
  const char = characters.find((c) => c.id === selectedId) ?? characters[1];
  const primaryImage = customImages[char.id] ?? char.image;

  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [spotlightColor, setSpotlightColor] = useState<string>(char.accentColor);
  const [angleDeg, setAngleDeg] = useState<number>(0);
  const [autoSpin, setAutoSpin] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activeCalloutId, setActiveCalloutId] = useState<string>(
    char.callouts[0]?.id ?? ''
  );

  const [angleOverrides, setAngleOverrides] = useState<
    Partial<Record<string, string>>
  >({});
  const [sheetOverrides, setSheetOverrides] = useState<
    Partial<Record<CharacterId, string>>
  >({});

  const dragStartX = useRef<number>(0);
  const dragStartAngle = useRef<number>(0);

  useEffect(() => {
    setSpotlightColor(char.accentColor);
    setAngleDeg(0);
    setZoom(1);
    setAutoSpin(false);
    setActiveCalloutId(char.callouts[0]?.id ?? '');
  }, [char.id]);

  useEffect(() => {
    if (!autoSpin) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setAngleDeg((prev) => (prev + dt * 0.045) % 360);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin]);

  const handleCopyHex = async (hex: string) => {
    setSpotlightColor(hex);
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopiedHex(hex);
    setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1600);
  };

  const handleTurntablePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setAutoSpin(false);
    setIsDragging(true);
    dragStartX.current = e.clientX;
    dragStartAngle.current = angleDeg;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTurntablePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX.current;
    const next = ((dragStartAngle.current + dx * 0.65) % 360 + 360) % 360;
    setAngleDeg(next);
  };

  const handleTurntablePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const normalizedAngle = ((Math.round(angleDeg) % 360) + 360) % 360;

  const getActiveTurntableBucket = (): TurntableAngleKey => {
    if (normalizedAngle >= 45 && normalizedAngle < 135) return 'right';
    if (normalizedAngle >= 135 && normalizedAngle < 225) return 'back';
    if (normalizedAngle >= 225 && normalizedAngle < 315) return 'left';
    return 'front';
  };

  const activeBucket = getActiveTurntableBucket();
  const bucketOverride = angleOverrides[`${char.id}-${activeBucket}`];
  const isBackFacing = normalizedAngle > 95 && normalizedAngle < 265;
  const turntableImage = bucketOverride ?? primaryImage;

  const activeCallout =
    char.callouts.find((c) => c.id === activeCalloutId) ?? char.callouts[0];

  const customSheetUrl = sheetOverrides[char.id];

  return (
    <section id="character" className="w-full scroll-mt-16 border-b border-white/15 pb-20">
      {/* Character Sub-Switcher Bar */}
      <div className="border-b border-white/10 bg-[#0F0F13]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2" role="tablist" aria-label="캐릭터 선택">
            {characters.map((item, idx) => {
              const active = item.id === char.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectId(item.id)}
                  className={`flex items-center gap-2 border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-white bg-white text-[#0A0A0C]'
                      : 'border-white/15 bg-transparent text-zinc-400 hover:border-white/40 hover:text-white'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: item.panelBg }}
                    aria-hidden="true"
                  />
                  <span className="font-mono opacity-75">0{idx + 1}</span>
                  <span className="font-mono">{item.code}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>아트워크 교체</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  handleFileUpload(e, (url) => onUploadCustomImage(char.id, url))
                }
              />
            </label>
            <button
              type="button"
              onClick={() => onNavigate('interact')}
              className="inline-flex items-center gap-1.5 bg-[#D9F93D] px-3.5 py-2 text-xs font-bold text-[#0A0A0C] transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>상호작용 하기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Poster Split */}
      <section className="relative overflow-hidden border-b border-white/15 bg-[#0A0A0C]">
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[46%] opacity-90"
          style={{
            background: char.panelBg,
            clipPath: 'polygon(22% 0%, 100% 0%, 100% 100%, 0% 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:items-center lg:py-16">
          {/* Left Bio & Swatches */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold tracking-widest text-zinc-400">
                <EditableText
                  value={char.code}
                  onChange={(val) =>
                    onUpdateCharacter(char.id, (prev) => ({
                      ...prev,
                      code: val,
                    }))
                  }
                  editMode={editMode}
                  className="font-mono text-xs font-bold"
                />
                <span aria-hidden="true">·</span>
                <EditableText
                  value={char.englishTitle}
                  onChange={(val) =>
                    onUpdateCharacter(char.id, (prev) => ({
                      ...prev,
                      englishTitle: val,
                    }))
                  }
                  editMode={editMode}
                />
                {(char.statusNote || editMode) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <EditableText
                      value={char.statusNote ?? ''}
                      placeholder="상태 메모 추가"
                      onChange={(val) =>
                        onUpdateCharacter(char.id, (prev) => ({
                          ...prev,
                          statusNote: val || undefined,
                        }))
                      }
                      editMode={editMode}
                      className="text-amber-300"
                    />
                  </>
                )}
              </div>

              <h2 className="mt-2 font-display text-5xl font-black tracking-tight text-white sm:text-6xl">
                <EditableText
                  value={char.code}
                  onChange={(val) =>
                    onUpdateCharacter(char.id, (prev) => ({
                      ...prev,
                      code: val,
                      name: val,
                    }))
                  }
                  editMode={editMode}
                  className="font-display text-5xl font-black tracking-tight text-white sm:text-6xl"
                />
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-lg font-bold text-zinc-200">
                <EditableText
                  value={char.archetype}
                  onChange={(val) =>
                    onUpdateCharacter(char.id, (prev) => ({
                      ...prev,
                      archetype: val,
                    }))
                  }
                  editMode={editMode}
                />
                <span aria-hidden="true">—</span>
                <EditableText
                  value={char.role}
                  onChange={(val) =>
                    onUpdateCharacter(char.id, (prev) => ({
                      ...prev,
                      role: val,
                    }))
                  }
                  editMode={editMode}
                />
              </div>
            </div>

            {/* Traits List */}
            <div className="border-y border-white/15 py-4">
              <ul className="space-y-2 text-sm font-semibold text-zinc-200">
                {char.traits.map((trait, tIdx) => (
                  <li key={tIdx} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 flex-1">
                      <span
                        className="h-1.5 w-1.5 shrink-0"
                        style={{ backgroundColor: char.panelBg }}
                        aria-hidden="true"
                      />
                      <EditableText
                        value={trait}
                        onChange={(val) =>
                          onUpdateCharacter(char.id, (prev) => ({
                            ...prev,
                            traits: prev.traits.map((t, i) =>
                              i === tIdx ? val : t
                            ),
                          }))
                        }
                        editMode={editMode}
                      />
                    </div>
                    {editMode && char.traits.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCharacter(char.id, (prev) => ({
                            ...prev,
                            traits: prev.traits.filter((_, i) => i !== tIdx),
                          }))
                        }
                        className="text-zinc-500 hover:text-red-400 cursor-pointer"
                        aria-label="특성 삭제"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {editMode && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCharacter(char.id, (prev) => ({
                      ...prev,
                      traits: [...prev.traits, '새 특징 추가'],
                    }))
                  }
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#D9F93D] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>특징 줄 추가</span>
                </button>
              )}
            </div>

            <EditableText
              value={char.description}
              onChange={(val) =>
                onUpdateCharacter(char.id, (prev) => ({
                  ...prev,
                  description: val,
                }))
              }
              editMode={editMode}
              multiline
              as="p"
              className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base"
            />

            {/* 5 Circular Color Swatches */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
                  COLOR PALETTE · 클릭하여 HEX 복사 &amp; 조명 적용
                </h2>
                {copiedHex && (
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#D9F93D]">
                    <Check className="h-3.5 w-3.5" />
                    {copiedHex} 복사됨
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                {char.palette.map((sw, swIdx) => {
                  const isSpot = spotlightColor === sw.hex;
                  return (
                    <div key={swIdx} className="flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyHex(sw.hex)}
                        className="group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D9F93D]"
                        title={`${sw.name} (${sw.hex}) 복사`}
                      >
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-transform duration-150 group-hover:scale-110 ${
                            isSpot ? 'border-white scale-105' : 'border-white/25'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        >
                          <Copy className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 text-black bg-white/80 rounded p-0.5" />
                        </span>
                      </button>
                      <EditableText
                        value={sw.hex}
                        onChange={(val) =>
                          onUpdateCharacter(char.id, (prev) => ({
                            ...prev,
                            palette: prev.palette.map((item, i) =>
                              i === swIdx ? { ...item, hex: val } : item
                            ),
                          }))
                        }
                        editMode={editMode}
                        className="font-mono text-[11px] font-medium text-zinc-300"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Specs Strip */}
            <dl className="grid grid-cols-2 gap-4 border-t border-white/15 pt-5 sm:grid-cols-4">
              <div>
                <dt className="text-[11px] font-medium text-zinc-400">전고</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold text-white tabular-nums">
                  <EditableText
                    value={char.specs.height}
                    onChange={(val) =>
                      onUpdateCharacter(char.id, (prev) => ({
                        ...prev,
                        specs: { ...prev.specs, height: val },
                      }))
                    }
                    editMode={editMode}
                  />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-zinc-400">중량</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold text-white tabular-nums">
                  <EditableText
                    value={char.specs.weight}
                    onChange={(val) =>
                      onUpdateCharacter(char.id, (prev) => ({
                        ...prev,
                        specs: { ...prev.specs, weight: val },
                      }))
                    }
                    editMode={editMode}
                  />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-zinc-400">주무장</dt>
                <dd className="mt-0.5 text-sm font-bold text-white">
                  <EditableText
                    value={char.specs.weapon}
                    onChange={(val) =>
                      onUpdateCharacter(char.id, (prev) => ({
                        ...prev,
                        specs: { ...prev.specs, weapon: val },
                      }))
                    }
                    editMode={editMode}
                  />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-zinc-400">포지션</dt>
                <dd className="mt-0.5 text-sm font-bold text-white">
                  <EditableText
                    value={char.specs.specialty}
                    onChange={(val) =>
                      onUpdateCharacter(char.id, (prev) => ({
                        ...prev,
                        specs: { ...prev.specs, specialty: val },
                      }))
                    }
                    editMode={editMode}
                  />
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Character Poster Visual */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative flex h-[450px] w-full max-w-[560px] items-center justify-center sm:h-[550px]">
              <div
                className="pointer-events-none absolute h-96 w-96 rounded-full blur-3xl opacity-45 transition-colors duration-300"
                style={{ backgroundColor: spotlightColor }}
                aria-hidden="true"
              />
              <img
                src={primaryImage}
                alt={`${char.code} 메인 아트워크`}
                referrerPolicy="no-referrer"
                className="animate-fbot-float relative z-10 h-[410px] sm:h-[500px] w-auto max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <ChevronStrip accentColor={char.panelBg} bgColor="#0A0A0C" />

      {/* Section 2: Interactive 360 Turntable */}
      <ScrollReveal direction="up" className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold tracking-widest text-[#D9F93D] uppercase">
              01. TURNTABLE VIEWER
            </p>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-white">
              <EditableText
                value={siteCopy.turntableTitle}
                onChange={(val) => onUpdateSiteCopy({ turntableTitle: val })}
                editMode={editMode}
              />
            </h2>
            <div className="mt-1">
              <EditableText
                value={siteCopy.turntableSubtitle}
                onChange={(val) => onUpdateSiteCopy({ turntableSubtitle: val })}
                editMode={editMode}
                multiline
                as="p"
                className="text-sm text-zinc-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoSpin
                  ? 'border-[#D9F93D] bg-[#D9F93D] text-[#0A0A0C]'
                  : 'border-white/20 bg-white/5 text-white hover:bg-white/10'
              }`}
            >
              {autoSpin ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>회전 멈춤</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>자동 턴테이블</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
              className="border border-white/20 bg-white/5 p-2 text-white hover:bg-white/10 cursor-pointer"
              aria-label="축소"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs font-bold text-zinc-300 tabular-nums w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              className="border border-white/20 bg-white/5 p-2 text-white hover:bg-white/10 cursor-pointer"
              aria-label="확대"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setAutoSpin(false);
                setAngleDeg(0);
                setZoom(1);
              }}
              className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>초기화</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Turntable Stage */}
          <div className="lg:col-span-8">
            <div
              onPointerDown={handleTurntablePointerDown}
              onPointerMove={handleTurntablePointerMove}
              onPointerUp={handleTurntablePointerUp}
              className="relative flex h-[520px] sm:h-[560px] w-full flex-col items-center justify-center overflow-hidden border border-white/15 bg-[#111116] select-none touch-none cursor-grab active:cursor-grabbing"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
                aria-hidden="true"
              />

              <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-xs text-zinc-400">
                <span>
                  VIEW: <strong className="text-white uppercase">{activeBucket}</strong>
                  {!bucketOverride && isBackFacing && (
                    <span className="ml-2 text-amber-300">
                      (후면 실루엣 프리뷰 · 실제 후면 이미지 업로드 가능)
                    </span>
                  )}
                </span>
                <span className="tabular-nums text-white font-bold">
                  {String(normalizedAngle).padStart(3, '0')}°
                </span>
              </div>

              <div
                className="relative z-10 flex items-center justify-center"
                style={{
                  perspective: '1000px',
                  transform: `scale(${zoom})`,
                }}
              >
                <div
                  style={{
                    transform: `rotateY(${bucketOverride ? 0 : angleDeg}deg)`,
                  }}
                >
                  <img
                    src={turntableImage}
                    alt={`${char.code} 턴테이블 뷰 (${normalizedAngle}도)`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="h-80 w-80 sm:h-[380px] sm:w-[380px] object-contain"
                    style={{
                      filter:
                        !bucketOverride && isBackFacing
                          ? 'brightness(0.18) contrast(1.4)'
                          : 'none',
                    }}
                  />
                </div>
              </div>

              <div
                className="pointer-events-none relative mt-2 h-11 w-80 rounded-[100%] border border-white/25 bg-[#1B1B22] shadow-[0_12px_30px_rgba(0,0,0,0.8)]"
                aria-hidden="true"
              >
                <div
                  className="absolute inset-x-6 top-2 h-5 rounded-[100%] border border-dashed border-white/25"
                  style={{
                    transform: `rotate(${normalizedAngle}deg)`,
                  }}
                />
              </div>

              <div
                className="absolute bottom-4 left-4 right-4 flex items-center gap-4"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={normalizedAngle}
                  onChange={(e) => {
                    setAutoSpin(false);
                    setAngleDeg(Number(e.target.value));
                  }}
                  aria-label="턴테이블 회전 각도"
                  className="w-full accent-[#D9F93D] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Right Angle Presets */}
          <div className="lg:col-span-4 flex flex-col justify-between border border-white/12 bg-[#121216] p-6">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                4면 앵글 프리셋
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                각도를 선택하거나 각 면의 이미지 파일을 직접 업로드해 턴테이블에 즉시 반영할 수 있습니다.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {(
                  [
                    { key: 'front', label: '정면 (0°)', deg: 0 },
                    { key: 'right', label: '우측 (90°)', deg: 90 },
                    { key: 'back', label: '후면 (180°)', deg: 180 },
                    { key: 'left', label: '좌측 (270°)', deg: 270 },
                  ] as const
                ).map((preset) => {
                  const isActive = activeBucket === preset.key;
                  const hasOverride = Boolean(
                    angleOverrides[`${char.id}-${preset.key}`]
                  );
                  return (
                    <div
                      key={preset.key}
                      className={`border p-3 transition-colors ${
                        isActive
                          ? 'border-[#D9F93D] bg-[#D9F93D]/10'
                          : 'border-white/10 bg-black/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setAutoSpin(false);
                          setAngleDeg(preset.deg);
                        }}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="font-mono text-xs font-bold text-white">
                          {preset.label}
                        </div>
                        <div className="mt-1 text-[11px] text-zinc-400">
                          {hasOverride ? '커스텀 뷰 적용됨' : '기본 아트워크 회전'}
                        </div>
                      </button>

                      <label className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#D9F93D] hover:underline cursor-pointer">
                        <Upload className="h-3 w-3" />
                        <span>이미지 올리기</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (url) =>
                              setAngleOverrides((prev) => ({
                                ...prev,
                                [`${char.id}-${preset.key}`]: url,
                              }))
                            )
                          }
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4 text-xs text-zinc-400">
              <p className="leading-relaxed">
                현재는 1장의 정면 PNG로 3D 원근 회전 및 후면 실루엣을 시뮬레이션합니다. 추후 3면도 또는 `.glb` 모델이 완성되면 그대로 교체할 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Section 3: Character Sheet & Blueprint */}
      <ScrollReveal direction="up" className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold tracking-widest text-[#D9F93D] uppercase">
              02. CHARACTER SHEET &amp; CALLOUTS
            </p>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-white">
              <EditableText
                value={siteCopy.sheetTitle}
                onChange={(val) => onUpdateSiteCopy({ sheetTitle: val })}
                editMode={editMode}
              />
            </h2>
            <div className="mt-1">
              <EditableText
                value={siteCopy.sheetSubtitle}
                onChange={(val) => onUpdateSiteCopy({ sheetSubtitle: val })}
                editMode={editMode}
                multiline
                as="p"
                className="text-sm text-zinc-400"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>내 캐릭터 시트 파일 적용</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                handleFileUpload(e, (url) =>
                  setSheetOverrides((prev) => ({
                    ...prev,
                    [char.id]: url,
                  }))
                )
              }
            />
          </label>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sheet Canvas Board */}
          <div className="lg:col-span-8 border border-white/15 bg-[#F4F4F6] text-[#0A0A0C] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/15 pb-4">
              <div>
                <span className="font-mono text-xs font-bold tracking-widest text-zinc-600 uppercase">
                  OFFICIAL CHARACTER SHEET · {char.englishTitle}
                </span>
                <h3 className="font-display text-3xl font-black tracking-tight">
                  {char.code}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-zinc-700">
                  RATIO 1 : 2.1 SD
                </span>
                <div className="bg-[#0A0A0C] px-2.5 py-1">
                  <img
                    src={OFFICIAL_LOGO_PATH}
                    alt="F-BOT"
                    referrerPolicy="no-referrer"
                    className="h-5 w-auto object-contain"
                  />
                </div>
              </div>
            </div>

            {customSheetUrl ? (
              <div className="mt-6 flex flex-col items-center">
                <img
                  src={customSheetUrl}
                  alt={`${char.name} 업로드된 캐릭터 시트`}
                  className="max-h-[460px] w-auto object-contain border border-black/10 bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSheetOverrides((prev) => {
                      const next = { ...prev };
                      delete next[char.id];
                      return next;
                    })
                  }
                  className="mt-4 text-xs font-bold text-zinc-600 underline hover:text-black cursor-pointer"
                >
                  기본 F-BOT 시트 레이아웃으로 복원
                </button>
              </div>
            ) : (
              <div className="relative mt-6 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                <div className="relative md:col-span-7 flex items-center justify-center bg-white border border-black/10 p-4 min-h-[400px]">
                  <div
                    className="pointer-events-none absolute inset-x-4 top-[14%] border-t border-dashed border-red-400/50"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-4 top-[62%] border-t border-dashed border-red-400/50"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-4 bottom-[10%] border-t border-dashed border-red-400/50"
                    aria-hidden="true"
                  />

                  <div className="relative inline-block">
                    <img
                      src={primaryImage}
                      alt={`${char.name} 시트 비주얼`}
                      referrerPolicy="no-referrer"
                      className="h-80 w-80 sm:h-[360px] sm:w-[360px] object-contain"
                    />
                    {char.callouts.map((pin, idx) => {
                      const isPinActive = activeCallout?.id === pin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => setActiveCalloutId(pin.id)}
                          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold transition-transform cursor-pointer shadow-md ${
                            isPinActive
                              ? 'scale-125 bg-[#0A0A0C] text-[#D9F93D] ring-2 ring-[#D9F93D]'
                              : 'bg-white text-[#0A0A0C] border border-black hover:scale-110'
                          }`}
                          aria-label={`${pin.label} 설명 보기`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="md:col-span-5 space-y-4">
                  <div className="border border-black/10 bg-white p-4">
                    <div className="font-mono text-[11px] font-bold text-zinc-500 uppercase">
                      프로포션 가이드
                    </div>
                    <div className="mt-2 space-y-2 text-xs text-zinc-700">
                      <div className="flex justify-between border-b border-black/10 pb-1">
                        <span>헤드 · 바디 비율</span>
                        <span className="font-mono font-bold tabular-nums">1 : 0.85</span>
                      </div>
                      <div className="flex justify-between border-b border-black/10 pb-1">
                        <span>마감 질감</span>
                        <span className="font-semibold">매트 PVC · 세미글로스</span>
                      </div>
                      <div className="flex justify-between">
                        <span>시그니처 컬러</span>
                        <span className="font-mono font-bold">{char.panelBg}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-black/10 bg-white p-4">
                    <div className="font-mono text-[11px] font-bold text-zinc-500 uppercase">
                      팀 내 스케일 비교
                    </div>
                    <div className="mt-3 flex items-end justify-around gap-2 pt-2">
                      {characters.map((c) => {
                        const isCurrent = c.id === char.id;
                        return (
                          <div key={c.id} className="flex flex-col items-center gap-1">
                            <img
                              src={customImages[c.id] ?? c.image}
                              alt={c.name}
                              referrerPolicy="no-referrer"
                              className={`h-16 w-16 object-contain transition-opacity ${
                                isCurrent ? 'opacity-100' : 'opacity-30 grayscale'
                              }`}
                            />
                            <span
                              className={`font-mono text-[10px] font-bold ${
                                isCurrent ? 'text-black' : 'text-zinc-400'
                              }`}
                            >
                              {c.code}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Callout Inspector */}
          <div className="lg:col-span-4 flex flex-col justify-between border border-white/12 bg-[#121216] p-6">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                파츠 디테일 포인트
              </h3>
              <div className="mt-4 space-y-2.5">
                {char.callouts.map((pin, idx) => {
                  const active = activeCallout?.id === pin.id;
                  return (
                    <div
                      key={pin.id}
                      onClick={() => setActiveCalloutId(pin.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveCalloutId(pin.id);
                        }
                      }}
                      className={`w-full border p-3.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D9F93D] bg-[#D9F93D]/10'
                          : 'border-white/10 bg-black/30 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                            active
                              ? 'bg-[#D9F93D] text-[#0A0A0C]'
                              : 'bg-white/15 text-white'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <EditableText
                          value={pin.label}
                          onChange={(val) =>
                            onUpdateCharacter(char.id, (prev) => ({
                              ...prev,
                              callouts: prev.callouts.map((c) =>
                                c.id === pin.id ? { ...c, label: val } : c
                              ),
                            }))
                          }
                          editMode={editMode}
                          className="text-sm font-bold text-white"
                        />
                      </div>
                      <div className="mt-1.5">
                        <EditableText
                          value={pin.detail}
                          onChange={(val) =>
                            onUpdateCharacter(char.id, (prev) => ({
                              ...prev,
                              callouts: prev.callouts.map((c) =>
                                c.id === pin.id ? { ...c, detail: val } : c
                              ),
                            }))
                          }
                          editMode={editMode}
                          multiline
                          as="p"
                          className="text-xs leading-relaxed text-zinc-300"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => onNavigate('custom')}
                className="flex w-full items-center justify-center gap-2 border border-white/25 bg-white/5 px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>이 캐릭터로 커스텀 포스터 만들기</span>
              </button>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
