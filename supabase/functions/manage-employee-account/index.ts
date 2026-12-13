import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigin = Deno.env.get("APP_ORIGIN") ?? "https://absensi-toserba-yola.vercel.app";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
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
  const origin = req.headers.get("Origin");
  if (origin && origin !== allowedOrigin) return new Response("Origin tidak diizinkan.", { status: 403 });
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
  let action = "invite";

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

    let payload: { action?: string; employeeId?: string; userId?: string; active?: boolean; email?: string; role?: string };
    try {
      payload = await req.json();
    } catch {
      return json({ error: "Format permintaan tidak valid." }, 400);
    }

    action = String(payload.action ?? "invite").trim().toLowerCase();
    if (action === "list_status") {
      const visibleRoles = actor.role === "admin" ? ["admin", "hrd", "karyawan", "magang"] : ["karyawan", "magang"];
      const { data: profiles, error: profilesError } = await adminClient
        .from("profiles")
        .select("user_id,employee_id,full_name,role,is_active")
        .not("employee_id", "is", null)
        .in("role", visibleRoles)
        .order("full_name", { ascending: true })
        .limit(1000);
      if (profilesError) throw profilesError;

      const accounts: Record<string, unknown>[] = [];
      for (let offset = 0; offset < (profiles ?? []).length; offset += 20) {
        const batch = (profiles ?? []).slice(offset, offset + 20);
        const batchResults = await Promise.all(batch.map(async (profile) => {
          const { data: authRecord, error: authRecordError } = await adminClient.auth.admin.getUserById(profile.user_id);
          if (authRecordError) throw authRecordError;
          const authUser = authRecord.user;
          return {
            user_id: profile.user_id,
            employee_id: profile.employee_id,
            full_name: profile.full_name,
            role: profile.role,
            is_active: profile.is_active,
            email: authUser?.email ?? null,
            email_confirmed: Boolean(authUser?.email_confirmed_at),
            last_sign_in_at: authUser?.last_sign_in_at ?? null,
            created_at: authUser?.created_at ?? null,
          };
        }));
        accounts.push(...batchResults);
      }
      return json({ success: true, accounts });
    }
    if (action === "send_recovery") {
      const targetUserId = String(payload.userId ?? "").trim();
      if (!targetUserId) return json({ error: "Akun tujuan tidak valid." }, 400);
      const { data: target, error: targetError } = await adminClient
        .from("profiles")
        .select("user_id,employee_id,full_name,role,is_active")
        .eq("user_id", targetUserId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!target) return json({ error: "Akun karyawan tidak ditemukan." }, 404);
      const manageableRoles = actor.role === "admin" ? ["admin", "hrd", "karyawan", "magang"] : ["karyawan", "magang"];
      if (!manageableRoles.includes(target.role)) return json({ error: "Anda tidak memiliki izin untuk mengirim pemulihan akun dengan peran tersebut." }, 403);
      if (target.is_active !== true) return json({ error: "Aktifkan akun terlebih dahulu sebelum mengirim tautan pemulihan." }, 409);
      const { data: authUser, error: authUserError } = await adminClient.auth.admin.getUserById(targetUserId);
      if (authUserError) throw authUserError;
      const targetEmail = authUser.user?.email;
      if (!targetEmail) return json({ error: "Akun ini tidak memiliki email yang dapat dipulihkan." }, 409);
      if (!authUser.user?.email_confirmed_at) return json({ error: "Email akun belum dikonfirmasi. Akun ini masih menunggu penyelesaian undangan; kirim undangan melalui pengaturan Auth Supabase." }, 409);
      const { error: recoveryError } = await authClient.auth.resetPasswordForEmail(targetEmail, {
        redirectTo: allowedOrigin,
      });
      if (recoveryError) return json({ error: recoveryError.message }, 400);
      const { error: auditError } = await adminClient.from("audit_logs").insert({
        actor_user_id: authData.user.id,
        action: "SEND_EMPLOYEE_PASSWORD_RECOVERY",
        table_name: "profiles",
        record_id: targetUserId,
        before_data: null,
        after_data: { employee_id: target.employee_id, full_name: target.full_name, role: target.role, email: targetEmail },
      });
      return json({
        success: true,
        message: "Email pemulihan password berhasil diminta untuk dikirim.",
        auditWarning: auditError ? "Email pemulihan diminta, tetapi riwayat aktivitas gagal dicatat." : null,
      });
    }
    if (action === "set_active") {
      const targetUserId = String(payload.userId ?? "").trim();
      const active = payload.active;
      if (!targetUserId || typeof active !== "boolean") return json({ error: "Data perubahan status akun tidak valid." }, 400);
      if (targetUserId === authData.user.id) return json({ error: "Anda tidak dapat menonaktifkan akun sendiri." }, 400);

      const { data: target, error: targetError } = await adminClient
        .from("profiles")
        .select("user_id,employee_id,full_name,role,is_active,employees(employment_status)")
        .eq("user_id", targetUserId)
        .maybeSingle();
      if (targetError) throw targetError;
      if (!target) return json({ error: "Akun karyawan tidak ditemukan." }, 404);
      const manageableRoles = actor.role === "admin" ? ["admin", "hrd", "karyawan", "magang"] : ["karyawan", "magang"];
      if (!manageableRoles.includes(target.role)) return json({ error: "Anda tidak memiliki izin untuk mengubah akun dengan peran tersebut." }, 403);
      if (target.is_active === active) return json({ success: true, message: active ? "Akun sudah aktif." : "Akun sudah nonaktif." });

      if (!active && target.role === "admin") {
        const { count, error: countError } = await adminClient.from("profiles").select("user_id", { count: "exact", head: true }).eq("role", "admin").eq("is_active", true);
        if (countError) throw countError;
        if ((count ?? 0) <= 1) return json({ error: "Akun ADMIN terakhir tidak boleh dinonaktifkan." }, 409);
      }

      if (active && ["karyawan", "magang"].includes(target.role)) {
        const employeeStatus = (target.employees as { employment_status?: string } | null)?.employment_status;
        if (employeeStatus !== "aktif") return json({ error: "Aktifkan status data karyawan terlebih dahulu sebelum mengaktifkan akun." }, 409);
      }

      const { error: profileUpdateError } = await adminClient.from("profiles")
        .update({ is_active: active, updated_at: new Date().toISOString() }).eq("user_id", targetUserId);
      if (profileUpdateError) throw profileUpdateError;

      const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(targetUserId, {
        ban_duration: active ? "none" : "876000h",
      });
      if (authUpdateError) {
        await adminClient.from("profiles").update({ is_active: !active, updated_at: new Date().toISOString() }).eq("user_id", targetUserId);
        throw authUpdateError;
      }

      const { error: auditError } = await adminClient.from("audit_logs").insert({
        actor_user_id: authData.user.id,
        action: active ? "ACTIVATE_EMPLOYEE_LOGIN" : "DEACTIVATE_EMPLOYEE_LOGIN",
        table_name: "profiles",
        record_id: targetUserId,
        before_data: { is_active: target.is_active },
        after_data: { is_active: active, employee_id: target.employee_id, full_name: target.full_name, role: target.role },
      });
      return json({
        success: true,
        message: active ? "Akun berhasil diaktifkan kembali." : "Akun berhasil dinonaktifkan.",
        auditWarning: auditError ? "Status akun berhasil diubah, tetapi riwayat aktivitas gagal dicatat." : null,
      });
    }
    if (action !== "invite") return json({ error: "Jenis tindakan tidak dikenali." }, 400);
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
    return json({ error: action === "list_status" ? "Status akun gagal dimuat. Periksa koneksi Auth Supabase." : "Terjadi kesalahan saat mengelola akun. Periksa data dan konfigurasi email Auth." }, 500);
  }
});
