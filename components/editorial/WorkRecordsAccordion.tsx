"use client";
import { useEffect, useRef, useState } from "react";
import { scrollToElement } from "@/lib/scroll-bus";

export type WorkRecordItem = {
  readonly id: string;
  readonly index: string;
  readonly period: string;
  readonly title: string;
  readonly role: string;
  readonly scope: string;
  readonly detail: string;
};

export function WorkRecordsAccordion({
  records,
}: {
  records: readonly WorkRecordItem[];
}) {
  const defaultId = records[0]?.id ?? "ecosoc";
  const [mountedOpen, setMountedOpen] = useState<Record<string, boolean>>(
    () => ({
      [defaultId]: true,
    }),
  );
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => ({
    [defaultId]: true,
  }));

  const closeTimersRef = useRef<Map<string, number>>(new Map());
  const openRafsRef = useRef<Map<string, number>>(new Map());
  const itemRefs = useRef<Map<string, HTMLDetailsElement>>(new Map());

  function clearRecordPending(id: string) {
    const timer = closeTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      closeTimersRef.current.delete(id);
    }
    const raf = openRafsRef.current.get(id);
    if (raf !== undefined) {
      cancelAnimationFrame(raf);
      openRafsRef.current.delete(id);
    }
  }

  function handleSummaryClick(e: React.MouseEvent<HTMLElement>, id: string) {
    e.preventDefault();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCurrentlyExpanded = Boolean(expanded[id]);

    clearRecordPending(id);

    if (isCurrentlyExpanded) {
      if (reduced) {
        setExpanded((prev) => ({ ...prev, [id]: false }));
        setMountedOpen((prev) => ({ ...prev, [id]: false }));
        return;
      }
      setExpanded((prev) => ({ ...prev, [id]: false }));
      const timer = window.setTimeout(() => {
        setMountedOpen((prev) => ({ ...prev, [id]: false }));
        closeTimersRef.current.delete(id);
      }, 280);
      closeTimersRef.current.set(id, timer);
      return;
    }

    if (reduced) {
      setMountedOpen((prev) => ({ ...prev, [id]: true }));
      setExpanded((prev) => ({ ...prev, [id]: true }));
      return;
    }

    setMountedOpen((prev) => ({ ...prev, [id]: true }));
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
        setExpanded((prev) => ({ ...prev, [id]: true }));
        openRafsRef.current.delete(id);
      });
      openRafsRef.current.set(id, raf2);
    });
    openRafsRef.current.set(id, raf1);
  }

  useEffect(() => {
    const closeTimers = closeTimersRef.current;
    const openRafs = openRafsRef.current;
    const validIds = new Set(records.map((r) => r.id));

    let scrollRaf = 0;

    function syncHash(isInitial: boolean) {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash || !validIds.has(hash)) return;

      const timer = closeTimers.get(hash);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        closeTimers.delete(hash);
      }
      const raf = openRafs.get(hash);
      if (raf !== undefined) {
        cancelAnimationFrame(raf);
        openRafs.delete(hash);
      }

      if (isInitial && hash !== defaultId) {
        const defaultTimer = closeTimers.get(defaultId);
        if (defaultTimer !== undefined) {
          window.clearTimeout(defaultTimer);
          closeTimers.delete(defaultId);
        }
        const defaultRaf = openRafs.get(defaultId);
        if (defaultRaf !== undefined) {
          cancelAnimationFrame(defaultRaf);
          openRafs.delete(defaultId);
        }
        setMountedOpen({ [hash]: true });
        setExpanded({ [hash]: true });
      } else {
        setMountedOpen((prev) => ({ ...prev, [hash]: true }));
        setExpanded((prev) => ({ ...prev, [hash]: true }));
      }

      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = 0;
          const target =
            itemRefs.current.get(hash) ?? document.getElementById(hash);
          if (target) {
            scrollToElement(target, -96);
          }
        });
      });
    }

    const initRaf = requestAnimationFrame(() => syncHash(true));
    const onHashChange = () => syncHash(false);
    window.addEventListener("hashchange", onHashChange);

    return () => {
      cancelAnimationFrame(initRaf);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener("hashchange", onHashChange);
      closeTimers.forEach((timer) => window.clearTimeout(timer));
      closeTimers.clear();
      openRafs.forEach((raf) => cancelAnimationFrame(raf));
      openRafs.clear();
    };
  }, [records, defaultId]);

  return (
    <div className="milestones">
      {records.map((record) => {
        const isOpen = Boolean(mountedOpen[record.id]);
        const isExpanded = Boolean(expanded[record.id]);
        return (
          <details
            id={record.id}
            key={record.id}
            ref={(el) => {
              if (el) {
                itemRefs.current.set(record.id, el);
              } else {
                itemRefs.current.delete(record.id);
              }
            }}
            className="work-record"
            open={isOpen}
            data-expanded={isExpanded ? "true" : "false"}
            onToggle={(e) => {
              const nowOpen = e.currentTarget.open;
              if (
                nowOpen &&
                !expanded[record.id] &&
                !closeTimersRef.current.has(record.id) &&
                !openRafsRef.current.has(record.id)
              ) {
                setMountedOpen((prev) => ({ ...prev, [record.id]: true }));
                setExpanded((prev) => ({ ...prev, [record.id]: true }));
              }
            }}
          >
            <summary onClick={(e) => handleSummaryClick(e, record.id)}>
              <small className="work-record-index">
                {record.index}
                {" // "}
                {record.period}
              </small>
              <span className="work-record-title">{record.title}</span>
              <small className="work-record-role">{record.role}</small>
              <span className="work-record-toggle" aria-hidden="true" />
            </summary>
            <div className="work-record-panel">
              <div className="work-record-panel-inner">
                <div className="work-record-body">
                  <dl className="work-record-meta">
                    <div>
                      <dt>Period</dt>
                      <dd>{record.period}</dd>
                    </div>
                    <div>
                      <dt>Scope</dt>
                      <dd>{record.scope}</dd>
                    </div>
                  </dl>
                  <p className="work-record-detail">{record.detail}</p>
                </div>
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}
