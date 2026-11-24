import { permanentRedirect } from "next/navigation";
export default function LegacyPage() {
  permanentRedirect("/off-track/paintings");
}
