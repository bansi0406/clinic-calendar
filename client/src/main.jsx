import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import CalendarPage from './pages/CalendarPage.jsx';
import BookingPage from './pages/BookingPage.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <nav>
      <Link to="/">Calendar</Link>
      <Link to="/book">New appointment</Link>
    </nav>
    <Routes>
      <Route path="/" element={<CalendarPage />} />
      <Route path="/book" element={<BookingPage />} />
    </Routes>
  </BrowserRouter>
);