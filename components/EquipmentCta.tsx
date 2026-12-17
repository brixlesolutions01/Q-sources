"use client";

import { useSite } from "./SiteContext";
import { IntentLink, Reveal } from "./ui";

/* End of All Equipment: a box for visitors who did not find what they need.
   The button opens the request form with "Buy equipment" chosen. */
export default function EquipmentCta() {
  const { t } = useSite();
  return (
    <Reveal className="svc-cta ae-cta">
      <div>
        <h2>{t("ae_cta_title")}</h2>
        <p>{t("ae_cta_text")}</p>
      </div>
      <IntentLink className="btn-o" intent="Buy equipment">
        {t("ae_cta_btn")}
      </IntentLink>
    </Reveal>
  );
}
