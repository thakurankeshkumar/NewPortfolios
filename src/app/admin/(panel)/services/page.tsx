import { getSettings } from "@/lib/settings";
import ServicesForm from "./ServicesForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Services" };

export default async function Page() {
  return <ServicesForm initial={{
    services: (await getSettings()).services
  }} />;
}
