import { productsData } from '../data/coffeeData';
import { Product } from '../types';
import { ShoppingBag, Star } from 'lucide-react';

// Import high-fidelity generated images
// @ts-ignore
import sahwaImg from '../assets/images/sahwa_product_1784648868711.jpg';
// @ts-ignore
import maladhImg from '../assets/images/maladh_product_1784648888302.jpg';
// @ts-ignore
import atharImg from '../assets/images/athar_product_1784648909982.jpg';

interface CuratedCollectionProps {
  onOrderProduct: (product: Product) => void;
}

export default function CuratedCollection({ onOrderProduct }: CuratedCollectionProps) {
  const filteredProducts = productsData;

  const getProductImage = (id: string) => {
    switch (id) {
      case 'prod-sahwa':
        return sahwaImg;
      case 'prod-malaz':
        return maladhImg;
      case 'prod-athar':
        return atharImg;
      default:
        return undefined;
    }
  };

  return (
    <section id="curated-collection" className="py-24 md:py-32 px-6 bg-[#0d0b09] relative border-b border-[#1c1613]">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
          <span className="font-sans text-xs tracking-[0.25em] text-[#bc8a5f] uppercase block mb-3 font-bold">
            • مَتْجَرُ السُّلَالَاتِ الفَاخِرَةِ •
          </span>
          <h2 className="font-sans text-3xl md:text-5xl font-black text-white leading-tight">
            مجموعة مقتنيات جوريستا الحصرية
          </h2>
          <div className="w-12 h-px bg-[#bc8a5f] mx-auto my-5"></div>
          <p className="text-xs md:text-sm text-[#debfa0]/60 font-light leading-relaxed font-sans">
            تسوّق حبوب البن الفاخرة (حبوب كاملة أو مطحونة حسب رغبتك) المنسقة بعناية فائقة والحائزة على أعلى تقييمات SCA الذهبية من مزارع تاريخية معلقة.
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 text-right">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              onClick={() => onOrderProduct(p)}
              className="group rounded-2xl bg-[#0f0c0a] border border-[#2d231b] hover:border-[#bc8a5f]/60 transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-2xl relative cursor-pointer hover:shadow-[0_15px_30px_rgba(0,0,0,0.8)]"
            >
              {/* Product Card Top (Image/Gradient frame) */}
              <div className="aspect-[4/3] relative flex items-center justify-center border-b border-[#1d1814] transition-transform duration-500 overflow-hidden">
                {getProductImage(p.id) ? (
                  <img 
                    src={getProductImage(p.id)} 
                    alt={p.name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 brightness-[0.85]"
                  />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${p.bgGradient} relative flex items-center justify-center p-6`}>
                    <ShoppingBag className="w-14 h-14 text-[#bc8a5f]/30 group-hover:text-[#bc8a5f]/80 group-hover:scale-110 transition-all duration-500 z-10" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0c0a] via-transparent to-transparent opacity-85 pointer-events-none"></div>

                {/* Score Tag if exists */}
                {p.score && (
                  <span className="absolute top-4 right-4 bg-[#0d0b09]/90 text-[#bc8a5f] border border-[#bc8a5f]/30 text-[10px] font-mono font-bold px-2.5 py-1 rounded-md z-10">
                    {p.score}
                  </span>
                )}

                {/* English Name placeholder overlay */}
                <div className="absolute bottom-4 left-4 font-mono text-[9px] text-white/60 tracking-widest uppercase z-10 bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
                  {p.english}
                </div>
              </div>

              {/* Product Info */}
              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1.5 text-right">
                      <h4 className="font-sans font-black text-base text-white group-hover:text-[#bc8a5f] transition-colors">{p.name}</h4>
                      {p.id === 'prod-sahwa' && (
                        <span className="inline-block bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full">آمن / Safe</span>
                      )}
                      {p.id === 'prod-malaz' && (
                        <span className="inline-block bg-sky-950/60 text-sky-400 border border-sky-500/30 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full">فعال / Effective</span>
                      )}
                      {p.id === 'prod-athar' && (
                        <span className="inline-block bg-amber-950/60 text-amber-400 border border-amber-500/30 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full">سهل / Easy</span>
                      )}
                    </div>
                    <span className="text-[#bc8a5f] font-mono font-bold text-sm shrink-0 whitespace-nowrap">{p.price}</span>
                  </div>
                  <p className="font-sans text-xs text-[#debfa0]/60 leading-relaxed font-light">{p.description}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#1d1814]">
                  {/* Rating */}
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-[11px] font-mono text-white/70 font-semibold">{p.rating} / 5</span>
                  </div>

                  <button
                    id={`btn-add-cart-${p.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOrderProduct(p);
                    }}
                    className="bg-[#bc8a5f]/10 group-hover:bg-[#bc8a5f] text-[#bc8a5f] group-hover:text-neutral-950 px-4 py-2 rounded-lg text-xs font-sans font-bold border border-[#bc8a5f]/20 transition-all duration-300 cursor-pointer active:scale-95"
                  >
                    اطلب الآن
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
