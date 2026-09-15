// import { NextResponse } from "next/server";
// import pdf from "pdf-parse-fork"; 
// import { createClient } from "@supabase/supabase-js";
import { requireServerPermission } from "@/lib/serverAuthorization";

// export async function POST(request) {
//   try {
//     // 1. Extract Bearer Token from network headers
//     const authHeader = request.headers.get("Authorization");
//     const token = authHeader?.split(" ")[1];

//     if (!token) {
//       return NextResponse.json({ error: "Unauthorized: Missing access token header" }, { status: 401 });
//     }

//     // 2. Initialize an authenticated Supabase instance matching the worker's user context
//     const supabase = createClient(
//       process.env.NEXT_PUBLIC_SUPABASE_URL,
//       process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
//       {
//         global: {
//           headers: { Authorization: `Bearer ${token}` },
//         },
//       }
//     );

//     // 3. Resolve logged in User info from token handshake
//     const { data: { user }, error: authError } = await supabase.auth.getUser();
//     if (authError || !user) {
//       return NextResponse.json({ error: "Unauthorized: Invalid session or credentials" }, { status: 401 });
//     }
//     const loggedInWorkerId = user.id;

//     // 4. Retrieve form payload files
//     const formData = await request.formData();
//     const file = formData.get("file");
//     const serviceUserId = formData.get("residentId");

//     if (!file) {
//       return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
//     }
//     if (!serviceUserId) {
//       return NextResponse.json({ error: "Service User ID is missing" }, { status: 400 });
//     }

//     // 5. Binary text extraction via memory buffers
//     const bytes = await file.arrayBuffer();
//     const buffer = Buffer.from(bytes);
//     const pdfData = await pdf(buffer);
//     const rawText = pdfData.text;

//     // 6. Execute loop parsing both spreadsheet column data and loose paragraphs
//     const parsedLogs = parsePdfTextToLogs(rawText, serviceUserId, loggedInWorkerId);

//     if (parsedLogs.length === 0) {
//       return NextResponse.json({ error: "No valid logs found in PDF layout" }, { status: 400 });
//     }

//     // 7. 💡 BATCHED CHUNKING INSERT (Fixes ECONNRESET / Timeouts)
//     // Instead of inserting all rows at once, we insert them in batches of 50 rows
//     const CHUNK_SIZE = 50;
//     let totalInsertedCount = 0;

//     for (let i = 0; i < parsedLogs.length; i += CHUNK_SIZE) {
//       const batch = parsedLogs.slice(i, i + CHUNK_SIZE);

//       const { data, error } = await supabase
//         .from("support_logs") 
//         .insert(batch)
//         .select("id"); // Requesting only the small 'id' field back reduces network payload weight

//       if (error) {
//         console.error(`Supabase Batch Insert Error at index ${i}:`, error);
//         return NextResponse.json({ error: `Database Batch Save Error: ${error.message}` }, { status: 500 });
//       }

//       totalInsertedCount += data ? data.length : batch.length;
//     }

//     return NextResponse.json({ success: true, count: totalInsertedCount });
//   } catch (error) {
//     console.error("Import processing operations failed:", error);
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   }
// }

// /**
//  * Structural parser decoding CSV grid arrays and loose multi-line content flows
//  */
// function parsePdfTextToLogs(text, serviceUserId, loggedInWorkerId) {
//   const lines = text.split("\n");
//   const logs = [];
//   const dateRegex = /(\d{2}\/\d{2}\/\d{4})/; 
  
//   let currentLog = null;

//   for (let i = 0; i < lines.length; i++) {
//     const line = lines[i].trim();
//     if (!line || line.startsWith("--- PAGE") || line.startsWith("Organisation:") || line.startsWith("Service User:")) {
//       continue;
//     }

//     const match = line.match(dateRegex);

//     if (match) {
//       if (currentLog) {
//         logs.push(cleanLogObject(currentLog, serviceUserId, loggedInWorkerId));
//       }

//       const extractedDate = match[1];

//       if (line.includes(`","`)) {
//         const parts = line.split(`","`);
//         currentLog = {
//           session_date: extractedDate,
//           notes: parts[1] || "",
//           session_type: parts[2] || "Support",
//           duration: parts[3] || "N/A",
//           session_mode: parts[4] || "In Person",
//           support_worker_name: parts[8] || "System-Import"
//         };
//       } else {
//         const cleanNotes = line.replace(dateRegex, "").replace(/"/g, "").trim();
//         let mode = "In Person";
//         if (line.toLowerCase().includes("by phone")) mode = "By Phone";
//         if (line.toLowerCase().includes("indirect")) mode = "Indirect";

//         currentLog = {
//           session_date: extractedDate,
//           notes: cleanNotes,
//           session_type: "Support",
//           duration: "N/A",
//           session_mode: mode,
//           support_worker_name: "System-Import"
//         };
//       }
//     } else if (currentLog) {
//       const cleanOverflow = line.replace(/^,"|",+$/g, "").replace(/"/g, "").trim();
      
//       if (cleanOverflow.startsWith("Support") || cleanOverflow.startsWith("Room Check")) {
//         const parts = cleanOverflow.split(" ");
//         currentLog.session_type = parts[0] || currentLog.session_type;
//         if (cleanOverflow.includes("mins")) {
//           currentLog.duration = parts.slice(1, 3).join(" ");
//         }
//         if (cleanOverflow.toLowerCase().includes("by phone")) currentLog.session_mode = "By Phone";
//       } else if (/^[A-Z]{3,}[0-9]*$/.test(cleanOverflow) && cleanOverflow.length < 15) {
//         currentLog.support_worker_name = cleanOverflow;
//       } else {
//         currentLog.notes += " " + cleanOverflow;
//       }
//     }
//   }

//   if (currentLog) {
//     logs.push(cleanLogObject(currentLog, serviceUserId, loggedInWorkerId));
//   }

//   return logs;
// }

// /**
//  * Standardizes schema fields and outputs explicit Postgres types
//  */
// function cleanLogObject(log, serviceUserId, loggedInWorkerId) {
//   const [day, month, year] = log.session_date.split("/");
  
//   let finalizedNotes = log.notes
//     .replace(/\\n/g, " ")
//     .replace(/\s+/g, " ")
//     .trim();

//   return {
//     service_user_id: serviceUserId,               
//     support_worker_id: loggedInWorkerId,         
//     session_date: `${year}-${month}-${day}`,     
//     notes: finalizedNotes || "No details provided.",
//     session_type: log.session_type.replace(/"/g, "").trim() || "Support",
//     session_mode: log.session_mode.replace(/"/g, "").trim() || "In Person",
//     duration: log.duration.replace(/"/g, "").trim() || "N/A",
//     support_worker_name: log.support_worker_name.replace(/"/g, "").trim() || "Staff"
//   };
// }



import { NextResponse } from "next/server";
import pdf from "pdf-parse-fork"; 
import { createClient } from "@supabase/supabase-js";
import { requireServerPermission } from "@/lib/serverAuthorization";

/**
 * POST: Handles parsing and batched saving of PDF documents
 */
export async function POST(request) {
  const auth = await requireServerPermission("support_logs.create");
  if (!auth.allowed) {
    return NextResponse.json({ error: auth.error || "Forbidden" }, { status: auth.user ? 403 : 401 });
  }

  try {
    // 1. Extract Bearer Token from network headers
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
      return NextResponse.json({ error: "Unauthorized: Missing access token header" }, { status: 401 });
    }

    // 2. Initialize an authenticated Supabase instance matching the worker's user context
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        global: {
          headers: { Authorization: `Bearer ${token}` },
        },
      }
    );

    // 3. Resolve logged in User info from token handshake
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized: Invalid session or credentials" }, { status: 401 });
    }
    const loggedInWorkerId = user.id;

    // 4. Retrieve form payload files
    const formData = await request.formData();
    const file = formData.get("file");
    const serviceUserId = formData.get("residentId");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (!serviceUserId) {
      return NextResponse.json({ error: "Service User ID is missing" }, { status: 400 });
    }

    // 5. Binary text extraction via memory buffers
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const pdfData = await pdf(buffer);
    const rawText = pdfData.text;

    // 6. Execute structural regex decoding loop 
    const parsedLogs = parsePdfTextToLogs(rawText, serviceUserId, loggedInWorkerId);

    if (parsedLogs.length === 0) {
      return NextResponse.json({ error: "No valid logs found in PDF layout" }, { status: 400 });
    }

    // 7. BATCHED CHUNKING INSERT (Fixes ECONNRESET / Timeouts)
    const CHUNK_SIZE = 50;
    let totalInsertedCount = 0;

    for (let i = 0; i < parsedLogs.length; i += CHUNK_SIZE) {
      const batch = parsedLogs.slice(i, i + CHUNK_SIZE);

      const { data, error } = await supabase
        .from("support_logs") 
        .insert(batch)
        .select("id"); 

      if (error) {
        console.error(`Supabase Batch Insert Error at index ${i}:`, error);
        return NextResponse.json({ error: `Database Batch Save Error: ${error.message}` }, { status: 500 });
      }

      totalInsertedCount += data ? data.length : batch.length;
    }

    return NextResponse.json({ success: true, count: totalInsertedCount });
  } catch (error) {
    console.error("Import processing operations failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * DELETE: Added endpoint option to clear logs directly from records grid 
 */
export async function DELETE(request) {
  const auth = await requireServerPermission("support_logs.delete");
  if (!auth.allowed) {
    return NextResponse.json({ error: auth.error || "Forbidden" }, { status: auth.user ? 403 : 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const logId = searchParams.get("id");

    if (!logId) {
      return NextResponse.json({ error: "Log ID parameter is required" }, { status: 400 });
    }

    const { error } = await auth.supabase
      .from("support_logs")
      .delete()
      .eq("id", logId);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "Log record deleted successfully" });
  } catch (error) {
    console.error("Deletion operations failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * Structural parser decoding CSV grid arrays and loose multi-line content flows
 */
function parsePdfTextToLogs(text, serviceUserId, loggedInWorkerId) {
  const lines = text.split("\n");
  const logs = [];
  const dateRegex = /(\d{2}\/\d{2}\/\d{4})/; 
  
  let currentLog = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Global row skips for document headers & noise paths
    if (!line || line.startsWith("--- PAGE") || line.startsWith("Organisation:") || line.startsWith("Service User:") || line.startsWith('"Support Date","Details"')) {
      continue;
    }

    const match = line.match(dateRegex);

    if (match) {
      // Save current processing node before creating a new one
      if (currentLog && !isDuplicate(logs, currentLog)) {
        logs.push(cleanLogObject(currentLog, serviceUserId, loggedInWorkerId));
      }

      const extractedDate = match[1];

      if (line.includes(`","`)) {
        // Structured raw line variant mapping
        const parts = line.split(`","`);
        currentLog = {
          session_date: extractedDate,
          notes: parts[1] || "",
          session_type: parts[2] || "Support",
          duration: parts[3] || "N/A",
          session_mode: parts[4] || "In Person",
          support_worker_name: parts[8] || "System-Import"
        };
      } else {
        // Loose line entry initiation block
        const cleanNotes = line.replace(dateRegex, "").replace(/"/g, "").trim();
        
        let mode = "In Person";
        if (line.toLowerCase().includes("by phone")) mode = "By Phone";
        if (line.toLowerCase().includes("indirect")) mode = "Indirect";

        currentLog = {
          session_date: extractedDate,
          notes: cleanNotes,
          session_type: "Support",
          duration: "N/A",
          session_mode: mode,
          support_worker_name: "System-Import"
        };
      }
    } else if (currentLog) {
      // Manage multi-line loose row parsing streams cleanly 
      const cleanOverflow = line.replace(/^,"|",+$/g, "").replace(/"/g, "").trim();
      
      if (!cleanOverflow) continue;

      // Capture isolated metadata signatures (e.g., "Support 45 mins By Phone" or "Room Check 60 mins Administration")
      const metaTypeRegex = /^(Support|Room Check|Administration)\s*(\d+\s*mins)?\s*(By Phone|Indirect|In Person)?/i;
      const workerSignatureRegex = /^[A-Z]{5,}[0-9]*$/; // Matches tracking keys like AKHANKH8 or ABATOOL

      if (metaTypeRegex.test(cleanOverflow)) {
        const metaMatch = cleanOverflow.match(metaTypeRegex);
        if (metaMatch[1]) currentLog.session_type = metaMatch[1].trim();
        
        // Dynamically parse explicit intervals
        if (cleanOverflow.includes("mins")) {
          const durationMatch = cleanOverflow.match(/(\d+\s*mins)/i);
          if (durationMatch) currentLog.duration = durationMatch[1].trim();
        }
        
        // Isolate interaction routing modes
        if (cleanOverflow.toLowerCase().includes("by phone")) currentLog.session_mode = "By Phone";
        if (cleanOverflow.toLowerCase().includes("indirect")) currentLog.session_mode = "Indirect";
        if (cleanOverflow.toLowerCase().includes("in person")) currentLog.session_mode = "In Person";
        
      } else if (workerSignatureRegex.test(cleanOverflow) || (cleanOverflow.length < 15 && /^[A-Z0-9]+$/.test(cleanOverflow))) {
        // Re-route processing string into worker column property block instead of notes
        currentLog.support_worker_name = cleanOverflow;
      } else {
        // Safe context checking to block meta trailing phrases leaking into description texts
        const lowerText = cleanOverflow.toLowerCase();
        if (
          lowerText.startsWith("support ") || 
          lowerText.includes("mins by phone") || 
          lowerText.includes("mins indirect")
        ) {
          continue; 
        }
        
        // Safe to attach context securely to log string
        currentLog.notes += " " + cleanOverflow;
      }
    }
  }

  // Push ultimate entry block into state arrays safely
  if (currentLog && !isDuplicate(logs, currentLog)) {
    logs.push(cleanLogObject(currentLog, serviceUserId, loggedInWorkerId));
  }

  return logs;
}

/**
 * Validation checker preventing sequence trace repetitions
 */
function isDuplicate(existingLogs, targetLog) {
  return existingLogs.some(log => 
    log.session_date === targetLog.session_date && 
    log.notes.trim().substring(0, 30) === targetLog.notes.trim().substring(0, 30)
  );
}

/**
 * Standardizes schema fields and outputs explicit Postgres types
 */
function cleanLogObject(log, serviceUserId, loggedInWorkerId) {
  const [day, month, year] = log.session_date.split("/");
  
  // Strip duplicate fragments from text bodies
  let finalizedNotes = log.notes
    .replace(/Support\s*\d+\s*mins\s*(By Phone|Indirect|In Person)?/gi, "")
    .replace(/[A-Z]{5,}\d*/g, "") 
    .replace(/\\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Strip trailing or loose formatting commas
  finalizedNotes = finalizedNotes.replace(/^,|,$/g, "").trim();

  return {
    service_user_id: serviceUserId,               
    support_worker_id: loggedInWorkerId,         
    session_date: `${year}-${month}-${day}`,     
    notes: finalizedNotes || "No details provided.",
    session_type: log.session_type.replace(/"/g, "").trim() || "Support",
    session_mode: log.session_mode.replace(/"/g, "").trim() || "In Person",
    duration: log.duration.replace(/"/g, "").trim() || "N/A",
    support_worker_name: log.support_worker_name.replace(/"/g, "").trim() || "Staff"
  };
}