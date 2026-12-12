import { Link } from "react-router-dom";

export default function ExploreView({ graveyards, isLoading, error, retry }) {
  let content;

  if (isLoading) {
    content = <p role="status">Loading graveyards…</p>;
  } else if (error) {
    content = (
      <div role="alert">
        <p>{error}</p>
        <button type="button" onClick={retry}>Try again</button>
      </div>
    );
  } else if (graveyards.length === 0) {
    content = <p>It's quiet out here. No public graveyards yet.</p>;
  } else {
    content = (
      <ul>
        {graveyards.map((g) => (
          <li key={g._id}>
            <Link to={`/graveyards/${g._id}`}>
              <h2>{g.title}</h2>
              <p>{g.description}</p>
              {g.ownerNickname && <p  >By {g.ownerNickname}</p>}
              {g.projectCount != null && <p>Projects: {g.projectCount}</p>}
            </Link>
          </li> 
        ))}
      </ul>
    );
  }

  return (
    <main>
      <h1>Explore graveyards</h1>
      {content}
    </main>
  );
}