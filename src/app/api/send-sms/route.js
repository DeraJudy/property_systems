import { NextResponse } from "next/server";
import twilio from "twilio";
import { requireServerPermission } from "@/lib/serverAuthorization";

export async function POST(request) {
  const auth = await requireServerPermission("notifications.send");
  if (!auth.allowed) {
    return NextResponse.json(
      { error: auth.error || "Forbidden" },
      { status: auth.user ? 403 : 401 },
    );
  }

  try {
    const { phone, message } = await request.json();
    if (!phone || !message) {
      return NextResponse.json({ error: "Phone and message are required" }, { status: 400 });
    }

    const required = [
      "TWILIO_ACCOUNT_SID",
      "TWILIO_AUTH_TOKEN",
      "TWILIO_PHONE_NUMBER",
    ];
    if (required.some((key) => !process.env[key])) {
      return NextResponse.json({ error: "SMS service is not configured" }, { status: 500 });
    }

    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );

    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });

    return NextResponse.json({ success: true, sid: result.sid });
  } catch (error) {
    console.error("SMS send failed:", error);
    return NextResponse.json(
      { success: false, error: "Unable to send SMS" },
      { status: 500 },
    );
  }
}
