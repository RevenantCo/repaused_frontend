import useBuryProjectController from "./controller";
import BuryProjectView from "./view";

export default function BuryProject() {
  const controller = useBuryProjectController();
  return <BuryProjectView {...controller} />;
}
