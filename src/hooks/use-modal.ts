"use client";

import { useCallback, useMemo, useState } from "react";

type ModalStateProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
};

type WithoutState<T extends ModalStateProps> = Omit<T, keyof ModalStateProps>;

export function useModal<T extends ModalStateProps>(
  initial?: Partial<WithoutState<T>>
): [T, (next?: Partial<WithoutState<T>>) => void, () => void] {
  const [data, setData] = useState<Partial<WithoutState<T>>>(initial ?? {});
  const [open, setOpen] = useState(false);

  const onOpenChange = useCallback((v: boolean) => setOpen(v), []);

  const show = useCallback((next?: Partial<WithoutState<T>>) => {
    if (next) setData((prev) => ({ ...prev, ...next }));
    setOpen(true);
  }, []);

  const hide = useCallback(() => setOpen(false), []);

  const props = useMemo(
    () =>
      ({
        ...(data as WithoutState<T>),
        open,
        onOpenChange,
      } as T),
    [data, open, onOpenChange]
  );

  return [props, show, hide];
}
