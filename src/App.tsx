import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Grid3X3, Sparkles, User, Users } from 'lucide-react';
import {
  AppTab,
  ChatMessage,
  CloudProfile,
  EmotionWeight,
  FriendOrbPost,
  FriendshipRecord,
  MemoryOrb,
  UserSettings,
} from './types/memory';
import {
  clearDemoOrbs,
  DEFAULT_SETTINGS,
  deleteOrb,
  initializeDataIfNeeded,
  loadAllOrbs,
  saveOrb,
  saveOrbsBulk,
  saveSettings,
} from './services/storage';
import { generateDemo2026Orbs } from './data/demoData';
import { getDemoFriendPosts } from './data/demoFriends';
import { getSupabaseClient, isSupabaseConfigured } from './services/supabase';
import {
  deleteOrbFromCloud,
  fetchFriendsFeed,
  fetchFriendships,
  fetchOwnCloudOrbs,
  getCurrentCloudProfile,
  respondFriendRequest,
  sendFriendRequest,
  syncOrbToCloud,
  toggleOrbReaction,
  updateCloudProfile,
} from './services/social';
import { getTodayKey } from './utils/dates';
import { HomeView } from './components/HomeView';
import { YearGridView } from './components/YearGridView';
import { FriendsView } from './components/FriendsView';
import { JournalCalendarView } from './components/JournalCalendarView';
import { ProfileView } from './components/ProfileView';
import { OrbCreatorModal } from './components/OrbCreatorModal';
import { MemoryDetailSheet } from './components/MemoryDetailSheet';
import { BreathingModal } from './components/BreathingModal';
import { SettingsModal } from './components/SettingsModal';
import { CloudAuthModal } from './components/CloudAuthModal';

export function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey());
  const [orbs, setOrbs] = useState<Record<string, MemoryOrb>>({});
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  // Cloud & Social State
  const [cloudProfile, setCloudProfile] = useState<CloudProfile | null>(null);
  const [friendships, setFriendships] = useState<FriendshipRecord[]>([]);
  const [friendPosts, setFriendPosts] = useState<FriendOrbPost[]>(() =>
    getDemoFriendPosts()
  );
  const [loadingFeed, setLoadingFeed] = useState(false);

  const [creatorState, setCreatorState] = useState<{
    date: string;
    prefill?: { emotions?: EmotionWeight[]; note?: string; chat?: ChatMessage[]; isCoreMemory?: boolean };
  } | null>(null);
  const [detailOrb, setDetailOrb] = useState<MemoryOrb | null>(null);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cloudAuthOpen, setCloudAuthOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const cloudConfigured = isSupabaseConfigured();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const refreshSocialData = useCallback(async (profileOverride?: CloudProfile | null) => {
    const activeProfile = profileOverride !== undefined ? profileOverride : cloudProfile;
    if (!isSupabaseConfigured() || !activeProfile) {
      setFriendships([]);
      setFriendPosts((prev) => (prev.some((p) => p.isDemo) ? prev : getDemoFriendPosts()));
      return;
    }
    setLoadingFeed(true);
    try {
      const [fs, feed] = await Promise.all([
        fetchFriendships(),
        fetchFriendsFeed(),
      ]);
      setFriendships(fs);
      setFriendPosts(feed);
    } finally {
      setLoadingFeed(false);
    }
  }, [cloudProfile]);

  const hydrateCloudSession = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const profile = await getCurrentCloudProfile();
    setCloudProfile(profile);
    if (profile) {
      // Pull user's own cloud orbs so second devices stay in sync
      const cloudOwn = await fetchOwnCloudOrbs();
      if (cloudOwn.length > 0) {
        await saveOrbsBulk(cloudOwn);
        const merged = await loadAllOrbs();
        setOrbs(merged);
      }
      await refreshSocialData(profile);
    }
  }, [refreshSocialData]);

  useEffect(() => {
    initializeDataIfNeeded()
      .then(async ({ orbs: loadedOrbs, settings: loadedSettings }) => {
        setOrbs(loadedOrbs);
        setSettings(loadedSettings);
        await hydrateCloudSession();
      })
      .finally(() => setLoading(false));
  }, [hydrateCloudSession]);

  // Realtime subscription when connected to Supabase
  useEffect(() => {
    if (!cloudProfile) return;
    const sb = getSupabaseClient();
    if (!sb) return;

    const channel = sb
      .channel('luma-friends-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'memory_orbs' },
        () => {
          refreshSocialData(cloudProfile);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orb_reactions' },
        () => {
          refreshSocialData(cloudProfile);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'friendships' },
        () => {
          refreshSocialData(cloudProfile);
        }
      )
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [cloudProfile, refreshSocialData]);

  const handleSaveOrb = async (orb: MemoryOrb) => {
    await saveOrb(orb);
    setOrbs((prev) => ({ ...prev, [orb.date]: orb }));
    setCreatorState(null);
    setSelectedDate(orb.date);
    showToast(
      orb.visibility === 'friends' && cloudProfile
        ? 'Anı küren arkadaşlarınla paylaşıldı ✨'
        : 'Anı küren kaydedildi ✨'
    );

    if (cloudProfile) {
      const uploadedPhotos = await syncOrbToCloud(orb);
      if (uploadedPhotos.join('|') !== orb.photos.join('|')) {
        const syncedOrb: MemoryOrb = { ...orb, photos: uploadedPhotos };
        await saveOrb(syncedOrb);
        setOrbs((prev) => ({ ...prev, [orb.date]: syncedOrb }));
      }
      await refreshSocialData(cloudProfile);
    }
  };

  const handleDeleteOrb = async (date: string) => {
    await deleteOrb(date);
    setOrbs((prev) => {
      const next = { ...prev };
      delete next[date];
      return next;
    });
    setDetailOrb(null);
    showToast('Anı küresi silindi.');
    if (cloudProfile) {
      await deleteOrbFromCloud(date);
      await refreshSocialData(cloudProfile);
    }
  };

  const handleUpdateChatForDate = async (date: string, chat: ChatMessage[]) => {
    const existing = orbs[date];
    if (!existing) return;
    const updated: MemoryOrb = { ...existing, chat, updatedAt: Date.now() };
    await saveOrb(updated);
    setOrbs((prev) => ({ ...prev, [date]: updated }));
  };

  const handleUpdateSettings = (next: UserSettings) => {
    setSettings(next);
    saveSettings(next);
    if (cloudProfile && (next.name !== settings.name || next.avatarUrl !== settings.avatarUrl)) {
      updateCloudProfile(next.name, next.avatarUrl).then((updated) => {
        if (updated) setCloudProfile(updated);
      });
    }
  };

  const handleClearDemo = async () => {
    await clearDemoOrbs();
    const fresh = await loadAllOrbs();
    setOrbs(fresh);
  };

  const handleRestoreDemo = async () => {
    const demo = generateDemo2026Orbs();
    await saveOrbsBulk(demo);
    const fresh = await loadAllOrbs();
    setOrbs(fresh);
  };

  const handleImportOrbs = async (imported: MemoryOrb[]) => {
    await saveOrbsBulk(imported);
    const fresh = await loadAllOrbs();
    setOrbs(fresh);
  };

  const handleToggleReaction = async (
    postId: string,
    emoji: string,
    currentlyReacted: boolean
  ) => {
    // Optimistic update (also works interactively for demo preview!)
    setFriendPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          reactions: post.reactions.map((r) => {
            if (r.emoji !== emoji) return r;
            return {
              ...r,
              reactedByMe: !currentlyReacted,
              count: Math.max(0, r.count + (currentlyReacted ? -1 : 1)),
            };
          }),
        };
      })
    );

    if (cloudProfile && !postId.startsWith('demo-')) {
      await toggleOrbReaction(postId, emoji, currentlyReacted);
    }
  };

  const handleSendFriendRequest = async (codeOrUser: string) => {
    const res = await sendFriendRequest(codeOrUser);
    if (res.ok) await refreshSocialData(cloudProfile);
    return res;
  };

  const handleRespondRequest = async (friendshipId: string, accept: boolean) => {
    await respondFriendRequest(friendshipId, accept);
    await refreshSocialData(cloudProfile);
    showToast(accept ? 'Arkadaşlık isteği kabul edildi!' : 'İstek kaldırıldı.');
  };

  const incomingCount = friendships.filter((f) => f.direction === 'incoming').length;

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'today', label: 'Bugün', icon: Sparkles },
    { id: 'year', label: 'Yıl', icon: Grid3X3 },
    { id: 'friends', label: 'Arkadaş', icon: Users, badge: incomingCount },
    { id: 'journal', label: 'Günlük', icon: BookOpen },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-[#040408] flex items-center justify-center sm:py-4 sm:px-4">
      {/* Subtle outer desktop cosmic ambiance */}
      <div className="pointer-events-none fixed inset-0 hidden sm:block overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-[480px] h-[480px] rounded-full bg-violet-700/15 blur-[140px]" />
        <div className="absolute -bottom-32 right-1/4 w-[480px] h-[480px] rounded-full bg-rose-600/10 blur-[140px]" />
      </div>

      {/* Main Mobile-First App Container */}
      <main className="relative z-10 w-full max-w-[440px] h-[100dvh] sm:h-[92dvh] sm:max-h-[880px] sm:rounded-[38px] bg-[#07070c] sm:border sm:border-white/[0.11] sm:shadow-[0_32px_90px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-violet-500 via-rose-400 to-amber-300 animate-pulse blur-[1px]" />
            <span className="font-serif-display text-2xl text-white/80">
              Anı Küreleri yükleniyor...
            </span>
          </div>
        ) : (
          <>
            {/* Active Screen */}
            <div className="flex-1 min-h-0 overflow-hidden">
              {activeTab === 'today' && (
                <HomeView
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  orbs={orbs}
                  settings={settings}
                  onOpenCreator={(date, prefill) =>
                    setCreatorState({ date, prefill })
                  }
                  onOpenDetail={setDetailOrb}
                  onOpenBreathing={() => setBreathingOpen(true)}
                  onOpenSettings={() => setSettingsOpen(true)}
                  onUpdateChatForDate={handleUpdateChatForDate}
                />
              )}

              {activeTab === 'year' && (
                <YearGridView
                  orbs={orbs}
                  onSelectOrb={setDetailOrb}
                  onPaintEmptyDate={(date) => setCreatorState({ date })}
                  onAddCoreMemory={() =>
                    setCreatorState({
                      date: selectedDate,
                      prefill: { isCoreMemory: true },
                    })
                  }
                />
              )}

              {activeTab === 'friends' && (
                <FriendsView
                  cloudConfigured={cloudConfigured}
                  cloudProfile={cloudProfile}
                  friendships={friendships}
                  posts={friendPosts}
                  loadingFeed={loadingFeed}
                  onRefresh={() => refreshSocialData(cloudProfile)}
                  onOpenCloudAuth={() => setCloudAuthOpen(true)}
                  onSendFriendRequest={handleSendFriendRequest}
                  onRespondRequest={handleRespondRequest}
                  onToggleReaction={handleToggleReaction}
                />
              )}

              {activeTab === 'journal' && (
                <JournalCalendarView
                  orbs={orbs}
                  onSelectOrb={setDetailOrb}
                  onPaintEmptyDate={(date) => setCreatorState({ date })}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  orbs={orbs}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onSelectOrb={setDetailOrb}
                />
              )}
            </div>

            {/* Floating Glass Bottom Navigation Dock */}
            <nav className="relative z-20 px-3 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#07070c] via-[#07070c]/95 to-transparent">
              <div className="grid grid-cols-5 p-1 rounded-[26px] bg-white/[0.07] border border-white/[0.11] backdrop-blur-2xl shadow-lg">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`relative flex flex-col items-center justify-center py-2 rounded-[20px] gap-0.5 transition ${
                        active
                          ? 'bg-white text-[#080810] shadow-md'
                          : 'text-white/55 hover:text-white/90'
                      }`}
                    >
                      <Icon className="w-[17px] h-[17px]" />
                      <span className="text-[10px] font-semibold">
                        {item.label}
                      </span>
                      {item.badge && item.badge > 0 ? (
                        <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </nav>
          </>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-white text-[#090910] text-xs font-semibold shadow-xl animate-sheet-up whitespace-nowrap">
            {toast}
          </div>
        )}
      </main>

      {/* Modals & Sheets */}
      {creatorState && (
        <OrbCreatorModal
          date={creatorState.date}
          existingOrb={orbs[creatorState.date]}
          defaultLocation={settings.defaultLocation}
          prefill={creatorState.prefill}
          onClose={() => setCreatorState(null)}
          onSave={handleSaveOrb}
        />
      )}

      {detailOrb && (
        <MemoryDetailSheet
          orb={detailOrb}
          onClose={() => setDetailOrb(null)}
          onEdit={(orb) => {
            setDetailOrb(null);
            setCreatorState({ date: orb.date });
          }}
          onDelete={handleDeleteOrb}
        />
      )}

      {breathingOpen && (
        <BreathingModal onClose={() => setBreathingOpen(false)} />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          orbs={orbs}
          onSaveSettings={handleUpdateSettings}
          onClearDemo={handleClearDemo}
          onRestoreDemo={handleRestoreDemo}
          onImportOrbs={handleImportOrbs}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {cloudAuthOpen && (
        <CloudAuthModal
          settings={settings}
          cloudProfile={cloudProfile}
          onUpdateSettings={handleUpdateSettings}
          onAuthSuccess={async (profile) => {
            setCloudProfile(profile);
            handleUpdateSettings({ ...settings, name: profile.display_name });
            const cloudOwn = await fetchOwnCloudOrbs();
            if (cloudOwn.length > 0) {
              await saveOrbsBulk(cloudOwn);
              setOrbs(await loadAllOrbs());
            }
            await refreshSocialData(profile);
            showToast(`Hoş geldin, ${profile.display_name}!`);
          }}
          onSignedOut={() => {
            setCloudProfile(null);
            setFriendships([]);
            setFriendPosts(getDemoFriendPosts());
          }}
          onClose={() => setCloudAuthOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
