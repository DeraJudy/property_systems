"use client";

import React from "react";
import { Plus, Edit } from "lucide-react";

export default function IndependenceJourneyTab({
  id,
  independenceMilestones,
  progressPercentage,
  router,
  IndependenceTimeline, // <-- Accept it as a prop from the parent file
}) {
  return (
    <div className="space-y-6">
      {/* If the component exists, render it safely */}
      {IndependenceTimeline && (
        <IndependenceTimeline
          id={id}
          sessions={independenceMilestones}
          progress={progressPercentage}
          onAddClick={() => router.push(`/service-users/${id}/independence/new`)}
        />
      )}
    </div>
  );
}