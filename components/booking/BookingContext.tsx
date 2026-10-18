"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { TenantSite } from "@/lib/site/types";
import { BookingSheet } from "@/components/booking/BookingSheet";

export interface BookingPreset {
  serviceId?: string;
  staffId?: string;
}

interface BookingApi {
  openBooking: (preset?: BookingPreset) => void;
}

const BookingCtx = createContext<BookingApi | null>(null);

export function useBooking(): BookingApi {
  const ctx = useContext(BookingCtx);
  if (!ctx) throw new Error("useBooking must be used inside <BookingProvider>");
  return ctx;
}

/** Owns the booking sheet so any "Book" button on the page can open it with a preset. */
export function BookingProvider({ site, children }: { site: TenantSite; children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; preset: BookingPreset; key: number }>({
    open: false,
    preset: {},
    key: 0,
  });

  const openBooking = useCallback((preset: BookingPreset = {}) => {
    setState((s) => ({ open: true, preset, key: s.key + 1 }));
  }, []);

  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const api = useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingCtx.Provider value={api}>
      {children}
      <BookingSheet key={state.key} site={site} open={state.open} preset={state.preset} onClose={close} />
    </BookingCtx.Provider>
  );
}

/** A button that opens the booking sheet. Server components can render this. */
export function BookButton({
  children,
  preset,
  className = "btn btn-primary",
  ...rest
}: { children: ReactNode; preset?: BookingPreset; className?: string } & Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "className"
>) {
  const { openBooking } = useBooking();
  return (
    <button type="button" className={className} onClick={() => openBooking(preset)} {...rest}>
      {children}
    </button>
  );
}
