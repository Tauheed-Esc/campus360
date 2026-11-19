import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://vswmgayswqrhyfigfmtn.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_-yA08SkwsihjSidyMJk2Ug_uLVdqS9U";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
