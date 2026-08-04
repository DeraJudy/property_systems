"use client";

import {
  Edit,
  Trash2,
  Eye,
  Folder,
  MoreVertical,
  ArrowLeft,
  Plus,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

export default function FolderView({
  groupedExpenses,
  expandedProperty,
  setExpandedProperty,
  router,
  onDelete,
  setView,
  startCamera,
}) {
  return (
    <div className="space-y-8">
      {expandedProperty && (
        <Button
          variant="ghost"
          onClick={() => setExpandedProperty(null)}
          className="flex items-center gap-2 font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Expenses
        </Button>
      )}

      {!expandedProperty ? (
        Object.keys(groupedExpenses).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50">
            <Folder className="h-16 w-16 text-zinc-300 mb-4" />

            <h3 className="text-xl font-semibold text-zinc-700">
              No Expenses Found
            </h3>

            <p className="mt-2 max-w-md text-center text-sm text-zinc-500">
              There are no recorded expenses yet.
            </p>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="mt-6">
                  <Plus className="mr-2 h-4 w-4" />
                  New Expense
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="center">
                <DropdownMenuItem onClick={() => setView("form")}>
                  Manual Entry
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => startCamera()}>
                  Scan Receipt
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
            {Object.entries(groupedExpenses).map(([property, expenses]) => {
              const total = expenses.reduce(
                (sum, item) => sum + Number(item.amount || 0),
                0,
              );

              return (
                <div
                  key={property}
                  onClick={() => setExpandedProperty(property)}
                  className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
                >
                  <div className="relative">
                    <Folder
                      size={90}
                      className="text-amber-400 fill-amber-400 group-hover:text-amber-500 group-hover:fill-amber-500 transition-colors"
                    />

                    <div className="absolute inset-0 flex items-center justify-center pt-2">
                      <span className="text-[10px] font-black text-amber-900 bg-white/80 px-2 py-0.5 rounded-full">
                        {expenses.length}
                      </span>
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <p className="text-xs font-bold uppercase line-clamp-2">
                      {property}
                    </p>

                    <p className="text-[10px] text-gray-500">
                      £{total.toFixed(2)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* ===========================
            LEVEL 2 - EXPENSES
        ============================ */

        <div>
          <div className="mb-8">
            <h2 className="text-2xl font-bold">{expandedProperty}</h2>

            <p className="text-sm text-muted-foreground">
              {groupedExpenses[expandedProperty]?.length || 0} Expenses
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {groupedExpenses[expandedProperty]?.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20 rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50">
                <Folder className="h-16 w-16 text-zinc-300 mb-4" />

                <h3 className="text-xl font-semibold">No Expenses</h3>

                <p className="text-sm text-zinc-500 mt-2">
                  This property has no recorded expenses.
                </p>

                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => setExpandedProperty(null)}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Properties
                </Button>
              </div>
            ) : (
              groupedExpenses[expandedProperty].map((expense) => (
                <div
                  key={expense.id}
                  className="group rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {expense.supplier || "Unknown Supplier"}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {expense.category}
                      </p>
                    </div>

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

                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => {
                            onDelete(expense);
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="mt-6">
                    <div className="text-3xl font-bold">
                      £{Number(expense.amount || 0).toFixed(2)}
                    </div>

                    <div className="mt-4 flex justify-between text-sm text-gray-500">
                      <span>
                        {expense.expense_date
                          ? new Date(expense.expense_date).toLocaleDateString()
                          : "-"}
                      </span>

                      <span>
                        {expense.attachments?.length || 0} Receipt
                        {(expense.attachments?.length || 0) !== 1 ? "s" : ""}
                      </span>
                    </div>

                    {expense.notes && (
                      <div
                        className="mt-4 text-sm text-gray-600 line-clamp-3"
                        dangerouslySetInnerHTML={{
                          __html: expense.notes,
                        }}
                      />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
