import { useEffect, useMemo, useState } from "react";

export type TableControls = {
  page: number;
  perPage: number;
  search: string;
  setPage: (p: number) => void;
  setPerPage: (n: number) => void;
  setSearch: (q: string) => void;
  debouncedSearch: string;
};

export function useTable(
  init?: Partial<Pick<TableControls, "page" | "perPage" | "search">>
): TableControls {
  const [page, setPage] = useState(init?.page ?? 1);
  const [perPage, setPerPage] = useState(init?.perPage ?? 10);
  const [search, setSearch] = useState(init?.search ?? "");

  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, perPage]);

  return useMemo(
    () => ({
      page,
      perPage,
      search,
      setPage,
      setPerPage,
      setSearch,
      debouncedSearch,
    }),
    [page, perPage, search, debouncedSearch]
  );
}
