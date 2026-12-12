import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { createServiceClient, getChatUserFromRequest } from "~/lib/chat-auth.server";

type ServiceClient = ReturnType<typeof createServiceClient>;

const UNREAD_FILTER_CHUNK = 25;

function unreadOrFilter(
  column: "client_id" | "group_id",
  rows: { id: string; seenAt: string | null }[]
) {
  return rows
    .map(({ id, seenAt }) =>
      seenAt
        ? `and(${column}.eq.${id},timestamp.gt."${seenAt}")`
        : `${column}.eq.${id}`
    )
    .join(",");
}

async function hasScopedUnread(
  supabase: ServiceClient,
  kind: "dm" | "group",
  coachId: string,
  rows: { id: string; seenAt: string | null }[]
) {
  const column = kind === "dm" ? "client_id" : "group_id";

  for (let i = 0; i < rows.length; i += UNREAD_FILTER_CHUNK) {
    const orFilter = unreadOrFilter(column, rows.slice(i, i + UNREAD_FILTER_CHUNK));
    if (!orFilter) continue;

    const scoped =
      kind === "dm"
        ? supabase
            .from("chats")
            .select("id")
            .eq("sender", "client")
            .eq("coach_id", coachId)
            .is("group_id", null)
            .or(orFilter)
            .limit(1)
        : supabase
            .from("chats")
            .select("id")
            .eq("sender", "client")
            .or(orFilter)
            .limit(1);

    const { data, error } = await scoped;
    if (error) {
      console.error("Unread check failed:", error);
      return false;
    }
    if (data && data.length > 0) return true;
  }

  return false;
}

async function coachHasUnread(supabase: ServiceClient, coachId: string) {
  const [{ data: seenRows }, { data: clients }, { data: groups }] = await Promise.all([
    supabase
      .from("chat_last_seen")
      .select("client_id, group_id, last_seen_at")
      .eq("user_id", coachId),
    supabase.from("users").select("id").eq("coach_id", coachId).eq("role", "client"),
    supabase.from("chat_groups").select("id").eq("coach_id", coachId),
  ]);

  const dmSeen = new Map<string, string>();
  const groupSeen = new Map<string, string>();
  for (const row of seenRows ?? []) {
    if (row.group_id && row.last_seen_at) {
      groupSeen.set(row.group_id, row.last_seen_at);
    } else if (row.client_id && row.last_seen_at) {
      dmSeen.set(row.client_id, row.last_seen_at);
    }
  }

  const hasDmUnread = await hasScopedUnread(
    supabase,
    "dm",
    coachId,
    (clients ?? []).map((client) => ({
      id: client.id,
      seenAt: dmSeen.get(client.id) ?? null,
    }))
  );
  if (hasDmUnread) return true;

  return hasScopedUnread(
    supabase,
    "group",
    coachId,
    (groups ?? []).map((group) => ({
      id: group.id,
      seenAt: groupSeen.get(group.id) ?? null,
    }))
  );
}

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getChatUserFromRequest(request);
  if (!user) {
    return json({ error: "Not authenticated" }, { status: 401 });
  }

  const supabase = createServiceClient();

  if (user.role === "client" && user.coach_id) {
    const { data: lastSeenRow } = await supabase
      .from("chat_last_seen")
      .select("last_seen_at")
      .eq("user_id", user.id)
      .eq("coach_id", user.coach_id)
      .eq("client_id", user.id)
      .is("group_id", null)
      .maybeSingle();

    let query = supabase
      .from("chats")
      .select("id", { count: "exact", head: true })
      .eq("coach_id", user.coach_id)
      .eq("client_id", user.id)
      .is("group_id", null)
      .eq("sender", "coach");

    if (lastSeenRow?.last_seen_at) {
      query = query.gt("timestamp", lastSeenRow.last_seen_at);
    }

    const { count: dmUnread } = await query;

    const { data: memberships } = await supabase
      .from("chat_group_members")
      .select("group_id")
      .eq("client_id", user.id);

    let groupUnread = 0;
    for (const m of memberships ?? []) {
      const { data: lastSeen } = await supabase
        .from("chat_last_seen")
        .select("last_seen_at")
        .eq("user_id", user.id)
        .eq("group_id", m.group_id)
        .maybeSingle();

      let gq = supabase
        .from("chats")
        .select("id", { count: "exact", head: true })
        .eq("group_id", m.group_id)
        .or(`sender.eq.coach,and(sender.eq.client,client_id.neq.${user.id})`);

      if (lastSeen?.last_seen_at) {
        gq = gq.gt("timestamp", lastSeen.last_seen_at);
      }
      const { count } = await gq;
      groupUnread += count ?? 0;
    }

    return json({ unreadCount: (dmUnread ?? 0) + groupUnread });
  }

  if (user.role === "coach") {
    const hasUnread = await coachHasUnread(supabase, user.id);
    return json({ unreadCount: hasUnread ? 1 : 0 });
  }

  return json({ unreadCount: 0 });
}
