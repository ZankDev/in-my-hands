// Helper to call your server-side endpoint that creates users using the Supabase service_role key.
// Configure the function URL in `EXPO_PUBLIC_ADMIN_CREATE_USER_URL` (in your environment or build settings).

export async function createUserViaAdminFunction(email, password) {
  const url = process.env.EXPO_PUBLIC_ADMIN_CREATE_USER_URL;
  if (!url) {
    throw new Error('Missing EXPO_PUBLIC_ADMIN_CREATE_USER_URL environment variable');
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: email.trim(), password }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Admin function error: ${res.status} ${body}`);
  }

  const json = await res.json();
  return json;
}
