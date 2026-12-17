"use client";

import {
  useLayoutEffect,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { X } from "lucide-react";
import { projects } from "@/data/portfolio";
import s from "./ProjectLink.module.css";

const ProjectDetail = dynamic(
  () => import("./Project").then((m) => m.ProjectDetail),
  {
    loading: () => <p role="status">Opening the project…</p>,
  },
);

function Panel({ id, close }: { id: string; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const project = projects.find((p) => p.id === id)!;
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      className={s.panel}
      aria-label={project.name}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className={s.tools}>
          <a href={project.address}>Full page</a>
          <button onClick={close} type="button">
            <X aria-hidden /> Close
          </button>
        </div>
        <ProjectDetail project={project} panel />
      </div>
    </dialog>,
    document.querySelector(".ticket-site") || document.body,
  );
}

export function ProjectLink({
  id,
  children,
  className,
  skip = false,
  label,
}: {
  id: string;
  children: ReactNode;
  className?: string;
  /** A repeated link that the keyboard should pass over. */
  skip?: boolean;
  /** Needed when the link holds only a picture or film. */
  label?: string;
}) {
  const project = projects.find((p) => p.id === id)!;
  const ref = useRef<HTMLAnchorElement>(null);
  const source = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function restore() {
      const active = history.state?.projectSource === source;
      if (open && !active) ref.current?.focus({ preventScroll: true });
      setOpen(active);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [source, open]);
  return (
    <>
      <a
        ref={ref}
        href={project.address}
        className={className}
        tabIndex={skip ? -1 : undefined}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={(e) => {
          if (
            e.button !== 0 ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey
          )
            return;
          e.preventDefault();
          history.pushState({ projectSource: source }, "", project.address);
          setOpen(true);
        }}
      >
        {children}
      </a>
      {open && <Panel id={id} close={() => history.back()} />}
    </>
  );
}
