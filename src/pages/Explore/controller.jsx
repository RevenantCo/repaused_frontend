import { useCallback, useEffect, useState } from "react";
import { getGraveyards } from "../../../services/graveyard";

export default function useExploreController() {
  const [graveyards, setGraveyards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadGraveyards = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await getGraveyards();
      setGraveyards(response.data);
    } catch {
      setError("There was an issue loading the graveyards.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGraveyards();
  }, [loadGraveyards]);

  return { graveyards, isLoading, error, retry: loadGraveyards };
}
