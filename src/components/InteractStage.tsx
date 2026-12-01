import { useEffect, useRef, useState } from 'react';
import {
  Hand,
  Heart,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Upload,
  Zap,
} from 'lucide-react';
import {
  CharacterData,
  CharacterId,
  EXPRESSION_META,
  ExpressionKey,
  SiteCopy,
} from '../data/characters';
import { EditableText } from './EditableText';
import { ScrollReveal } from './ScrollReveal';

interface Particle {
  id: number;
  x: number;
  y: number;
  kind: 'heart' | 'spark' | 'anger';
}

interface InteractStageProps {
  characters: CharacterData[];
  siteCopy: SiteCopy;
  editMode: boolean;
  selectedId: CharacterId;
  customImages: Partial<Record<CharacterId, string>>;
  onSelectId: (id: CharacterId) => void;
  onUpdateCharacter: (
    id: CharacterId,
    updater: (prev: CharacterData) => CharacterData
  ) => void;
  onUpdateSiteCopy: (patch: Partial<SiteCopy>) => void;
}

export function InteractStage({
  characters,
  siteCopy,
  editMode,
  selectedId,
  customImages,
  onSelectId,
  onUpdateCharacter,
  onUpdateSiteCopy,
}: InteractStageProps) {
  const char = characters.find((c) => c.id === selectedId) ?? characters[1];

  const [expression, setExpression] = useState<ExpressionKey>('default');
  const [dialogue, setDialogue] = useState<string>(
    char.dialogues.expressions.default
  );
  const [affectionMap, setAffectionMap] = useState<Record<CharacterId, number>>({
    ct01: 25,
    rb02: 15,
    ag03: 45,
  });
  const [petCounts, setPetCounts] = useState<Record<CharacterId, number>>({
    ct01: 0,
    rb02: 0,
    ag03: 0,
  });
  const [squishKey, setSquishKey] = useState<number>(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [expressionOverrides, setExpressionOverrides] = useState<
    Partial<Record<string, string>>
  >({});

  const lastRubPos = useRef<{ x: number; y: number } | null>(null);
  const rubDistance = useRef<number>(0);
  const particleSeq = useRef<number>(1);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDialogue(char.dialogues.expressions[expression]);
  }, [char.id]);

  const handleSwitchCharacter = (id: CharacterId) => {
    onSelectId(id);
    const nextChar = characters.find((c) => c.id === id) ?? characters[0];
    setExpression('default');
    setDialogue(nextChar.dialogues.expressions.default);
  };

  const spawnParticle = (
    x: number,
    y: number,
    kind: Particle['kind'] = 'heart'
  ) => {
    const id = particleSeq.current++;
    setParticles((prev) => [...prev.slice(-14), { id, x, y, kind }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 880);
  };

  const triggerPetAction = (
    clientX?: number,
    clientY?: number,
    autoSwitchExpr = true
  ) => {
    setSquishKey((k) => k + 1);

    if (stageRef.current && clientX !== undefined && clientY !== undefined) {
      const rect = stageRef.current.getBoundingClientRect();
      spawnParticle(
        clientX - rect.left,
        clientY - rect.top,
        char.id === 'rb02' && affectionMap[char.id] < 35 ? 'spark' : 'heart'
      );
    } else {
      spawnParticle(220, 180, 'heart');
    }

    setAffectionMap((prev) => ({
      ...prev,
      [char.id]: Math.min(100, (prev[char.id] ?? 0) + 4),
    }));
    setPetCounts((prev) => ({
      ...prev,
      [char.id]: (prev[char.id] ?? 0) + 1,
    }));

    const pool = char.dialogues.pet;
    const line = pool[Math.floor(Math.random() * pool.length)];
    setDialogue(line);

    if (autoSwitchExpr) {
      const nextExpr: ExpressionKey =
        char.id === 'rb02' && affectionMap[char.id] < 35
          ? 'blush'
          : 'happy';
      setExpression(nextExpr);
    }
  };

  const triggerPokeAction = () => {
    setSquishKey((k) => k + 1);
    spawnParticle(210, 200, 'anger');
    const pool = char.dialogues.poke;
    setDialogue(pool[Math.floor(Math.random() * pool.length)]);
    setExpression(char.id === 'ag03' ? 'dizzy' : 'angry');
  };

  const handleCycleExpression = (e: React.MouseEvent<HTMLDivElement>) => {
    const order: ExpressionKey[] = [
      'default',
      'happy',
      'blush',
      'angry',
      'dizzy',
    ];
    const nextIdx = (order.indexOf(expression) + 1) % order.length;
    const nextExpr = order[nextIdx];
    setExpression(nextExpr);
    setDialogue(char.dialogues.expressions[nextExpr]);
    setSquishKey((k) => k + 1);

    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      spawnParticle(
        e.clientX - rect.left,
        e.clientY - rect.top,
        nextExpr === 'angry' ? 'anger' : nextExpr === 'blush' ? 'heart' : 'spark'
      );
    }
  };

  const handleSelectExpression = (expr: ExpressionKey) => {
    setExpression(expr);
    setDialogue(char.dialogues.expressions[expr]);
    setSquishKey((k) => k + 1);
  };

  const handlePointerMoveOnCharacter = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!lastRubPos.current) {
      lastRubPos.current = { x: e.clientX, y: e.clientY };
      return;
    }
    const dx = e.clientX - lastRubPos.current.x;
    const dy = e.clientY - lastRubPos.current.y;
    const dist = Math.hypot(dx, dy);
    rubDistance.current += dist;
    lastRubPos.current = { x: e.clientX, y: e.clientY };

    if (rubDistance.current > 110) {
      rubDistance.current = 0;
      triggerPetAction(e.clientX, e.clientY, true);
    }
  };

  const handleUploadExpression = (
    expr: ExpressionKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setExpressionOverrides((prev) => ({
          ...prev,
          [`${char.id}-${expr}`]: reader.result as string,
        }));
        setExpression(expr);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const activeImage =
    expressionOverrides[`${char.id}-${expression}`] ??
    customImages[char.id] ??
    char.image;

  const hasCustomExprImage = Boolean(
    expressionOverrides[`${char.id}-${expression}`]
  );

  const affection = affectionMap[char.id] ?? 0;
  const pets = petCounts[char.id] ?? 0;

  return (
    <section
      id="interact"
      className="scroll-mt-16 border-b border-white/15 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <ScrollReveal direction="up">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold tracking-widest text-[#D9F93D] uppercase">
                INTERACTIVE STAGE
              </p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                <EditableText
                  value={siteCopy.interactTitle}
                  onChange={(val) => onUpdateSiteCopy({ interactTitle: val })}
                  editMode={editMode}
                />
              </h2>
              <div className="mt-1.5">
                <EditableText
                  value={siteCopy.interactSubtitle}
                  onChange={(val) => onUpdateSiteCopy({ interactSubtitle: val })}
                  editMode={editMode}
                  multiline
                  as="p"
                  className="text-sm text-zinc-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-2" role="tablist" aria-label="상호작용 캐릭터 선택">
              {characters.map((item) => {
                const active = item.id === char.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSwitchCharacter(item.id)}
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
                    <span className="font-mono">{item.code}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Main Interaction Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <ScrollReveal direction="left" className="lg:col-span-7">
            <div
              ref={stageRef}
              className="relative flex min-h-[620px] flex-col items-center justify-between overflow-hidden border border-white/15 p-6 sm:p-8 select-none"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${char.panelBg}33 0%, #111116 68%)`,
              }}
            >
              {/* Top Status Strip inside Stage */}
              <div className="relative z-20 flex w-full items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-zinc-400">
                    {char.code} · {char.archetype}
                  </span>
                  <div className="mt-0.5 text-sm font-bold text-white">
                    현재 표정:{' '}
                    <span style={{ color: '#D9F93D' }}>
                      {EXPRESSION_META.find((m) => m.key === expression)?.label}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono text-[11px] text-zinc-400">
                    호감도 · 쓰다듬기 <span className="tabular-nums text-white">{pets}</span>회
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-2 w-28 overflow-hidden bg-white/15">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${affection}%`,
                          backgroundColor: char.panelBg,
                        }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-white tabular-nums">
                      {affection}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Dialogue Speech Bubble */}
              <div className="relative z-20 mt-6 w-full max-w-md">
                <div className="relative border-2 border-white bg-[#0A0A0C] px-5 py-3.5 text-center shadow-[4px_4px_0px_#D9F93D]">
                  <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#D9F93D] mb-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span className="font-mono">{char.code}</span>
                  </div>
                  {editMode ? (
                    <EditableText
                      value={dialogue}
                      onChange={(val) => {
                        setDialogue(val);
                        onUpdateCharacter(char.id, (prev) => ({
                          ...prev,
                          dialogues: {
                            ...prev.dialogues,
                            expressions: {
                              ...prev.dialogues.expressions,
                              [expression]: val,
                            },
                          },
                        }));
                      }}
                      editMode={editMode}
                      multiline
                      as="p"
                      className="text-sm font-semibold leading-snug text-white sm:text-base"
                    />
                  ) : (
                    <p className="text-sm font-semibold leading-snug text-white sm:text-base">
                      “{dialogue}”
                    </p>
                  )}
                  <div
                    className="absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-white bg-[#0A0A0C]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Interactive Character Hitbox */}
              <div
                onClick={handleCycleExpression}
                onPointerMove={handlePointerMoveOnCharacter}
                onPointerLeave={() => {
                  lastRubPos.current = null;
                  rubDistance.current = 0;
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerPetAction();
                  }
                }}
                aria-label={`${char.code} 클릭하여 표정 바꾸기 또는 마우스로 문질러 쓰다듬기`}
                className="relative z-10 my-4 flex flex-1 items-center justify-center cursor-pointer"
              >
                <div
                  key={squishKey}
                  className={`relative flex items-center justify-center ${
                    squishKey > 0 ? 'animate-fbot-squish' : 'animate-fbot-float'
                  }`}
                >
                  <div
                    className="pointer-events-none absolute -bottom-2 h-6 w-52 rounded-full bg-black/35 blur-sm"
                    aria-hidden="true"
                  />

                  <div
                    className={
                      expression === 'dizzy' ? 'rotate-[-5deg] transition-transform' : ''
                    }
                  >
                    <img
                      src={activeImage}
                      alt={`${char.code} (${expression} 표정)`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-80 w-80 sm:h-[390px] sm:w-[390px] object-contain"
                    />
                  </div>

                  {!hasCustomExprImage && expression === 'angry' && (
                    <div
                      className="pointer-events-none absolute top-8 right-6"
                      aria-hidden="true"
                    >
                      <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
                        <path
                          d="M17 6V15C17 16.5 15.5 18 14 18H5M29 6V15C29 16.5 30.5 18 32 18H41M17 40V31C17 29.5 15.5 28 14 28H5M29 40V31C29 29.5 30.5 28 32 28H41"
                          stroke="#EF4444"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  )}

                  {!hasCustomExprImage && expression === 'blush' && (
                    <div
                      className="pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    >
                      <div className="absolute left-[27%] top-[57%] h-4 w-9 rounded-full bg-rose-400/55 blur-[3px]" />
                      <div className="absolute right-[27%] top-[57%] h-4 w-9 rounded-full bg-rose-400/55 blur-[3px]" />
                      <Heart className="absolute top-6 right-8 h-7 w-7 fill-rose-500 text-rose-500" />
                    </div>
                  )}

                  {!hasCustomExprImage && expression === 'happy' && (
                    <div
                      className="pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    >
                      <Sparkles className="absolute top-6 left-8 h-7 w-7 text-[#D9F93D]" />
                      <Sparkles className="absolute top-12 right-6 h-5 w-5 text-white" />
                    </div>
                  )}

                  {!hasCustomExprImage && expression === 'dizzy' && (
                    <div
                      className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2"
                      aria-hidden="true"
                    >
                      <svg width="88" height="32" viewBox="0 0 88 32" fill="none">
                        <ellipse
                          cx="44"
                          cy="16"
                          rx="36"
                          ry="9"
                          stroke="#D9F93D"
                          strokeWidth="3"
                          strokeDasharray="8 6"
                        />
                        <circle cx="14" cy="14" r="3.5" fill="#FAFAFA" />
                        <circle cx="74" cy="18" r="3.5" fill="#FAFAFA" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {particles.map((p) => (
                <div
                  key={p.id}
                  className="animate-fbot-particle pointer-events-none absolute z-30"
                  style={{ left: p.x, top: p.y }}
                  aria-hidden="true"
                >
                  {p.kind === 'heart' && (
                    <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
                  )}
                  {p.kind === 'spark' && (
                    <Sparkles className="h-6 w-6 text-[#D9F93D]" />
                  )}
                  {p.kind === 'anger' && (
                    <Zap className="h-6 w-6 fill-amber-400 text-amber-400" />
                  )}
                </div>
              ))}

              {/* Bottom Stage Quick Interaction Buttons */}
              <div className="relative z-20 flex w-full flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={(e) => {
                    const rect = stageRef.current?.getBoundingClientRect();
                    triggerPetAction(
                      rect ? rect.left + rect.width / 2 : e.clientX,
                      rect ? rect.top + rect.height / 2 : e.clientY
                    );
                  }}
                  className="inline-flex items-center gap-2 bg-[#D9F93D] px-5 py-2.5 text-xs font-bold text-[#0A0A0C] transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <Hand className="h-4 w-4" />
                  <span>머리 쓰다듬기</span>
                </button>

                <button
                  type="button"
                  onClick={triggerPokeAction}
                  className="inline-flex items-center gap-2 border border-white/25 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
                >
                  <Zap className="h-4 w-4" />
                  <span>장난으로 콕 찌르기</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExpression('default');
                    setDialogue(char.dialogues.expressions.default);
                  }}
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-zinc-400 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>초기화</span>
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Control Column */}
          <ScrollReveal direction="right" delay={0.08} className="lg:col-span-5 space-y-6">
            <div className="border border-white/12 bg-[#121216] p-6">
              <h3 className="font-display text-lg font-bold text-white">
                표정 전환 &amp; 대사 편집
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                표정을 누르면 대사가 바뀝니다. 상단 ‘글씨 편집’ 모드를 켜면 각 표정·쓰다듬기 대사도 원하는 말투로 수정할 수 있습니다.
              </p>

              <div className="mt-5 space-y-2.5">
                {EXPRESSION_META.map((item) => {
                  const isActive = expression === item.key;
                  const hasCustom = Boolean(
                    expressionOverrides[`${char.id}-${item.key}`]
                  );

                  return (
                    <div
                      key={item.key}
                      className={`border p-3 transition-colors ${
                        isActive
                          ? 'border-[#D9F93D] bg-[#D9F93D]/10'
                          : 'border-white/10 bg-black/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleSelectExpression(item.key)}
                          className="flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">
                              {item.label}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              {hasCustom ? '커스텀 이미지 적용됨' : item.shortDesc}
                            </span>
                          </div>
                        </button>

                        <label className="inline-flex items-center gap-1 border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:border-white/40 hover:text-white whitespace-nowrap shrink-0 cursor-pointer">
                          <Upload className="h-3 w-3" />
                          <span>표정 업로드</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUploadExpression(item.key, e)}
                          />
                        </label>
                      </div>

                      {editMode && (
                        <div className="mt-2 border-t border-white/10 pt-2">
                          <EditableText
                            value={char.dialogues.expressions[item.key]}
                            onChange={(val) => {
                              onUpdateCharacter(char.id, (prev) => ({
                                ...prev,
                                dialogues: {
                                  ...prev.dialogues,
                                  expressions: {
                                    ...prev.dialogues.expressions,
                                    [item.key]: val,
                                  },
                                },
                              }));
                              if (expression === item.key) setDialogue(val);
                            }}
                            editMode={editMode}
                            className="text-xs text-zinc-200"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {editMode && (
              <div className="border border-[#D9F93D]/40 bg-[#121216] p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#D9F93D]">
                  쓰다듬기 · 찌르기 랜덤 대사 편집
                </h3>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-zinc-400">
                    쓰다듬기 대사 ({char.dialogues.pet.length})
                  </div>
                  {char.dialogues.pet.map((line, idx) => (
                    <div key={idx}>
                      <EditableText
                        value={line}
                        onChange={(val) =>
                          onUpdateCharacter(char.id, (prev) => ({
                            ...prev,
                            dialogues: {
                              ...prev.dialogues,
                              pet: prev.dialogues.pet.map((l, i) =>
                                i === idx ? val : l
                              ),
                            },
                          }))
                        }
                        editMode={editMode}
                        className="text-xs text-zinc-200"
                      />
                    </div>
                  ))}
                </div>
                <div className="space-y-2 border-t border-white/10 pt-3">
                  <div className="text-[11px] font-bold text-zinc-400">
                    콕 찌르기 대사 ({char.dialogues.poke.length})
                  </div>
                  {char.dialogues.poke.map((line, idx) => (
                    <div key={idx}>
                      <EditableText
                        value={line}
                        onChange={(val) =>
                          onUpdateCharacter(char.id, (prev) => ({
                            ...prev,
                            dialogues: {
                              ...prev.dialogues,
                              poke: prev.dialogues.poke.map((l, i) =>
                                i === idx ? val : l
                              ),
                            },
                          }))
                        }
                        editMode={editMode}
                        className="text-xs text-zinc-200"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!editMode && (
              <div className="border border-white/12 bg-[#121216] p-6">
                <h3 className="font-display text-lg font-bold text-white">
                  상호작용 가이드
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-300">
                  <li>
                    <strong className="text-white">문질러 쓰다듬기:</strong> 캐릭터 그림 위에서 마우스를 좌우로 움직이면 자동으로 쓰다듬기와 하트 파티클이 발동합니다.
                  </li>
                  <li>
                    <strong className="text-white">클릭 표정 전환:</strong> 캐릭터를 직접 클릭할 때마다 5가지 표정과 대사가 순서대로 바뀝니다.
                  </li>
                  <li>
                    <strong className="text-white">대사 직접 수정:</strong> 우측 상단 ‘글씨 편집’ 버튼을 켜면 캐릭터의 말투와 대사를 직접 바꿀 수 있습니다.
                  </li>
                </ul>
              </div>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
