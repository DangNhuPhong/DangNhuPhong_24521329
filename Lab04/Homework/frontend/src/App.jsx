import { lazy, Suspense } from "react";
import { NavLink, Outlet, Route, Routes } from "react-router";

const PhotoGalleryLayout = lazy(() => import("./gallery/PhotoGalleryLayout.jsx"));
const SwipeDeck = lazy(() => import("./swipe/SwipeDeck.jsx"));
const FairPlayAppealPortal = lazy(() => import("./tribunal/FairPlayAppealPortal.jsx"));

function Layout() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header><h1>Lab 4 Homework</h1>
      <nav aria-label="Main navigation">
        <NavLink to="/gallery">Gallery</NavLink>{" "}
        <NavLink to="/swipe">Swipe deck</NavLink>{" "}
        <NavLink to="/dossier/himass">Himass dossier</NavLink>{" "}
        <NavLink to="/dossier/tanvuu">TanVuu dossier</NavLink>
      </nav>
    </header>
    <main id="main" tabIndex={-1}><Outlet /></main>
  </>;
}

export default function App() {
  return <Routes><Route path="/" element={<Layout />}>
    <Route index element={<p>Choose a homework module.</p>} />
    <Route path="gallery" element={
      <Suspense fallback={<p role="status">Loading gallery…</p>}>
        <PhotoGalleryLayout />
      </Suspense>
    } />
    <Route path="swipe" element={<Suspense fallback={<p role="status">Loading swipe deck…</p>}><SwipeDeck /></Suspense>} />
    <Route path="dossier/:playerID" element={<Suspense fallback={<p role="status">Loading appeal portal…</p>}><FairPlayAppealPortal /></Suspense>} />
    <Route path="*" element={<h2>404 Page not found</h2>} />
  </Route></Routes>;
}
