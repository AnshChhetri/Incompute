import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const departments = new Set(["BCA", "BSc Data Science", "AI & ML"]);
const passwordAlphabet =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%_-";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function generateTemporaryPassword() {
  let password = "";
  do {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    password = Array.from(bytes, (byte) => passwordAlphabet[byte % passwordAlphabet.length]).join("");
  } while (
    !/[A-Z]/.test(password)
    || !/[a-z]/.test(password)
    || !/[0-9]/.test(password)
    || !/[!@#$%_-]/.test(password)
  );
  return password;
}

function normalizeMemberInput(input: Record<string, unknown>) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const department = typeof input.department === "string" ? input.department : "";

  if (!name || name.length > 120) {
    throw new Error("Member name must be between 1 and 120 characters.");
  }
  if (!/^[^\s@]+@inspiria[.]edu[.]in$/.test(email)) {
    throw new Error("Use the member's @inspiria.edu.in email address.");
  }
  if (!departments.has(department)) {
    throw new Error("Choose BCA, BSc Data Science, or AI & ML.");
  }

  return { name, email, department };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const authorization = request.headers.get("Authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!authorization || !accessToken) {
    return jsonResponse({ error: "Sign in with an administrator account." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: "Member account service is not configured." }, 500);
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userData, error: userError } = await callerClient.auth.getUser(accessToken);
  if (userError || !userData.user) {
    return jsonResponse({ error: "Your administrator session is invalid or expired." }, 401);
  }

  const { data: isAdmin, error: adminCheckError } = await callerClient.rpc("current_user_is_site_admin");
  if (adminCheckError) {
    return jsonResponse({ error: "Could not verify administrator access." }, 503);
  }
  if (isAdmin !== true) {
    return jsonResponse({ error: "Only site administrators can manage member accounts." }, 403);
  }

  let input: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return jsonResponse({ error: "Invalid request body." }, 400);
    }
    input = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Invalid JSON request body." }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const action = input.action;

  if (action === "create") {
    let memberInput: ReturnType<typeof normalizeMemberInput>;
    try {
      memberInput = normalizeMemberInput(input);
    } catch (error) {
      return jsonResponse({ error: error instanceof Error ? error.message : "Invalid member details." }, 400);
    }

    const temporaryPassword = generateTemporaryPassword();
    const { data, error } = await adminClient.auth.admin.createUser({
      email: memberInput.email,
      password: temporaryPassword,
      email_confirm: true,
    });
    if (error || !data.user) {
      return jsonResponse({ error: error?.message ?? "Could not create the member account." }, 400);
    }

    const member = {
      user_id: data.user.id,
      email: memberInput.email,
      name: memberInput.name,
      department: memberInput.department,
    };
    const { data: savedMember, error: profileError } = await adminClient
      .from("club_members")
      .insert(member)
      .select("user_id, email, name, department, created_at")
      .single();

    if (profileError || !savedMember) {
      const { error: cleanupError } = await adminClient.auth.admin.deleteUser(data.user.id);
      const cleanupMessage = cleanupError ? ` Account cleanup also failed: ${cleanupError.message}` : "";
      return jsonResponse({
        error: `Could not save member profile: ${profileError?.message ?? "No profile was returned."}${cleanupMessage}`,
      }, 500);
    }

    return jsonResponse({ member: savedMember, temporaryPassword });
  }

  const userId = typeof input.userId === "string" ? input.userId : "";
  if (!userId) {
    return jsonResponse({ error: "A member account ID is required." }, 400);
  }

  const { data: existingMember, error: lookupError } = await adminClient
    .from("club_members")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (lookupError) return jsonResponse({ error: lookupError.message }, 500);
  if (!existingMember) return jsonResponse({ error: "Member account not found." }, 404);

  if (action === "update") {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const department = typeof input.department === "string" ? input.department : "";
    if (!name || name.length > 120) {
      return jsonResponse({ error: "Member name must be between 1 and 120 characters." }, 400);
    }
    if (!departments.has(department)) {
      return jsonResponse({ error: "Choose BCA, BSc Data Science, or AI & ML." }, 400);
    }

    const { data, error } = await adminClient
      .from("club_members")
      .update({ name, department })
      .eq("user_id", userId)
      .select("user_id, email, name, department, created_at")
      .single();
    if (error) return jsonResponse({ error: error.message }, 500);
    return jsonResponse({ member: data });
  }

  if (action === "reset-password") {
    const temporaryPassword = generateTemporaryPassword();
    const { error } = await adminClient.auth.admin.updateUserById(userId, {
      password: temporaryPassword,
    });
    if (error) return jsonResponse({ error: error.message }, 500);
    return jsonResponse({ temporaryPassword });
  }

  if (action === "delete") {
    const { error } = await adminClient.auth.admin.deleteUser(userId);
    if (error) return jsonResponse({ error: error.message }, 500);
    return jsonResponse({ success: true });
  }

  return jsonResponse({ error: "Unsupported member account action." }, 400);
});
