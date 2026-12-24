"use client";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/app/utils/cn";

const PAGE_SIZE_OPTIONS = [12, 16, 24, 32];

interface CatalogPaginationProps {
  safePage: number;
  totalPages: number;
  itemsPerPage: number;
  totalFiltered: number;
  pageNumbers: readonly (number | "...")[];
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (size: number) => void;
}

export default function CatalogPagination({
  safePage,
  totalPages,
  itemsPerPage,
  totalFiltered,
  pageNumbers,
  onPageChange,
  onItemsPerPageChange,
}: CatalogPaginationProps) {
  const goToPage = (page: number) => {
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--c-line)] pt-7">
      <div className="flex items-center gap-2 text-xs text-[var(--c-muted)]">
        <span>Per page:</span>
        <select
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          aria-label="Items per page"
          className="h-9 rounded-sm border border-[var(--c-line-strong)] bg-white px-2.5 text-xs font-semibold text-[#11161e] focus:border-[#2563eb] focus:outline-none cursor-pointer tabular-nums"
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      {totalPages > 1 && (
        <Pagination className="w-auto mx-0">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (safePage > 1) goToPage(safePage - 1);
                }}
                className={cn(
                  safePage === 1 && "pointer-events-none opacity-40",
                )}
              />
            </PaginationItem>

            <div className="hidden sm:flex items-center gap-1">
              {pageNumbers.map((page, idx) =>
                page === "..." ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      isActive={safePage === page}
                      onClick={(e) => {
                        e.preventDefault();
                        goToPage(page);
                      }}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}
            </div>

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (safePage < totalPages) goToPage(safePage + 1);
                }}
                className={cn(
                  safePage === totalPages && "pointer-events-none opacity-40",
                )}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <span className="text-xs text-[var(--c-muted)] tabular-nums">
        {(safePage - 1) * itemsPerPage + 1} to{" "}
        {Math.min(safePage * itemsPerPage, totalFiltered)} of {totalFiltered}
      </span>
    </div>
  );
}
