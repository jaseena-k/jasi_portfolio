"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/ui/Magnetic";
import { SocialIcon } from "@/components/ui/BrandIcons";
import { iconButtonClasses } from "@/components/ui/button-styles";
import { navItems, profile, socialProfiles } from "@/content/site";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { MotionToggle } from "./MotionToggle";
import { getLenis } from "@/components/providers/SmoothScroll";
import { useActiveSection } from "./useActiveSection";

const NAV_IDS = navItems.map((item) => item.id);

function Logo({ onClick }: { onClick?: () => void }) {
  // No aria-label: the accessible name is the visible name (WCAG 2.5.3, label in name).
  return (
    <a href="#home" onClick={onClick} className="group/logo flex items-center gap-3 rounded-full">
      <span
        aria-hidden="true"
        className="relative flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface/70 font-display text-[0.95rem] tracking-[0.01em] text-ink transition-colors duration-300 group-hover/logo:border-accent/70"
      >
        J<span className="text-[1.12em] text-muted">K</span>
      </span>
      <span className="sr-only text-sm font-semibold tracking-[-0.01em] text-ink sm:not-sr-only">{profile.name}</span>
      <span className="sr-only">, back to top</span>
    </a>
  );
}

export function SiteNav() {
  const active = useActiveSection(NAV_IDS);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Mobile menu: scroll lock, Escape to close, focus trap.
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    getLenis()?.stop();

    const focusables = () =>
      Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    const frame = requestAnimationFrame(() => focusables()[0]?.focus());

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      root.style.overflow = previousOverflow;
      getLenis()?.start();
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  // Close the mobile menu if the viewport grows to desktop.
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mql.matches && setMenuOpen(false);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 pt-3 md:pt-4">
        <div className="shell">
          <div
            className={cn(
              "flex h-[3.75rem] items-center justify-between gap-4 rounded-full border px-2 pl-2 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-[var(--ease-out-expo)] md:pl-2",
              scrolled || menuOpen
                ? "glass border-white/10 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]"
                : "border-transparent bg-transparent",
            )}
          >
            <Logo />

            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {navItems.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <Magnetic strength={0.22}>
                        <a
                          href={`#${item.id}`}
                          aria-current={isActive ? "location" : undefined}
                          className={cn(
                            "group/nav relative isolate flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors duration-300",
                            isActive ? "text-ink" : "text-muted hover:text-ink",
                          )}
                        >
                          {isActive ? (
                            <motion.span
                              layoutId="nav-active"
                              className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-elevated"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            />
                          ) : null}
                          <span className="relative">
                            {item.label}
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute -bottom-1 left-0 h-px w-full origin-left bg-accent-soft transition-transform duration-500 ease-[var(--ease-out-expo)]",
                                isActive ? "scale-x-0" : "scale-x-0 group-hover/nav:scale-x-100",
                              )}
                            />
                          </span>
                        </a>
                      </Magnetic>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <MotionToggle />
              <Magnetic strength={0.3} className="hidden sm:inline-flex">
                <a
                  href="#contact"
                  className="group/cta inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-bg transition-[background-color,box-shadow] duration-300 hover:bg-[#ffffff] hover:shadow-[0_0_0_1px_rgba(228,228,231,0.33),0_8px_30px_-6px_rgba(255,255,255,0.36)]"
                >
                  Let’s Talk
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5"
                  />
                </a>
              </Magnetic>
              <button
                ref={toggleRef}
                type="button"
                className={cn(iconButtonClasses, "lg:hidden")}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              >
                {menuOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            ref={dialogRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col bg-bg/97 px-[var(--gutter)] pb-10 pt-28 backdrop-blur-xl lg:hidden"
            style={{ overscrollBehavior: "contain" }}
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          >
            <nav aria-label="Mobile" className="flex-1">
              <motion.ul
                className="flex flex-col"
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
              >
                {navItems.map((item, i) => (
                  <motion.li
                    key={item.id}
                    className="border-b border-line"
                    variants={{
                      hidden: { opacity: 0, y: 24 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
                    }}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={() => closeMenu(false)}
                      aria-current={active === item.id ? "location" : undefined}
                      className="flex items-baseline justify-between py-4 font-display text-[2.4rem] leading-none tracking-[0.01em] text-ink"
                    >
                      <span className={active === item.id ? "text-gradient-signal" : undefined}>{item.label}</span>
                      <span className="text-label text-muted">0{i + 1}</span>
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
            </nav>
            <div className="mt-10 flex items-center justify-between gap-4">
              <a href={`mailto:${profile.email}`} className="min-w-0 truncate text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                {profile.email}
              </a>
              <div className="flex gap-2">
                {socialProfiles.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={iconButtonClasses}
                    aria-label={`${social.label} (opens in a new tab)`}
                  >
                    <SocialIcon id={social.id} className="size-4" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
