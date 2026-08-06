"use client";

import { Button } from "@/components/ui/button";
import {
  FileText,
  FileImage,
  FileSpreadsheet,
  FileArchive,
  Eye,
} from "lucide-react";

export default function AttachmentCard({ file, onView }) {
  const extension =
    file?.name?.split(".").pop()?.toLowerCase() ||
    file?.type?.split("/").pop() ||
    "";

  const getIcon = () => {
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension))
      return <FileImage className="h-8 w-8 text-blue-600" />;

    if (["xls", "xlsx", "csv"].includes(extension))
      return <FileSpreadsheet className="h-8 w-8 text-green-600" />;

    if (["zip", "rar"].includes(extension))
      return <FileArchive className="h-8 w-8 text-orange-600" />;

    return <FileText className="h-8 w-8 text-red-600" />;
  };

  return (
    <div className="flex items-center justify-between rounded-lg border bg-white p-4">
      <div className="flex items-center gap-4">
        {getIcon()}

        <div>
          <p className="font-medium">{file.name}</p>

          <p className="text-xs text-muted-foreground">
            {extension.toUpperCase()}
          </p>
        </div>
      </div>

      <Button variant="outline" onClick={() => onView(file.url)}>
        <Eye className="mr-2 h-4 w-4" />
        View
      </Button>
    </div>
  );
}
