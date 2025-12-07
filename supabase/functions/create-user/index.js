// Example Supabase Edge Function (Node/Deno) that creates a user using the Supabase service_role key
// Deploy this as a Supabase Edge Function or any secure server endpoint. Do NOT commit your service_role key to the repo.

// This is a plain Node-style example using fetch. When creating an Edge Function for Supabase, use the platform's template.

export default async function handler(req, res) {
  try {
    const body = await req.json();
    const { email, password } = body;
    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Missing email or password' }), { status: 400 });
    }

    const SUPABASE_URL = process.env.SUPABASE_URL; // e.g. https://xyzcompany.supabase.co
    const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY; // secret - keep server-side only

    if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: 'Missing server configuration' }), { status: 500 });
    }

    const adminUrl = `${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/admin/users`;

    const payload = {
      email: email.trim(),
      password,
      email_confirm: true,
      user_metadata: { created_by: 'admin-function' },
-    };
+    };

+    const r = await fetch(adminUrl, {
+      method: 'POST',
+      headers: {
+        'Content-Type': 'application/json',
+        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
+      },
+      body: JSON.stringify(payload),
+    });
+
+    const json = await r.json();
+    if (!r.ok) {
+      return new Response(JSON.stringify({ error: json }), { status: r.status });
+    }
+
+    return new Response(JSON.stringify({ user: json }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || String(err) }), { status: 500 });
  }
}
