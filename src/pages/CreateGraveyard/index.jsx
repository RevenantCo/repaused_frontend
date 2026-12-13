import useCreateGraveyardController from "./controller";
import CreateGraveyardView from "./view";

export default function CreateGraveyard() {
  const controller = useCreateGraveyardController();
  return <CreateGraveyardView {...controller} />;
}
