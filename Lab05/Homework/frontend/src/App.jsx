import AuthProvider from './context/AuthProvider.jsx'
import AuthControls from './components/AuthControls.jsx'
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router'
import AppProvider from './context/AppProvider.jsx'
import ReelsPage from './pages/ReelsPage.jsx'
import CopilotPage from './pages/CopilotPage.jsx'
import ChatPage from './pages/ChatPage.jsx'

export default function App() {
  return <BrowserRouter><AuthProvider><AppProvider>
    <header className="topbar">
      <span className="brand">Lab 5</span>
      <nav aria-label="Các trang">
        <NavLink to="/reels">Reels</NavLink>
        <NavLink to="/copilot">Copilot</NavLink>
        <NavLink to="/chat">Chat</NavLink>
      </nav>
      <AuthControls />
    </header>
    <main id="main-content">
      <Routes>
        <Route path="/reels" element={<ReelsPage />} />
        <Route path="/copilot" element={<CopilotPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="*" element={<Navigate to="/reels" replace />} />
      </Routes>
    </main>
  </AppProvider></AuthProvider></BrowserRouter>
}
