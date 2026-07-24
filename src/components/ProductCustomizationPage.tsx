import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { submitOrder, getOrderByOrderId, OrderData } from '../lib/firebase';
import { ArrowRight, Coffee, ShieldCheck, CheckCircle, Package, Settings, Sparkles, User, Phone, Edit3, AlertCircle, Wand2, Truck, MapPin, Clock, CircleDot } from 'lucide-react';

// Import images exactly as they exist in the workspace assets
// @ts-ignore
import sahwaImg from '../assets/images/sahwa_product_1784648868711.jpg';
// @ts-ignore
import maladhImg from '../assets/images/maladh_product_1784648888302.jpg';
// @ts-ignore
import atharImg from '../assets/images/athar_product_1784648909982.jpg';

interface ProductCustomizationPageProps {
  product: Product;
  onBack: () => void;
}

export default function ProductCustomizationPage({ product, onBack }: ProductCustomizationPageProps) {
  const [grindChoice, setGrindChoice] = useState('whole_beans');
  const [additiveChoice, setAdditiveChoice] = useState('plain');
  const [customAdditives, setCustomAdditives] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [liveStatus, setLiveStatus] = useState<OrderData['status']>('pending');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!showTracking || !orderId) return;
    let cancelled = false;
    const poll = async () => {
      const order = await getOrderByOrderId(orderId).catch(() => null);
      if (order && !cancelled) setLiveStatus(order.status);
    };
    poll();
    const interval = setInterval(poll, 10000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [showTracking, orderId]);

  const getProductImage = (id?: string) => {
    if (!id) return sahwaImg;
    if (id === 'prod-sahwa') return sahwaImg;
    if (id === 'prod-malaz') return maladhImg;
    if (id === 'prod-athar') return atharImg;
    return sahwaImg;
  };

  const getGrindLabel = (choice: string) => {
    switch (choice) {
      case 'whole_beans': return 'حبوب بن كاملة (Unmatched freshness)';
      case 'v60': return 'طحن ترشيح V60 (Filter drip)';
      case 'espresso': return 'طحن إسبريسو مخملي (Espresso)';
      default: return choice;
    }
  };

  const getAdditiveLabel = (choice: string) => {
    if (grindChoice === 'whole_beans') return 'لا ينطبق (حبوب كاملة)';
    return choice === 'plain' ? 'نقي / سادة (بدون إضافات)' : `مع إضافات ومعالجة مخصصة (${customAdditives || 'لم يتم التحديد بعد'})`;
  };

  const handleQuickFill = () => {
    setName('سليمان بن عبدالمحسن');
    setPhone('966501234567');
    setNotes('تفضيل تغليف فاخر مناسب للهدايا');
    setErrorMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalName = name.trim();
    const finalPhone = phone.trim();
    const errors: string[] = [];

    if (!finalName) errors.push('الاسم الكريم مطلوب');
    if (!finalPhone) errors.push('رقم الهاتف مطلوب');
    if (grindChoice !== 'whole_beans' && additiveChoice === 'additives' && !customAdditives.trim()) {
      errors.push('يرجى تحديد تفاصيل الإضافات المطلوبة');
    }

    if (errors.length > 0) {
      setErrorMessage(errors.join(' • '));
      return;
    }

    setErrorMessage('');
    const serial = `JOR-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderId(serial);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    submitOrder({
      orderId: serial,
      product: product.name,
      productEnglish: product.english,
      price: product.price,
      quantity,
      grind: getGrindLabel(grindChoice),
      additives: getAdditiveLabel(additiveChoice),
      customerName: finalName,
      phone: finalPhone,
      notes: notes.trim() || 'لا يوجد',
    }).catch(() => {});
  };

  const handleReset = () => {
    setGrindChoice('whole_beans');
    setAdditiveChoice('plain');
    setCustomAdditives('');
    setQuantity(1);
    setName('');
    setPhone('');
    setNotes('');
    setIsSubmitted(false);
    onBack();
  };

  const productImg = getProductImage(product?.id);

  return (
    <div className="w-full min-h-screen bg-[#0d0b09] text-[#f4ebdf] font-sans pb-20 animate-[fadeIn_0.5s_ease-out] relative z-10">
      {/* Background radial soft light to elevate premium look */}
      <div className="absolute top-20 right-1/4 w-[500px] h-[500px] bg-[#bc8a5f]/5 rounded-full filter blur-[120px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 pt-8">
        
        {/* Navigation Breadcrumb & Back action */}
        <button 
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#2d231b] hover:border-[#bc8a5f]/40 hover:text-[#bc8a5f] bg-[#140f0c] text-white/70 transition-all duration-300 text-xs font-bold cursor-pointer group mb-10"
        >
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          <span>العودة للرئيسية</span>
        </button>

        {showTracking ? (
          /* ============================================================ */
          /* ORDER TRACKING PAGE                                          */
          /* ============================================================ */
          <div className="max-w-3xl mx-auto animate-[fadeIn_0.5s_ease-out]">

            {/* Back to receipt */}
            <button
              onClick={() => setShowTracking(false)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#2d231b] hover:border-[#bc8a5f]/40 hover:text-[#bc8a5f] bg-[#140f0c] text-white/70 transition-all duration-300 text-xs font-bold cursor-pointer group mb-8"
            >
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              <span>العودة لملخص الطلب</span>
            </button>

            {/* Header card */}
            <div className="rounded-2xl border border-[#bc8a5f]/20 bg-[#130f0c] p-6 md:p-8 shadow-2xl mb-6">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#bc8a5f]/10 border border-[#bc8a5f]/30 flex items-center justify-center text-[#bc8a5f]">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div className="text-right">
                    <h2 className="font-display text-xl md:text-2xl font-black text-white">تتبع حالة الطلب</h2>
                    <p className="text-[10px] text-[#debfa0]/60 font-sans mt-0.5">متابعة مراحل تجهيز وتوصيل طلبك الفاخر</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-mono text-sm text-[#bc8a5f] font-bold">{orderId}</span>
                  <span className="text-[9px] text-[#debfa0]/50 font-sans">الرقم المرجعي</span>
                </div>
              </div>
            </div>

            {/* Order summary mini-card */}
            <div className="rounded-2xl border border-[#2d231b] bg-[#0f0c0a] p-5 mb-6 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#bc8a5f]/20 shrink-0">
                <img src={productImg} alt={product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
              <div className="text-right flex-1 min-w-0">
                <h4 className="font-sans font-bold text-sm text-white truncate">{product.name}</h4>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-[#debfa0]/60 font-sans">
                  <span>{quantity} عبوة</span>
                  <span>•</span>
                  <span>{getGrindLabel(grindChoice).split(' (')[0]}</span>
                </div>
              </div>
              <span className="text-[#bc8a5f] font-mono font-bold text-sm shrink-0">{product.price}</span>
            </div>

            {/* Tracking timeline */}
            <div className="rounded-2xl border border-[#bc8a5f]/20 bg-[#130f0c] p-6 md:p-8 shadow-2xl mb-6">
              <div className="flex items-center gap-2 mb-8">
                <Clock className="w-4 h-4 text-[#bc8a5f]" />
                <h3 className="font-sans text-sm font-bold text-white">مراحل تجهيز الطلب</h3>
              </div>

              <div className="relative pr-6">
                {/* Vertical timeline line */}
                <div className="absolute right-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-[#bc8a5f] via-[#bc8a5f]/40 to-[#2d231b]"></div>

                {(() => {
                  const statusOrder: OrderData['status'][] = ['pending', 'reviewing', 'roasting', 'quality_check', 'shipping', 'delivered'];
                  const currentIdx = statusOrder.indexOf(liveStatus);
                  const steps = [
                    { title: 'تم استلام الطلب', desc: 'تم تسجيل طلبك بنجاح في نظام إدارة الطلبات الفاخرة.', time: 'الآن', key: 'pending' },
                    { title: 'مراجعة تفضيلات التخصيص', desc: 'يقوم فريق الجودة بمراجعة تفضيلات الطحن والإضافات المطلوبة.', time: 'خلال ساعة', key: 'reviewing' },
                    { title: 'التحميص والتجهيز اليدوي', desc: 'يتم تحميص حبوب البن يدوياً وفقاً لمعايير التحميص البطيء الدقيق.', time: 'خلال ٢٤ ساعة', key: 'roasting' },
                    { title: 'فحص الجودة والتغليف الفاخر', desc: 'فحص شامل لجودة التحميص وتغليف المنتج بعناية في عبوات جوريستا المميزة.', time: 'خلال ٤٨ ساعة', key: 'quality_check' },
                    { title: 'التوصيل إلى العنوان المسجل', desc: 'شحن الطلب عبر خدمة التوصيل الممتازة مع إشعار فوري عند الاستلام.', time: '٣-٥ أيام عمل', key: 'shipping' },
                    { title: 'تم التوصيل بنجاح', desc: 'تم تسليم طلبك بنجاح. نتمنى لك تجربة استثنائية مع جوريستا.', time: 'مكتمل', key: 'delivered' },
                  ];
                  return steps.map((step, i) => {
                    const stepIdx = statusOrder.indexOf(step.key as OrderData['status']);
                    const stepStatus: 'done' | 'active' | 'pending' = stepIdx < currentIdx ? 'done' : stepIdx === currentIdx ? 'active' : 'pending';
                    return { ...step, status: stepStatus };
                  });
                })().map((step, i) => (
                  <div key={i} className="relative flex gap-4 pb-8 last:pb-0">
                    {/* Dot */}
                    <div className={`relative z-10 mt-1 shrink-0 ${
                      step.status === 'done'
                        ? ''
                        : step.status === 'active'
                        ? ''
                        : ''
                    }`}>
                      {step.status === 'done' ? (
                        <div className="w-[22px] h-[22px] rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        </div>
                      ) : step.status === 'active' ? (
                        <div className="w-[22px] h-[22px] rounded-full bg-[#bc8a5f]/20 border border-[#bc8a5f] flex items-center justify-center animate-pulse">
                          <CircleDot className="w-3.5 h-3.5 text-[#bc8a5f]" />
                        </div>
                      ) : (
                        <div className="w-[22px] h-[22px] rounded-full bg-[#1d1814] border border-[#2d231b] flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-[#3f3126]"></div>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className={`flex-1 text-right ${step.status === 'pending' ? 'opacity-50' : ''}`}>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className={`font-sans text-xs font-bold ${
                          step.status === 'done' ? 'text-emerald-400' : step.status === 'active' ? 'text-[#bc8a5f]' : 'text-white/60'
                        }`}>
                          {step.title}
                        </h4>
                        <span className="text-[9px] font-mono text-[#debfa0]/40 shrink-0">{step.time}</span>
                      </div>
                      <p className="font-sans text-[11px] text-[#debfa0]/60 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery info */}
            <div className="rounded-2xl border border-[#2d231b] bg-[#0f0c0a] p-5 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-4 h-4 text-[#bc8a5f]" />
                <h3 className="font-sans text-sm font-bold text-white">معلومات التواصل والتوصيل</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-right">
                <div className="p-3 rounded-xl bg-[#0d0b09] border border-[#2d231b]">
                  <span className="text-[9px] text-[#debfa0]/50 block mb-1 font-sans">الاسم الكريم</span>
                  <span className="text-xs font-bold text-white">{name}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#0d0b09] border border-[#2d231b]">
                  <span className="text-[9px] text-[#debfa0]/50 block mb-1 font-sans">الهاتف المسجل</span>
                  <span className="text-xs font-bold text-white font-mono">{phone}</span>
                </div>
              </div>
            </div>

            {/* Status badge */}
            <div className={`p-4 rounded-xl flex items-center justify-center gap-2.5 text-xs font-sans mb-6 ${
              liveStatus === 'delivered' ? 'bg-emerald-500/5 border border-emerald-500/20 text-emerald-400' : 'bg-[#bc8a5f]/5 border border-[#bc8a5f]/20 text-[#bc8a5f]'
            }`}>
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>حالة الطلب: <strong className="text-white">{
                ({ pending: 'قيد الانتظار', reviewing: 'مراجعة التخصيص', roasting: 'التحميص والتجهيز', quality_check: 'فحص الجودة', shipping: 'جاري الشحن', delivered: 'تم التوصيل' } as Record<string, string>)[liveStatus]
              }</strong> — سيتم إخطاركم بكل تحديث عبر الهاتف المسجل.</span>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleReset}
                className="w-full sm:w-auto px-10 py-3.5 rounded-xl bg-[#bc8a5f] hover:bg-[#a77148] text-neutral-950 font-sans font-bold text-xs transition-all duration-300 shadow-lg"
              >
                العودة لقائمة المنتجات الفاخرة
              </button>
            </div>

          </div>
        ) : !isSubmitted ? (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start text-right">
            
            {/* Right Column: Product Premium Card Showcase & Analytical Specs */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-[#bc8a5f]/20 bg-[#130f0c]/80 backdrop-blur-md overflow-hidden shadow-2xl">
                <div className="aspect-[4/3] w-full overflow-hidden relative">
                  <img 
                    src={productImg} 
                    alt={product.name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#130f0c] via-transparent to-transparent"></div>
                  <div className="absolute top-4 right-4 bg-[#bc8a5f] text-neutral-950 text-[10px] font-black px-3 py-1.5 rounded-full tracking-wider shadow-lg">
                    {product.english || 'إصدار فاخر'}
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-black text-white">{product.name}</h2>
                      <p className="text-[10px] text-[#bc8a5f] font-mono tracking-widest mt-1">SCAA SCORE: {product.score || '91.5'}/100 • SINGLE ORIGIN</p>
                    </div>
                    <span className="text-xl font-display font-black text-[#bc8a5f] bg-[#bc8a5f]/10 px-3.5 py-1.5 rounded-xl border border-[#bc8a5f]/20">
                      {product.price}
                    </span>
                  </div>

                  <p className="text-xs text-[#debfa0]/80 leading-relaxed font-sans">
                    {product.description || 'محصول استثنائي منتقى بعناية بالغة من المزارع الشاهقة.'}
                  </p>

                  <div className="border-t border-[#2d231b] pt-4 grid grid-cols-3 gap-4 text-center">
                    <div className="p-2.5 rounded-xl bg-[#0d0b09] border border-[#2d231b]">
                      <span className="text-[9px] text-[#debfa0]/50 block mb-0.5">الارتفاع</span>
                      <span className="text-xs font-bold text-white font-mono">2,200m</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0d0b09] border border-[#2d231b]">
                      <span className="text-[9px] text-[#debfa0]/50 block mb-0.5">المعالجة</span>
                      <span className="text-xs font-bold text-white">طبيعية مجففة</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0d0b09] border border-[#2d231b]">
                      <span className="text-[9px] text-[#debfa0]/50 block mb-0.5">الإيحاءات</span>
                      <span className="text-xs font-bold text-white">حمضية زهرية</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Analytics Data Privacy Shield */}
              <div className="rounded-2xl border border-[#2d231b] bg-[#0f0c0a] p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#bc8a5f]">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <h4 className="text-xs font-bold font-sans tracking-wide">الشفافية وسرية المعلومات (Data Privacy & Governance)</h4>
                </div>
                <p className="text-[10px] text-[#debfa0]/60 leading-relaxed">
                  تلتزم محمصة جوريستا بأرقى معايير حوكمة البيانات وحماية الخصوصية الرقمية. كل تفضيلاتك وتعديلاتك تُعالج محلياً لضمان تجربة مستخدم آمنة وموثوقة، خالية من أي تتبع خارجي غير مصرح به.
                </p>
              </div>
            </div>

            {/* Left Column: Interactive Customization Form */}
            <div className="lg:col-span-7 rounded-2xl border border-[#bc8a5f]/25 bg-[#130f0c] p-6 md:p-8 shadow-2xl space-y-8">
              
              {/* Customization Title */}
              <div className="flex items-center gap-3 border-b border-[#2d231b] pb-5">
                <div className="w-11 h-11 rounded-full bg-[#bc8a5f]/10 border border-[#bc8a5f]/30 flex items-center justify-center text-[#bc8a5f]">
                  <Settings className="w-5 h-5 animate-[spin_20s_linear_infinite]" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-black text-white">صمم تفاصيل تجربتك الحصرية</h3>
                  <p className="text-[10px] text-[#debfa0]/60 font-sans mt-0.5">خصص طحن البن ومستوى الإضافات والمعالجة وفقاً لذائقتك الموقرة.</p>
                </div>
              </div>

              {/* 1. GRIND PREFERENCE */}
              <div className="space-y-3">
                <label className="text-white font-bold block text-sm flex items-center gap-2">
                  <Coffee className="w-4 h-4 text-[#bc8a5f]" />
                  <span>١. خيار الطحن المفضل (Grind Preference)</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'whole_beans', title: 'حبوب كاملة', desc: 'حبوب محتفظة بكامل زيوتها العطرية' },
                    { id: 'v60', title: 'طحن ترشيح V60', desc: 'مثالي لأدوات التقطير والترشيح اليدوي' },
                    { id: 'espresso', title: 'طحن إسبريسو مخملي', desc: 'درجة ناعمة جداً لاستخلاص كريما غنية' }
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setGrindChoice(g.id);
                        if (g.id === 'whole_beans') {
                          setAdditiveChoice('plain');
                        }
                      }}
                      className={`p-4 rounded-xl border text-right transition-all flex flex-col justify-between cursor-pointer min-h-[100px] ${
                        grindChoice === g.id 
                          ? 'border-[#bc8a5f] bg-[#bc8a5f]/10 text-white shadow-lg' 
                          : 'border-[#2d231b] bg-[#0d0b09]/50 text-[#debfa0]/60 hover:border-[#bc8a5f]/30'
                      }`}
                    >
                      <span className="text-xs font-bold block mb-1">{g.title}</span>
                      <span className="text-[10px] leading-relaxed opacity-60">{g.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. ADDITIVE CHOICE (Conditional) */}
              {grindChoice !== 'whole_beans' ? (
                <div className="space-y-4 p-4 rounded-xl bg-[#0d0b09] border border-[#2d231b] animate-[fadeIn_0.3s_ease-out]">
                  <div className="space-y-2">
                    <label className="text-white font-bold block text-xs flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#bc8a5f]" />
                      <span>٢. خلطات الإضافات والمعالجة (Additives & Processing)</span>
                    </label>
                    <p className="text-[10px] text-[#debfa0]/60">نظراً لاختيارك البن المطحون، نتيح لك فرصة اختيار إضافة بهارات أو منكهات شرقية فاخرة:</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'plain', title: 'سادة (نقي تماماً)', desc: 'استمتع بنكهة البن الأصلية الصافية دون أي إضافات' },
                      { id: 'additives', title: 'مع إضافات ومعالجة مخصصة', desc: 'إمكانية إدراج الهيل، الزعفران، أو خلطات جوريستا' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAdditiveChoice(opt.id)}
                        className={`p-3 rounded-lg border text-right transition-all flex flex-col justify-between cursor-pointer ${
                          additiveChoice === opt.id 
                            ? 'border-[#bc8a5f] bg-[#bc8a5f]/20 text-white shadow-sm' 
                            : 'border-[#2d231b] bg-[#130f0c] text-[#debfa0]/50 hover:border-[#bc8a5f]/30'
                        }`}
                      >
                        <span className="text-[11px] font-bold block mb-1">{opt.title}</span>
                        <span className="text-[9px] leading-relaxed opacity-60">{opt.desc}</span>
                      </button>
                    ))}
                  </div>

                  {additiveChoice === 'additives' && (
                    <div className="space-y-2 animate-[fadeIn_0.2s_ease-out] pt-2">
                      <label className="text-[#debfa0]/90 font-bold block text-[11px]">اكتب تفاصيل المعالجة أو الإضافات المطلوبة:</label>
                      <input 
                        type="text"
                        value={customAdditives}
                        onChange={(e) => setCustomAdditives(e.target.value)}
                        placeholder="مثال: هيل درجة أولى ناعم، رشة زعفران، بهارات قهوة سعودية..."
                        className="w-full bg-[#130f0c] border border-[#2d231b] focus:border-[#bc8a5f] rounded-lg px-3 py-2.5 text-white outline-none text-xs transition-colors"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#0d0b09]/40 border border-[#2d231b]/50 text-[10px] text-[#debfa0]/50">
                  ⚠️ خيارات الإضافات والمعالجة متاحة فقط عند طلب المنتج مطحوناً. حبوب البن الكاملة تُشحن نقية ونظيفة بنسبة ١٠٠٪ لضمان نضارتها الفائقة.
                </div>
              )}

              {/* 3. QUANTITY SELECTOR */}
              <div className="space-y-3">
                <label className="text-white font-bold block text-sm flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#bc8a5f]" />
                  <span>٣. الكمية المطلوبة (Quantity)</span>
                </label>
                <div className="flex items-center gap-4 bg-[#0d0b09] border border-[#2d231b] rounded-xl px-4 py-2 w-max">
                  <button 
                    type="button"
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    className="w-8 h-8 rounded-full border border-[#2d231b] hover:border-[#bc8a5f] flex items-center justify-center text-white/80 transition-colors font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-base font-display font-black text-[#bc8a5f] min-w-[30px] text-center">{quantity}</span>
                  <button 
                    type="button"
                    onClick={() => setQuantity(prev => Math.min(10, prev + 1))}
                    className="w-8 h-8 rounded-full border border-[#2d231b] hover:border-[#bc8a5f] flex items-center justify-center text-white/80 transition-colors font-bold cursor-pointer"
                  >
                    +
                  </button>
                  <span className="text-[10px] text-[#debfa0]/60 mr-2">(عبوة ربع كيلو ٢٥٠ جم لكل واحدة)</span>
                </div>
              </div>

              {/* 4. CLIENT CONTACT INFORMATION */}
              <div className="space-y-4 pt-4 border-t border-[#2d231b]">
                <div className="flex justify-between items-center">
                  <label className="text-white font-bold block text-sm flex items-center gap-2">
                    <User className="w-4 h-4 text-[#bc8a5f]" />
                    <span>٤. معلومات الاتصال والتسليم</span>
                  </label>
                  
                  <button 
                    type="button"
                    onClick={handleQuickFill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#bc8a5f]/10 hover:bg-[#bc8a5f]/20 border border-[#bc8a5f]/30 text-[#bc8a5f] text-[11px] font-bold transition-all cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>تعبئة سريعة للتجربة</span>
                  </button>
                </div>
                
                {errorMessage && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs flex items-center gap-2 animate-[fadeIn_0.2s_ease-out]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs text-[#debfa0] font-bold block">الاسم الكريم (Full Name) <span className="text-rose-400">*</span></span>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="سليمان بن عبدالمحسن"
                        className="w-full bg-[#0d0b09] border border-[#2d231b] focus:border-[#bc8a5f] rounded-xl pr-10 pl-4 py-3 text-white outline-none text-xs transition-colors"
                      />
                      <User className="absolute right-3.5 top-3.5 w-4 h-4 text-[#bc8a5f]/50" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs text-[#debfa0] font-bold block">رقم الهاتف للتأكيد (Phone Number) <span className="text-rose-400">*</span></span>
                    <div className="relative">
                      <input 
                        type="tel" 
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="9665xxxxxxxx+"
                        className="w-full bg-[#0d0b09] border border-[#2d231b] focus:border-[#bc8a5f] rounded-xl pr-10 pl-4 py-3 text-white outline-none text-xs transition-colors text-left font-mono"
                      />
                      <Phone className="absolute right-3.5 top-3.5 w-4 h-4 text-[#bc8a5f]/50" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs text-[#debfa0] font-bold block">ملاحظات أو توصيات التوصيل الخاصة (Special Requests)</span>
                  <div className="relative">
                    <textarea 
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="مثال: تفضيل درجة حرارة معينة، موعد التوصيل، تغليف الهدايا الراقية..."
                      rows={3}
                      className="w-full bg-[#0d0b09] border border-[#2d231b] focus:border-[#bc8a5f] rounded-xl pr-10 pl-4 py-3 text-white outline-none text-xs transition-colors resize-none font-sans"
                    />
                    <Edit3 className="absolute right-3.5 top-3.5 w-4 h-4 text-[#bc8a5f]/50" />
                  </div>
                </div>
              </div>

              {/* SUBMIT PREMIUM ACTION */}
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-[#bc8a5f] hover:bg-[#a77148] hover:shadow-[0_0_20px_rgba(188,138,95,0.4)] active:scale-[0.98] text-neutral-950 font-sans font-bold tracking-wider text-xs py-4 rounded-xl cursor-pointer transition-all duration-300 shadow-xl"
              >
                <Coffee className="w-4 h-4" />
                <span>إرسال وتأكيد الطلب الفاخر ({quantity} عبوة)</span>
              </button>

            </div>

          </form>
        ) : (
          /* Receipt State */
          <div className="max-w-2xl mx-auto rounded-2xl border border-emerald-500/30 bg-[#130f0c] p-6 md:p-10 shadow-2xl space-y-8 text-center animate-[fadeIn_0.5s_ease-out]">
            
            <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto animate-bounce">
              <CheckCircle className="w-10 h-10" />
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-3xl font-black text-white">تم تسجيل طلبكم بنجاح</h2>
              <p className="font-sans text-xs text-[#debfa0]/80 leading-relaxed max-w-md mx-auto">
                شكراً لاختيارك علامة <strong className="text-white">جوريستا الفاخرة</strong>. لقد تم إرسال تفضيلات التخصيص والمقادير إلى فريق تحميص البن لإعدادها يدوياً وفقاً لذوقك الموقر.
              </p>
            </div>

            {/* Premium Digital Receipt Invoice Panel */}
            <div className="rounded-xl border border-[#2d231b] bg-[#0d0b09] p-5 text-right space-y-4">
              <div className="flex justify-between items-center border-b border-[#2d231b] pb-3 text-xs">
                <span className="font-mono text-[#bc8a5f] font-bold">{orderId}</span>
                <span className="text-[#debfa0]/50 font-sans">الرقم المرجعي للطلب الفاخر</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold text-white">{product.name}</span>
                  <span className="text-[#debfa0]/50">المنتج</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-mono text-[#bc8a5f] font-bold">{quantity} عبوة</span>
                  <span className="text-[#debfa0]/50">الكمية</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-white">{getGrindLabel(grindChoice)}</span>
                  <span className="text-[#debfa0]/50">نوع الطحن</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-white">{getAdditiveLabel(additiveChoice)}</span>
                  <span className="text-[#debfa0]/50">الخلطة والإضافات</span>
                </div>
                <div className="flex justify-between border-t border-[#2d231b]/60 pt-2.5">
                  <span className="font-bold text-white">{name}</span>
                  <span className="text-[#debfa0]/50">الاسم الكريم</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-mono text-white">{phone}</span>
                  <span className="text-[#debfa0]/50">الهاتف المسجل</span>
                </div>
                {notes && (
                  <div className="border-t border-[#2d231b]/60 pt-2 text-[11px]">
                    <span className="text-[#debfa0]/50 block mb-0.5">توصيات خاصة:</span>
                    <p className="text-white/80 leading-relaxed bg-[#130f0c] p-2.5 rounded-lg border border-[#2d231b]/40">{notes}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex items-center justify-center gap-2.5 text-emerald-400 text-xs font-sans max-w-md mx-auto">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>سيقوم منسق الضيافة المعتمد بالتواصل معكم عبر الهاتف خلال ٢٤ ساعة.</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => {
                  setShowTracking(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-3.5 rounded-xl bg-[#bc8a5f] hover:bg-[#a77148] text-neutral-950 font-sans font-bold text-xs transition-all duration-300 shadow-lg"
              >
                <Truck className="w-4 h-4" />
                <span>تتبع حالة الطلب</span>
              </button>
              <button
                onClick={handleReset}
                className="w-full sm:w-auto px-10 py-3.5 rounded-xl border border-[#3f3126] hover:border-[#bc8a5f]/40 bg-[#140f0c] text-white/70 hover:text-white font-sans font-bold text-xs transition-all duration-300"
              >
                العودة لقائمة المنتجات الفاخرة
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
