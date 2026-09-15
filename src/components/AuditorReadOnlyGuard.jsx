"use client";

import { useEffect } from "react";
import { usePermissions } from "@/context/PermissionsContext";

const MUTATION_WORDS = /\b(add|create|new|edit|update|save|delete|remove|upload|import|notify|raise|assign|unassign|transfer|approve|reject|submit)\b/i;

export default function AuditorReadOnlyGuard() {
  const { isReadOnlyAuditor } = usePermissions();

  useEffect(() => {
    if (!isReadOnlyAuditor) return;
    const mark = () => {
      document.querySelectorAll('button, a, input[type="file"], [role="button"]').forEach((el) => {
        const text = [el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].filter(Boolean).join(" ").trim();
        const href = el.getAttribute("href") || "";
        const mutationHref = /\/(add|new|edit|create|update)(\/|$)/i.test(href);
        if (el.matches('input[type="file"]') || MUTATION_WORDS.test(text) || mutationHref) {
          el.setAttribute("data-auditor-mutation", "true");
          el.style.setProperty("display", "none", "important");
        }
      });
    };
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isReadOnlyAuditor]);

  return null;
}
