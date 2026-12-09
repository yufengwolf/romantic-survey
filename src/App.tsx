import { Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ModeSelectPage from './pages/ModeSelectPage'
import LocalModePage from './pages/LocalModePage'
import SurveyPage from './pages/SurveyPage'
import InvitePage from './pages/InvitePage'
import ResultsPage from './pages/ResultsPage'
import { MusicControl, ScaleStage } from './components/ui'
import { DebugClearButton } from './components/ui/DebugClearButton'

function App() {
  return (
    <ScaleStage>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/mode" element={<ModeSelectPage />} />
        <Route path="/local" element={<LocalModePage />} />
        <Route path="/survey" element={<SurveyPage />} />
        <Route path="/invite" element={<InvitePage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <MusicControl />
      <DebugClearButton />
    </ScaleStage>
  )
}

export default App
