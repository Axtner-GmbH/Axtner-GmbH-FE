import { ContactForm } from "@/components/forms/ContactForm";
import { SamsungLeadForm } from "@/components/forms/SamsungLeadForm";
import { JobApplyForm } from "@/components/forms/JobApplyForm";
import { HeizungWizard } from "@/components/forms/HeizungWizard";
import { BadBudgetWizard } from "@/components/forms/BadBudgetWizard";
import { getBudgetRules } from "@/lib/data";
import { SectionTitle } from "./SectionTitle";

import { DirektKontakt } from "./DirektKontakt";

type FormId = "service" | "contact" | "samsung" | "jobs" | "heizung-wizard" | "bad-wizard";

/** Top edge of the form card in the colour of the trade. */
const ACCENT: Partial<Record<FormId, string>> = { service: "bg-kupfer" };

export async function FormBlock({ form, heading, intro }: { form: FormId; heading?: string; intro?: string }) {
  return (
    <section id={form === "samsung" ? "angebot" : "anfrage"} className="section-y scroll-mt-20 bg-kalk">
      {/* same frame as the Anfrage block: title and direct contact left (sticky), the form as a white card right */}
      {/* #anfrage on every page with a form: footer and mobile dock then point here instead of offering a second form */}
      <div id={form === "samsung" ? "anfrage" : undefined} className="container-x grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          {heading && <SectionTitle eyebrow="Anfrage" title={heading} intro={intro} />}
          {form !== "jobs" && <DirektKontakt className="mt-6" />}
        </div>
        {form.endsWith("-wizard") ? (
          // the wizards bring their own card
          <div>{await renderForm(form)}</div>
        ) : (
          <div className="relative overflow-hidden rounded-float bg-white p-6 shadow-3 ring-1 ring-fuge sm:p-8 lg:p-10">
            {ACCENT[form] && <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${ACCENT[form]}`} />}
            {await renderForm(form)}
          </div>
        )}
      </div>
    </section>
  );
}

async function renderForm(form: FormId) {
  switch (form) {
    case "service":
      return <ContactForm source="wartung" />;
    case "contact":
      return <ContactForm source="kontakt" />;
    case "samsung":
      return <SamsungLeadForm />;
    case "jobs":
      return <JobApplyForm />;
    case "heizung-wizard":
      return <HeizungWizard />;
    case "bad-wizard":
      return <BadBudgetWizard rules={await getBudgetRules()} />;
  }
}
