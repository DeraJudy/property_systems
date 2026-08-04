"use client";

import {
  Edit,
  Trash2,
  Eye,
  Folder,
  MoreVertical,
  ArrowLeft,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import EmptyExpenses from "./EmptyExpenses";

import { Button } from "@/components/ui/button";
import FolderSkeleton from "./FolderSkeleton";

export default function FolderView({
  groupedExpenses,
  expandedProperty,
  setExpandedProperty,
  router,
  onDelete,
  setView,
  startCamera,
  loading,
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
        loading ? (
          <FolderSkeleton />
        ) : Object.keys(groupedExpenses).length === 0 ? (
          <EmptyExpenses setView={setView} startCamera={startCamera} />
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
                      className="text-zinc-800 fill-zinc-800 group-hover:text-black group-hover:fill-black transition-all duration-200"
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
              <EmptyExpenses setExpandedProperty={setExpandedProperty} />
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

                        <DropdownMenuItem
                          onClick={() => {
                            const params = new URLSearchParams();
                            router.push(
                              `/expenses/${expense.id}/edit?${params.toString()}`,
                            );
                          }}
                        >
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
