import "server-only";

import { createClient as createSessionClient } from "@/utils/supabase/server";

export async function getAdminUser() {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return { user: null, error };
  }

  if (data.user?.app_metadata.role !== "admin") {
    return { user: null, error: null };
  }

  return { user: data.user, error: null };
}
