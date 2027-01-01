import {
  CloudProfile,
  FriendOrbPost,
  FriendshipRecord,
  MemoryOrb,
  OrbReactionItem,
} from '../types/memory';
import { getSupabaseClient } from './supabase';

export const REACTION_EMOJIS = ['❤️', '✨', '🫂', '🔥', '🥹'] as const;

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-posta veya şifre hatalı.';
  }
  if (lower.includes('user already registered')) {
    return 'Bu e-posta adresiyle zaten bir hesap var.';
  }
  if (lower.includes('password should be at least')) {
    return 'Şifre en az 6 karakter olmalıdır.';
  }
  if (lower.includes('email not confirmed')) {
    return 'E-posta adresini doğrulaman gerekiyor (gelen kutunu kontrol et).';
  }
  return message;
}

export async function getCurrentCloudProfile(): Promise<CloudProfile | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return null;

  const { data: profile } = await sb
    .from('profiles')
    .select('id, username, display_name, avatar_url, friend_code')
    .eq('id', user.id)
    .maybeSingle();

  if (profile) return profile as CloudProfile;

  // Fallback if trigger hasn't populated profile yet
  const fallbackName =
    (user.user_metadata?.display_name as string | undefined) ||
    user.email?.split('@')[0] ||
    'Kullanıcı';
  const code = `LUMA-${user.id.slice(0, 5).toUpperCase()}`;
  const username = `${fallbackName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'luma'}_${user.id.slice(0, 4)}`;
  const { data: inserted } = await sb
    .from('profiles')
    .upsert({
      id: user.id,
      username,
      display_name: fallbackName,
      friend_code: code,
    })
    .select('id, username, display_name, avatar_url, friend_code')
    .single();

  return (inserted as CloudProfile) ?? null;
}

export async function signUpCloud(
  email: string,
  password: string,
  displayName: string
): Promise<{ profile: CloudProfile | null; needsEmailConfirm: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) return { profile: null, needsEmailConfirm: false, error: 'Önce Supabase bağlantısını kurun.' };

  const { data, error } = await sb.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: displayName.trim() || 'Kullanıcı' },
    },
  });

  if (error) {
    return { profile: null, needsEmailConfirm: false, error: translateAuthError(error.message) };
  }

  if (!data.session) {
    return { profile: null, needsEmailConfirm: true };
  }

  const profile = await getCurrentCloudProfile();
  return { profile, needsEmailConfirm: false };
}

export async function signInCloud(
  email: string,
  password: string
): Promise<{ profile: CloudProfile | null; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) return { profile: null, error: 'Önce Supabase bağlantısını kurun.' };

  const { error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    return { profile: null, error: translateAuthError(error.message) };
  }

  const profile = await getCurrentCloudProfile();
  return { profile };
}

export async function signOutCloud(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function updateCloudProfile(
  displayName: string,
  avatarDataUrl?: string
): Promise<CloudProfile | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return null;

  let avatarUrl = avatarDataUrl;
  if (avatarDataUrl && avatarDataUrl.startsWith('data:image/')) {
    const blob = dataUrlToBlob(avatarDataUrl);
    const path = `${user.id}/avatar-${Date.now()}.jpg`;
    const { error: uploadErr } = await sb.storage
      .from('orb-photos')
      .upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
    if (!uploadErr) {
      const { data: pub } = sb.storage.from('orb-photos').getPublicUrl(path);
      avatarUrl = pub.publicUrl;
    }
  }

  const patch: Record<string, unknown> = { display_name: displayName };
  if (avatarUrl !== undefined) patch.avatar_url = avatarUrl;

  const { data } = await sb
    .from('profiles')
    .update(patch)
    .eq('id', user.id)
    .select('id, username, display_name, avatar_url, friend_code')
    .single();

  return (data as CloudProfile) ?? null;
}

export async function syncOrbToCloud(orb: MemoryOrb): Promise<string[]> {
  const sb = getSupabaseClient();
  if (!sb) return orb.photos;
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return orb.photos;

  const uploadedUrls: string[] = [];
  for (let i = 0; i < orb.photos.length; i++) {
    const src = orb.photos[i];
    if (src.startsWith('http://') || src.startsWith('https://')) {
      uploadedUrls.push(src);
      continue;
    }
    if (src.startsWith('data:image/')) {
      const blob = dataUrlToBlob(src);
      const path = `${user.id}/${orb.date}-${i}-${Date.now()}.jpg`;
      const { error: upErr } = await sb.storage
        .from('orb-photos')
        .upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
      if (!upErr) {
        const { data: pub } = sb.storage.from('orb-photos').getPublicUrl(path);
        uploadedUrls.push(pub.publicUrl);
      } else {
        uploadedUrls.push(src);
      }
    }
  }

  await sb.from('memory_orbs').upsert(
    {
      user_id: user.id,
      date: orb.date,
      emotions: orb.emotions,
      note: orb.note,
      location: orb.location ?? null,
      photo_urls: uploadedUrls.filter((u) => u.startsWith('http')),
      visibility: orb.visibility ?? 'private',
      is_core_memory: Boolean(orb.isCoreMemory),
      core_title: orb.coreTitle ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,date' }
  );

  return uploadedUrls;
}

export async function deleteOrbFromCloud(date: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return;
  await sb.from('memory_orbs').delete().eq('user_id', user.id).eq('date', date);
}

export async function fetchOwnCloudOrbs(): Promise<MemoryOrb[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return [];

  const { data } = await sb
    .from('memory_orbs')
    .select('date, emotions, note, location, photo_urls, visibility, is_core_memory, core_title, created_at, updated_at')
    .eq('user_id', user.id);

  if (!data) return [];
  return data.map((row) => ({
    date: row.date,
    emotions: Array.isArray(row.emotions) ? row.emotions : [],
    note: row.note ?? '',
    location: row.location ?? undefined,
    photos: Array.isArray(row.photo_urls) ? row.photo_urls : [],
    chat: [],
    visibility: row.visibility === 'friends' ? 'friends' : 'private',
    isCoreMemory: Boolean(row.is_core_memory),
    coreTitle: row.core_title ?? undefined,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
    isDemo: false,
  }));
}

export async function sendFriendRequest(
  codeOrUsername: string
): Promise<{ ok: boolean; message: string }> {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, message: 'Bulut bağlantısı yok.' };
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return { ok: false, message: 'Önce giriş yapmalısın.' };

  const clean = codeOrUsername.trim().replace(/^@/, '');
  if (!clean) return { ok: false, message: 'Arkadaş kodu veya kullanıcı adı yaz.' };

  const { data: target } = await sb
    .from('profiles')
    .select('id, display_name, friend_code')
    .or(`friend_code.ilike.${clean},username.ilike.${clean}`)
    .maybeSingle();

  if (!target) {
    return { ok: false, message: 'Bu kod veya kullanıcı adıyla kimse bulunamadı.' };
  }
  if (target.id === user.id) {
    return { ok: false, message: 'Kendini arkadaş olarak ekleyemezsin.' };
  }

  // Check existing relationship in either direction
  const { data: existing } = await sb
    .from('friendships')
    .select('id, status')
    .or(
      `and(requester_id.eq.${user.id},addressee_id.eq.${target.id}),and(requester_id.eq.${target.id},addressee_id.eq.${user.id})`
    )
    .maybeSingle();

  if (existing) {
    return {
      ok: false,
      message:
        existing.status === 'accepted'
          ? `${target.display_name} ile zaten arkadaşsınız.`
          : 'Bu kişiyle bekleyen bir arkadaşlık isteği zaten var.',
    };
  }

  const { error } = await sb.from('friendships').insert({
    requester_id: user.id,
    addressee_id: target.id,
    status: 'pending',
  });

  if (error) {
    return { ok: false, message: `İstek gönderilemedi: ${error.message}` };
  }

  return { ok: true, message: `${target.display_name} kişisine arkadaşlık isteği gönderildi!` };
}

export async function respondFriendRequest(
  friendshipId: string,
  accept: boolean
): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  if (accept) {
    await sb
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('id', friendshipId);
  } else {
    await sb.from('friendships').delete().eq('id', friendshipId);
  }
}

export async function fetchFriendships(): Promise<FriendshipRecord[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return [];

  const { data: rows } = await sb
    .from('friendships')
    .select('id, requester_id, addressee_id, status, created_at')
    .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
    .order('created_at', { ascending: false });

  if (!rows || rows.length === 0) return [];

  const otherIds = Array.from(
    new Set(rows.map((r) => (r.requester_id === user.id ? r.addressee_id : r.requester_id)))
  );

  const { data: profiles } = await sb
    .from('profiles')
    .select('id, username, display_name, avatar_url, friend_code')
    .in('id', otherIds);

  const pMap = new Map<string, CloudProfile>();
  for (const p of profiles ?? []) pMap.set(p.id, p as CloudProfile);

  return rows
    .map((r) => {
      const otherId = r.requester_id === user.id ? r.addressee_id : r.requester_id;
      const friend = pMap.get(otherId);
      if (!friend) return null;
      const direction: FriendshipRecord['direction'] =
        r.status === 'accepted'
          ? 'accepted'
          : r.addressee_id === user.id
          ? 'incoming'
          : 'outgoing';
      return {
        id: r.id,
        status: r.status as 'pending' | 'accepted',
        direction,
        friend,
        created_at: r.created_at,
      };
    })
    .filter((x): x is FriendshipRecord => Boolean(x));
}

export async function fetchFriendsFeed(): Promise<FriendOrbPost[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return [];

  // RLS automatically limits this to own orbs + accepted friends' 'friends'-visibility orbs
  const { data: orbs } = await sb
    .from('memory_orbs')
    .select('id, user_id, date, emotions, note, location, photo_urls, visibility, is_core_memory, core_title, created_at')
    .eq('visibility', 'friends')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(40);

  if (!orbs || orbs.length === 0) return [];

  const userIds = Array.from(new Set(orbs.map((o) => o.user_id)));
  const orbIds = orbs.map((o) => o.id);

  const [{ data: profiles }, { data: reactions }] = await Promise.all([
    sb
      .from('profiles')
      .select('id, username, display_name, avatar_url, friend_code')
      .in('id', userIds),
    sb
      .from('orb_reactions')
      .select('orb_id, user_id, emoji')
      .in('orb_id', orbIds),
  ]);

  const pMap = new Map<string, CloudProfile>();
  for (const p of profiles ?? []) pMap.set(p.id, p as CloudProfile);

  const posts: FriendOrbPost[] = [];
  for (const row of orbs) {
    const author = pMap.get(row.user_id);
    if (!author) continue;

    const rowReacts = (reactions ?? []).filter((r) => r.orb_id === row.id);
    const summary: OrbReactionItem[] = REACTION_EMOJIS.map((emoji) => {
      const matching = rowReacts.filter((r) => r.emoji === emoji);
      return {
        emoji,
        count: matching.length,
        reactedByMe: matching.some((r) => r.user_id === user.id),
      };
    });

    posts.push({
      id: row.id,
      userId: row.user_id,
      author,
      date: row.date,
      emotions: Array.isArray(row.emotions) ? row.emotions : [],
      note: row.note ?? '',
      location: row.location ?? null,
      photoUrls: Array.isArray(row.photo_urls) ? row.photo_urls : [],
      isCoreMemory: Boolean(row.is_core_memory),
      coreTitle: row.core_title ?? null,
      reactions: summary,
      createdAt: row.created_at,
      isMine: row.user_id === user.id,
    });
  }
  return posts;
}

export async function toggleOrbReaction(
  orbId: string,
  emoji: string,
  currentlyReacted: boolean
): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return;

  if (currentlyReacted) {
    await sb
      .from('orb_reactions')
      .delete()
      .eq('orb_id', orbId)
      .eq('user_id', user.id)
      .eq('emoji', emoji);
  } else {
    await sb.from('orb_reactions').insert({
      orb_id: orbId,
      user_id: user.id,
      emoji,
    });
  }
}
