import { getSettings } from "@/lib/settings";
import HomeForm from "./HomeForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Home page" };

export default async function Page() {
  const s = await getSettings();
  return <HomeForm initial={{
    hero: s.hero,
    home: s.home,
    currently: s.currently
  }} />;
}
