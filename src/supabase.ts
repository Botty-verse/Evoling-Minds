import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SaveGame } from "./types";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null;

export async function syncSave(userId: string, save: SaveGame): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from("game_saves")
    .upsert({ user_id: userId, payload: save, updated_at: new Date().toISOString() });
  if (error) throw error;
}
