// import { Resend } from "resend";
// import { NextResponse } from "next/server";
// import { createClient } from "@supabase/supabase-js";

// export async function POST(req) {
//   try {
//     const resendApiKey = process.env.RESEND_API_KEY;
//     const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
//     const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

//     if (!resendApiKey || !supabaseUrl || !supabaseServiceKey) {
//       console.error("Missing required environment variables:", {
//         hasResendKey: !!resendApiKey,
//         hasSupabaseUrl: !!supabaseUrl,
//         hasSupabaseServiceKey: !!supabaseServiceKey,
//       });
//       return NextResponse.json(
//         { error: "Server configuration missing required API credentials." },
//         { status: 500 }
//       );
//     }

//     const resend = new Resend(resendApiKey);
//     const supabase = createClient(supabaseUrl, supabaseServiceKey);

//     const body = await req.json();
//     const {
//       recipients,
//       cc: incomingCc = [],
//       bcc: incomingBcc = [],
//       subject,
//       customMessage,
//       residentName,
//       supportWorkerName,
//       sessionDate,
//       sessionType,
//       sessionMode,
//       duration,
//       notes,
//       followUpDate,
//       fileUrl,
//       filePath: rawFilePath,
//       pdfUrl,
//     } = body;

//     // Direct Attachment URL Resolution logic
//     const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://regwell.co.uk";
//     let downloadUrl = null;

//     const incomingUrl = fileUrl || pdfUrl;

//     if (incomingUrl && incomingUrl !== "null") {
//       // Prioritize full direct Supabase storage link
//       downloadUrl = incomingUrl;
//     } else if (rawFilePath && rawFilePath !== "null") {
//       // Fallback: If only raw relative path exists, use local download API route
//       downloadUrl = `${appBaseUrl}/api/download?path=${encodeURIComponent(rawFilePath)}`;
//     }

//     console.log("ATTACHMENT DOWNLOAD LINK RESULT:", downloadUrl);

//     // Helper function to sanitize email lists
//     const sanitizeEmails = (list) => {
//       const arr = Array.isArray(list) ? list : [list];
//       return arr
//         .map((e) => (typeof e === "string" ? e.trim() : ""))
//         .filter((e) => e.length > 0 && e.includes("@"));
//     };

//     const formattedRecipients = sanitizeEmails(recipients);

//     if (formattedRecipients.length === 0) {
//       return NextResponse.json({ error: "No valid primary recipients provided" }, { status: 400 });
//     }

//     // Fetch emails from profiles table where role is 'private_office'
//     const { data: privateOfficeUsers, error: dbError } = await supabase
//       .from("profiles")
//       .select("email")
//       .eq("role", "private_office");

//     if (dbError) {
//       console.error("Supabase Profile Fetch Error:", dbError);
//     }

//     const privateOfficeEmails = (privateOfficeUsers || [])
//       .map((user) => user.email)
//       .filter(Boolean);

//     // Merge & Sanitize CC / BCC
//     const finalCcList = Array.from(
//       new Set([...sanitizeEmails(incomingCc), ...privateOfficeEmails])
//     );
//     const finalBccList = Array.from(
//       new Set([...sanitizeEmails(incomingBcc), "abdul@kenleygroup.co.uk"])
//     );

//     // Generate Plain Text Fallback
//     const plainTextBody = `
// OFFICIAL SUPPORT RECORD
// ----------------------------------------
// ${customMessage ? `MESSAGE:\n${customMessage}\n\n` : ""}
// SUPPORT SESSION SUMMARY:
// - Resident / User: ${residentName || "N/A"}
// - Support Worker: ${supportWorkerName || "N/A"}
// - Session Date: ${sessionDate || "N/A"}
// ${sessionType ? `- Session Type: ${sessionType}\n` : ""}${sessionMode ? `- Session Mode: ${sessionMode}\n` : ""}${duration ? `- Duration: ${duration}\n` : ""}${followUpDate ? `- Follow-up Date: ${followUpDate}\n` : ""}
// SESSION NOTES:
// ${notes || "No notes provided."}

// ${downloadUrl ? `ATTACHMENT LINK:\nView Document: ${downloadUrl}\n` : ""}
// ----------------------------------------
// This is an automated operational transmission.
//     `.trim();

//     // Generate HTML Body
//     const htmlBody = `
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <meta charset="utf-8">
//         <style>
//           body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f1ea; margin: 0; padding: 20px; color: #1a1a1a; }
//           .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #1a1a1a; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
//           .header { background-color: #fffdd0; border-bottom: 2px solid #1a1a1a; padding: 24px; text-align: center; }
//           .header h1 { margin: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 1px; color: #000000; font-weight: 900; }
//           .content { padding: 24px; }
//           .custom-message { background-color: #faf7f0; border-left: 4px solid #000000; padding: 16px; font-size: 14px; margin-bottom: 24px; color: #2c2c2c; border-radius: 4px; line-height: 1.5; }
//           .details-card { background-color: #ffffff; border: 1px solid #e1dbd2; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
//           .details-header { font-size: 11px; text-transform: uppercase; font-weight: 800; letter-spacing: 1px; color: #736e64; margin-bottom: 12px; border-bottom: 1px solid #efece6; padding-bottom: 6px; }
//           .grid { display: table; width: 100%; margin-bottom: 12px; }
//           .row { display: table-row; }
//           .cell { display: table-cell; padding: 6px 0; font-size: 13px; }
//           .cell-label { font-weight: bold; color: #555555; width: 40%; }
//           .cell-value { color: #000000; font-family: monospace; }
//           .notes-box { background-color: #faf7f0; border: 1px solid #e1dbd2; padding: 14px; border-radius: 6px; font-size: 13px; line-height: 1.6; color: #3a3834; margin-top: 10px; }
//           .button-container { margin-top: 20px; text-align: center; padding: 10px 0; }
//           .button { display: inline-block; background-color: #000000; color: #ffffff !important; text-decoration: none; padding: 12px 22px; font-size: 13px; font-weight: bold; border-radius: 6px; }
//           .footer { background-color: #faf7f0; border-top: 1px solid #e1dbd2; padding: 16px; text-align: center; font-size: 11px; color: #736e64; }
//         </style>
//       </head>
//       <body>
//         <div class="container">
//           <div class="header">
//             <h1>Official Support Record</h1>
//           </div>
//           <div class="content">
//             ${
//               customMessage
//                 ? `<div class="custom-message">${customMessage.replace(/\n/g, "<br>")}</div>`
//                 : ""
//             }

//             <div class="details-card">
//               <div class="details-header">Support Session Summary</div>
              
//               <div class="grid">
//                 <div class="row">
//                   <div class="cell cell-label">Resident / User:</div>
//                   <div class="cell cell-value">${residentName || "N/A"}</div>
//                 </div>
//                 <div class="row">
//                   <div class="cell cell-label">Support Worker:</div>
//                   <div class="cell cell-value">${supportWorkerName || "N/A"}</div>
//                 </div>
//                 <div class="row">
//                   <div class="cell cell-label">Session Date:</div>
//                   <div class="cell cell-value">${sessionDate || "N/A"}</div>
//                 </div>
//                 ${
//                   sessionType
//                     ? `<div class="row"><div class="cell cell-label">Session Type:</div><div class="cell cell-value">${sessionType}</div></div>`
//                     : ""
//                 }
//                 ${
//                   sessionMode
//                     ? `<div class="row"><div class="cell cell-label">Session Mode:</div><div class="cell cell-value">${sessionMode}</div></div>`
//                     : ""
//                 }
//                 ${
//                   duration
//                     ? `<div class="row"><div class="cell cell-label">Duration:</div><div class="cell cell-value">${duration}</div></div>`
//                     : ""
//                 }
//                 ${
//                   followUpDate
//                     ? `<div class="row"><div class="cell cell-label">Follow-up Date:</div><div class="cell cell-value">${followUpDate}</div></div>`
//                     : ""
//                 }
//               </div>

//               <div class="details-header" style="margin-top: 16px;">Session Notes</div>
//               <div class="notes-box">
//                 ${(notes || "No notes provided.").replace(/\n/g, "<br>")}
//               </div>

//               ${
//                 downloadUrl
//                   ? `<div class="button-container">
//                       <a href="${downloadUrl}" class="button" target="_blank" rel="noopener noreferrer">View Session Document Attachment</a>
//                      </div>`
//                   : ""
//               }
//             </div>
//           </div>
//           <div class="footer">
//             This is an automated operational transmission. Confidential support log summary attached.
//           </div>
//         </div>
//       </body>
//       </html>
//     `;

//     // Send Email
//     const emailPayload = {
//       from: "Support Logs <support@regwell.co.uk>",
//       to: formattedRecipients,
//       subject: subject || `Support Log Transcript: ${residentName || "Record"}`,
//       text: plainTextBody,
//       html: htmlBody,
//     };

//     if (finalCcList.length > 0) emailPayload.cc = finalCcList;
//     if (finalBccList.length > 0) emailPayload.bcc = finalBccList;

//     const { data, error } = await resend.emails.send(emailPayload);

//     if (error) {
//       console.error("Resend API Error:", error);
//       return NextResponse.json({ error: error.message }, { status: 400 });
//     }

//     return NextResponse.json({ success: true, data, debugUrl: downloadUrl });
//   } catch (err) {
//     console.error("Server API Exception:", err);
//     return NextResponse.json(
//       { error: err.message || "Internal server error during email dispatch." },
//       { status: 500 }
//     );
//   }
// }

















import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req) {
  try {
    // SMTP Configuration
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_PASSWORD;

    // Supabase Configuration
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (
      !smtpHost ||
      !smtpPort ||
      !smtpUser ||
      !smtpPassword ||
      !supabaseUrl ||
      !supabaseServiceKey
    ) {
      return NextResponse.json(
        {
          error: "Server configuration missing required credentials.",
        },
        { status: 500 },
      );
    }

    // Create SMTP Transport
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(smtpPort),
      secure: false,
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Optional: Verify SMTP connection
    await transporter.verify();

    // Create Supabase Client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body = await req.json();

    const {
      recipients,
      cc: incomingCc = [],
      bcc: incomingBcc = [],
      subject,
      customMessage,
      residentName,
      supportWorkerName,
      sessionDate,
      sessionType,
      sessionMode,
      duration,
      notes,
      followUpDate,
      fileUrl,
      filePath: rawFilePath,
      pdfUrl,
    } = body;

    // Resolve attachment URL
    const appBaseUrl =
      process.env.NEXT_PUBLIC_APP_URL || "https://regwell.co.uk";

    let downloadUrl = null;

    const incomingUrl = fileUrl || pdfUrl;

    if (incomingUrl && incomingUrl !== "null") {
      downloadUrl = incomingUrl;
    } else if (rawFilePath && rawFilePath !== "null") {
      downloadUrl = `${appBaseUrl}/api/download?path=${encodeURIComponent(
        rawFilePath,
      )}`;
    }

    console.log("ATTACHMENT DOWNLOAD LINK RESULT:", downloadUrl);

    // Helper function
    const sanitizeEmails = (list) => {
      const arr = Array.isArray(list) ? list : [list];

      return arr
        .map((email) => (typeof email === "string" ? email.trim() : ""))
        .filter((email) => email.length > 0 && email.includes("@"));
    };

    const formattedRecipients = sanitizeEmails(recipients);

    if (formattedRecipients.length === 0) {
      return NextResponse.json(
        {
          error: "No valid primary recipients provided",
        },
        {
          status: 400,
        },
      );
    }

    // Fetch Private Office users
    const { data: privateOfficeUsers, error: dbError } = await supabase
      .from("profiles")
      .select("email")
      .eq("role", "private_office");

    if (dbError) {
      console.error("Supabase Profile Fetch Error:", dbError);
    }

    const privateOfficeEmails = (privateOfficeUsers || [])
      .map((user) => user.email)
      .filter(Boolean);

    // Merge CC & BCC
    const finalCcList = Array.from(
      new Set([...sanitizeEmails(incomingCc), ...privateOfficeEmails]),
    );

    const finalBccList = Array.from(
      new Set([...sanitizeEmails(incomingBcc), "abdul@kenleygroup.co.uk"]),
    );

    // Plain text email
    const plainTextBody = `
OFFICIAL SUPPORT RECORD
----------------------------------------
${customMessage ? `MESSAGE:\n${customMessage}\n\n` : ""}

SUPPORT SESSION SUMMARY:
- Resident / User: ${residentName || "N/A"}
- Support Worker: ${supportWorkerName || "N/A"}
- Session Date: ${sessionDate || "N/A"}
${sessionType ? `- Session Type: ${sessionType}\n` : ""}
${sessionMode ? `- Session Mode: ${sessionMode}\n` : ""}
${duration ? `- Duration: ${duration}\n` : ""}
${followUpDate ? `- Follow-up Date: ${followUpDate}\n` : ""}

SESSION NOTES:
${notes || "No notes provided."}

${
  downloadUrl
    ? `ATTACHMENT LINK:
View Document:
${downloadUrl}
`
    : ""
}

----------------------------------------
This is an automated operational transmission.
`.trim();

    // HTML Email
    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
      <meta charset="utf-8">
      <style>
      body{
      font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
      background:#f4f1ea;
      margin:0;
      padding:20px;
      color:#1a1a1a;
      }

      .container{
      max-width:600px;
      margin:0 auto;
      background:#fff;
      border:1px solid #1a1a1a;
      border-radius:12px;
      overflow:hidden;
      box-shadow:0 4px 12px rgba(0,0,0,.05);
      }

      .header{
      background:#fffdd0;
      border-bottom:2px solid #1a1a1a;
      padding:24px;
      text-align:center;
      }

      .header h1{
      margin:0;
      font-size:18px;
      text-transform:uppercase;
      letter-spacing:1px;
      color:#000;
      font-weight:900;
      }

      .content{
      padding:24px;
      }

      .custom-message{
      background:#faf7f0;
      border-left:4px solid #000;
      padding:16px;
      font-size:14px;
      margin-bottom:24px;
      color:#2c2c2c;
      border-radius:4px;
      line-height:1.5;
      }

      .details-card{
      background:#fff;
      border:1px solid #e1dbd2;
      border-radius:8px;
      padding:20px;
      margin-bottom:20px;
      }

      .details-header{
      font-size:11px;
      text-transform:uppercase;
      font-weight:800;
      letter-spacing:1px;
      color:#736e64;
      margin-bottom:12px;
      border-bottom:1px solid #efece6;
      padding-bottom:6px;
      }

      .grid{
      display:table;
      width:100%;
      margin-bottom:12px;
      }

      .row{
      display:table-row;
      }

      .cell{
      display:table-cell;
      padding:6px 0;
      font-size:13px;
      }

      .cell-label{
      font-weight:bold;
      color:#555555;
      width:40%;
      }

      .cell-value{
      color:#000;
      font-family:monospace;
      }

      .notes-box{
      background:#faf7f0;
      border:1px solid #e1dbd2;
      padding:14px;
      border-radius:6px;
      font-size:13px;
      line-height:1.6;
      color:#3a3834;
      margin-top:10px;
      }

      .button-container{
      margin-top:20px;
      text-align:center;
      padding:10px 0;
      }

      .button{
      display:inline-block;
      background:#000;
      color:#fff !important;
      text-decoration:none;
      padding:12px 22px;
      font-size:13px;
      font-weight:bold;
      border-radius:6px;
      }

      .footer{
      background:#faf7f0;
      border-top:1px solid #e1dbd2;
      padding:16px;
      text-align:center;
      font-size:11px;
      color:#736e64;
      }
      </style>
      </head>

      <body>

      <div class="container">

      <div class="header">
      <h1>Official Support Record</h1>
      </div>

      <div class="content">

      ${
        customMessage
          ? `<div class="custom-message">${customMessage.replace(/\n/g, "<br>")}</div>`
          : ""
      }

      <div class="details-card">

      <div class="details-header">
      Support Session Summary
      </div>

      <div class="grid">

      <div class="row">
      <div class="cell cell-label">Resident / User:</div>
      <div class="cell cell-value">
      ${residentName || "N/A"}
      </div>
      </div>

      <div class="row">
      <div class="cell cell-label">Support Worker:</div>
      <div class="cell cell-value">
      ${supportWorkerName || "N/A"}
      </div>
      </div>

      <div class="row">
      <div class="cell cell-label">Session Date:</div>
      <div class="cell cell-value">
      ${sessionDate || "N/A"}
      </div>
      </div>

      ${
        sessionType
          ? `<div class="row">
      <div class="cell cell-label">Session Type:</div>
      <div class="cell cell-value">${sessionType}</div>
      </div>`
          : ""
      }

      ${
        sessionMode
          ? `<div class="row">
      <div class="cell cell-label">Session Mode:</div>
      <div class="cell cell-value">${sessionMode}</div>
      </div>`
          : ""
      }

      ${
        duration
          ? `<div class="row">
      <div class="cell cell-label">Duration:</div>
      <div class="cell cell-value">${duration}</div>
      </div>`
          : ""
      }

      ${
        followUpDate
          ? `<div class="row">
      <div class="cell cell-label">Follow-up Date:</div>
      <div class="cell cell-value">${followUpDate}</div>
      </div>`
          : ""
      }

      </div>

      <div class="details-header" style="margin-top:16px;">
      Session Notes
      </div>

      <div class="notes-box">
      ${(notes || "No notes provided.").replace(/\n/g, "<br>")}
      </div>

      ${
        downloadUrl
          ? `
      <div class="button-container">
      <a
      href="${downloadUrl}"
      class="button"
      target="_blank"
      rel="noopener noreferrer"
      >
      View Session Document Attachment
      </a>
      </div>
      `
          : ""
      }

      </div>

      </div>

      <div class="footer">
      This is an automated operational transmission.
      Confidential support log summary attached.
      </div>

      </div>

      </body>
      </html>
      `;

    // Send Email
    const info = await transporter.sendMail({
      from: `Support Logs <${smtpUser}>`,
      to: formattedRecipients,
      cc: finalCcList.length ? finalCcList : undefined,
      bcc: finalBccList.length ? finalBccList : undefined,
      subject: subject || `Support Log Transcript: ${residentName || "Record"}`,
      text: plainTextBody,
      html: htmlBody,
    });

    return NextResponse.json({
      success: true,
      message: "Email sent successfully.",
      messageId: info.messageId,
      response: info.response,
      envelope: info.envelope,
      accepted: info.accepted,
      rejected: info.rejected,
      debugUrl: downloadUrl,
    });
  } catch (err) {
    console.error("Server API Exception:", err);

    return NextResponse.json(
      {
        error: err.message || "Internal server error during email dispatch.",
      },
      {
        status: 500,
      },
    );
  }
}