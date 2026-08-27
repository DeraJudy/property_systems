import { supabase } from "@/lib/supabase";

const SESSION_KEY = "kenley_audit_session_id";

function getAuditSessionId() {
  if (typeof window === "undefined") return null;

  let id = window.sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

function getDeviceInfo() {
  if (typeof window === "undefined") return {};
  return {
    platform: navigator.platform || null,
    language: navigator.language || null,
    screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
    touch_points: navigator.maxTouchPoints || 0,
  };
}

export async function auditEvent({
  eventType,
  action = null,
  targetType = null,
  targetName = null,
  recordId = null,
  reason = null,
  failureReason = null,
  success = true,
  requestId = null,
  endpoint = null,
  httpMethod = null,
  metadata = {},
} = {}) {
  if (!eventType) return { error: new Error("eventType is required") };

  const { data, error } = await supabase.rpc("record_audit_event", {
    p_event_type: eventType,
    p_action: action,
    p_target_type: targetType,
    p_target_name: targetName,
    p_record_id: recordId == null ? null : String(recordId),
    p_reason: reason,
    p_failure_reason: failureReason,
    p_success: success,
    p_session_id: getAuditSessionId(),
    p_request_id: requestId,
    p_endpoint: endpoint || (typeof window !== "undefined" ? window.location.pathname : null),
    p_http_method: httpMethod || (typeof window !== "undefined" ? "CLIENT" : null),
    p_metadata: metadata,
    p_device_info: getDeviceInfo(),
  });

  return { data, error };
}

export const audit = {
  loginSuccess: (metadata = {}) => auditEvent({ eventType: "LOGIN", action: "LOGIN", metadata }),
  loginFailure: (failureReason, metadata = {}) =>
    auditEvent({ eventType: "LOGIN_FAILED", action: "LOGIN", success: false, failureReason, metadata }),
  logout: (metadata = {}) => auditEvent({ eventType: "LOGOUT", action: "LOGOUT", metadata }),
  passwordChanged: (metadata = {}) =>
    auditEvent({ eventType: "PASSWORD_CHANGED", action: "PASSWORD_CHANGE", metadata }),
  export: (targetName, metadata = {}) =>
    auditEvent({ eventType: "EXPORT", action: "EXPORT", targetType: "EXPORT", targetName, metadata }),
  download: (targetName, recordId = null, metadata = {}) =>
    auditEvent({ eventType: "DOWNLOAD", action: "DOWNLOAD", targetType: "FILE", targetName, recordId, metadata }),
  upload: (targetName, recordId = null, metadata = {}) =>
    auditEvent({ eventType: "UPLOAD", action: "UPLOAD", targetType: "FILE", targetName, recordId, metadata }),
  sensitiveView: (targetType, targetName, recordId, metadata = {}) =>
    auditEvent({ eventType: "SENSITIVE_VIEW", action: "VIEW", targetType, targetName, recordId, metadata }),
  bulk: (action, targetType, targetName, metadata = {}) =>
    auditEvent({ eventType: "BULK_OPERATION", action, targetType, targetName, metadata }),
  crudFailure: (action, targetType, targetName, failureReason, metadata = {}) =>
    auditEvent({
      eventType: "CRUD_FAILED",
      action,
      targetType,
      targetName,
      success: false,
      failureReason,
      metadata,
    }),
  api: (action, endpoint, success = true, metadata = {}, failureReason = null) =>
    auditEvent({
      eventType: "API_ACTIVITY",
      action,
      endpoint,
      httpMethod: action,
      success,
      failureReason,
      metadata,
    }),
  approval: (approved, targetType, targetName, recordId, reason, metadata = {}) =>
    auditEvent({
      eventType: approved ? "APPROVED" : "REJECTED",
      action: approved ? "APPROVE" : "REJECT",
      targetType,
      targetName,
      recordId,
      reason,
      metadata,
    }),
};
