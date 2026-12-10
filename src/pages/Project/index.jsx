import { useParams } from "react-router-dom";
import PagePlaceholder from "../../../components/PagePlaceholder";

export default function Project() {
  const { id } = useParams();

  return (
    <PagePlaceholder
      title="Project"
      description={`Project ${id}, its epitaph, and its resurrection history are not built yet.`}
    />
  );
}
