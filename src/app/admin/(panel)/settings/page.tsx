import { getSettings } from "@/lib/settings";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function Page() {
  const s = await getSettings();
  return <SettingsForm initial={{
    siteName: s.siteName,
    seo: s.seo,
    socials: s.socials,
    sections: s.sections,
    maintenance: s.maintenance,
    contact: s.contact
  }} />;
}