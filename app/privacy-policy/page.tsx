import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PageHead from "@/components/PageHead";
import { GA_ID } from "@/lib/analytics";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/data";
import { breadcrumbData } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy | Quantum Resource Facilius",
  description:
    "How Quantum Resource Facilius handles your details: what our contact form collects, how we use it, the cookies and services on this website, and your choices.",
  path: "/privacy-policy/",
});

/* What this website really does with visitors' data. Keep it true: change it
   together with the contact form, the translator, the videos or Google Analytics. */
const SECTIONS: { title: string; text: string[] }[] = [
  {
    title: "Who we are",
    text: ["This website belongs to Quantum Resource Facilius, LLC (Q-Resources), Providence, Utah 84332, USA."],
  },
  {
    title: "What we collect",
    text: [
      "When you send a request with our contact form, we receive what you enter: your name, email address, company, phone number and the details of your request.",
      "To stop spam, we also store a coded form of your IP address with the request. Like most websites, our hosting provider may keep standard server logs, which include IP addresses.",
      "There are no visitor accounts and no online payments on this website, so we never ask for passwords or card details.",
    ],
  },
  {
    title: "How we use it",
    text: [
      "We use your details only to answer your request and to discuss buying, selling or sourcing equipment with you. Requests are kept in our website's private admin area and sent to our email.",
      "We do not sell your information or share it publicly.",
    ],
  },
  {
    title: "Cookies and other services",
    text: [
      ...(GA_ID
        ? [
            "We use Google Analytics to see how visitors use this website, such as which pages they open. It sets its own cookies and sends usage data to Google. We do not use advertising cookies.",
            "If you choose another language, your browser remembers that choice.",
          ]
        : ["We do not use advertising or tracking cookies. If you choose another language, your browser remembers that choice."]),
      "Translations are made by Google Translate. When you use another language, the text of the page is sent to Google, and Google may set its own cookies.",
      "Some videos come from YouTube. YouTube receives your IP address when its cover picture loads or you play the video, and it may set its own cookies when you play one.",
    ],
  },
  {
    title: "Your choices",
    text: ["You can ask us to show you, correct or delete the information you sent us. Contact us and we will take care of it."],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <main>
        <PageHead title="Privacy Policy" crumbs={[{ href: "/privacy-policy/", label: "Privacy Policy" }]} />
        <section className="block privacy">
          <div className="wrap">
            {SECTIONS.map((s) => (
              <div key={s.title}>
                <h2>{s.title}</h2>
                {s.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            ))}
            <div>
              <h2>Contact</h2>
              <p>
                Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or call <a href={CONTACT_PHONE.href}>{CONTACT_PHONE.label}</a>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <JsonLd data={breadcrumbData([{ label: "Privacy Policy", href: "/privacy-policy/" }])} />
    </>
  );
}
