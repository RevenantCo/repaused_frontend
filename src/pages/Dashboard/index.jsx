import useDashboardController from "./controller";
import DashboardView from "./view";

export default function Dashboard() {
  const controller = useDashboardController();
  return <DashboardView {...controller} />;
}
