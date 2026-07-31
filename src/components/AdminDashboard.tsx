import React, { useState, useEffect } from 'react';
import { getAllOrders, getArchivedOrders, updateOrderStatus, archiveOrder, restoreOrder, OrderData, getAllComments, deleteComment, CommentData } from '../lib/firebase';
import { Package, Clock, CheckCircle, Search, RefreshCw, ArrowRight, Coffee, Shield, Eye, Lock, LogOut, Copy, Check, Archive, RotateCcw, MessageSquare, Trash2, Star, User } from 'lucide-react';

const ADMIN_USER = 'jurista';
const ADMIN_PASS = 'jurista2026';

const STATUS_CONFIG = {
  pending: { label: 'قيد الانتظار', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  reviewing: { label: 'مراجعة التخصيص', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
  roasting: { label: 'التحميص والتجهيز', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
  quality_check: { label: 'فحص الجودة', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
  shipping: { label: 'جاري الشحن', color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/30' },
  delivered: { label: 'تم التوصيل', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
} as const;

const STATUS_ORDER: OrderData['status'][] = ['pending', 'reviewing', 'roasting', 'quality_check', 'shipping', 'delivered'];

function formatWhatsAppNumber(phone: string) {
  return phone.replace(/[^0-9]/g, '');
}

interface AdminDashboardProps {
  onBack: () => void;
}

export default function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('jurista_admin') === 'true');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [orders, setOrders] = useState<(OrderData & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [archivingId, setArchivingId] = useState<string | null>(null);
  const [confirmArchiveId, setConfirmArchiveId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'archive' | 'comments'>('orders');
  const [archivedOrders, setArchivedOrders] = useState<(OrderData & { id: string })[]>([]);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [comments, setComments] = useState<(CommentData & { id: string })[]>([]);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [confirmDeleteCommentId, setConfirmDeleteCommentId] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === ADMIN_USER && password === ADMIN_PASS) {
      sessionStorage.setItem('jurista_admin', 'true');
      setAuthed(true);
      setLoginError('');
    } else {
      setLoginError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('jurista_admin');
    setAuthed(false);
    onBack();
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const [active, archived, cmts] = await Promise.all([getAllOrders(), getArchivedOrders(), getAllComments()]);
      setOrders(active);
      setArchivedOrders(archived);
      setComments(cmts);
    } catch {
      setOrders([]);
      setArchivedOrders([]);
      setComments([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (authed) fetchOrders();
  }, [authed]);

  const handleStatusChange = async (docId: string, newStatus: OrderData['status']) => {
    setUpdatingId(docId);
    try {
      await updateOrderStatus(docId, newStatus);
      setOrders(prev => prev.map(o => o.id === docId ? { ...o, status: newStatus } : o));
    } catch {
      // silent fail
    }
    setUpdatingId(null);
  };

  const handleArchive = async (docId: string) => {
    setArchivingId(docId);
    try {
      await archiveOrder(docId);
      const order = orders.find(o => o.id === docId);
      setOrders(prev => prev.filter(o => o.id !== docId));
      if (order) setArchivedOrders(prev => [{ ...order, archived: true }, ...prev]);
      setExpandedOrder(null);
    } catch {
      // silent fail
    }
    setArchivingId(null);
    setConfirmArchiveId(null);
  };

  const handleRestore = async (docId: string) => {
    setRestoringId(docId);
    try {
      await restoreOrder(docId);
      const order = archivedOrders.find(o => o.id === docId);
      setArchivedOrders(prev => prev.filter(o => o.id !== docId));
      if (order) setOrders(prev => [{ ...order, archived: false }, ...prev]);
      setExpandedOrder(null);
    } catch {
      // silent fail
    }
    setRestoringId(null);
  };

  const handleDeleteComment = async (docId: string) => {
    setDeletingCommentId(docId);
    try {
      await deleteComment(docId);
      setComments(prev => prev.filter(c => c.id !== docId));
    } catch {
      // silent
    }
    setDeletingCommentId(null);
    setConfirmDeleteCommentId(null);
  };

  const filtered = orders.filter(o => {
    const matchesSearch = !searchQuery ||
      o.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.includes(searchQuery) ||
      o.phone.includes(searchQuery) ||
      o.product.includes(searchQuery);
    const matchesFilter = filterStatus === 'all' || o.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    inProgress: orders.filter(o => ['reviewing', 'roasting', 'quality_check'].includes(o.status)).length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '—';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(date);
  };

  // ─── LOGIN SCREEN ─────────────────────────────────────────
  if (!authed) {
    return (
      <div className="w-full min-h-screen bg-[#0f1e30] text-[#F5F1E6] font-sans flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="rounded-2xl border border-[#C5A059]/20 bg-[#1A2E44] p-8 shadow-2xl text-center">
            <div className="w-16 h-16 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059] mx-auto mb-6">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="font-display text-xl font-black text-white mb-1">لوحة الإدارة</h2>
            <p className="text-[10px] text-[#d4c49a]/50 font-sans mb-8">Jurista Admin • تسجيل الدخول</p>

            <form onSubmit={handleLogin} className="space-y-4 text-right">
              {loginError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs text-center">
                  {loginError}
                </div>
              )}
              <div className="space-y-1.5">
                <span className="text-xs text-[#d4c49a] font-bold block">اسم المستخدم</span>
                <input
                  type="text"
                  value={username}
                  onChange={e => { setUsername(e.target.value); setLoginError(''); }}
                  className="w-full bg-[#0f1e30] border border-[#253d5a] focus:border-[#C5A059] rounded-xl px-4 py-3 text-white outline-none text-xs transition-colors"
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs text-[#d4c49a] font-bold block">كلمة المرور</span>
                <input
                  type="password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setLoginError(''); }}
                  className="w-full bg-[#0f1e30] border border-[#253d5a] focus:border-[#C5A059] rounded-xl px-4 py-3 text-white outline-none text-xs transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-[#C5A059] hover:bg-[#a88a3a] text-[#1A2E44] font-sans font-bold text-xs py-3.5 rounded-xl cursor-pointer transition-all duration-300 shadow-lg mt-6"
              >
                <Lock className="w-4 h-4" />
                <span>تسجيل الدخول</span>
              </button>
            </form>

            <button
              onClick={onBack}
              className="mt-6 text-[10px] text-[#d4c49a]/40 hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              العودة للرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── DASHBOARD ─────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-[#0f1e30] text-[#F5F1E6] font-sans pb-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#253d5a] hover:border-[#C5A059]/40 hover:text-[#C5A059] bg-[#1A2E44] text-white/70 transition-all duration-300 text-xs font-bold cursor-pointer group"
            >
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              <span>الرئيسية</span>
            </button>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-black text-white flex items-center gap-3">
                <Shield className="w-7 h-7 text-[#C5A059]" />
                لوحة إدارة الطلبات
              </h1>
              <p className="text-[10px] text-[#d4c49a]/50 font-sans mt-1">Jurista Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059] text-xs font-bold hover:bg-[#C5A059]/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>تحديث</span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold hover:bg-rose-500/20 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
          {[
            { label: 'إجمالي الطلبات', value: stats.total, icon: Package, color: 'text-[#C5A059]', bgColor: 'bg-[#C5A059]/10', borderColor: 'border-[#C5A059]/20' },
            { label: 'قيد الانتظار', value: stats.pending, icon: Clock, color: 'text-amber-400', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/20' },
            { label: 'قيد التجهيز', value: stats.inProgress, icon: Coffee, color: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/20' },
            { label: 'تم التوصيل', value: stats.delivered, icon: CheckCircle, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/20' },
          ].map((stat, i) => (
            <div key={i} className={`rounded-xl border ${stat.borderColor} ${stat.bgColor} p-4 text-right`}>
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <span className="text-[9px] text-[#d4c49a]/50 font-sans">{stat.label}</span>
              </div>
              <span className={`text-2xl font-display font-black ${stat.color}`}>{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#C5A059] text-[#1A2E44]'
                : 'bg-[#1A2E44] border border-[#253d5a] text-[#d4c49a]/60 hover:border-[#C5A059]/30'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>الطلبات النشطة</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
              activeTab === 'orders' ? 'bg-neutral-950/20 text-[#1A2E44]' : 'bg-[#C5A059]/10 text-[#C5A059]'
            }`}>{orders.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('archive')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'archive'
                ? 'bg-[#C5A059] text-[#1A2E44]'
                : 'bg-[#1A2E44] border border-[#253d5a] text-[#d4c49a]/60 hover:border-[#C5A059]/30'
            }`}
          >
            <Archive className="w-4 h-4" />
            <span>الأرشيف</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
              activeTab === 'archive' ? 'bg-neutral-950/20 text-[#1A2E44]' : 'bg-[#C5A059]/10 text-[#C5A059]'
            }`}>{archivedOrders.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'comments'
                ? 'bg-[#C5A059] text-[#1A2E44]'
                : 'bg-[#1A2E44] border border-[#253d5a] text-[#d4c49a]/60 hover:border-[#C5A059]/30'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>التعليقات</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
              activeTab === 'comments' ? 'bg-neutral-950/20 text-[#1A2E44]' : 'bg-[#C5A059]/10 text-[#C5A059]'
            }`}>{comments.length}</span>
          </button>
        </div>

        {activeTab === 'comments' ? (
          /* ─── COMMENTS VIEW ─────────────────────────────────────── */
          loading ? (
            <div className="text-center py-20">
              <RefreshCw className="w-8 h-8 text-[#C5A059] animate-spin mx-auto mb-4" />
              <p className="text-xs text-[#d4c49a]/60">جاري تحميل التعليقات...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-20 rounded-2xl border border-[#253d5a] bg-[#1A2E44]">
              <MessageSquare className="w-12 h-12 text-[#C5A059]/30 mx-auto mb-4" />
              <p className="text-sm text-[#d4c49a]/60">لا توجد تعليقات بعد</p>
            </div>
          ) : (
            <div className="space-y-3">
              {comments.map(c => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#253d5a] bg-[#1A2E44] p-4 md:p-5"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    {/* Photo */}
                    {c.photoUrl ? (
                      <img src={c.photoUrl} alt="صورة" className="w-16 h-16 rounded-lg object-cover border border-[#253d5a] shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-[#0f1e30] border border-[#253d5a] flex items-center justify-center shrink-0">
                        <User className="w-6 h-6 text-[#C5A059]/30" />
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 min-w-0 text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-[#C5A059]">@{c.name}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${i < c.rating ? 'text-amber-500 fill-amber-500' : 'text-[#253d5a]'}`}
                            />
                          ))}
                        </div>
                        <span className="text-[9px] font-mono text-[#d4c49a]/40">{formatDate(c.createdAt)}</span>
                      </div>
                      <p className="text-xs text-[#d4c49a]/80 leading-relaxed">{c.comment}</p>
                    </div>

                    {/* Delete */}
                    <div className="shrink-0">
                      {confirmDeleteCommentId === c.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDeleteComment(c.id)}
                            disabled={deletingCommentId === c.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-400 text-[10px] font-bold hover:bg-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
                          >
                            {deletingCommentId === c.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Trash2 className="w-3 h-3" />
                            )}
                            <span>حذف</span>
                          </button>
                          <button
                            onClick={() => setConfirmDeleteCommentId(null)}
                            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-[#253d5a] text-[#d4c49a]/60 text-[10px] font-bold hover:border-[#C5A059]/30 transition-all cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteCommentId(c.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 text-rose-400/70 text-[10px] font-bold hover:bg-rose-500/10 hover:border-rose-500/40 hover:text-rose-400 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>حذف</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'archive' ? (
          /* ─── ARCHIVE VIEW ─────────────────────────────────────── */
          loading ? (
            <div className="text-center py-20">
              <RefreshCw className="w-8 h-8 text-[#C5A059] animate-spin mx-auto mb-4" />
              <p className="text-xs text-[#d4c49a]/60">جاري تحميل الأرشيف...</p>
            </div>
          ) : archivedOrders.length === 0 ? (
            <div className="text-center py-20 rounded-2xl border border-[#253d5a] bg-[#1A2E44]">
              <Archive className="w-12 h-12 text-[#C5A059]/30 mx-auto mb-4" />
              <p className="text-sm text-[#d4c49a]/60">لا توجد طلبات مؤرشفة</p>
            </div>
          ) : (
            <div className="space-y-3">
              {archivedOrders.map(order => {
                const statusConf = STATUS_CONFIG[order.status];
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#253d5a] bg-[#1A2E44] p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 opacity-70"
                  >
                    <div className="flex-1 min-w-0 text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-[#C5A059] font-bold">{order.orderId}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${statusConf.bg} ${statusConf.border} border ${statusConf.color}`}>
                          {statusConf.label}
                        </span>
                        <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-[#253d5a] border border-[#253d5a] text-[#d4c49a]/50">
                          مؤرشف
                        </span>
                      </div>
                      <p className="text-[11px] text-[#d4c49a]/60">{order.customerName} • {order.phone}</p>
                    </div>
                    <div className="text-right sm:text-center shrink-0">
                      <p className="text-xs font-bold text-white truncate max-w-[200px]">{order.product}</p>
                      <p className="text-[10px] text-[#d4c49a]/50">{order.quantity} عبوة • {order.price}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] font-mono text-[#d4c49a]/40">{formatDate(order.createdAt)}</p>
                    </div>
                    <button
                      onClick={() => handleRestore(order.id)}
                      disabled={restoringId === order.id}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {restoringId === order.id ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="w-3.5 h-3.5" />
                      )}
                      <span>استعادة</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )
        ) : (
        <>
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-3 w-4 h-4 text-[#C5A059]/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="بحث برقم الطلب، اسم العميل، أو الهاتف..."
              className="w-full bg-[#1A2E44] border border-[#253d5a] focus:border-[#C5A059] rounded-xl pr-10 pl-4 py-3 text-white outline-none text-xs transition-colors"
            />
          </div>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-[#1A2E44] border border-[#253d5a] focus:border-[#C5A059] rounded-xl px-4 py-3 text-white outline-none text-xs cursor-pointer min-w-[160px]"
          >
            <option value="all">جميع الحالات</option>
            {STATUS_ORDER.map(s => (
              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
            ))}
          </select>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="text-center py-20">
            <RefreshCw className="w-8 h-8 text-[#C5A059] animate-spin mx-auto mb-4" />
            <p className="text-xs text-[#d4c49a]/60">جاري تحميل الطلبات...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-[#253d5a] bg-[#1A2E44]">
            <Package className="w-12 h-12 text-[#C5A059]/30 mx-auto mb-4" />
            <p className="text-sm text-[#d4c49a]/60">{orders.length === 0 ? 'لا توجد طلبات بعد' : 'لا توجد نتائج مطابقة'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(order => {
              const statusConf = STATUS_CONFIG[order.status];
              const isExpanded = expandedOrder === order.id;
              const waNum = formatWhatsAppNumber(order.phone);

              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-[#253d5a] bg-[#1A2E44] overflow-hidden transition-all hover:border-[#C5A059]/20"
                >
                  {/* Order Row */}
                  <div
                    className="p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 cursor-pointer"
                    onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                  >
                    {/* Order ID & Status */}
                    <div className="flex-1 min-w-0 text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-[#C5A059] font-bold">{order.orderId}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${statusConf.bg} ${statusConf.border} border ${statusConf.color}`}>
                          {statusConf.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#d4c49a]/60 truncate flex items-center gap-1.5">
                        <span>{order.customerName} • {order.phone}</span>
                        <a
                          href={`https://wa.me/${waNum}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#25D366]/20 hover:bg-[#25D366]/40 transition-colors shrink-0"
                          title="تواصل عبر واتساب"
                        >
                          <svg viewBox="0 0 24 24" className="w-3 h-3 fill-[#25D366]">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.611.611l4.458-1.495A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.37 0-4.567-.7-6.42-1.9l-.147-.094-2.89.968.968-2.89-.094-.147A9.953 9.953 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z" />
                          </svg>
                        </a>
                      </p>
                    </div>

                    {/* Product & Qty */}
                    <div className="text-right sm:text-center shrink-0">
                      <p className="text-xs font-bold text-white truncate max-w-[200px]">{order.product}</p>
                      <p className="text-[10px] text-[#d4c49a]/50">{order.quantity} عبوة • {order.price}</p>
                    </div>

                    {/* Date */}
                    <div className="text-right shrink-0">
                      <p className="text-[10px] font-mono text-[#d4c49a]/40">{formatDate(order.createdAt)}</p>
                    </div>

                    {/* Expand icon */}
                    <Eye className={`w-4 h-4 text-[#C5A059]/40 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div className="border-t border-[#253d5a] p-4 md:p-5 bg-[#152538] animate-[fadeIn_0.2s_ease-out]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-right mb-5">
                        {[
                          { label: 'المنتج', value: order.product },
                          { label: 'المنتج (EN)', value: order.productEnglish },
                          { label: 'السعر', value: order.price },
                          { label: 'الكمية', value: `${order.quantity} عبوة` },
                          { label: 'نوع الطحن', value: order.grind },
                          { label: 'الإضافات', value: order.additives },
                          { label: 'اسم العميل', value: order.customerName },
                          { label: 'ملاحظات', value: order.notes },
                        ].map((field, i) => (
                          <div key={i} className="p-3 rounded-lg bg-[#0f1e30] border border-[#253d5a]">
                            <span className="text-[9px] text-[#d4c49a]/50 block mb-1">{field.label}</span>
                            <span className="text-xs font-bold text-white">{field.value}</span>
                          </div>
                        ))}
                        {/* Phone with WhatsApp */}
                        <div className="p-3 rounded-lg bg-[#0f1e30] border border-[#253d5a]">
                          <span className="text-[9px] text-[#d4c49a]/50 block mb-1">رقم الهاتف</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{order.phone}</span>
                            <a
                              href={`https://wa.me/${waNum}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] text-[9px] font-bold hover:bg-[#25D366]/20 transition-all"
                            >
                              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#25D366]">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.611.611l4.458-1.495A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.37 0-4.567-.7-6.42-1.9l-.147-.094-2.89.968.968-2.89-.094-.147A9.953 9.953 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z" />
                              </svg>
                              <span>واتساب</span>
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Copy Tracking Link */}
                      <div className="border-t border-[#253d5a] pt-4 mb-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const url = `${window.location.origin}${window.location.pathname}#track/${order.orderId}`;
                            navigator.clipboard.writeText(url).then(() => {
                              setCopiedId(order.id);
                              setTimeout(() => setCopiedId(null), 2000);
                            }).catch(() => {
                              const ta = document.createElement('textarea');
                              ta.value = url;
                              ta.style.position = 'fixed';
                              ta.style.opacity = '0';
                              document.body.appendChild(ta);
                              ta.select();
                              document.execCommand('copy');
                              document.body.removeChild(ta);
                              setCopiedId(order.id);
                              setTimeout(() => setCopiedId(null), 2000);
                            });
                          }}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                            copiedId === order.id
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                              : 'border-[#253d5a] bg-[#0f1e30] text-[#C5A059] hover:border-[#C5A059]/30'
                          }`}
                        >
                          {copiedId === order.id ? (
                            <><Check className="w-3.5 h-3.5" /><span>تم النسخ!</span></>
                          ) : (
                            <><Copy className="w-3.5 h-3.5" /><span>نسخ رابط التتبع</span></>
                          )}
                        </button>
                      </div>

                      {/* Status Update */}
                      <div className="border-t border-[#253d5a] pt-4">
                        <span className="text-[10px] text-[#d4c49a]/50 block mb-3">تحديث حالة الطلب:</span>
                        <div className="flex flex-wrap gap-2">
                          {STATUS_ORDER.map(s => {
                            const conf = STATUS_CONFIG[s];
                            const isActive = order.status === s;
                            return (
                              <button
                                key={s}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!isActive) handleStatusChange(order.id, s);
                                }}
                                disabled={isActive || updatingId === order.id}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer disabled:cursor-default ${
                                  isActive
                                    ? `${conf.bg} ${conf.border} ${conf.color}`
                                    : 'border-[#253d5a] text-[#d4c49a]/40 hover:border-[#C5A059]/30 hover:text-[#d4c49a]/70'
                                } ${updatingId === order.id ? 'opacity-50' : ''}`}
                              >
                                {conf.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Archive Order */}
                      <div className="border-t border-[#253d5a] pt-4 mt-4">
                        {confirmArchiveId === order.id ? (
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-amber-400 font-bold">هل تريد أرشفة هذا الطلب؟</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleArchive(order.id);
                              }}
                              disabled={archivingId === order.id}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold hover:bg-amber-500/30 transition-all cursor-pointer disabled:opacity-50"
                            >
                              {archivingId === order.id ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Archive className="w-3.5 h-3.5" />
                              )}
                              <span>نعم، أرشف</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmArchiveId(null);
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#253d5a] text-[#d4c49a]/60 text-xs font-bold hover:border-[#C5A059]/30 transition-all cursor-pointer"
                            >
                              <span>إلغاء</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmArchiveId(order.id);
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/20 bg-amber-500/5 text-amber-400/70 text-xs font-bold hover:bg-amber-500/10 hover:border-amber-500/40 hover:text-amber-400 transition-all cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>أرشفة الطلب</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        </>
        )}

      </div>
    </div>
  );
}

