"use client";

import { useRef, useState, type FormEvent } from "react";
import { COMPANIES_KEY, CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/data";
import { API_BASE, useCatalog } from "./CatalogContext";
import { useSite, type FormState } from "./SiteContext";
import Dropdown from "./Dropdown";

const INTENTS = ["Buy equipment", "Sell equipment", "Project management"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* what is missing, and the box it is about */
function problemIn(f: FormState): { id: string; text: string } | null {
  if (!f.details.trim()) return { id: "fDetails", text: "Please tell us about the equipment or part." };
  if (!f.name.trim()) return { id: "fName", text: "Please enter your name." };
  if (!EMAIL_RE.test(f.email.trim())) return { id: "fEmail", text: "Please enter a valid email address, so we can reply." };
  return null;
}

/* The request form on /contact/: every call to action on the site leads to that page. */
export function RequestForm() {
  const { t, form, setForm } = useSite();
  /* the equipment categories; the chosen one falls back to the first when it is
     not picked yet, or was renamed or removed in the admin meanwhile */
  const cats = useCatalog().categories.filter((c) => c.key !== COMPANIES_KEY).map((c) => c.label);
  const category = cats.includes(form.category) ? form.category : (cats[0] ?? "");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState<{ id: string; text: string } | null>(null);
  const notice = useRef<HTMLDivElement>(null);
  /* a box people don't see: only bots fill it */
  const [website, setWebsite] = useState("");

  const wrong = (id: string) => (problem?.id === id ? { "aria-invalid": true, "aria-describedby": "formNotice" } : {});
  const showNotice = () => requestAnimationFrame(() => notice.current?.scrollIntoView({ block: "center", behavior: "smooth" }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const missing = problemIn(form);
    setProblem(missing);
    if (missing) {
      setState("idle");
      document.getElementById(missing.id)?.focus({ preventScroll: true });
      showNotice();
      return;
    }
    setState("sending");
    try {
      const res = await fetch(`${API_BASE}/contact.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, category, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        /* 4xx: the server says what to change; anything else is a fault on our side */
        const own = res.status >= 400 && res.status < 500 && typeof data.error === "string";
        throw new Error(own ? data.error : "");
      }
      setForm({ details: "" });
      setState("sent");
    } catch (err) {
      setState("idle");
      const text = err instanceof Error && !(err instanceof TypeError) && err.message;
      setProblem({ id: "", text: text || "Your request could not be sent. Please try again, or contact us directly:" });
    }
    showNotice();
  };

  return (
    <form className="req-form" noValidate onSubmit={onSubmit}>
      <div ref={notice} id="formNotice" className={`sent${problem || state === "sent" ? " show" : ""}`} role="status">
        {problem ? (
          <>
            {problem.text}
            {problem.id ? null : (
              <>
                {" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or <a href={CONTACT_PHONE.href}>{CONTACT_PHONE.label}</a>
              </>
            )}
          </>
        ) : state === "sent" ? (
          "Thank you, your request has been sent. We will reply within one business day."
        ) : null}
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="fWebsite">Leave this empty</label>
        <input type="text" id="fWebsite" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <div className="frow">
        <div className="field">
          <label htmlFor="fIntent">{t("f_intent")}</label>
          <Dropdown
            id="fIntent"
            name="intent"
            value={form.intent}
            options={INTENTS.map((i) => ({ value: i, label: i }))}
            onChange={(v) => setForm({ intent: v })}
          />
        </div>
        <div className="field">
          <label htmlFor="fCategory">{t("lbl_category")}</label>
          <Dropdown
            id="fCategory"
            name="category"
            value={category}
            options={cats.map((label) => ({ value: label, label }))}
            onChange={(v) => setForm({ category: v })}
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="fDetails">{t("f_details")}</label>
        <textarea
          id="fDetails"
          name="details"
          maxLength={4000}
          {...wrong("fDetails")}
          placeholder="Make, model, year, quantity, part number, delivery country"
          value={form.details}
          onChange={(e) => setForm({ details: e.target.value })}
        ></textarea>
      </div>
      <div className="frow">
        <div className="field">
          <label htmlFor="fName">{t("f_name")}</label>
          <input type="text" id="fName" name="name" autoComplete="name" maxLength={120} {...wrong("fName")} value={form.name} onChange={(e) => setForm({ name: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="fCompany">{t("f_company")}</label>
          <input
            type="text"
            id="fCompany"
            name="company"
            maxLength={160}
            autoComplete="organization"
            value={form.company}
            onChange={(e) => setForm({ company: e.target.value })}
          />
        </div>
      </div>
      <div className="frow">
        <div className="field">
          <label htmlFor="fEmail">{t("f_email")}</label>
          <input type="email" id="fEmail" name="email" autoComplete="email" maxLength={190} {...wrong("fEmail")} value={form.email} onChange={(e) => setForm({ email: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="fPhone">{t("f_phone")}</label>
          <input type="tel" id="fPhone" name="phone" autoComplete="tel" maxLength={60} value={form.phone} onChange={(e) => setForm({ phone: e.target.value })} />
        </div>
      </div>
      <button className="send" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : t("f_send")}
      </button>
      <p className="fine">
        To send photos or documents, email them to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
      <p className="fine">Your details are never shared publicly. We only contact you about this request.</p>
    </form>
  );
}
