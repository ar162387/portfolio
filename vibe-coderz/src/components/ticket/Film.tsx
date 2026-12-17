"use client";

import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { projects } from "@/data/portfolio";
import { loopSrc, posterSrc } from "@/data/films";
import { useStudioMotion } from "../studio/motion";
import { ProjectLink } from "./ProjectLink";
import styles from "./Film.module.css";

const labels: Record<string, string> = {
  "nimbess-app": "Check a home battery",
  "blackstone-sale": "Save an invoice and check stock",
  "blackstone-ai": "Ask who still owes money",
  "building-resident": "Book the barbecue area",
  "building-manager": "Approve the booking",
  "building-ai": "Ask about the house rules",
  "pioneer-costs": "Check costs by site",
  "tgif-customer": "Order lunch",
  "tgif-kitchen": "See the order in the kitchen",
  "aroundyou-customer": "Place an order",
  "aroundyou-owner": "Confirm it and pick a rider",
  "heal-editor": "Publish an article",
  "heal-publications": "Browse publications",
  "marvdeluxe-basket": "Add a bag to the basket",
  "marvdeluxe-owner": "Manage orders",
  "alderwick-windows": "Try the windows",
  "alderwick-windows-phone": "Try the windows on a phone",
  "agents-office": "Watch six AI workers",
  "agents-run": "Review a draft before it goes out",
  "midas-enquiry": "Ask about a trip",
  "kiir-about": "Read about the institute",
  "kiir-about-phone": "Read about the institute on a phone",
  "chenab-sale": "Make a sale",
  "zipperz-shop": "Browse bags",
};

export const filmTitle = (id: string) =>
  labels[id] ||
  (id.endsWith("-phone") ? "Browse on a phone" : "Browse the website");

export function Viewer({
  title,
  children,
  close,
  step,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  /** Moves to the next (1) or previous (-1) picture. */
  step?: (by: 1 | -1) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      className={styles.viewer}
      onCancel={(event)=>{event.stopPropagation();event.preventDefault();close()}}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step?.(1);
        if (event.key === "ArrowLeft") step?.(-1);
      }}
      onTouchStart={(event) => {
        const { clientX: x, clientY: y } = event.touches[0];
        touch.current = event.touches.length === 1 ? { x, y } : null;
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const x = event.changedTouches[0].clientX - touch.current.x;
        const y = event.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) step?.(x < 0 ? 1 : -1);
      }}
    >
      <button type="button" onClick={close}>
        <X aria-hidden /> Close
      </button>
      {children}
      <p aria-live={step ? "polite" : undefined}>{title}</p>
      {step && (
        <>
          <button type="button" className={styles.previous} aria-label="Previous picture" onClick={() => step(-1)}>
            <ChevronLeft aria-hidden />
          </button>
          <button type="button" className={styles.next} aria-label="Next picture" onClick={() => step(1)}>
            <ChevronRight aria-hidden />
          </button>
        </>
      )}
    </dialog>,
    document.body,
  );
}

// The phone checks out at 6.5s. Play the kitchen notification (1s) then,
// holding the final frame to bridge the difference between 6s and 8s loops.
function followCheckout(kitchen: HTMLVideoElement) {
  let pair = kitchen.parentElement;
  while (pair && !pair.querySelector('[data-loop="tgif-customer"]'))
    pair = pair.parentElement;
  const phone = pair?.querySelector<HTMLVideoElement>(
    '[data-loop="tgif-customer"]',
  );
  if (!phone) return;
  const sync = () => {
    if (!kitchen.readyState) return;
    // On a narrow page only one of the two screens may be visible.
    if (phone.paused) {
      kitchen.loop = true;
      kitchen.play().catch(() => {});
      return;
    }
    kitchen.loop = false;
    const time = (phone.currentTime + 2.5) % 8;
    const target = Math.min(time, kitchen.duration - 0.06);
    if (Math.abs(kitchen.currentTime - target) > 0.16)
      kitchen.currentTime = target;
    if (time >= kitchen.duration) kitchen.pause();
    else if (kitchen.paused) kitchen.play().catch(() => {});
  };
  sync();
  phone.addEventListener("timeupdate", sync);
  phone.addEventListener("pause", sync);
  kitchen.addEventListener("loadeddata", sync);
  return () => {
    phone.removeEventListener("timeupdate", sync);
    phone.removeEventListener("pause", sync);
    kitchen.removeEventListener("loadeddata", sync);
  };
}

export function Film({
  id,
  className = "",
  syncKitchen = false,
  lazy = false,
  click = "play",
}: {
  id: string;
  className?: string;
  syncKitchen?: boolean;
  lazy?: boolean;
  /** Play the full film, open the project beside the page, or leave it to the link around it. */
  click?: "play" | "project" | "none";
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const motion = useStudioMotion();
  const project = projects.find((p) => p.films.some((f) => f.id === id));
  const film = project?.films.find((f) => f.id === id);
  const poster = posterSrc(id);
  useEffect(() => {
    const video = ref.current;
    if (!video || !lazy) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.poster = poster;
          near.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    near.observe(video);
    return () => near.disconnect();
  }, [lazy, poster]);
  const title = `${project?.name} · ${filmTitle(id)}`;
  useEffect(() => {
    const video = ref.current;
    if (!motion || !video) return;
    let visible = false;
    let stopSync: (() => void) | undefined;
    const update = () => {
      const dialogs = document.querySelectorAll("dialog:modal");
      const front = dialogs[dialogs.length - 1];
      if (!visible || document.hidden || (front && !front.contains(video))) {
        stopSync?.();
        stopSync = undefined;
        video.pause();
        return;
      }
      if (!video.hasAttribute("src")) {
        video.src = loopSrc(id);
        if (syncKitchen) video.load();
      }
      if (syncKitchen) stopSync ??= followCheckout(video);
      else video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    const dialogs = new MutationObserver((changes) => {
      if (
        changes.some(
          (change) =>
            change.target instanceof HTMLDialogElement ||
            Array.from(change.removedNodes).some(
              (node) => node instanceof HTMLDialogElement,
            ),
        )
      )
        update();
    });
    dialogs.observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
      childList: true,
    });
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      document.removeEventListener("visibilitychange", update);
      stopSync?.();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [motion, id, syncKitchen]);
  if (!project || !film) return null;
  const loop = (
    <>
        <video
          key={id}
          ref={ref}
          data-loop={id}
          muted
          playsInline
          loop={!syncKitchen}
          preload="none"
          poster={lazy ? undefined : poster}
          width={film.width}
          height={film.height}
          aria-hidden
        />
        {lazy && (
          <noscript>
            <style>{`video[data-loop="${id}"]{background:url(${poster}) center/cover}`}</style>
          </noscript>
        )}
    </>
  );
  if (click === "none")
    return <div className={`${styles.film} ${className}`} data-film>{loop}</div>;
  if (click === "project")
    return (
      <ProjectLink id={project.id} className={`${styles.film} ${className}`} label={`Open ${project.name}`}>
        {loop}
      </ProjectLink>
    );
  return (
    <>
      <button
        type="button"
        className={`${styles.film} ${className}`}
        aria-label={`Play full film · ${title}`}
        onClick={() => {
          setFailed(false);
          setOpen(true);
        }}
      >
        {loop}
        <span aria-hidden>
          <Play fill="currentColor" size={16} />
        </span>
      </button>
      {open && (
        <Viewer title={title} close={() => setOpen(false)}>
          <video
            src={`/work/media/full/${id}.mp4`}
            poster={poster}
            controls
            playsInline
            autoPlay
            muted
            onError={() => setFailed(true)}
            aria-label={title}
          />
          {failed && (
            <p role="alert">
              The film couldn’t load.{" "}
              <a href={poster}>Open the still picture</a>
            </p>
          )}
        </Viewer>
      )}
    </>
  );
}
