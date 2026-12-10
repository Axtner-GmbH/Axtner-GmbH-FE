import { ServicePageView, servicePageMetadata } from "@/components/blocks/ServicePageView";

export const generateMetadata = () => servicePageMetadata("samsung-klimaanlage");

export default function SamsungPage() {
  return <ServicePageView slug="samsung-klimaanlage" />;
}
