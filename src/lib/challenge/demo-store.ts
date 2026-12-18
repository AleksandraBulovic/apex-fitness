"use client";

/**
 * DEMO storage for APEX 45 participants (this browser only), next to the booking demo store.
 * Starts EMPTY: no invented participants or progress. Only the owner adds people (admin panel).
 * In the real version this is the challenge_participants table, writable by the owner only.
 */
import { useMemo, useSyncExternalStore } from "react";
import { newId } from "@/lib/id";
import { toLocalDateTime } from "@/lib/booking/time";
import type { ChallengeParticipant } from "./challenge";

const STORAGE_KEY = "apex-challenge-demo-v1";
const CHANGE_EVENT = "apex-challenge-demo-change";

const readRaw = () => localStorage.getItem(STORAGE_KEY) ?? "[]";

function write(list: ChallengeParticipant[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && onChange();
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Participants, or null on the server / before hydration. */
export function useParticipants(): ChallengeParticipant[] | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => (raw ? (JSON.parse(raw) as ChallengeParticipant[]) : null), [raw]);
}

export function addParticipant(input: Pick<ChallengeParticipant, "customerKey" | "customerName" | "startDate">) {
  const list = JSON.parse(readRaw()) as ChallengeParticipant[];
  if (list.some((p) => p.customerKey === input.customerKey && p.startDate === input.startDate)) {
    return { ok: false as const, error: "Ova osoba je već prijavljena sa istim datumom početka." };
  }
  write([...list, { ...input, id: newId(), createdAt: toLocalDateTime(new Date()) }]);
  return { ok: true as const };
}

export function removeParticipant(id: string) {
  write((JSON.parse(readRaw()) as ChallengeParticipant[]).filter((p) => p.id !== id));
}
