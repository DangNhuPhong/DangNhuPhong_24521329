import { useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { photos } from "./photos.js";
import { selectGallery } from "./selectGallery.js";
import PhotoDialog from "./PhotoDialog.jsx";

export default function PhotoGalleryLayout() {
  const [params, setParams] = useSearchParams();
  const focusTarget = useRef(null);
  const view = selectGallery(photos, params);
  function changeCategory(category) {
    const next = new URLSearchParams(params);
    if (category === "all") next.delete("category");
    else next.set("category", category);
    next.delete("photoId");
    setParams(next);
  }
  function closePhoto() {
    const next = new URLSearchParams(params);
    next.delete("photoId");
    setParams(next, { replace: true });
  }
  return <section aria-labelledby="gallery-title">
    <h2 id="gallery-title">Photo and Evidence Gallery</h2>
    <label htmlFor="category">Category</label>
    <select id="category" value={view.category} onChange={(event) => changeCategory(event.target.value)}>
      {view.invalidCategory && <option value={view.category}>Unknown category</option>}
      {view.categories.map((category) => <option key={category}>{category}</option>)}
    </select>
    {view.invalidCategory && <p role="alert">Unknown category. Choose All.</p>}
    {view.invalidPhoto && <p role="alert">Photo not found in this category.
      <button type="button" onClick={closePhoto}>Clear photo selection</button>
    </p>}
    <p role="status">{view.visible.length} images</p>
    <ul className="gallery-grid">
      {view.visible.map((photo, index) => {
        const next = new URLSearchParams(params); next.set("photoId", photo.id);
        return <li key={photo.id}><figure>
          <Link to={`?${next}`} aria-haspopup="dialog"
            onClick={(event) => { focusTarget.current = event.currentTarget; }}>
            <img src={photo.src} alt={photo.alt} width="480" height="320"
              loading={index === 0 ? "eager" : "lazy"} decoding="async" />
            <span>Open {photo.title}</span>
          </Link>
          <figcaption>{photo.category}</figcaption>
        </figure></li>;
      })}
    </ul>
    <PhotoDialog photo={view.selected} onClose={closePhoto} returnFocus={focusTarget} />
  </section>;
}
