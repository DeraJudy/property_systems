"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import EmptyExpenses from "./EmptyExpenses";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

import { MoreVertical, Edit, Trash2, Eye, ReceiptText } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ListExpenses({
  filteredExpenses,
  paginatedExpenses,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  totalCount,
  onDelete,
  router,
  setView,
  startCamera,
}) {
  return (
    <Card className="border-black/10 bg-white shadow-sm overflow-hidden">
      <CardHeader className="border-b border-black/10">
        <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
          <ReceiptText className="h-5 w-5" />
          Expense Directory
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-black/5">
              <TableHead className="font-black">Supplier</TableHead>
              <TableHead className="font-black">Property</TableHead>
              <TableHead className="font-black">Category</TableHead>
              <TableHead className="font-black">Amount</TableHead>
              <TableHead className="font-black">Date</TableHead>
              <TableHead className="font-black">Receipts</TableHead>
              <TableHead className="text-right font-black">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredExpenses.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-16 text-muted-foreground"
                >
                  <EmptyExpenses setView={setView} startCamera={startCamera} />
                </TableCell>
              </TableRow>
            ) : (
              paginatedExpenses.map((expense) => (
                <TableRow
                  key={expense.id}
                  className="hover:bg-muted/40 transition-colors"
                >
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold">
                        {expense.supplier || "Unknown Supplier"}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        {expense.reference || expense.invoice_number || ""}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline">
                      {expense.properties?.property_name || "Unassigned"}
                    </Badge>
                  </TableCell>

                  <TableCell>{expense.category || "-"}</TableCell>

                  <TableCell>
                    <span className="font-bold">
                      £{Number(expense.amount || 0).toFixed(2)}
                    </span>
                  </TableCell>

                  <TableCell>
                    {expense.expense_date
                      ? new Date(expense.expense_date).toLocaleDateString()
                      : "-"}
                  </TableCell>

                  <TableCell>
                    <Badge variant="secondary">
                      {expense.attachments?.length || 0}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            const params = new URLSearchParams();
                            router.push(
                              `/expenses/${expense.id}?${params.toString()}`,
                            );
                          }}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() =>
                            router.push(`/expenses/${expense.id}/edit`)
                          }
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => {
                            onDelete(expense);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-white">
          <div className="text-xs text-muted-foreground">
            Showing{" "}
            <strong>
              {filteredExpenses.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
            </strong>{" "}
            to{" "}
            <strong>{Math.min(currentPage * itemsPerPage, totalCount)}</strong>{" "}
            of <strong>{totalCount}</strong> expenses
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            >
              Previous
            </Button>

            <span className="text-sm font-medium">
              Page {currentPage} of{" "}
              {Math.max(1, Math.ceil(totalCount / itemsPerPage))}
            </span>

            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= Math.ceil(totalCount / itemsPerPage)}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
