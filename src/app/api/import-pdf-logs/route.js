// import { NextResponse } from "next/server";
// import { createClient } from "@supabase/supabase-js";

// // ==============================
// // Fix missing browser globals
// // ==============================
// if (typeof global.DOMMatrix === "undefined") {
//   global.DOMMatrix = class DOMMatrix {};
// }
// if (typeof global.Path2D === "undefined") {
//   global.Path2D = class Path2D {};
// }

// // ==============================
// // PDF.js Next.js Server Import
// // ==============================
// // Import the core legacy library which runs natively in Node environments
// import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

// // Explicitly tell PDF.js not to look for an external worker file.
// // We provide an empty string so it doesn't try to look up undefined paths in your .next folder.
// pdfjsLib.GlobalWorkerOptions.workerSrc = "";

// // ==============================
// // Supabase setup
// // ==============================
// const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// const supabaseKey =
//   process.env.SUPABASE_SERVICE_ROLE_KEY ||
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// const supabase = createClient(supabaseUrl, supabaseKey);

// // ==============================
// // API Route
// // ==============================
// export async function POST(request) {
//   try {
//     const serviceUserId = request.headers.get("x-service-user-id");
//     if (!serviceUserId) {
//       return NextResponse.json(
//         { error: "Missing Service User ID header" },
//         { status: 400 }
//       );
//     }

//     const arrayBuffer = await request.arrayBuffer();
//     if (arrayBuffer.byteLength === 0) {
//       return NextResponse.json(
//         { error: "Uploaded PDF file is empty" },
//         { status: 400 }
//       );
//     }

//     // ==========================
//     // Load PDF document 
//     // ==========================
//     const loadingTask = pdfjsLib.getDocument({
//       data: new Uint8Array(arrayBuffer),
//       disableWorker: true,        // CRITICAL: Forces execution directly in this main thread loop
//       stopAtErrors: true,
//       useWorkerFetch: false,
//       isEvalSupported: false,
//     });

//     const pdf = await loadingTask.promise;

//     // ==========================
//     // Extract all text
//     // ==========================
//     let fullText = "";
//     for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
//       const page = await pdf.getPage(pageNum);
//       const textContent = await page.getTextContent();
//       const pageText = textContent.items
//         .map((item) => item.str)
//         .join(" ");
//       fullText += pageText + "\n";
//     }

//     // ==========================
//     // Parse PDF data
//     // ==========================
//     const parsedRows = [];
//     const dateRegex = /(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/g;
//     const lines = fullText
//       .split("\n")
//       .map((line) => line.trim())
//       .filter(Boolean);

//     for (let i = 0; i < lines.length; i++) {
//       const line = lines[i];
//       const dateMatch = line.match(dateRegex);

//       if (dateMatch) {
//         const supportDate = dateMatch[0];
//         const details = lines[i + 1] || "";
//         const logType = lines[i + 2] || "Support";
//         const duration = lines[i + 3] || "0 mins";
//         const mode = lines[i + 4] || "In Person";
//         const creator = lines[i + 5] || "System Import";

//         if (
//           !details.toLowerCase().includes("details") &&
//           !supportDate.toLowerCase().includes("date")
//         ) {
//           let formattedDate = supportDate;
//           try {
//             const parts = supportDate.split(/[-/.]/);
//             if (parts.length === 3) {
//               const day = parts[0].padStart(2, "0");
//               const month = parts[1].padStart(2, "0");
//               const year =
//                 parts[2].length === 2 ? `20${parts[2]}` : parts[2];
//               formattedDate = `${year}-${month}-${day}`;
//             }
//           } catch (err) {
//             formattedDate = new Date().toISOString().split("T")[0];
//           }

//           parsedRows.push({
//             service_user_id: serviceUserId,
//             session_date: formattedDate,
//             notes: details,
//             session_type: logType,
//             session_mode: mode,
//             duration: duration,
//             support_worker_name: creator.replace(/[^a-zA-Z0-9 ]/g, ""),
//           });

//           i += 4;
//         }
//       }
//     }

//     if (parsedRows.length === 0) {
//       return NextResponse.json(
//         { error: "No log entries found matching the PDF layout." },
//         { status: 422 }
//       );
//     }

//     // ==========================
//     // Insert into Supabase
//     // ==========================
//     const { data: insertedData, error } = await supabase
//       .from("support_logs")
//       .insert(parsedRows)
//       .select();

//     if (error) throw error;

//     return NextResponse.json({
//       success: true,
//       count: insertedData.length,
//       data: insertedData,
//     });
//   } catch (error) {
//     console.error("PDF Parse Execution Error:", error);
//     return NextResponse.json(
//       { error: error.message || "Unknown server error" },
//       { status: 500 }
//     );
//   }
// }

import React from 'react'

const route = () => {
  return (
    <div>route</div>
  )
}

export default route