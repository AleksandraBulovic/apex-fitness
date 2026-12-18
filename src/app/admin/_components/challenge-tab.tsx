"use client";

import { useState } from "react";
import { AchievementCard } from "@/components/challenge/achievement-card";
import { formatDateShort, toDateKey } from "@/lib/booking/time";
import type { Booking } from "@/lib/booking/types";
import {
  CHALLENGE,
  challengeProgress,
  firstName,
  knownCustomers,
  type ChallengeParticipant,
  type Milestone,
} from "@/lib/challenge/challenge";
import { addParticipant, removeParticipant, useParticipants } from "@/lib/challenge/demo-store";
import { dangerButton, fieldClass, Labeled, Panel, primaryButton, smallButton } from "./admin-ui";

/**
 * APEX 45 in admin. The owner enrolls people and sees their VERIFIED progress:
 * only bookings marked "Održano" (COMPLETED) in the Rezervacije tab count.
 */
export function ChallengeTab({ bookings, now }: { bookings: Booking[]; now: Date }) {
  const participants = useParticipants();
  const customers = knownCustomers(bookings);
  const [key, setKey] = useState("");
  const [startDate, setStartDate] = useState(() => toDateKey(now));
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  if (!participants) return null;

  function enroll() {
    const customer = customers.find((c) => c.key === key);
    if (!customer) return setError("Izaberi osobu.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return setError("Unesi datum početka.");
    const result = addParticipant({ customerKey: customer.key, customerName: customer.name, startDate });
    setError(result.ok ? null : result.error);
    if (result.ok) setKey("");
  }

  return (
    <div className="grid gap-6">
      <Panel
        title={`${CHALLENGE.name}: prijavi učesnika`}
        description={`Napredak se računa samo iz termina koje ti označiš kao „Održano” u kartici Rezervacije, u periodu od ${CHALLENGE.days} dana od datuma početka. Klijent ne može sam da upiše trening.`}
      >
        {customers.length === 0 ? (
          <p className="text-sm text-foreground/70">Još nema klijenata sa rezervacijama.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-[1fr_12rem_auto] md:items-end">
            <Labeled label="Klijent (iz rezervacija)">
              <select className={fieldClass} value={key} onChange={(e) => setKey(e.target.value)}>
                <option value="">Izaberi…</option>
                {customers.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name} · {c.phone} · održano {c.completed}
                  </option>
                ))}
              </select>
            </Labeled>
            <Labeled label="Početak izazova">
              <input type="date" className={fieldClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Labeled>
            <button type="button" className={primaryButton} onClick={enroll}>Prijavi</button>
          </div>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-accent-text">{error}</p>}
      </Panel>

      <Panel title="Učesnici" description="Vidljivo samo ovde. Nema javne rang liste i ništa o učesnicima se ne objavljuje na sajtu.">
        {participants.length === 0 ? (
          <p className="text-sm text-foreground/70">Još niko nije prijavljen.</p>
        ) : (
          <ul className="grid gap-4">
            {participants.map((p) => (
              <ParticipantRow
                key={p.id}
                participant={p}
                bookings={bookings}
                now={now}
                open={open === p.id}
                onToggle={() => setOpen(open === p.id ? null : p.id)}
              />
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function ParticipantRow({
  participant,
  bookings,
  now,
  open,
  onToggle,
}: {
  participant: ChallengeParticipant;
  bookings: Booking[];
  now: Date;
  open: boolean;
  onToggle: () => void;
}) {
  const progress = challengeProgress(bookings, participant, now);
  const [cardFor, setCardFor] = useState<Milestone | null>(null);
  const shown = cardFor && progress.reached.includes(cardFor) ? cardFor : progress.reached.at(-1) ?? null;
  const statusLabel =
    progress.status === "upcoming" ? "Počinje uskoro" : progress.status === "ended" ? "Završeno" : `Dan ${progress.dayNumber} / ${CHALLENGE.days}`;

  return (
    <li className="border border-foreground/10 bg-graphite p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-semibold">{participant.customerName}</p>
          <p className="mt-1 text-xs text-foreground/60">
            {formatDateShort(participant.startDate)} – {formatDateShort(progress.endDate)} · {statusLabel}
          </p>
        </div>
        <p className="text-right">
          <span className="font-heading text-3xl font-extrabold tabular-nums">{progress.count}</span>
          <span className="text-sm text-foreground/60"> / {CHALLENGE.days} održanih</span>
        </p>
      </div>

      {/* Track */}
      <div className="relative mt-6 mb-8 h-px bg-foreground/15">
        <div className="absolute inset-y-0 left-0 bg-foreground" style={{ width: `${(progress.count / CHALLENGE.days) * 100}%` }} />
        {CHALLENGE.milestones.map((m) => {
          const done = progress.reached.includes(m);
          return (
            <span key={m} className="absolute top-0 -translate-x-1/2 -translate-y-1/2" style={{ left: `${(m / CHALLENGE.days) * 100}%` }}>
              <span className={`block size-2.5 border ${done ? "border-foreground bg-foreground" : "border-foreground/40 bg-graphite"}`} />
              <span className={`absolute top-4 left-1/2 -translate-x-1/2 text-[10px] tabular-nums ${done ? "text-foreground" : "text-foreground/45"}`}>{m}</span>
            </span>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={smallButton} onClick={onToggle} aria-expanded={open} disabled={progress.reached.length === 0}>
          {progress.reached.length === 0 ? `Prva kartica posle ${CHALLENGE.milestones[0]} treninga` : open ? "Sakrij kartice" : "Kartice dostignuća"}
        </button>
        <button
          type="button"
          className={dangerButton}
          onClick={() => window.confirm(`Ukloniti ${participant.customerName} iz izazova? Rezervacije ostaju.`) && removeParticipant(participant.id)}
        >
          Ukloni
        </button>
      </div>

      {open && shown && (
        <div className="mt-6 grid gap-6 md:grid-cols-[16rem_1fr] md:items-start">
          <AchievementCard
            data={{ firstName: firstName(participant.customerName), milestone: shown, reachedOn: progress.reachedOn[shown] }}
          />
          <div>
            <p className="text-sm text-foreground/70">
              Preuzmi karticu i pošalji je klijentu, ili je podeli sa telefona. Ime na kartici je samo ime, bez prezimena i kontakta.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {progress.reached.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={m === shown}
                  onClick={() => setCardFor(m)}
                  className={`${smallButton} ${m === shown ? "bg-foreground text-graphite" : ""}`}
                >
                  {m} treninga
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </li>
  );
}
