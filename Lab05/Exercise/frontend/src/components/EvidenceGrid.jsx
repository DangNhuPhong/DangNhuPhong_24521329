import { useAppDispatch, useAppState } from "../context/appContexts.js";
import { demoClips } from "../data/demoClips.js";

export default function EvidenceGrid() {
  const { currentPage, pageSize, filterTag } = useAppState();
  const dispatch = useAppDispatch();
  const filtered = demoClips.filter((clip) => !filterTag || clip.tag === filterTag);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return <section className="evidence-container">
    <h2>Evidence dashboard</h2>
    <label htmlFor="tag">Filter by tag</label>
    <select id="tag" value={filterTag} onChange={(e) =>
      dispatch({ type: "SET_FILTER", tag: e.target.value })}>
      <option value="">All clips</option>
      <option value="handcam">Handcam</option>
      <option value="telemetry">Telemetry</option>
    </select>
    {!items.length && <p>No clips found.</p>}
    <ul className="evidence-grid">
      {items.map((clip) => <li key={clip._id}><article>
        <h3>{clip.title}</h3><p>{clip.player} · {clip.tag}</p>
      </article></li>)}
    </ul>
    <nav aria-label="Evidence pages">
      <button disabled={page === 1} onClick={() =>
        dispatch({ type: "SET_PAGE", page: page - 1 })}>Previous</button>
      <span role="status">Page {page} of {totalPages}</span>
      <button disabled={page === totalPages} onClick={() =>
        dispatch({ type: "SET_PAGE", page: page + 1 })}>Next</button>
    </nav>
  </section>;
}
