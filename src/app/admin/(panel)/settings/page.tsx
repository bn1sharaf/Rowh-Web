import { requirePage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "إعدادات المتجر" };
export default async function Settings() {
  await requirePage("settings");
  return (<><PageHeader title="إعدادات المتجر" description="كل ما يظهر للعميلات من نصوص وأرقام وسياسات" /><SettingsForm s={await getSettings()} /></>);
}
