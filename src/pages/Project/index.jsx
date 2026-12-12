import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProjectById } from "../../../services/project";
import { TombstoneComponent } from "../../../components/Tombstone";

// Mock data, used while the backend is not running (POC).
const MOCK_PROJECT = {
  id: "1",
  name: "Weather or Not",
  epitaph: "Accurate for exactly one neighbourhood.",
  description: "A weather app that only worked in my neighborhood.",
};

export default function Project() {
  const { id } = useParams();
  const [project, setProject] = useState(MOCK_PROJECT);

  useEffect(() => {
    let cancelled = false;

    getProjectById(id)
      .then((body) => {
        if (!cancelled && body?.data) setProject(body.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="flex flex-col gap-12 p-5">
      <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#6E726A]">
        Project
      </h2>
      <TombstoneComponent
        project={{
          title: project.name,
          period: "",
          resurrected: false,
          epitaph: project.epitaph ?? "",
        }}
      />
    </div>
  );
}
