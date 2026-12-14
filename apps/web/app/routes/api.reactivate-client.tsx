import { json, type ActionFunction } from "@remix-run/node";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { resetPassword, type Database } from "~/lib/supabase";
import { Buffer } from "buffer";
import { getCurrentTimestampISO } from "@kava/shared";
import { verifyAccessToken } from "~/lib/verifyJwt.server";
import { getRequestCookies } from "~/lib/request-auth.server";

function generateTempPassword() {
  return Math.random().toString(36).slice(-12) + "Aa1!";
}

async function findAuthUserByEmail(
  supabaseAdmin: SupabaseClient<Database>,
  email: string
): Promise<{ user: User | null; error: { message: string } | null }> {
  const target = email.toLowerCase();
  const perPage = 200;

  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
    if (error) {
      return { user: null, error };
    }

    const users = data?.users ?? [];
    const match = users.find((user) => user.email?.toLowerCase() === target);
    if (match) {
      return { user: match, error: null };
    }
    if (users.length < perPage) {
      return { user: null, error: null };
    }
  }

  return { user: null, error: null };
}

export const action: ActionFunction = async ({ request }) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const formData = await request.formData();
    const clientId = formData.get("clientId") as string;
    const email = formData.get("email") as string;

    if (!clientId || !email) {
      return json({ error: "Client ID and email are required" }, { status: 400 });
    }

    // Get the coach's auth token from cookies
    const cookies = getRequestCookies(request);
    const supabaseAuthCookieKey = Object.keys(cookies).find(
      (key) => key.startsWith("sb-") && key.endsWith("-auth-token")
    );

    let accessToken;
    if (supabaseAuthCookieKey) {
      try {
        const decoded = Buffer.from(
          cookies[supabaseAuthCookieKey],
          "base64"
        ).toString("utf-8");
        const [access] = JSON.parse(JSON.parse(decoded));
        accessToken = access;
      } catch (e) {
        return json({ error: "Authentication required" }, { status: 401 });
      }
    }

    if (!accessToken) {
      return json({ error: "Authentication required" }, { status: 401 });
    }

    // Decode the JWT to get the coach's auth ID
    let coachAuthId: string;
    try {
      const decoded = await verifyAccessToken(accessToken) as Record<string, unknown> | null;
      coachAuthId =
        decoded && typeof decoded === "object" && "sub" in decoded
          ? (decoded.sub as string)
          : "";
      if (!coachAuthId) {
        return json({ error: "Invalid authentication" }, { status: 401 });
      }
    } catch (e) {
      return json({ error: "Invalid authentication" }, { status: 401 });
    }

    // Create admin client for user operations
    const supabaseAdmin = createClient<Database>(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );

    // Verify the coach exists and get their ID
    const { data: coach, error: coachError } = await supabaseAdmin
      .from("users")
      .select("id, role")
      .eq("auth_id", coachAuthId)
      .single();

    if (coachError || !coach || coach.role !== "coach") {
      return json({ error: "Coach not found or invalid permissions" }, { status: 403 });
    }

    // Get the inactive client and verify they belong to this coach
    const { data: client, error: clientError } = await supabaseAdmin
      .from("users")
      .select("id, name, email, status, coach_id, auth_id")
      .eq("id", clientId)
      .eq("coach_id", coach.id)
      .eq("status", "inactive")
      .single();

    if (clientError || !client) {
      return json({ error: "Inactive client not found or access denied" }, { status: 404 });
    }

    // Verify the provided email matches (security check)
    if (client.email.toLowerCase() !== email.toLowerCase()) {
      return json({ error: "Email does not match client record" }, { status: 400 });
    }

    let authUserId = client.auth_id || null;
    let authEmail = client.email.toLowerCase();
    let createdNewAuthUser = false;
    let tempPassword: string | null = null;

    if (authUserId) {
      const { data: existingAuth, error: existingAuthError } = await supabaseAdmin.auth.admin.getUserById(authUserId);
      if (existingAuthError || !existingAuth?.user) {
        authUserId = null;
      } else if (existingAuth.user.email) {
        authEmail = existingAuth.user.email;
      }
    }

    if (!authUserId) {
      const { user: existingUser, error: listError } = await findAuthUserByEmail(supabaseAdmin, client.email);
      if (listError) {
        console.error("Error listing existing users:", listError);
        return json({ error: "Failed to check existing auth accounts" }, { status: 500 });
      }

      if (existingUser) {
        authUserId = existingUser.id;
        if (existingUser.email) {
          authEmail = existingUser.email;
        }
      } else {
        tempPassword = generateTempPassword();
        const { data: newAuthUser, error: createAuthError } = await supabaseAdmin.auth.admin.createUser({
          email: client.email.toLowerCase(),
          password: tempPassword,
          email_confirm: true,
        });

        if (!newAuthUser?.user) {
          console.error("Error creating auth user:", createAuthError);
          return json({ error: "Failed to create auth account: " + (createAuthError?.message || "Unknown error") }, { status: 500 });
        }

        authUserId = newAuthUser.user.id;
        authEmail = newAuthUser.user.email || client.email.toLowerCase();
        createdNewAuthUser = true;
      }
    }

    const { error: updateError } = await supabaseAdmin
      .from("users")
      .update({
        auth_id: authUserId,
        status: "active",
        inactive_since: null,
        updated_at: getCurrentTimestampISO(),
      })
      .eq("id", client.id);

    if (updateError) {
      console.error("Error updating user record:", updateError);
      if (createdNewAuthUser) {
        await supabaseAdmin.auth.admin.deleteUser(authUserId);
      }
      return json({ error: "Failed to reactivate client" }, { status: 500 });
    }

    const redirectTo = new URL("/auth/update-password", request.url).href;
    const { error: resetError } = await resetPassword(authEmail, redirectTo);

    if (!resetError) {
      return json({
        success: true,
        message: `${client.name} has been reactivated successfully! Password reset email sent.`,
        instructions: createdNewAuthUser
          ? `A password reset email has been sent to ${authEmail}. They can use that link to choose a password.`
          : `A password reset email has been sent to ${authEmail}. They can also sign in with their existing password.`,
      });
    }

    console.error("Error sending password reset:", resetError);

    if (!tempPassword) {
      tempPassword = generateTempPassword();
      const { error: updateAuthError } = await supabaseAdmin.auth.admin.updateUserById(authUserId, {
        password: tempPassword,
        email_confirm: true,
      });

      if (updateAuthError) {
        console.error("Error setting temporary password:", updateAuthError);
        return json({
          success: true,
          message: `${client.name} has been reactivated. Email delivery failed.`,
          emailError: resetError.message,
          instructions: createdNewAuthUser
            ? `Email delivery failed (${resetError.message}). Ask the client to use "Forgot Password?" on the sign-in page.`
            : `Email delivery failed (${resetError.message}). The client can still sign in with their existing password, or use "Forgot Password?" on the sign-in page.`,
        });
      }
    }

    return json({
      success: true,
      message: `${client.name} has been reactivated. Email delivery failed - using temporary password below.`,
      tempPassword,
      emailError: resetError.message,
      instructions: `Email delivery failed (${resetError.message}). The client can sign in with the temporary password below, then change it in settings.`,
    });

  } catch (error) {
    console.error("Client reactivation error:", error);
    return json({ error: "Failed to reactivate client" }, { status: 500 });
  }
}; 