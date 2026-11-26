import { useEffect, useRef } from "react";

export default function PhotoDialog({ photo, onClose, returnFocus }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (photo && !dialog.open) dialog.showModal();
    if (!photo && dialog.open) {
      dialog.close();
      (returnFocus.current ?? document.getElementById("category"))?.focus();
    }
  }, [photo, returnFocus]);
  return <dialog ref={ref} aria-labelledby="photo-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}>
    {photo && <>
      <h2 id="photo-title">{photo.title}</h2>
      <button type="button" autoFocus onClick={onClose}>Close photo</button>
      <img className="full-photo" src={photo.src} alt={photo.alt} width="960" height="640" />
    </>}
  </dialog>;
}
