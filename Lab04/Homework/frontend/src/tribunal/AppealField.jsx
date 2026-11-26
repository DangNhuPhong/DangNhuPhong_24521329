import { useId } from "react";
import { useAppealContext } from "./AppealContext.js";

export default function AppealField({ name, label, multiline = false, maxLength }) {
  const id = useId();
  const { values, errors, touched, attempted, disabled, change, blur } = useAppealContext();
  const error = (touched[name] || attempted) && errors[name];
  const props = { id, name, value: values[name], disabled, maxLength,
    onChange: change, onBlur: blur,
    "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined };
  return <section className="field">
    <label htmlFor={id}>{label}</label>
    {multiline ? <textarea {...props} required /> : <input {...props} type="url" />}
    {error && <p id={`${id}-error`} role="alert">{error}</p>}
  </section>;
}
