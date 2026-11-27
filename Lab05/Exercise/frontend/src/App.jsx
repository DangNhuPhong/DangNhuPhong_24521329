import EvidenceGrid from "./components/EvidenceGrid.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import ReelsPage from "./components/ReelsPage.jsx";
import ChatPage from "./components/ChatPage.jsx";
import { demoClips } from "./data/demoClips.js";
import { useEvidenceMcp } from "./hooks/useEvidenceMcp.js";
import { useAppDispatch, useAppState } from "./context/appContexts.js";

export default function App() {
  useEvidenceMcp(demoClips);
  const { activeTab } = useAppState();
  const dispatch = useAppDispatch();
  return <>
    <header>
      <h1>Lab 5 Evidence Workspace</h1>
      <ThemeToggle />
      <nav aria-label="Workspace views">
        {["evidence", "reels", "chat"].map((tab) => (
          <button key={tab} aria-pressed={activeTab === tab}
            onClick={() => dispatch({ type: "SET_TAB", tab })}>{tab}</button>
        ))}
      </nav>
    </header>
    <main>{activeTab === "evidence" && <EvidenceGrid />}
      {activeTab === "reels" && <ReelsPage />}
      {activeTab === "chat" && <ChatPage />}
    </main>
  </>;
}
