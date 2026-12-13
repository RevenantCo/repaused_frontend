import useExploreController from "./controller";
import ExploreView from "./view";

export default function Explore() {
  const controller = useExploreController();
  return <ExploreView {...controller} />;
}
