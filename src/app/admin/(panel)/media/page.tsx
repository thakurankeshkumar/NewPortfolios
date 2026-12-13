import MediaLibrary from "@/components/MediaLibrary";
import { PageHead } from "@/components/admin-ui";

export const metadata = {
  title: "Media"
};

export default function MediaPage() {
  return (
    <div className="apage">
      <PageHead title="Media library" hint="Upload, organize and keep every image ready for the site." />
      <MediaLibrary mode="manage" />
    </div>
  );
}
