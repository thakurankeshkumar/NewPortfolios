import { getSettings } from "@/lib/settings";
import AboutForm from "./AboutForm";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "About page"
};

export default async function Page() {
  return <AboutForm initial={{
    about: (await getSettings()).about
  }} />;
}
