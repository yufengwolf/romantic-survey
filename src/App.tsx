import { Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ModeSelectPage from './pages/ModeSelectPage'
import LocalModePage from './pages/LocalModePage'
import LANModePage from './pages/LANModePage'
import SurveyPage from './pages/SurveyPage'
import InvitePage from './pages/InvitePage'
import ResultsPage from './pages/ResultsPage'
import { MusicControl } from './components/ui'

function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/mode" element={<ModeSelectPage />} />
        <Route path="/local" element={<LocalModePage />} />
        <Route path="/lan" element={<LANModePage />} />
        <Route path="/survey" element={<SurveyPage />} />
        <Route path="/invite" element={<InvitePage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <MusicControl />
    </div>
  )
}

export default App
