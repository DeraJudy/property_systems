// // app/api/send-sms/route.js
// import { NextResponse } from "next/server";
// import twilio from "twilio";

// export async function POST(request) {
//   try {
//     const { to, message } = await request.json();

//     if (!to || !message) {
//       return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
//     }

//     // Initialize Twilio using environmental variables
//     const accountSid = process.env.TWILIO_ACCOUNT_SID;
//     const authToken = process.env.TWILIO_AUTH_TOKEN;
//     const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

//     const client = twilio(accountSid, authToken);

//     const response = await client.messages.create({
//       body: message,
//       from: twilioNumber,
//       to: to, // Expects E.164 format (e.g., +1234567890)
//     });

//     return NextResponse.json({ success: true, sid: response.sid });
//   } catch (error) {
//     console.error("Twilio SMS Gateway Error:", error);
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   }
// }


import React from 'react'

const route = () => {
  return (
    <div>route</div>
  )
}

export default route