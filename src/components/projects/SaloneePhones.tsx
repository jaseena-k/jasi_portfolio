"use client";

import { Bell, Camera, ChevronLeft, Clock, MapPin, RotateCcw, Store } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/components/providers/motion-preference";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { IllustrativeNotice } from "./ProjectParts";

function PhoneFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative w-[15.5rem] shrink-0 rounded-[2.6rem] border border-white/12 bg-[#0d0c0c] p-2.5 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.9),inset_0_0_0_1px_rgba(255,255,255,0.04)] sm:w-[15rem] xl:w-[16.5rem]",
        className,
      )}
    >
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2.1rem] bg-bg">
        <span aria-hidden="true" className="absolute left-1/2 top-2.5 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
        {children}
      </div>
    </div>
  );
}

// Sample data for the illustration only.
function LockScreen({ show }: { show: boolean }) {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_0%,rgba(255,255,255,0.16),transparent_60%),radial-gradient(90%_60%_at_100%_100%,rgba(161,161,170,0.15),transparent_60%),#0c0b0b]">
      <div className="pt-14 text-center">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-ink/70">Saturday</p>
        <p className="font-display text-6xl tracking-[0.01em] text-ink">9:41</p>
      </div>
      <AnimatePresence>
        {show ? (
          <motion.div
            key="notification"
            initial={{ opacity: 0, y: -30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="absolute inset-x-3 top-40 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-xl"
          >
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-md bg-accent">
                <Bell aria-hidden="true" className="size-3.5 text-bg" />
              </span>
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-ink/80">Salonee</span>
              <span className="ml-auto text-[0.6rem] text-ink/60">now</span>
            </div>
            <p className="mt-2 text-xs font-semibold text-ink">New booking received</p>
            <p className="mt-0.5 text-[0.7rem] leading-snug text-ink/75">Haircut &amp; styling · Today, 4:30 PM</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ProfileScreen() {
  const fields = [
    { icon: Store, label: "Salon name", value: "Your salon" },
    { icon: MapPin, label: "Address", value: "Street, city" },
    { icon: Clock, label: "Opening hours", value: "Mon–Sat · 9:00–19:00" },
  ];
  return (
    <div className="absolute inset-0 flex flex-col bg-[#0f0e0e] px-4 pt-11">
      <div className="flex items-center gap-2 text-ink">
        <ChevronLeft aria-hidden="true" className="size-4 text-muted" />
        <p className="text-sm font-semibold">Salon profile</p>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <span className="relative flex size-14 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--color-accent),var(--color-cyan))]">
          <Store aria-hidden="true" className="size-6 text-bg" />
          <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full border border-bg bg-elevated">
            <Camera aria-hidden="true" className="size-3 text-ink" />
          </span>
        </span>
        <div>
          <p className="text-xs font-semibold text-ink">Profile details</p>
          <p className="text-[0.65rem] text-muted">Visible to customers</p>
        </div>
      </div>
      <div className="mt-5 space-y-2.5">
        {fields.map((f) => (
          <div key={f.label} className="rounded-xl border border-line bg-surface px-3 py-2">
            <p className="flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.08em] text-muted">
              <f.icon aria-hidden="true" className="size-3" />
              {f.label}
            </p>
            <p className="mt-0.5 text-xs text-ink">{f.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-auto pb-6">
        <span className="flex h-10 items-center justify-center rounded-xl bg-ink text-xs font-semibold text-bg">Save changes</span>
      </div>
    </div>
  );
}

export function SaloneePhones() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const { reduced } = useMotionPreference();
  const [show, setShow] = useState(false);
  const [plays, setPlays] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setShow(true), reduced ? 0 : 500);
    return () => window.clearTimeout(t);
  }, [inView, reduced, plays]);

  const replay = () => {
    setShow(false);
    setPlays((p) => p + 1);
  };

  return (
    <div>
      <div ref={ref} className="relative flex items-center justify-center py-6" aria-hidden="true">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-1/2 h-64 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.11),transparent)] blur-xl" />
        <motion.div
          initial={{ rotate: -6, y: 20, opacity: 0 }}
          whileInView={{ rotate: -6, y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: EASE_OUT_EXPO }}
          whileHover={reduced ? undefined : { rotate: -3, y: -8 }}
          className="relative z-10"
          data-reveal=""
        >
          <PhoneFrame>
            <LockScreen show={show} />
          </PhoneFrame>
        </motion.div>
        <motion.div
          initial={{ rotate: 5, y: 40, opacity: 0 }}
          whileInView={{ rotate: 5, y: 24, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: 0.12 }}
          whileHover={reduced ? undefined : { rotate: 2, y: 12 }}
          className="relative -ml-4 hidden sm:block"
          data-reveal=""
        >
          <PhoneFrame>
            <ProfileScreen />
          </PhoneFrame>
        </motion.div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <IllustrativeNotice>Illustrative preview · not a product screenshot</IllustrativeNotice>
        <button
          type="button"
          onClick={replay}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-xs font-semibold text-ink transition-colors hover:border-accent/70"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Replay Notification
        </button>
      </div>
    </div>
  );
}
