import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/layout/Header';
import HomePage from './pages/HomePage';
import SearchResultsPage from './pages/SearchResultsPage';
import HotelDetailPage from './pages/HotelDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import ConfirmationPage from './pages/ConfirmationPage';
import AgentChatPage from './pages/AgentChatPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/hotel/:id" element={<HotelDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/confirmation/:id" element={<ConfirmationPage />} />
            <Route path="/chat" element={<AgentChatPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
