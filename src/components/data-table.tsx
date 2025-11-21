"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

type Align = "left" | "center" | "right";

export type Column<T> = {
  /** Judul kolom di header */
  header: React.ReactNode;
  /** Render cell per baris */
  cell: (row: T, rowIndex: number) => React.ReactNode;
  /** Lebar opsional (px) */
  width?: number;
  /** Alignment opsional */
  align?: Align;
  /** Optional className untuk TableCell */
  className?: string;
};

export type DataTableProps<T> = {
  /** Data baris */
  data: T[];
  /** Definisi kolom */
  columns: Column<T>[];
  /** Halaman saat ini (1-based) */
  page: number;
  /** Item per halaman */
  perPage: number;
  /** Callback ubah halaman */
  onPageChange: (nextPage: number) => void;
  /** Callback ubah perPage */
  onPerPageChange: (n: number) => void;
  /** Opsi perPage yang ditampilkan */
  perPageOptions?: number[];

  /** Jika backend menyediakan total item */
  total?: number;
  /** Kalau tidak ada total, kamu bisa kasih hasNext (heuristic: ada halaman berikutnya?) */
  hasNext?: boolean;

  /** Render skeleton/loading di luar komponen ini (disarankan) */
  emptyMessage?: React.ReactNode;
  /** Key extractor; default: index-based (tidak disarankan), lebih baik beri id */
  getRowKey?: (row: T, index: number) => React.Key;

  /** Optional ekstra di luar tabel (mis. di header card)—tidak dipakai di sini sesuai permintaan */
};

export default function DataTable<T>(props: DataTableProps<T>) {
  const {
    data,
    columns,
    page,
    perPage,
    onPageChange,
    onPerPageChange,
    perPageOptions = [5, 10, 20, 50],
    total,
    hasNext,
    emptyMessage = (
      <TableRow>
        <TableCell colSpan={columns.length} className="text-center py-8">
          No data.
        </TableCell>
      </TableRow>
    ),
    getRowKey,
  } = props;

  // Pagination logic:
  const canPrev = page > 1;

  // Jika ada total → hitung totalPages
  const totalPages =
    typeof total === "number"
      ? Math.max(1, Math.ceil(total / perPage))
      : undefined;

  const canNext =
    typeof totalPages === "number"
      ? page < totalPages
      : Boolean(hasNext ?? data?.length === perPage); // fallback heuristic

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col, i) => (
              <TableHead
                key={i}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.length
            ? data.map((row, idx) => (
                <TableRow key={getRowKey ? getRowKey(row, idx) : idx}>
                  {columns.map((col, cidx) => (
                    <TableCell
                      key={cidx}
                      className={col.className}
                      style={col.width ? { width: col.width } : undefined}
                    >
                      <div
                        className={
                          col.align === "center"
                            ? "text-center"
                            : col.align === "right"
                            ? "text-right"
                            : "text-left"
                        }
                      >
                        {col.cell(row, idx)}
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : emptyMessage}
        </TableBody>
      </Table>

      {/* Footer: per-page + pager */}
      <div className="flex justify-between items-center border-t border-light-grey-200 py-3.5 px-5">
        <div className="flex items-center gap-x-2.5">
          <p className="text-sm text-light-grey-600">Show</p>
          <Select
            value={String(perPage)}
            onValueChange={(v) => onPerPageChange(Number(v))}
          >
            <SelectTrigger className="w-20">
              <SelectValue placeholder={String(perPage)} />
            </SelectTrigger>
            <SelectContent>
              {perPageOptions.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm text-light-grey-600">per page</p>
        </div>

        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (canPrev) onPageChange(page - 1);
                }}
                aria-disabled={!canPrev}
                className={!canPrev ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>

            {/* Simple numeric around current */}
            {canPrev && (
              <PaginationItem>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onPageChange(page - 1);
                  }}
                >
                  {page - 1}
                </PaginationLink>
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationLink
                href="#"
                isActive
                onClick={(e) => e.preventDefault()}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
            {canNext && (
              <PaginationItem>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onPageChange(page + 1);
                  }}
                >
                  {page + 1}
                </PaginationLink>
              </PaginationItem>
            )}

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (canNext) onPageChange(page + 1);
                }}
                aria-disabled={!canNext}
                className={!canNext ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
