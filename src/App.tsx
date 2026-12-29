import { useEffect, useState } from 'react'
import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import './App.css'
import ActiveCustomers from './ActiveCustomers'
import BilledCustomers from './BilledCustomers'

interface User {
  name: string;
  email: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/auth/me');
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setLoading(false);
        } else {
          window.location.href = '/auth/login';
        }
      } catch (err) {
        console.log(err);
        window.location.href = '/auth/login';
      }
    };

    checkAuth();
  }, []);

  const handleLogout = () => {
    window.location.href = '/auth/logout';
  };

  if (loading || !user) {
    return null;
  }

  return (
    <>
      <header>
        <h1>The Billing <span className='the-Q'>Q</span>uest</h1>
        <button
          type="button"
          className="menu-button"
          popoverTarget="header-menu"
          popoverTargetAction="toggle"
          aria-controls="header-menu"
        >
          <span>Menu</span>
        </button>
        <div id="header-menu" popover="auto" className="header-menu">
          <div className="nav-links">
            <NavLink to='/activecustomers'>Active Customers</NavLink>
            <NavLink to='/billedcustomers'>Billed Customers</NavLink>
          </div>
          <div className="user-info">
            <span>{user.name}</span>
            <button type="button" onClick={handleLogout}>Log Out</button>
          </div>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Navigate to="/activecustomers" replace />} />
        <Route path="/activecustomers" element={<ActiveCustomers />} />
        <Route path="/billedcustomers" element={<BilledCustomers />} />
      </Routes>
    </>
  )
}

export default App
