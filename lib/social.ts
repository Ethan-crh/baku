/**
 * Pseudos, amis et notes (tables créées par supabase/friends_and_ratings.sql).
 * Les règles de sécurité de la base font le tri : une requête ne renvoie que
 * ses propres lignes et celles de ses amis.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { MediaType, Status } from "@/lib/types";

export type Profile = { id: string; username: string };

export type FriendLink = {
  other: Profile;
  /** accepted : amis ; incoming : demande reçue ; outgoing : demande envoyée. */
  state: "accepted" | "incoming" | "outgoing";
};

export type FriendActivity = {
  friend: Profile;
  status: Status | null;
  rating: number | null;
};

export const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,20}$/;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchMyProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Crée ou modifie le pseudo. Renvoie un message d'erreur lisible, ou null. */
export async function saveUsername(
  supabase: SupabaseClient,
  userId: string,
  username: string,
): Promise<string | null> {
  if (!USERNAME_PATTERN.test(username)) {
    return "De 3 à 20 caractères : lettres sans accent, chiffres, « _ », « . » ou « - ».";
  }
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, username }, { onConflict: "id" });
  if (!error) return null;
  if (error.code === "23505") return "Ce pseudo est déjà pris.";
  return "Impossible d'enregistrer le pseudo. Réessaie.";
}

export async function searchProfiles(
  supabase: SupabaseClient,
  userId: string,
  query: string,
): Promise<Profile[]> {
  // Les caractères spéciaux de LIKE sont neutralisés.
  const pattern = query.trim().replace(/[\\%_]/g, (c) => `\\${c}`);
  if (pattern.length < 2) return [];
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username")
    .ilike("username", `${pattern}%`)
    .neq("id", userId)
    .order("username")
    .limit(8);
  if (error) throw error;
  return data || [];
}

async function profilesByIds(
  supabase: SupabaseClient,
  ids: string[],
): Promise<Map<string, Profile>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username")
    .in("id", ids);
  if (error) throw error;
  return new Map((data || []).map((p) => [p.id, p]));
}

export async function fetchFriendLinks(
  supabase: SupabaseClient,
  userId: string,
): Promise<FriendLink[]> {
  const { data, error } = await supabase
    .from("friendships")
    .select("requester_id, addressee_id, status");
  if (error) throw error;

  const rows = data || [];
  const others = rows.map((r) =>
    r.requester_id === userId ? r.addressee_id : r.requester_id,
  );
  const profiles = await profilesByIds(supabase, others);

  return rows
    .map((r, i): FriendLink | null => {
      const other = profiles.get(others[i]);
      if (!other) return null;
      const state =
        r.status === "accepted"
          ? "accepted"
          : r.addressee_id === userId
            ? "incoming"
            : "outgoing";
      return { other, state };
    })
    .filter((link): link is FriendLink => link !== null)
    .sort((a, b) => a.other.username.localeCompare(b.other.username, "fr"));
}

export async function countIncomingRequests(
  supabase: SupabaseClient,
  userId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("friendships")
    .select("requester_id", { count: "exact", head: true })
    .eq("addressee_id", userId)
    .eq("status", "pending");
  if (error) throw error;
  return count || 0;
}

export async function sendFriendRequest(
  supabase: SupabaseClient,
  userId: string,
  otherId: string,
) {
  const { error } = await supabase
    .from("friendships")
    .insert({ requester_id: userId, addressee_id: otherId });
  if (error) throw error;
}

export async function acceptFriendRequest(
  supabase: SupabaseClient,
  userId: string,
  otherId: string,
) {
  const { error } = await supabase
    .from("friendships")
    .update({ status: "accepted" })
    .eq("requester_id", otherId)
    .eq("addressee_id", userId);
  if (error) throw error;
}

/** Refuse, annule ou met fin à une amitié, dans un sens comme dans l'autre. */
export async function removeFriendship(
  supabase: SupabaseClient,
  userId: string,
  otherId: string,
) {
  // Les identifiants sont insérés tels quels dans le filtre `or` de
  // PostgREST : on refuse tout ce qui n'est pas un UUID.
  if (!UUID_PATTERN.test(userId) || !UUID_PATTERN.test(otherId)) {
    throw new Error("Identifiant invalide.");
  }
  const { error } = await supabase
    .from("friendships")
    .delete()
    .or(
      `and(requester_id.eq.${userId},addressee_id.eq.${otherId}),` +
        `and(requester_id.eq.${otherId},addressee_id.eq.${userId})`,
    );
  if (error) throw error;
}

export async function fetchMyRating(
  supabase: SupabaseClient,
  userId: string,
  tmdbId: number,
  mediaType: MediaType,
): Promise<number | null> {
  const { data, error } = await supabase
    .from("ratings")
    .select("rating")
    .eq("user_id", userId)
    .eq("tmdb_id", tmdbId)
    .eq("media_type", mediaType)
    .maybeSingle();
  if (error) throw error;
  return data?.rating ?? null;
}

export async function saveRating(
  supabase: SupabaseClient,
  userId: string,
  tmdbId: number,
  mediaType: MediaType,
  rating: number | null,
) {
  const { error } = rating
    ? await supabase.from("ratings").upsert(
        {
          user_id: userId,
          tmdb_id: tmdbId,
          media_type: mediaType,
          rating,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,tmdb_id,media_type" },
      )
    : await supabase
        .from("ratings")
        .delete()
        .eq("user_id", userId)
        .eq("tmdb_id", tmdbId)
        .eq("media_type", mediaType);
  if (error) throw error;
}

/** Statut et note de chaque ami pour un titre donné. */
export async function fetchFriendsActivity(
  supabase: SupabaseClient,
  userId: string,
  tmdbId: number,
  mediaType: MediaType,
): Promise<FriendActivity[]> {
  const [shows, ratings] = await Promise.all([
    supabase
      .from("user_shows")
      .select("user_id, status")
      .eq("tmdb_id", tmdbId)
      .eq("media_type", mediaType)
      .neq("user_id", userId),
    supabase
      .from("ratings")
      .select("user_id, rating")
      .eq("tmdb_id", tmdbId)
      .eq("media_type", mediaType)
      .neq("user_id", userId),
  ]);
  if (shows.error) throw shows.error;
  if (ratings.error) throw ratings.error;

  const byUser = new Map<string, { status: Status | null; rating: number | null }>();
  for (const row of shows.data || []) {
    byUser.set(row.user_id, { status: row.status as Status, rating: null });
  }
  for (const row of ratings.data || []) {
    const entry = byUser.get(row.user_id) ?? { status: null, rating: null };
    entry.rating = row.rating;
    byUser.set(row.user_id, entry);
  }

  const profiles = await profilesByIds(supabase, [...byUser.keys()]);
  return [...byUser.entries()]
    .map(([id, entry]) => {
      const friend = profiles.get(id);
      return friend ? { friend, ...entry } : null;
    })
    .filter((a): a is FriendActivity => a !== null)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
}
