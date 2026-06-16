import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import TokenBox from './components/TokenBox.jsx'
import Home from './pages/Home.jsx'
import ChatterBlast from './pages/ChatterBlast.jsx'
import DreamWeaver from './pages/DreamWeaver.jsx'
import MindReader from './pages/MindReader.jsx'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="container">
        <TokenBox />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chatterblast" element={<ChatterBlast />} />
          <Route path="/dreamweaver" element={<DreamWeaver />} />
          <Route path="/mindreader" element={<MindReader />} />
        </Routes>
      </main>
    </div>
  )
}
