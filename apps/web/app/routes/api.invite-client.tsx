import { json, ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "~/lib/supabase";
import { randomBytes } from "node:crypto";
import { getCurrentTimestampISO } from "@kava/shared";
import { getChatUserFromRequest } from "~/lib/chat-auth.server";

// Create a Resend instance
const resend = new Resend(process.env.RESEND_API_KEY);

// Generate a unique invitation code
function generateInviteCode(): string {
  // Cryptographically random, so codes can't be guessed.
  return randomBytes(24).toString("hex");
}

// Names are typed by users and end up inside an HTML email, so escape them.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function action({ request }: ActionFunctionArgs) {
  // Only a logged-in coach may send invitations, and only on their own behalf.
  const user = await getChatUserFromRequest(request);
  if (!user) {
    return json({ error: "Not authenticated", success: false }, { status: 401 });
  }
  if (user.role !== "coach") {
    return json({ error: "Only coaches can invite clients", success: false }, { status: 403 });
  }

  // Parse the form data
  const formData = await request.formData();
  const email = formData.get("email")?.toString();
  const name = formData.get("name")?.toString();
  const coach_id = user.id; // never trust a coach_id sent by the browser
  const plan_price_id = formData.get("plan_price_id")?.toString();

  // Validate the form data
  if (!email || !name) {
    return json(
      {
        error: "Email and name are required",
        success: false,
      },
      { status: 400 }
    );
  }

  try {
    // Generate a unique invitation code
    const inviteCode = generateInviteCode();

    // Store the invite in Supabase
    const supabase = createClient<Database>(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );
    const { error: dbError } = await supabase
      .from("client_invitations")
      .insert({
        email,
        name,
        coach_id,
        plan_price_id,
        token: inviteCode,
        accepted: false,
        created_at: getCurrentTimestampISO(),
      });
    if (dbError) {
      console.error("Error storing invite in DB:", dbError);
      return json(
        {
          error: "Failed to store invitation in database",
          success: false,
        },
        { status: 500 }
      );
    }

    // Create the signup URL with the invitation code
    const signupUrl = new URL("/auth/register", request.url);
    signupUrl.searchParams.append("invite", inviteCode);
    signupUrl.searchParams.append("email", email);
    signupUrl.searchParams.append("name", name);
    signupUrl.searchParams.append("type", "client");
    // Note: plan_price_id is not included - subscription will be created after registration

    // Send the invitation email
    const { error } = await resend.emails.send({
      from: "Kava Training <noreply@kavatraining.com>",
      to: email,
      subject: `${name}, you've been invited to Kava Training`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #22c55e;">Welcome to Kava Training!</h2>
          <p>Hello ${escapeHtml(name)},</p>
          <p>You've been invited to join Kava Training as a client. Your coach is ready to help you achieve your fitness goals!</p>
          <p>To get started, click the button below to create your account:</p>
          <a href="${signupUrl}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 16px 0; font-weight: bold;">
            Create Your Account
          </a>
          <p>This link will expire in 7 days.</p>
          <p>If you have any questions, please contact support@vestedfitness.com.</p>
          <p>Looking forward to your fitness journey,<br />The Kava Training Team</p>
          <div style="margin-top: 32px; text-align: center;">
            <img src="https://kavatraining.com/KAVA-TRAINING.svg" alt="KAVA TRAINING Logo" style="height: 48px; margin: 0 auto;" />
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Error sending email:", error);
      return json(
        {
          error: "Failed to send invitation email",
          success: false,
        },
        { status: 500 }
      );
    }

    return json({
      success: true,
      email,
      message: "Invitation sent successfully",
    });
  } catch (error) {
    console.error("Error:", error);
    return json(
      {
        error: "An unexpected error occurred",
        success: false,
      },
      { status: 500 }
    );
  }
}

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const inviteToken = url.searchParams.get("invite");
  if (!inviteToken) {
    return json({ error: "Missing invite token" }, { status: 400 });
  }
  const supabase = createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );
  const { data: invite, error } = await supabase
    .from("client_invitations")
    .select("email, name, coach_id, plan_price_id, token, accepted, created_at")
    .eq("token", inviteToken)
    .single();
  if (error || !invite) {
    return json({ error: "Invite not found" }, { status: 404 });
  }
  return json(invite);
}
