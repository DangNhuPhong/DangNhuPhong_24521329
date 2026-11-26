import { useParams } from "react-router";
import { useResource } from "../api/useResource.js";
import { useAppealSlaTimer } from "./useAppealSlaTimer.js";
import { computeMatrix } from "./appealMath.js";
import AppealForm from "./AppealForm.jsx";

function DossierView({ dossier, offsetMs, resync, syncing }) {
  const timer = useAppealSlaTimer(dossier.deadlineAt, offsetMs, resync);
  const matrix = computeMatrix(dossier.penaltyDays, dossier.referenceDays);
  return <article>
    <h2>{dossier.name} dossier</h2><p>{dossier.summary}</p>
    <p>All values below are simulated classroom data.</p>
    <dl>
      <dt>Demo penalty</dt><dd>{dossier.penaltyDays} days</dd>
      <dt>Reference</dt><dd>{dossier.referenceDays} days</dd>
      <dt>Difference</dt><dd>{matrix.difference} days</dd>
      <dt>Ratio</dt><dd>{matrix.ratio === null ? "Not available" : `${matrix.ratio.toFixed(2)}×`}</dd>
      <dt>Deadline</dt><dd><time dateTime={dossier.deadlineAt}>{new Date(dossier.deadlineAt).toLocaleString()}</time></dd>
    </dl>
    <p>Time remaining: <span role="timer" aria-live="off">{timer.label}</span></p>
    {syncing && <p role="status">Resynchronizing deadline…</p>}
    <button type="button" disabled={syncing} onClick={resync}>Resync server time</button>
    <AppealForm key={dossier.playerID} playerID={dossier.playerID} expired={timer.expired} />
  </article>;
}
export default function FairPlayAppealPortal() {
  const { playerID } = useParams();
  const remote = useResource(`/api/dossiers/${encodeURIComponent(playerID)}`);
  // Keep the last successful dossier during resync; clear it on route changes.
  const dossier = remote.data?.dossier;
  return <section aria-label="Appeal portal">
    {remote.loading && !dossier && <p role="status">Loading dossier…</p>}
    {remote.error && <p role="alert">{remote.error}</p>}
    {dossier && <DossierView key={playerID} dossier={dossier} offsetMs={remote.offsetMs}
      resync={remote.reload} syncing={remote.loading} />}
    {!dossier && <button type="button" disabled={remote.loading} onClick={remote.reload}>Retry</button>}
  </section>;
}
