export function selectGallery(photos, params) {
  const category = params.get("category") ?? "all";
  const categories = ["all", ...new Set(photos.map((photo) => photo.category))];
  const invalidCategory = !categories.includes(category);
  const visible = invalidCategory ? [] : photos.filter((photo) =>
    category === "all" || photo.category === category);
  const photoId = params.get("photoId");
  const selected = visible.find((photo) => photo.id === photoId);
  return { category, categories, visible, selected, invalidCategory,
    invalidPhoto: photoId !== null && !selected };
}
