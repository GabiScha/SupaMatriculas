import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://bdkkbicnkpfcgjpqophh.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_BSF2-rtLCmXDMUOUqYHB2g_F6mzspS5";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
