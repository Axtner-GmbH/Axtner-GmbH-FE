import { notFound } from "next/navigation";
import { JobView, jobMetadata } from "@/components/jobs/JobView";
import { getJobs } from "@/lib/data";

/** /jobs/kaufmnnischermitarbeitermwd (slug kept from the old site). */
export async function generateStaticParams() {
  const jobs = await getJobs();
  return jobs.filter((j) => j.slug.startsWith("jobs/")).map((j) => ({ slug: j.slug.slice(5) }));
}

export async function generateMetadata({ params }: PageProps<"/jobs/[slug]">) {
  const { slug } = await params;
  return jobMetadata(`jobs/${slug}`);
}

export default async function JobsSubPage({ params }: PageProps<"/jobs/[slug]">) {
  const { slug } = await params;
  const jobs = await getJobs();
  if (!jobs.some((j) => j.slug === `jobs/${slug}`)) notFound();
  return <JobView slug={`jobs/${slug}`} />;
}
