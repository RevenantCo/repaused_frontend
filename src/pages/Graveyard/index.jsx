import { useParams } from "react-router-dom";
import PagePlaceholder from "../../../components/PagePlaceholder";

export default function Graveyard() {
  const { id } = useParams();

  return (
    <PagePlaceholder
      title="Graveyard"
      description={`Graveyard ${id} and its tombstones are not built yet.`}
    />
  );
}
