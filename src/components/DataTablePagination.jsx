"use client";

import React from "react";
import { ChevronsLeft, ChevronsRight } from "lucide-react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function DataTablePagination({
  page,
  pageSize,
  totalCount,

  onPageChange,
  onPageSizeChange,

  itemName = "records",

  pageSizeOptions = [4, 10, 20, 30, 50, 100],

  showRowsPerPage = true,
  showRecordCount = true,

  isLoading = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, i) => i + 1,
  ).filter((p) => {
    if (totalPages <= 7) return true;

    return p === 1 || p === totalPages || Math.abs(page - p) <= 1;
  });

  return (
    <div className="border-t bg-background px-6 py-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        {/* LEFT */}

        {showRecordCount && (
          <div className="text-sm text-muted-foreground">
            {isLoading ? (
              "Loading..."
            ) : (
              <>
                Showing{" "}
                <span className="font-semibold text-foreground">{start}</span>
                {" - "}
                <span className="font-semibold text-foreground">{end}</span>
                {" of "}
                <span className="font-semibold text-foreground">
                  {totalCount}
                </span>{" "}
                {itemName}
              </>
            )}
          </div>
        )}

        {/* RIGHT */}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-end">
          {/* ROWS PER PAGE */}

          {showRowsPerPage && (
            <div className="flex items-center gap-3">
              <span className="whitespace-nowrap text-sm text-muted-foreground">
                Rows per page
              </span>

              <Select
                value={pageSize.toString()}
                onValueChange={(value) => onPageSizeChange(Number(value))}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={size.toString()}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* PAGINATION */}

          <Pagination className="justify-end">
            <PaginationContent>
              {/* FIRST */}

              <PaginationItem>
                <PaginationLink
                  href="#"
                  aria-label="First Page"
                  className={
                    page === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    onPageChange(1);
                  }}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </PaginationLink>
              </PaginationItem>

              {/* PREVIOUS */}

              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-label="Previous Page"
                  className={
                    page === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                  onClick={(e) => {
                    e.preventDefault();

                    if (page > 1) {
                      onPageChange(page - 1);
                    }
                  }}
                />
              </PaginationItem>

              {/* PAGE NUMBERS */}

              {pageNumbers.map((p, index) => (
                <React.Fragment key={p}>
                  {index > 0 &&
                    pageNumbers[index] - pageNumbers[index - 1] > 1 && (
                      <PaginationItem>
                        <PaginationEllipsis />
                      </PaginationItem>
                    )}

                  <PaginationItem>
                    <PaginationLink
                      href="#"
                      isActive={page === p}
                      onClick={(e) => {
                        e.preventDefault();
                        onPageChange(p);
                      }}
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                </React.Fragment>
              ))}

              {/* NEXT */}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-label="Next Page"
                  className={
                    page >= totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                  onClick={(e) => {
                    e.preventDefault();

                    if (page < totalPages) {
                      onPageChange(page + 1);
                    }
                  }}
                />
              </PaginationItem>

              {/* LAST */}

              <PaginationItem>
                <PaginationLink
                  href="#"
                  aria-label="Last Page"
                  className={
                    page >= totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    onPageChange(totalPages);
                  }}
                >
                  <ChevronsRight className="h-4 w-4" />
                </PaginationLink>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  );
}
