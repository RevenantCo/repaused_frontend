export function toTombstone(project) {
  const github = project.github ?? {};
  const metadata = [];

  if (github.main_language) {
    metadata.push({ type: "language", label: github.main_language });
  }
  if (github.stars !== undefined) {
    metadata.push({ type: "stars", label: String(github.stars) });
  }
  if (github.commits !== undefined) {
    metadata.push({ type: "commits", label: String(github.commits) });
  }

  return {
    id: project.id,
    project: {
      title: project.name,
      period: project.period,
      resurrected: project.resurrected,
      epitaph: project.epitaph,
      author: project.author,
      flowers: project.flowers ?? 0,
    },
    metadata,
  };
}