import { notFound } from "next/navigation";
import { JobView, jobMetadata } from "@/components/jobs/JobView";
import { getJobs } from "@/lib/data";

/**
 * The 7 job pages that live at root level on the old site (e.g. /anlagenmechaniker-shk-mwd).
 * Any other root slug → 404 (static routes like /kontakt take precedence over this dynamic segment).
 */
export async function generateStaticParams() {
  const jobs = await getJobs();
  return jobs.filter((j) => !j.slug.includes("/")).map((j) => ({ jobSlug: j.slug }));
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
