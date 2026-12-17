import { notFound } from "next/navigation";
import { JobView, jobMetadata } from "@/components/jobs/JobView";
import { getJobs } from "@/lib/data";
import { KEIN_EINTRAG, mindestensEins } from "@/lib/static-params";

/**
 * The 7 job pages that live at root level on the old site (e.g. /anlagenmechaniker-shk-mwd).
 * Any other root slug → 404 (static routes like /kontakt take precedence over this dynamic segment).
 */
export async function generateStaticParams() {
  const jobs = await getJobs();
  const params = jobs.filter((j) => !j.slug.includes("/")).map((j) => ({ jobSlug: j.slug }));
  return mindestensEins(params, { jobSlug: KEIN_EINTRAG });
}

export async function generateMetadata({ params }: PageProps<"/[jobSlug]">) {
  const { jobSlug } = await params;
  return jobMetadata(jobSlug);
}

export default async function RootJobPage({ params }: PageProps<"/[jobSlug]">) {
  const { jobSlug } = await params;
  const jobs = await getJobs();
  if (!jobs.some((j) => j.slug === jobSlug)) notFound();
  return <JobView slug={jobSlug} />;
}
