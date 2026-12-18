"use client";

import { useState } from "react";
import { resetDemo, useDemoState, useNow } from "@/lib/booking/demo-store";
import { BookingsTab } from "./bookings-tab";
import { ChallengeTab } from "./challenge-tab";
import { BlocksTab, ExceptionsTab, GeneralTab, HoursTab, SchedulesTab, SessionTypesTab } from "./settings-tabs";
import { dangerButton } from "./admin-ui";

const TABS = [
  { id: "bookings", label: "Rezervacije" },
  { id: "types", label: "Vrste termina" },
  { id: "hours", label: "Radno vreme" },
  { id: "schedules", label: "Raspored" },
  { id: "exceptions", label: "Izuzeci" },
  { id: "blocks", label: "Blokade" },
  { id: "settings", label: "Podešavanja" },
  { id: "challenge", label: "APEX 45" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function AdminPanel() {
  const state = useDemoState();
  const now = useNow();
  const [tab, setTab] = useState<TabId>("bookings");

  if (!state || !now) return <p className="py-20 text-center text-foreground/70">Učitavanje…</p>;
  const props = { config: state.config, bookings: state.bookings, now };

  return (
    <div>
      <nav aria-label="Admin sekcije" className="-mx-6 mb-8 flex gap-1 overflow-x-auto border-b border-foreground/10 px-6 md:mx-0 md:px-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={tab === t.id ? "page" : undefined}
            onClick={() => setTab(t.id)}
            className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold tracking-[0.15em] uppercase transition-colors ${
              tab === t.id ? "border-accent text-foreground" : "border-transparent text-foreground/60 hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "bookings" && <BookingsTab {...props} />}
      {tab === "types" && <SessionTypesTab {...props} />}
      {tab === "hours" && <HoursTab {...props} />}
      {tab === "schedules" && <SchedulesTab {...props} />}
      {tab === "exceptions" && <ExceptionsTab {...props} />}
      {tab === "blocks" && <BlocksTab {...props} />}
      {tab === "settings" && <GeneralTab {...props} />}
      {tab === "challenge" && <ChallengeTab bookings={state.bookings} now={now} />}

      <div className="mt-12 border-t border-foreground/10 pt-6">
        <button
          type="button"
          className={dangerButton}
          onClick={() => window.confirm("Vratiti demo na početne primere? Sve izmene u ovom pregledaču se brišu.") && resetDemo()}
        >
          Vrati demo na početne primere
        </button>
      </div>
    </div>
  );
}
