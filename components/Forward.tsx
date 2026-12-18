"use client";

import { useEffect } from "react";

/* Sends the visitor on to another page of the site (old addresses that moved). */
export default function Forward({ to, label }: { to: string; label: string }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return (
    <main>
      <section className="block">
        <div className="wrap">
          <p>
            Opening <a href={to}>{label}</a>…
          </p>
        </div>
      </section>
    </main>
  );
}
