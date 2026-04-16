import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import floralImage from './assets/floral.png';

const RSVPSection = ({ onRsvpComplete }) => {
  const [persons, setPersons] = useState(1);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: initial, 2: choosing persons

  const handleDecrease = () => {
    if (persons > 1) setPersons(persons - 1);
  };

  const handleIncrease = () => {
    if (persons < 10) setPersons(persons + 1);
  };

  const submitRSVP = async (status, finalPersons) => {
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status, 
          persons: finalPersons, 
          timestamp: new Date().toISOString() 
        })
      });
      
      if (response.ok) {
        Cookies.set('hasRSVPed', 'true', { expires: 365 });
        Cookies.set('rsvpStatus', status, { expires: 365 });
        onRsvpComplete(status);
      }
    } catch (error) {
      console.error('Error saving RSVP:', error);
      alert('Could not save RSVP to Database. Make sure JSON server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rsvp-section" id="rsvp">
      <div className="rsvp-title">RSVP</div>
      
      {step === 1 && (
        <>
          <p style={{ fontSize: '13px', marginBottom: '15px', fontWeight: 600 }}>Will you be joining us?</p>
          <div className="rsvp-buttons">
            <button 
              className="btn-rsvp btn-yes" 
              onClick={() => setStep(2)}
              disabled={loading}
            >
              Yes, Insha Allah
            </button>
            <button 
              className="btn-rsvp btn-no" 
              onClick={() => submitRSVP('cant_make_it', 0)}
              disabled={loading}
              style={{ marginTop: '10px' }}
            >
              Unfortunately, I can't
            </button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <p style={{ fontSize: '13px', marginBottom: '15px', fontWeight: 600 }}>How many person attend your family?</p>
          <div className="person-counter" style={{ marginBottom: '25px' }}>
            <button className="counter-btn" onClick={handleDecrease} disabled={loading}>−</button>
            <span className="counter-number">{persons} {persons === 1 ? 'Person' : 'Persons'}</span>
            <button className="counter-btn" onClick={handleIncrease} disabled={loading}>+</button>
          </div>
          <div className="rsvp-buttons">
            <button 
              className="btn-rsvp btn-yes" 
              onClick={() => submitRSVP('yes', persons)}
              disabled={loading}
            >
              {loading ? 'Please wait...' : 'Confirm RSVP'}
            </button>
            <button 
              className="btn-rsvp btn-no" 
              onClick={() => setStep(1)}
              disabled={loading}
              style={{ marginTop: '10px', fontSize: '12px', padding: '8px', border: 'none' }}
            >
              Go back
            </button>
          </div>
        </>
      )}
    </div>
  );
};

const ThankYouPage = ({ status }) => {
  const isAttending = status === 'yes' || status === 'insha_allah';

  if (!isAttending) {
    return (
      <div className="thank-you-view">
        <div className="thank-you-title">Thank You</div>
        <p className="thank-you-msg" style={{ fontSize: '16px', fontWeight: '600' }}>
          We will miss you!<br/><br/>
          Jazakallah Khair for letting us know.
        </p>
      </div>
    );
  }

  return (
    <div className="thank-you-view">
      <div className="thank-you-title">Thank You</div>
      <p className="thank-you-msg">
        We have received your response. We can't wait to celebrate with you! Jazakallah Khair.
      </p>
      
      <div className="insha-allah" style={{ marginTop: '10px' }}>Location details</div>
      
      <p className="venue-text" style={{ fontSize: '14px', marginBottom: '15px' }}>
        <span className="venue-bold">AISWARYA AUDITORIUM</span><br />
        Pandikkad, Malappuram<br />
        Kerala, India
      </p>

      <a 
        href="https://www.google.com/maps/search/?api=1&query=Aiswarya+Auditorium+Pandikkad" 
        target="_blank" 
        rel="noopener noreferrer"
        className="btn-location"
        style={{ marginBottom: '0' }}
      >
        Open Google Maps
      </a>
    </div>
  );
};

const AdminDashboard = () => {
  const [isAuth, setIsAuth] = useState(Cookies.get('adminAuth') === 'true');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [stats, setStats] = useState({
    totalGuests: 0,
    attendingCount: 0,
    notAttendingCount: 0,
    history: []
  });

  useEffect(() => {
    if (isAuth) {
      fetch('http://localhost:5000/rsvps')
        .then(res => res.json())
        .then(data => {
          let totalGuests = 0;
          let attendingCount = 0;
          let notAttendingCount = 0;

          data.forEach(rsvp => {
            if (rsvp.status === 'yes' || rsvp.status === 'insha_allah') {
              attendingCount++;
              totalGuests += Number(rsvp.persons || 0);
            } else if (rsvp.status === 'cant_make_it') {
              notAttendingCount++;
            }
          });

          setStats({
            totalGuests,
            attendingCount,
            notAttendingCount,
            history: data.reverse()
          });
        })
        .catch(err => {
          console.error(err);
          alert("Error fetching RSVPs from the database.");
        });
    }
  }, [isAuth]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === 'password') {
      Cookies.set('adminAuth', 'true', { expires: 1 }); // 1 day
      setIsAuth(true);
    } else {
      alert("Invalid credentials.");
    }
  };

  const handleLogout = () => {
    Cookies.remove('adminAuth');
    setIsAuth(false);
  };

  if (!isAuth) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100%', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', textAlign: 'center' }}>
          <h2 style={{ color: '#722620', marginBottom: '20px', fontFamily: '"Playfair Display", serif' }}>Admin Log In</h2>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '250px' }}>
            <input 
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
              required
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
              required
            />
            <button type="submit" style={{ padding: '10px', background: '#722620', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
              Log In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh', padding: '30px', fontFamily: 'Inter, sans-serif', backgroundColor: '#f9f9f9', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: '800px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: '#722620', fontFamily: '"Playfair Display", serif', margin: 0 }}>RSVP Dashboard</h1>
          <button onClick={handleLogout} style={{ padding: '8px 15px', background: 'transparent', border: '1px solid #722620', color: '#722620', borderRadius: '5px', cursor: 'pointer' }}>Log out</button>
        </div>

        <div style={{ display: 'flex', gap: '20px', marginBottom: '40px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '200px', background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: '#666', fontSize: '14px', margin: '0 0 10px 0' }}>TOTAL PERSONS ATTENDING</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#bfa15f', margin: 0 }}>{stats.totalGuests}</p>
          </div>
          <div style={{ flex: '1', minWidth: '200px', background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: '#666', fontSize: '14px', margin: '0 0 10px 0' }}>ATTENDING (YES) RSVPS</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#722620', margin: 0 }}>{stats.attendingCount}</p>
          </div>
          <div style={{ flex: '1', minWidth: '200px', background: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: '#666', fontSize: '14px', margin: '0 0 10px 0' }}>UNABLE TO ATTEND</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#333', margin: 0 }}>{stats.notAttendingCount}</p>
          </div>
        </div>

        <h2 style={{ color: '#333', marginBottom: '15px', fontSize: '20px' }}>Recent Submissions</h2>
        <div style={{ background: 'white', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ padding: '15px', borderBottom: '1px solid #eee' }}>Time</th>
                <th style={{ padding: '15px', borderBottom: '1px solid #eee' }}>Status</th>
                <th style={{ padding: '15px', borderBottom: '1px solid #eee' }}>Persons count</th>
              </tr>
            </thead>
            <tbody>
              {stats.history.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No RSVPs yet.</td>
                </tr>
              ) : (
                stats.history.map((record, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '15px' }}>{new Date(record.timestamp).toLocaleString()}</td>
                    <td style={{ padding: '15px' }}>
                      <span style={{ 
                        padding: '5px 10px', 
                        borderRadius: '20px', 
                        fontSize: '12px',
                        fontWeight: 'bold',
                        background: record.status === 'cant_make_it' ? '#ffebee' : '#e8f5e9',
                        color: record.status === 'cant_make_it' ? '#c62828' : '#2e7d32'
                      }}>
                        {record.status === 'cant_make_it' ? 'Not Attending' : 'Attending'}
                      </span>
                    </td>
                    <td style={{ padding: '15px', fontWeight: 'bold' }}>{record.persons}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


function App() {
  const [hasRSVPed, setHasRSVPed] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState('');

  // Very simple client-side routing
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  useEffect(() => {
    // Check if user has already submitted based on cookies
    const cookieRsvp = Cookies.get('hasRSVPed');
    const cookieStatus = Cookies.get('rsvpStatus');
    if (cookieRsvp) {
      setHasRSVPed(true);
      if (cookieStatus) setRsvpStatus(cookieStatus);
    }
  }, []);

  const handleRsvpComplete = (status) => {
    setRsvpStatus(status);
    setHasRSVPed(true);
  };

  if (pathname === '/admin') {
    return <AdminDashboard />;
  }

  return (
    <div className="invitation-container">
      {/* ... Wedding page rendering ... */}
      <img src={floralImage} alt="" className="floral-top floral-top-left" />
      <img src={floralImage} alt="" className="floral-top floral-top-right" />
      <img src={floralImage} alt="" className="floral-bottom floral-bottom-left" />
      <img src={floralImage} alt="" className="floral-bottom floral-bottom-right" />

      <div className="arch-frame">
        
        {hasRSVPed ? (
          <ThankYouPage status={rsvpStatus} />
        ) : (
          <>
            <div className="bismillah-text">
               بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
            </div>
            
            <p className="text-small">
              In the name of Allah,<br />
              The most beneficent & most merciful
            </p>

            <p className="request-text" style={{ marginTop: '20px' }}>
              It is with immense joy that I invite you to<br />
              be a part of this special day as I celebrate<br />
              my wedding reception
            </p>

            <h1 className="name-script">Rishwan</h1>
            <p className="with-text">with</p>
            <h1 className="name-script">Rinsha</h1>

            <div className="insha-allah">Insha Allah</div>

            <h2 className="event-title">Dawat - E - Walima</h2>

            <p className="date-text">
              ON MONDAY, 27TH APRIL 2026
            </p>

            <p className="time-text">
              Reception - 5:00 pm onwards
            </p>

            <p className="venue-text">
              <span className="venue-bold">AISWARYA AUDITORIUM</span><br />
              Pandikkad, Malappuram.<br />
              Kerala, India.
            </p>

            <a 
              href="https://www.google.com/maps/search/?api=1&query=Aiswarya+Auditorium+Pandikkad" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-location"
            >
              Get Directions
            </a>

            <RSVPSection onRsvpComplete={handleRsvpComplete} />

            <div className="best-wishes" style={{ marginTop: '30px' }}>
              With Best Wishes,<br />
              Family & Friends
            </div>
          </>
        )}
        
      </div>
    </div>
  );
}

export default App;
