import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FloodProvider } from './context/FloodContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Monitoring from './pages/Monitoring';
import MapView from './pages/MapView';
import Alerts from './pages/Alerts';
import Admin from './pages/Admin';

export default function App() {
  return (
    <FloodProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </Layout>
      </Router>
    </FloodProvider>
  );
}
