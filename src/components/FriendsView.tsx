import React, { useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  MapPin,
  RefreshCw,
  Share2,
  Sparkles,
  Star,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CloudProfile,
  FriendOrbPost,
  FriendshipRecord,
} from '../types/memory';
import { EMOTION_MAP } from '../data/emotions';
import { formatLongDateTr } from '../utils/dates';
import { MemoryOrbVisual } from './MemoryOrbVisual';

interface FriendsViewProps {
  cloudConfigured: boolean;
  cloudProfile: CloudProfile | null;
  friendships: FriendshipRecord[];
  posts: FriendOrbPost[];
  loadingFeed: boolean;
  onRefresh: () => void;
  onOpenCloudAuth: () => void;
  onSendFriendRequest: (codeOrUser: string) => Promise<{ ok: boolean; message: string }>;
  onRespondRequest: (friendshipId: string, accept: boolean) => Promise<void>;
  onToggleReaction: (postId: string, emoji: string, currentlyReacted: boolean) => Promise<void>;
}

export const FriendsView: React.FC<FriendsViewProps> = ({
  cloudConfigured,
  cloudProfile,
  friendships,
  posts,
  loadingFeed,
  onRefresh,
  onOpenCloudAuth,
  onSendFriendRequest,
  onRespondRequest,
  onToggleReaction,
}) => {
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [friendInput, setFriendInput] = useState('');
  const [reqFeedback, setReqFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [sendingReq, setSendingReq] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [filterAuthorId, setFilterAuthorId] = useState<string | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null);

  const isLive = cloudConfigured && Boolean(cloudProfile);
  const incomingRequests = friendships.filter((f) => f.direction === 'incoming');
  const acceptedFriends = friendships.filter((f) => f.direction === 'accepted');

  // Unique authors for the glowing top orb story strip
  const storyAuthors = useMemo(() => {
    const map = new Map<string, FriendOrbPost>();
    for (const p of posts) {
      if (!map.has(p.author.id)) {
        map.set(p.author.id, p);
      }
    }
    return Array.from(map.values());
  }, [posts]);

  const visiblePosts = filterAuthorId
    ? posts.filter((p) => p.author.id === filterAuthorId)
    : posts;

  const handleCopyCode = async () => {
    if (!cloudProfile?.friend_code) return;
    try {
      await navigator.clipboard.writeText(cloudProfile.friend_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const handleShareInvite = async () => {
    if (!cloudProfile?.friend_code) return;
    const shareText = `Anı Küreleri (Luma) uygulamasına katıl, birbirimizin günlük kürelerini ve fotoğraflarını görelim! Arkadaş kodum: ${cloudProfile.friend_code}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Anı Küreleri · Luma',
          text: shareText,
          url: window.location.origin,
        });
        return;
      } catch {
        // cancelled
      }
    }
    handleCopyCode();
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendInput.trim() || sendingReq) return;
    setSendingReq(true);
    setReqFeedback(null);
    try {
      const res = await onSendFriendRequest(friendInput);
      setReqFeedback({ ok: res.ok, msg: res.message });
      if (res.ok) setFriendInput('');
    } finally {
      setSendingReq(false);
    }
  };

  return (
    <div className="relative flex flex-col h-full overflow-hidden">
      {/* Subtle atmospheric glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[360px] h-[240px] rounded-full blur-[100px] bg-rose-500/20" />

      {/* Top Header */}
      <header className="relative z-10 px-5 pt-4 pb-2 flex items-center justify-between">
        <div>
          <h1 className="font-serif-display text-[30px] leading-none text-white">
            Arkadaşlar
          </h1>
          <p className="text-[11px] text-white/45 mt-1">
            {isLive
              ? `${acceptedFriends.length} arkadaş bağlı · Canlı akış`
              : 'Önizleme modu · Bulut bağlantısı hazır'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isLive && (
            <button
              type="button"
              onClick={onRefresh}
              className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition"
              title="Akışı yenile"
              aria-label="Yenile"
            >
              <RefreshCw className={`w-4 h-4 ${loadingFeed ? 'animate-spin' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (!isLive) onOpenCloudAuth();
              else setShowAddPanel((s) => !s);
            }}
            className="relative w-9 h-9 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-white hover:bg-white/15 transition"
            title="Arkadaş Ekle"
            aria-label="Arkadaş Ekle"
          >
            <UserPlus className="w-4 h-4" />
            {incomingRequests.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                {incomingRequests.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCloudAuth}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
              isLive
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                : 'bg-violet-500/20 border-violet-400/35 text-violet-200'
            }`}
            title={isLive ? 'Bulut Hesabın' : 'Bulut & Giriş'}
            aria-label="Bulut Hesabı"
          >
            <Cloud className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pb-6 space-y-4">
        {/* Cloud Setup Banner when not signed in */}
        {!isLive && (
          <div className="rounded-3xl bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-amber-500/15 border border-white/15 p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                  <Sparkles className="w-3.5 h-3.5" />
                  Arkadaşlarınla Canlı Fotoğraf & Küre Paylaş
                </div>
                <p className="text-[12px] leading-relaxed text-white/75">
                  Aşağıda önizleme arkadaşları görüyorsun. Ücretsiz Supabase projeni bağlayıp giriş yaptığında gerçek arkadaşlarınla anlık fotoğraf ve anı küresi paylaşabilirsin.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCloudAuth}
              className="w-full py-2.5 rounded-2xl bg-white text-[#090910] text-xs font-semibold hover:bg-white/90 active:scale-[0.98] transition"
            >
              {cloudConfigured
                ? 'Giriş Yap veya Hesap Oluştur'
                : 'Bulut Bağlantısını Kur (2 Dakika)'}
            </button>
          </div>
        )}

        {/* Signed-in Friend Code Card */}
        {isLive && cloudProfile && (
          <div className="rounded-2xl bg-white/[0.05] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10.5px] text-white/45 block">
                Arkadaş Davet Kodun
              </span>
              <span className="text-sm font-bold tracking-wider text-white">
                {cloudProfile.friend_code}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/18 text-[11px] font-medium text-white inline-flex items-center gap-1 transition"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Kopyala
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleShareInvite}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white transition"
                title="Davet linkini paylaş"
                aria-label="Paylaş"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Add Friend & Requests Drawer */}
        {isLive && (showAddPanel || incomingRequests.length > 0) && (
          <div className="rounded-3xl bg-white/[0.05] border border-white/12 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-violet-300" />
                Arkadaş Ekle & İstekler
              </span>
              {showAddPanel && (
                <button
                  type="button"
                  onClick={() => setShowAddPanel(false)}
                  className="text-white/45 hover:text-white"
                  aria-label="Paneli kapat"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <form onSubmit={handleAddFriend} className="flex gap-2">
              <input
                type="text"
                value={friendInput}
                onChange={(e) => setFriendInput(e.target.value)}
                placeholder="Arkadaş kodu (LUMA-...) veya @kullanıcı"
                className="flex-1 rounded-2xl bg-black/40 border border-white/10 px-3.5 py-2 text-xs text-white placeholder:text-white/35 outline-none focus:border-white/30"
              />
              <button
                type="submit"
                disabled={sendingReq || !friendInput.trim()}
                className="px-4 py-2 rounded-2xl bg-white text-[#090910] text-xs font-semibold disabled:opacity-40"
              >
                Ekle
              </button>
            </form>

            {reqFeedback && (
              <p
                className={`text-[11.5px] ${
                  reqFeedback.ok ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {reqFeedback.msg}
              </p>
            )}

            {/* Incoming Requests */}
            {incomingRequests.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-white/50 font-medium">
                  Gelen İstekler ({incomingRequests.length})
                </p>
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.05] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {req.friend.display_name}
                      </p>
                      <p className="text-[10.5px] text-white/45">
                        {req.friend.friend_code}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRespondRequest(req.id, true)}
                        className="px-3 py-1 rounded-full bg-emerald-400 text-[#061209] text-[11px] font-semibold"
                      >
                        Kabul Et
                      </button>
                      <button
                        type="button"
                        onClick={() => onRespondRequest(req.id, false)}
                        className="px-2.5 py-1 rounded-full bg-white/10 text-white/70 text-[11px]"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Accepted Friends Pills */}
            {acceptedFriends.length > 0 && showAddPanel && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {acceptedFriends.map((f) => (
                  <span
                    key={f.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/10 text-[11px] text-white/80"
                  >
                    <UserCheck className="w-3 h-3 text-emerald-300" />
                    {f.friend.display_name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Glowing Friends Orb Story Strip */}
        {storyAuthors.length > 0 && (
          <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                Son Küreler
              </span>
              {filterAuthorId && (
                <button
                  type="button"
                  onClick={() => setFilterAuthorId(null)}
                  className="text-[11px] text-violet-300 hover:text-violet-200"
                >
                  Tümünü Göster
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              {storyAuthors.map((post) => {
                const selected = filterAuthorId === post.author.id;
                return (
                  <button
                    key={post.author.id}
                    type="button"
                    onClick={() =>
                      setFilterAuthorId(selected ? null : post.author.id)
                    }
                    className={`flex flex-col items-center gap-1.5 shrink-0 transition ${
                      selected ? 'scale-105' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div
                      className={`p-1 rounded-full transition ${
                        selected
                          ? 'ring-2 ring-white bg-white/10'
                          : 'ring-1 ring-white/15 bg-white/[0.04]'
                      }`}
                    >
                      <MemoryOrbVisual
                        emotions={post.emotions}
                        size={48}
                        fastMode
                      />
                    </div>
                    <span className="text-[11px] font-medium text-white/80 max-w-[62px] truncate">
                      {post.isMine ? 'Sen' : post.author.display_name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Friends Photo & Orb Feed */}
        {visiblePosts.length === 0 ? (
          <div className="rounded-3xl bg-white/[0.04] border border-white/[0.08] py-12 px-6 text-center space-y-2">
            <p className="font-serif-display text-2xl text-white/85">
              Henüz paylaşılan küre yok
            </p>
            <p className="text-xs text-white/50 leading-relaxed">
              Arkadaşlarını davet kodunla ekle ve bir küreni boyarken <strong>“Arkadaşlarla Paylaş”</strong> seçeneğini açık bırak!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visiblePosts.map((post) => (
              <article
                key={post.id}
                className="rounded-[28px] bg-[#0d0c16]/95 border border-white/[0.1] overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
              >
                {/* Card Header */}
                <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500/70 via-rose-400/70 to-amber-300/70 p-[1.5px] shrink-0">
                      <div className="w-full h-full rounded-full overflow-hidden bg-[#151324] flex items-center justify-center text-xs font-bold text-white">
                        {post.author.avatar_url ? (
                          <img
                            src={post.author.avatar_url}
                            alt={post.author.display_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          post.author.display_name.slice(0, 1).toUpperCase()
                        )}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {post.author.display_name}
                        </h3>
                        {post.isDemo && (
                          <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[9.5px] text-white/55">
                            Örnek
                          </span>
                        )}
                        {post.isMine && (
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-[9.5px] text-emerald-200">
                            Sen
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-white/45 flex items-center gap-1 truncate">
                        <span>{formatLongDateTr(post.date)}</span>
                        {post.location && (
                          <>
                            <span>·</span>
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{post.location}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Friend's Glowing Orb */}
                  <div className="shrink-0">
                    <MemoryOrbVisual
                      emotions={post.emotions}
                      size={44}
                      fastMode
                      isCoreMemory={post.isCoreMemory}
                    />
                  </div>
                </div>

                {post.isCoreMemory && (
                  <div className="px-4 pb-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-[10.5px] font-semibold text-amber-200">
                      <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                      {post.coreTitle || 'Altın Çekirdek Anı'}
                    </span>
                  </div>
                )}

                {/* Photos Grid / Carousel */}
                {post.photoUrls.length > 0 && (
                  <div className="px-3 pb-3">
                    {post.photoUrls.length === 1 ? (
                      <button
                        type="button"
                        onClick={() => setZoomPhoto(post.photoUrls[0])}
                        className="w-full aspect-[16/11] rounded-2xl overflow-hidden border border-white/10 block"
                      >
                        <img
                          src={post.photoUrls[0]}
                          alt={`${post.author.display_name} fotoğrafı`}
                          className="w-full h-full object-cover hover:scale-[1.02] transition duration-300"
                        />
                      </button>
                    ) : (
                      <div className="flex gap-2 overflow-x-auto no-scrollbar snap-x">
                        {post.photoUrls.map((url, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setZoomPhoto(url)}
                            className="w-[78%] shrink-0 snap-center aspect-[16/11] rounded-2xl overflow-hidden border border-white/10"
                          >
                            <img
                              src={url}
                              alt={`${post.author.display_name} fotoğraf ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Emotion Pills + Note */}
                <div className="px-4 pb-3 space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {post.emotions.map((ew) => {
                      const emo = EMOTION_MAP[ew.id];
                      if (!emo) return null;
                      return (
                        <span
                          key={ew.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] border border-white/10 text-white/85"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: emo.color,
                              boxShadow: `0 0 6px ${emo.color}`,
                            }}
                          />
                          {emo.label} %{ew.percent}
                        </span>
                      );
                    })}
                  </div>

                  {post.note && (
                    <p className="text-[13.5px] leading-relaxed text-white/80">
                      {post.note}
                    </p>
                  )}
                </div>

                {/* Glowing Reaction Bar */}
                <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {post.reactions.map((r) => (
                    <button
                      key={r.emoji}
                      type="button"
                      onClick={() =>
                        onToggleReaction(post.id, r.emoji, r.reactedByMe)
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border transition active:scale-90 ${
                        r.reactedByMe
                          ? 'bg-violet-500/25 border-violet-300/45 text-white'
                          : 'bg-white/[0.04] border-white/[0.08] text-white/65 hover:bg-white/[0.09]'
                      }`}
                    >
                      <span>{r.emoji}</span>
                      {r.count > 0 && (
                        <span className="text-[11px] font-semibold">
                          {r.count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Photo Lightbox */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setZoomPhoto(null)}
        >
          <img
            src={zoomPhoto}
            alt="Arkadaş fotoğrafı"
            className="max-w-full max-h-[86dvh] rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
