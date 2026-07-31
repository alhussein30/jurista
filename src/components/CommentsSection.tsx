import { useState, useEffect, useRef } from 'react';
import { Star, Send, ImagePlus, X, User } from 'lucide-react';
import { submitComment, getAllComments, CommentData } from '../lib/firebase';

export default function CommentsSection() {
  const [comments, setComments] = useState<(CommentData & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      const data = await getAllComments();
      setComments(data);
    } catch {
      setComments([]);
    }
    setLoading(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024) {
      alert('حجم الصورة يجب أن يكون أقل من 500 كيلوبايت');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !commentText.trim()) return;
    setSubmitting(true);
    try {
      await submitComment({
        name: name.trim(),
        comment: commentText.trim(),
        photoUrl: photoPreview || undefined,
        rating,
      });
      setName('');
      setCommentText('');
      setRating(5);
      setPhotoPreview(null);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
      await fetchComments();
    } catch {
      // silent
    }
    setSubmitting(false);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric', month: 'short', day: 'numeric',
    }).format(date);
  };

  return (
    <section id="comments" className="py-24 md:py-32 px-6 bg-[#0f1e30] relative">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="font-sans text-xs tracking-[0.22em] text-[#C5A059] uppercase block mb-3 font-bold">
            • شاركنا تجربتك •
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-black text-white leading-tight">
            آراء عملائنا
          </h2>
          <div className="w-12 h-px bg-[#C5A059] mx-auto my-5"></div>
        </div>

        {/* Comment Form */}
        <div className="max-w-2xl mx-auto mb-16">
          <form onSubmit={handleSubmit} className="rounded-[4px] bg-[#1A2E44] border border-[#253d5a] p-6 md:p-8 space-y-5 text-right">

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-xs text-[#d4c49a] font-bold block">@ الاسم</label>
              <div className="relative">
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C5A059] text-sm font-bold">@</span>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="اكتب اسمك هنا"
                  className="w-full bg-[#0f1e30] border border-[#253d5a] focus:border-[#C5A059] rounded-[4px] pr-8 pl-4 py-3 text-white outline-none text-xs transition-colors"
                  required
                />
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1.5">
              <label className="text-xs text-[#d4c49a] font-bold block">تعليقك</label>
              <textarea
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder="شاركنا رأيك في تجربتك مع قهوة جوريستا..."
                rows={4}
                className="w-full bg-[#0f1e30] border border-[#253d5a] focus:border-[#C5A059] rounded-[4px] px-4 py-3 text-white outline-none text-xs transition-colors resize-none"
                required
              />
            </div>

            {/* Rating */}
            <div className="space-y-1.5">
              <label className="text-xs text-[#d4c49a] font-bold block">التقييم</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(i => (
                  <button
                    key={i}
                    type="button"
                    onMouseEnter={() => setHoverRating(i)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(i)}
                    className="cursor-pointer p-0.5"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        i <= (hoverRating || rating)
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-[#253d5a]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Photo Upload */}
            <div className="space-y-1.5">
              <label className="text-xs text-[#d4c49a] font-bold block">صورة (اختياري)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              {photoPreview ? (
                <div className="relative inline-block">
                  <img src={photoPreview} alt="preview" className="w-20 h-20 rounded-[4px] object-cover border border-[#C5A059]/30" />
                  <button
                    type="button"
                    onClick={() => { setPhotoPreview(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] border border-dashed border-[#253d5a] hover:border-[#C5A059]/40 text-[#d4c49a]/60 hover:text-[#C5A059] text-xs font-bold transition-all cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>أضف صورة</span>
                </button>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !name.trim() || !commentText.trim()}
              className="w-full flex items-center justify-center gap-2 bg-[#C5A059] hover:bg-[#F5F1E6] text-[#1A2E44] font-sans font-bold text-xs py-3.5 rounded-[4px] cursor-pointer transition-all duration-300 border border-[#C5A059] hover:border-[#C5A059]/60 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span>جاري الإرسال...</span>
              ) : submitted ? (
                <span>تم إرسال تعليقك بنجاح!</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>أرسل تعليقك</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Comments Grid */}
        {loading ? (
          <div className="text-center py-10">
            <p className="text-xs text-[#d4c49a]/60">جاري تحميل التعليقات...</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-sm text-[#d4c49a]/40">لا توجد تعليقات بعد — كن أول من يشاركنا رأيه!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-right">
            {comments.map(c => (
              <div
                key={c.id}
                className="p-6 rounded-[4px] bg-[#1A2E44] border border-[#253d5a] hover:border-[#C5A059]/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Stars */}
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < c.rating
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-[#253d5a]'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Comment text */}
                  <p className="font-sans text-xs md:text-sm text-[#d4c49a]/80 leading-relaxed font-light">
                    "{c.comment}"
                  </p>

                  {/* Photo */}
                  {c.photoUrl && (
                    <img
                      src={c.photoUrl}
                      alt="صورة"
                      className="w-full max-h-48 object-cover rounded-[4px] border border-[#253d5a]"
                    />
                  )}
                </div>

                <div className="pt-4 border-t border-[#253d5a] mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center">
                      <User className="w-4 h-4 text-[#C5A059]" />
                    </div>
                    <div>
                      <h4 className="font-sans font-bold text-white text-sm">@{c.name}</h4>
                      <p className="font-sans text-[9px] text-[#d4c49a]/50 mt-0.5">{formatDate(c.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
