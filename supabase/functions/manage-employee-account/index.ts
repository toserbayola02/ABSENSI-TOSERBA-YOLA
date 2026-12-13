import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") ?? "https://absensi-toserba-yola.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method tidak diizinkan." }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Sesi login tidak ditemukan." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Konfigurasi Supabase untuk manage-employee-account belum lengkap.");
    return json({ error: "Layanan pengelolaan akun belum dikonfigurasi." }, 500);
  }

  const token = authorization.slice("Bearer ".length);
  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Sesi login tidak valid atau sudah berakhir." }, 401);

    const { data: actor, error: actorError } = await adminClient
      .from("profiles")
      .select("role,is_active")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (actorError) throw actorError;
    if (!actor || actor.is_active !== true || !["admin", "hrd"].includes(actor.role)) {
      return json({ error: "Hanya ADMIN/HRD aktif yang dapat mengelola akun." }, 403);
    }

    let payload: { employeeId?: string; email?: string; role?: string };
    try {
      payload = await req.json();
    } catch {
      return json({ error: "Format permintaan tidak valid." }, 400);
    }

    const employeeId = String(payload.employeeId ?? "").trim();
    const email = String(payload.email ?? "").trim().toLowerCase();
    const requestedRole = String(payload.role ?? "karyawan").trim().toLowerCase();
    const allowedRoles = actor.role === "admin" ? ["admin", "hrd", "karyawan", "magang"] : ["karyawan", "magang"];

    if (!employeeId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Pilih karyawan dan masukkan alamat email yang valid." }, 400);
    }
    if (!allowedRoles.includes(requestedRole)) {
      return json({ error: "Peran yang diminta tidak diizinkan untuk akun Anda." }, 403);
    }

    const { data: employee, error: employeeError } = await adminClient
      .from("employees")
      .select("id,full_name,employment_type,employment_status")
      .eq("id", employeeId)
      .maybeSingle();

    if (employeeError) throw employeeError;
    if (!employee || employee.employment_status !== "aktif") {
      return json({ error: "Data karyawan tidak ditemukan atau statusnya tidak aktif." }, 404);
    }
    if (requestedRole === "magang" && employee.employment_type !== "magang") {
      return json({ error: "Peran MAGANG hanya dapat diberikan kepada peserta magang." }, 400);
    }
    if (requestedRole === "karyawan" && employee.employment_type === "magang") {
      return json({ error: "Peserta magang harus menggunakan peran MAGANG." }, 400);
    }

    const { data: linkedProfile, error: linkedError } = await adminClient
      .from("profiles")
      .select("user_id")
      .eq("employee_id", employeeId)
      .maybeSingle();
    if (linkedError) throw linkedError;
    if (linkedProfile) return json({ error: "Karyawan ini sudah terhubung dengan akun login." }, 409);

    const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
      data: { full_name: employee.full_name },
    });
    if (inviteError || !invited.user) {
      return json({ error: inviteError?.message ?? "Undangan akun gagal dibuat." }, 400);
    }

    const { error: profileError } = await adminClient.from("profiles").insert({
      user_id: invited.user.id,
      employee_id: employee.id,
      full_name: employee.full_name,
      role: requestedRole,
      is_active: true,
    });

    if (profileError) {
      const { error: rollbackError } = await adminClient.auth.admin.deleteUser(invited.user.id);
      if (rollbackError) console.error("Rollback akun undangan gagal:", rollbackError.message);
      throw profileError;
    }

    const { error: auditError } = await adminClient.from("audit_logs").insert({
      actor_user_id: authData.user.id,
      action: "CREATE_EMPLOYEE_LOGIN",
      table_name: "profiles",
      record_id: invited.user.id,
      before_data: null,
      after_data: {
        employee_id: employee.id,
        full_name: employee.full_name,
        email,
        role: requestedRole,
        is_active: true,
      },
    });

    return json({
      success: true,
      message: "Undangan akun berhasil dikirim.",
      employee: employee.full_name,
      email,
      role: requestedRole,
      auditWarning: auditError ? "Akun berhasil dibuat, tetapi riwayat aktivitas gagal dicatat." : null,
    }, 201);
  } catch (error) {
    console.error("manage-employee-account:", error);
    return json({ error: "Terjadi kesalahan saat membuat akun. Periksa data dan konfigurasi email Auth." }, 500);
  }
});
