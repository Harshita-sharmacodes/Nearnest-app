

const SUPABASE_URL = "https://jxfciizachnsdlniczer.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_4gqpu9FJFRK5jPaoqZDdWw_kZJPWU7-";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

async function testSupabaseConnection() {
    const { data, error } = await supabaseClient
        .from("categories")
        .select("id, name, slug");

    if (error) {
        console.error("Supabase database error:", error);
        return;
    }

    console.log("Supabase database connected!");
    console.log("Categories:", data);
}

window.supabaseClient = supabaseClient;
testSupabaseConnection();