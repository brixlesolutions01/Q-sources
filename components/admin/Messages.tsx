"use client";

import { useState } from "react";
import { api, type Message } from "./api";
import { useConfirm } from "./Dialog";

/* ============ Admin: requests from the contact form ============
   Opening a message marks it as read. Every request is kept here even if
   its email did not go out. */

type Props = {
  items: Message[];
  loading: boolean;
  setItems: (change: (items: Message[]) => Message[]) => void;
  onError: (e: unknown) => void;
  onNotice: (s: string) => void;
};

/* saved in UTC, shown in the reader's own time */
const when = (utc: string) =>
  new Date(utc.replace(" ", "T") + "Z").toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

export default function Messages({ items, loading, setItems, onError, onNotice }: Props) {
  const confirm = useConfirm();
  const [open, setOpen] = useState(0);

  const mark = async (m: Message, seen: boolean) => {
    try {
      await api.messages.seen(m.id, seen);
      setItems((all) => all.map((x) => (x.id === m.id ? { ...x, seen } : x)));
    } catch (e) {
      onError(e);
    }
  };

  const toggle = (m: Message) => {
    setOpen(open === m.id ? 0 : m.id);
    if (open !== m.id && !m.seen) mark(m, true);
  };

  const remove = async (m: Message) => {
    if (
      !(await confirm({
        title: "Delete this message?",
        message: <p>The request from {m.name} will be deleted for good.</p>,
        confirmLabel: "Delete message",
        danger: true,
      }))
    )
      return;
    try {
      await api.messages.remove(m.id);
      setItems((all) => all.filter((x) => x.id !== m.id));
      onNotice("Message deleted.");
    } catch (e) {
      onError(e);
    }
  };

  if (loading) return <p className="adm-muted">Loading…</p>;
  if (!items.length) return <p className="adm-muted">No messages yet. Requests from the contact form will show here.</p>;

  return (
    <ul className="adm-list adm-msgs">
      {items.map((m) => (
        <li key={m.id} className={m.seen ? "" : "is-new"}>
          <button type="button" className="adm-msg-top" aria-expanded={open === m.id} onClick={() => toggle(m)}>
            <span className="adm-info">
              <b>
                {m.name}
                {m.company ? `, ${m.company}` : ""}
              </b>
              <small>
                {m.intent} · {m.category}
              </small>
            </span>
            <span className="adm-msg-side">
              {m.seen ? null : <span className="adm-chip on">New</span>}
              {m.mailed ? null : <span className="adm-chip star">Not emailed</span>}
              <small>{when(m.created_at)}</small>
            </span>
          </button>
          {open === m.id ? (
            <div className="adm-msg-body">
              <p className="adm-msg-text">{m.details}</p>
              <p>
                Email: <a href={`mailto:${m.email}`}>{m.email}</a>
              </p>
              {m.phone ? (
                <p>
                  Phone or WhatsApp: <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}>{m.phone}</a>
                </p>
              ) : null}
              {m.mailed ? null : <p className="adm-muted">The email for this request did not go out, so answer it from here.</p>}
              <div className="adm-bar-btns">
                <a className="adm-btn primary" href={`mailto:${m.email}?subject=${encodeURIComponent("Your request to Q-Resources")}`}>
                  Reply by email
                </a>
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => {
                    setOpen(0);
                    mark(m, false);
                  }}
                >
                  Mark as unread
                </button>
                <button type="button" className="adm-btn danger" onClick={() => remove(m)}>
                  Delete
                </button>
              </div>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
