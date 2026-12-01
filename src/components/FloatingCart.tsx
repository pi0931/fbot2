import { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { GoodsItem } from '../data/characters';

export interface CartEntry {
  item: GoodsItem;
  quantity: number;
}

interface FloatingCartProps {
  entries: CartEntry[];
  goodsImages: Partial<Record<string, string>>;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export function FloatingCart({
  entries,
  goodsImages,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: FloatingCartProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [orderDone, setOrderDone] = useState(false);

  const totalCount = entries.reduce((sum, e) => sum + e.quantity, 0);
  const totalPrice = entries.reduce(
    (sum, e) => sum + e.item.price * e.quantity,
    0
  );

  const handleCheckout = () => {
    if (entries.length === 0) return;
    setOrderDone(true);
    onClearCart();
    window.setTimeout(() => {
      setOrderDone(false);
    }, 3000);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {/* Expandable Cart Panel anchored above bottom-right button */}
      {isOpen && (
        <div
          className="w-[calc(100vw-2rem)] max-w-[380px] border border-white/20 bg-[#121216] shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
          role="dialog"
          aria-label="장바구니"
        >
          <div className="flex items-center justify-between border-b border-white/12 px-4 py-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#D9F93D]" />
              <span className="font-display text-sm font-black text-white">
                장바구니
              </span>
              <span className="font-mono text-xs text-zinc-400 tabular-nums">
                ({totalCount})
              </span>
            </div>
            <div className="flex items-center gap-2">
              {entries.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-[11px] font-semibold text-zinc-400 hover:text-white cursor-pointer"
                >
                  전체 비우기
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="장바구니 닫기"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-[300px] overflow-y-auto divide-y divide-white/10">
            {orderDone ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <CheckCircle2 className="h-8 w-8 text-[#D9F93D]" />
                <p className="mt-2 text-sm font-bold text-white">
                  장바구니 주문 요청이 접수되었습니다
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  데모 상점 화면으로 실제 결제는 진행되지 않습니다.
                </p>
              </div>
            ) : entries.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-semibold text-zinc-300">
                  장바구니가 비어 있습니다
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  굿즈 샵에서 마음에 드는 상품을 담아보세요.
                </p>
              </div>
            ) : (
              entries.map(({ item, quantity }) => {
                const thumb = goodsImages[item.id];
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-white/10 bg-[#1B1B22]">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span
                            className="font-mono text-[10px] font-bold"
                            style={{ color: item.accentColor }}
                          >
                            {item.unitLabel}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-white">
                          {item.name}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                          {(item.price * quantity).toLocaleString('ko-KR')}원
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="flex h-6 w-6 items-center justify-center border border-white/15 text-zinc-300 hover:border-white hover:text-white cursor-pointer"
                        aria-label={`${item.name} 수량 감소`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-mono text-xs font-bold text-white tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="flex h-6 w-6 items-center justify-center border border-white/15 text-zinc-300 hover:border-white hover:text-white cursor-pointer"
                        aria-label={`${item.name} 수량 증가`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="ml-1 p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                        aria-label={`${item.name} 삭제`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-white/12 bg-[#0A0A0C] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">총 결제 예정 금액</span>
              <span className="font-mono text-base font-bold text-[#D9F93D] tabular-nums">
                {totalPrice.toLocaleString('ko-KR')}원
              </span>
            </div>
            <button
              type="button"
              disabled={entries.length === 0}
              onClick={handleCheckout}
              className="mt-3 w-full bg-[#D9F93D] py-2.5 text-xs font-bold text-[#0A0A0C] transition-opacity hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              주문 확인하기
            </button>
          </div>
        </div>
      )}

      {/* Bottom-Right Floating Cart Pill/Button */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        className="flex items-center gap-3 border-2 border-[#D9F93D] bg-[#0A0A0C] px-4 py-2.5 text-xs font-bold text-white shadow-[0_12px_30px_rgba(0,0,0,0.65)] transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        <ShoppingBag className="h-4 w-4 text-[#D9F93D]" />
        <span>장바구니</span>
        <span className="border-l border-white/20 pl-2.5 font-mono text-[#D9F93D] tabular-nums">
          {totalCount}개 · {totalPrice.toLocaleString('ko-KR')}원
        </span>
      </button>
    </div>
  );
}
