import { OpsConsole } from "@/components/ops-console";
import { getDashboardSnapshot } from "@/lib/platform";

export const dynamic = "force-dynamic";

export default async function Home() {
  const snapshot = await getDashboardSnapshot("u-alice");
  return <OpsConsole initialSnapshot={snapshot} />;
}
