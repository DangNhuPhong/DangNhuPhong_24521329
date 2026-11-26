import { useEffect, useRef, useState } from "react";
import { validateAppeal } from "../../../shared/contracts.js";
import { request } from "../api/request.js";
import { AppealContext } from "./AppealContext.js";
import AppealField from "./AppealField.jsx";

export default function AppealForm({ playerID, expired }) {
  const [values, setValues] = useState({ reason: "", evidenceUrl: "", acknowledged: false });
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const session = useRef(null);
  useEffect(() => {
    const active = { controller: new AbortController(), busy: false };
    session.current = active;
    return () => active.controller.abort();
  }, [playerID]);
  const { errors, value } = validateAppeal(values);
  const disabled = expired || posting || Boolean(receipt);
  function change(event) {
    const { name, type, checked, value: inputValue } = event.target;
    setValues((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : inputValue }));
  }
  function blur(event) { setTouched((previous) => ({ ...previous, [event.target.name]: true })); }
  async function submit(event) {
    event.preventDefault(); setAttempted(true);
    if (Object.keys(errors).length) {
      event.currentTarget.elements.namedItem(Object.keys(errors)[0])?.focus(); return;
    }
    const active = session.current;
    if (disabled || !active || active.busy || active.controller.signal.aborted) return;
    active.busy = true; setPosting(true); setError("");
    try {
      const result = await request(`/api/dossiers/${encodeURIComponent(playerID)}/appeals`, {
        method: "POST", signal: active.controller.signal,
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(value),
      });
      if (!active.controller.signal.aborted) setReceipt(result.data);
    } catch (failure) {
      if (!active.controller.signal.aborted) setError(failure.message);
    } finally {
      active.busy = false;
      if (!active.controller.signal.aborted) setPosting(false);
    }
  }
  return <AppealContext.Provider value={{ values, errors, touched, attempted, disabled, change, blur }}>
    <form noValidate onSubmit={submit}>
      <h3>Submit an appeal</h3>
      <AppealField name="reason" label="Reason for appeal" multiline maxLength={2000} />
      <AppealField name="evidenceUrl" label="Evidence HTTPS URL optional" maxLength={500} />
      <section className="field">
        <label><input name="acknowledged" type="checkbox" checked={values.acknowledged}
          disabled={disabled} onChange={change} onBlur={blur}
          aria-invalid={Boolean((attempted || touched.acknowledged) && errors.acknowledged)}
          aria-describedby={(attempted || touched.acknowledged) && errors.acknowledged ? "consent-error" : undefined} />
          I understand this is fictional classroom data.</label>
        {(attempted || touched.acknowledged) && errors.acknowledged &&
          <p id="consent-error" role="alert">{errors.acknowledged}</p>}
      </section>
      <button type="submit" disabled={disabled}>{posting ? "Submitting…" : "Submit appeal"}</button>
      {expired && <p role="status">The appeal deadline has elapsed.</p>}
      {error && <p role="alert">{error}</p>}
      {receipt && <p role="status">Appeal received: {receipt.appealId}. Submitted at {receipt.submittedAt}.</p>}
    </form>
  </AppealContext.Provider>;
}
