"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

/* ============ The admin panel's one pop-up style ============
   Modal: the box itself (dark backdrop, white card, orange top line).
   useConfirm(): a "Are you sure?" box in place of the browser's confirm(). */

export function Modal({
  title,
  onClose,
  children,
  footer,
  tone,
  labelId = "adm-modal-title",
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
  tone?: "danger";
  labelId?: string;
}) {
  const card = useRef<HTMLDivElement>(null);

  /* Esc closes; focus starts inside the box and goes back afterwards */
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const q = (sel: string) => card.current?.querySelector<HTMLElement>(sel);
    const first = q("[data-autofocus]") ?? q("input, textarea, select") ?? q(".adm-modal-foot button");
    first?.focus();
    return () => before?.focus?.();
  }, []);

  return (
    <div className="adm-modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={card}
        className={`adm-modal-card${tone === "danger" ? " danger" : ""}`}
        role={tone === "danger" ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={labelId}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }
          /* keep Tab inside the box */
          if (e.key === "Tab" && card.current) {
            const items = Array.from(card.current.querySelectorAll<HTMLElement>("input, textarea, select, button, a[href]")).filter((el) => !el.hasAttribute("disabled"));
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <div className="adm-modal-head">
          <h3 id={labelId}>{title}</h3>
          <button type="button" className="adm-modal-x" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
        <div className="adm-modal-foot">{footer}</div>
      </div>
    </div>
  );
}

type ConfirmOptions = {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
};

const ConfirmContext = createContext<(o: ConfirmOptions) => Promise<boolean>>(async () => false);

export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setOpen({ ...o, resolve })), []);

  const answer = (ok: boolean) => {
    open?.resolve(ok);
    setOpen(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {open ? (
        <Modal
          title={open.title}
          tone={open.danger ? "danger" : undefined}
          labelId="adm-confirm-title"
          onClose={() => answer(false)}
          footer={
            <>
              <span />
              <div className="adm-bar-btns">
                {/* for a delete the safe button gets the focus, so Enter does not delete */}
                <button type="button" className="adm-btn" data-autofocus={open.danger ? "" : undefined} onClick={() => answer(false)}>
                  {open.cancelLabel ?? "Cancel"}
                </button>
                <button type="button" className={`adm-btn ${open.danger ? "danger-solid" : "primary"}`} data-autofocus={open.danger ? undefined : ""} onClick={() => answer(true)}>
                  {open.confirmLabel ?? "OK"}
                </button>
              </div>
            </>
          }
        >
          <div className="adm-modal-body">{open.message}</div>
        </Modal>
      ) : null}
    </ConfirmContext.Provider>
  );
}
