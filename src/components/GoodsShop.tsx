import { useState } from 'react';
import { Check, ImagePlus, ShoppingBag, Upload } from 'lucide-react';
import {
  GoodsCategory,
  GoodsItem,
  SiteCopy,
} from '../data/characters';
import { EditableText } from './EditableText';
import { ScrollReveal } from './ScrollReveal';

interface GoodsShopProps {
  goods: GoodsItem[];
  goodsImages: Partial<Record<string, string>>;
  siteCopy: SiteCopy;
  editMode: boolean;
  onAddToCart: (item: GoodsItem) => void;
  onUploadGoodsImage: (id: string, dataUrl: string) => void;
  onUpdateGoods: (id: string, updater: (prev: GoodsItem) => GoodsItem) => void;
  onUpdateSiteCopy: (patch: Partial<SiteCopy>) => void;
}

const CATEGORIES: { id: GoodsCategory; label: string }[] = [
  { id: 'all', label: '전체 상품' },
  { id: 'figure', label: '피규어' },
  { id: 'acrylic', label: '아크릴 · 키링' },
  { id: 'apparel', label: '의류 · 잡화' },
];

export function GoodsShop({
  goods,
  goodsImages,
  siteCopy,
  editMode,
  onAddToCart,
  onUploadGoodsImage,
  onUpdateGoods,
  onUpdateSiteCopy,
}: GoodsShopProps) {
  const [activeCategory, setActiveCategory] = useState<GoodsCategory>('all');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredGoods =
    activeCategory === 'all'
      ? goods
      : goods.filter((g) => g.category === activeCategory);

  const handleAdd = (item: GoodsItem) => {
    onAddToCart(item);
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.id ? null : prev));
    }, 1000);
  };

  const handleImageFile = (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadGoodsImage(id, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <section
      id="shop"
      className="scroll-mt-16 border-t border-white/15 bg-[#0A0A0C] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <ScrollReveal direction="up">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold tracking-widest text-[#D9F93D] uppercase">
                OFFICIAL GOODS SHOP
              </p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                <EditableText
                  value={siteCopy.shopTitle}
                  onChange={(val) => onUpdateSiteCopy({ shopTitle: val })}
                  editMode={editMode}
                />
              </h2>
              <div className="mt-1.5">
                <EditableText
                  value={siteCopy.shopSubtitle}
                  onChange={(val) => onUpdateSiteCopy({ shopSubtitle: val })}
                  editMode={editMode}
                  multiline
                  as="p"
                  className="text-sm text-zinc-400"
                />
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-1 border border-white/12 bg-[#121216] p-1"
              role="tablist"
              aria-label="굿즈 카테고리 필터"
            >
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#D9F93D] text-[#0A0A0C]'
                        : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGoods.map((item, idx) => {
            const uploadedImg = goodsImages[item.id];
            const isAdded = recentlyAddedId === item.id;

            return (
              <ScrollReveal key={item.id} direction="up" delay={idx * 0.05}>
                <article className="flex h-full flex-col justify-between border border-white/12 bg-[#121216] overflow-hidden transition-colors hover:border-white/30">
                  {/* Product Image Slot (Empty Placeholder by Default + Upload) */}
                  <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center border-b border-white/10 bg-[#17171D] p-6">
                    {uploadedImg ? (
                      <>
                        <img
                          src={uploadedImg}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                        <label className="absolute right-3 bottom-3 inline-flex items-center gap-1 border border-white/25 bg-[#0A0A0C]/90 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:border-[#D9F93D] hover:text-[#D9F93D] cursor-pointer">
                          <Upload className="h-3 w-3" />
                          <span>이미지 변경</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageFile(item.id, e)}
                          />
                        </label>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center">
                        <div
                          className="flex h-14 w-14 items-center justify-center border border-dashed border-white/25 bg-black/30"
                          style={{ borderColor: `${item.accentColor}66` }}
                        >
                          <ImagePlus className="h-6 w-6 text-zinc-400" />
                        </div>
                        <p className="mt-3 font-mono text-xs font-bold text-zinc-400">
                          GOODS IMAGE · {item.unitLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500">
                          굿즈 사진 준비 중
                        </p>
                        <label className="mt-3 inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-zinc-300 transition-colors hover:border-[#D9F93D] hover:text-[#D9F93D] cursor-pointer">
                          <Upload className="h-3 w-3" />
                          <span>이미지 직접 넣기</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageFile(item.id, e)}
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span
                          className="font-mono font-bold"
                          style={{ color: item.accentColor }}
                        >
                          {item.unitLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <EditableText
                          value={item.categoryLabel}
                          onChange={(val) =>
                            onUpdateGoods(item.id, (prev) => ({
                              ...prev,
                              categoryLabel: val,
                            }))
                          }
                          editMode={editMode}
                        />
                      </div>

                      <h3 className="mt-2 font-display text-lg font-black tracking-tight text-white">
                        <EditableText
                          value={item.name}
                          onChange={(val) =>
                            onUpdateGoods(item.id, (prev) => ({
                              ...prev,
                              name: val,
                            }))
                          }
                          editMode={editMode}
                        />
                      </h3>

                      <div className="mt-1.5">
                        <EditableText
                          value={item.description}
                          onChange={(val) =>
                            onUpdateGoods(item.id, (prev) => ({
                              ...prev,
                              description: val,
                            }))
                          }
                          editMode={editMode}
                          multiline
                          as="p"
                          className="text-xs leading-relaxed text-zinc-400"
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                      <div className="font-mono text-lg font-bold text-white tabular-nums">
                        {editMode ? (
                          <EditableText
                            value={String(item.price)}
                            onChange={(val) => {
                              const num = Number(val.replace(/[^0-9]/g, ''));
                              if (!Number.isNaN(num)) {
                                onUpdateGoods(item.id, (prev) => ({
                                  ...prev,
                                  price: num,
                                }));
                              }
                            }}
                            editMode={editMode}
                          />
                        ) : (
                          <span>{item.price.toLocaleString('ko-KR')}원</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAdd(item)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isAdded
                            ? 'bg-white text-[#0A0A0C]'
                            : 'bg-[#D9F93D] text-[#0A0A0C] hover:bg-[#c8eb24]'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>담기 완료</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>장바구니 담기</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
