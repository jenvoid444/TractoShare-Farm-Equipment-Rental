
import { useEffect, useState } from 'react'
import { api } from './api.js'
import Login from './Login.jsx'
import Bookings from './Bookings.jsx'
import Payments from './Payments.jsx'
import Equipment from './Equipment.jsx'
import Reports from './Reports.jsx'

export default function App() {
  const [apiStatus, setApiStatus] = useState('Checking...')
  const [dbStatus, setDbStatus] = useState('Checking...')

  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [equipmentError, setEquipmentError] = useState('')

  const [showLogin, setShowLogin] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  const [activePage, setActivePage] = useState('dashboard')

  // Check PHP and MySQL connection
  useEffect(() => {
    async function checkConnection() {
      try {
        const result = await api.get('health.php')
        setApiStatus(result.api)
        setDbStatus(result.db)
      } catch (error) {
        setApiStatus('error')
        setDbStatus('error')
      }
    }

    checkConnection()
  }, [])

  // Check existing login session
  useEffect(() => {
    async function checkSession() {
      try {
        const result = await api.get('auth.php')
        setCurrentUser(result.user)
      } catch (error) {
        setCurrentUser(null)
      } finally {
        setCheckingSession(false)
      }
    }

    checkSession()
  }, [])

  // Load equipment
  async function loadEquipment() {
    try {
      setLoading(true)
      setEquipmentError('')

      const result = await api.get('equipment.php')
      setEquipment(result.equipment || [])
    } catch (error) {
      setEquipmentError(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEquipment()
  }, [])

  // Handle successful login
  function handleLogin(user) {
    setCurrentUser(user)
    setShowLogin(false)
    setActivePage('dashboard')
  }

  // Handle logout
  async function handleLogout() {
    try {
      await api.del('auth.php')
      setCurrentUser(null)
      setActivePage('dashboard')
      alert('You have successfully logged out.')
    } catch (error) {
      alert(error.message)
    }
  }

  // Show login page
  if (showLogin) {
    return (
      <Login
        onBack={() => setShowLogin(false)}
        onLogin={handleLogin}
      />
    )
  }

  // Show loading while checking login session
  if (checkingSession) {
    return (
      <div className="message-box">
        <h3>Loading TractoShare...</h3>
        <p>Please wait while we check your account.</p>
      </div>
    )
  }

  // Show dashboard for logged-in users
  if (currentUser) {
    return (
      <Dashboard
        user={currentUser}
        equipment={equipment}
        loading={loading}
        equipmentError={equipmentError}
        onLogout={handleLogout}
        onRefresh={loadEquipment}
        activePage={activePage}
        setActivePage={setActivePage}
      />
    )
  }

  return (
    <main className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">🌱</span>
          <span>Tracto<span>Share</span></span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#equipment">Equipment</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>

          <button
            className="login-btn"
            onClick={() => setShowLogin(true)}
          >
            Login →
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="hero-label">
            🌿 FARM EQUIPMENT RENTAL SYSTEM
          </span>

          <h1>
            Growing Together,
            <br />
            <span>Farming Better.</span>
          </h1>

          <p>
            Making farm equipment accessible to every farmer.
            Book reliable equipment, manage your rentals, and
            grow together with your cooperative.
          </p>

          <div className="hero-buttons">
            <a href="#equipment" className="primary-btn">
              Explore Equipment →
            </a>

            <a href="#about" className="secondary-btn">
              Learn More
            </a>
          </div>

          <div className="hero-note">
            <span>✓</span> Reliable Equipment
            <span>✓</span> Easy Booking
            <span>✓</span> Better Farming
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="intro-section">
        <div className="intro-item">
          <span className="intro-icon">🚜</span>
          <div>
            <h3>Farm Equipment</h3>
            <p>Access shared farming resources.</p>
          </div>
        </div>

        <div className="intro-item">
          <span className="intro-icon">📅</span>
          <div>
            <h3>Easy Booking</h3>
            <p>Request equipment rental dates.</p>
          </div>
        </div>

        <div className="intro-item">
          <span className="intro-icon">💚</span>
          <div>
            <h3>Farmer Community</h3>
            <p>Helping farmers grow together.</p>
          </div>
        </div>
      </section>

      {/* PUBLIC EQUIPMENT SECTION */}
      <section className="equipment-section" id="equipment">
        <div className="section-heading">
          <span className="section-label">OUR RESOURCES</span>
          <h2>Available Farm Equipment</h2>
          <p>
            Find the right equipment for your farming needs.
            Browse our cooperative's available resources.
          </p>
        </div>

        <EquipmentList
          equipment={equipment}
          loading={loading}
          error={equipmentError}
        />
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">
        <div className="about-image">
          <div className="about-image-text">
            <span>🌱</span>
            <h3>Growing a Better Future</h3>
          </div>
        </div>

        <div className="about-content">
          <span className="section-label">ABOUT TRACTOSHARE</span>

          <h2>Supporting Farmers, One Rental at a Time.</h2>

          <p>
            TractoShare is a farm equipment rental system
            designed for the Sta. Lumina Farmers' Cooperative.
            It helps members access shared farming equipment
            through an organized booking process.
          </p>

          <p>
            With booking management and payment monitoring,
            the cooperative can prevent double bookings,
            track rental payments, and manage its equipment
            more efficiently.
          </p>

          <a href="#equipment" className="about-btn">
            Discover Our Equipment →
          </a>
        </div>
      </section>

      {/* CONNECTION STATUS */}
      <section className="connection-section">
        <div className="connection-heading">
          <span className="section-label">SYSTEM MONITORING</span>
          <h2>System Connection</h2>
          <p>Live connection status of the application.</p>
        </div>

        <div className="connection-cards">
          <div className="connection-card">
            <div className="connection-icon">⚙️</div>
            <div>
              <h3>PHP API</h3>
              <span className={apiStatus === 'ok' ? 'success' : 'error'}>
                ● {apiStatus}
              </span>
            </div>
          </div>

          <div className="connection-card">
            <div className="connection-icon">🗄️</div>
            <div>
              <h3>MySQL Database</h3>
              <span className={dbStatus === 'ok' ? 'success' : 'error'}>
                ● {dbStatus}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="contact-section" id="contact">
        <span>🌿 LET'S GROW TOGETHER</span>
        <h2>Making Farming Easier for Everyone.</h2>

        <p>
          Together, we can make shared farm equipment
          more accessible to our cooperative members.
        </p>

        <a href="#equipment" className="primary-btn">
          Explore Equipment →
        </a>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-content">
          <a href="#home" className="logo footer-logo">
            🌱 Tracto<span>Share</span>
          </a>

          <p>
            Farm Equipment Rental System
            <br />
            Sta. Lumina Farmers' Cooperative
          </p>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#equipment">Equipment</a>
            <a href="#about">About</a>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 TractoShare. All Rights Reserved.
        </div>
      </footer>
    </main>
  )
}


// ==========================================
// PUBLIC EQUIPMENT LIST COMPONENT
// ==========================================

function EquipmentList({ equipment, loading, error }) {
  if (loading) {
    return (
      <div className="message-box">
        <p>Loading equipment...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="message-box">
        <h3>Unable to load equipment</h3>
        <p>{error}</p>
      </div>
    )
  }

  if (equipment.length === 0) {
    return (
      <div className="message-box">
        <span>🌾</span>
        <h3>No Equipment Yet</h3>
        <p>
          Equipment records will appear here once
          they are added by the cooperative manager.
        </p>
      </div>
    )
  }

  return (
    <div className="equipment-grid">
      {equipment.map((item) => {
        const status = String(
          item.availability || 'unknown'
        ).toLowerCase()

        return (
          <div className="equipment-card" key={item.id}>
            <div className="equipment-image">
              <span>🚜</span>

              <span className={`equipment-status ${status}`}>
                {item.availability}
              </span>
            </div>

            <div className="equipment-info">
              <span className="equipment-category">
                FARM EQUIPMENT
              </span>

              <h3>{item.equipment_name}</h3>

              <div className="equipment-bottom">
                <div>
                  <small>Rental Rate</small>
                  <h4>
                    ₱{Number(item.rental_rate).toLocaleString()}
                    <span> / day</span>
                  </h4>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}


// ==========================================
// DASHBOARD COMPONENT
// ==========================================

function Dashboard({
  user,
  equipment,
  loading,
  equipmentError,
  onLogout,
  onRefresh,
  activePage,
  setActivePage
}) {
  const isManager = user.role === 'manager'

  const menuItems = isManager
    ? [
        { id: 'dashboard', icon: '📊', label: 'Dashboard' },
        { id: 'equipment', icon: '🚜', label: 'Equipment' },
        { id: 'bookings', icon: '📅', label: 'Booking Requests' },
        { id: 'payments', icon: '💰', label: 'Payments' },
        { id: 'reports', icon: '📈', label: 'Reports' }
      ]
    : [
        { id: 'dashboard', icon: '📊', label: 'Dashboard' },
        { id: 'equipment', icon: '🚜', label: 'Browse Equipment' },
        { id: 'bookings', icon: '📅', label: 'My Bookings' },
        { id: 'payments', icon: '💰', label: 'My Payments' }
      ]

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <a href="#dashboard" className="dashboard-logo">
          🌱 Tracto<span>Share</span>
        </a>

        <div className="sidebar-user">
          <div className="user-avatar">
            {user.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <div>
            <h4>{user.full_name}</h4>
            <span>
              {isManager ? 'Cooperative Manager' : 'Cooperative Member'}
            </span>
          </div>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="dashboard-menu">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={
                activePage === item.id ? 'active' : ''
              }
              onClick={() => setActivePage(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button onClick={onLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <span className="section-label">
              {isManager ? 'MANAGER PORTAL' : 'MEMBER PORTAL'}
            </span>

            <h1>
              {activePage === 'dashboard' && 'Dashboard'}
              {activePage === 'equipment' && (
                isManager ? 'Manage Equipment' : 'Browse Equipment'
              )}
              {activePage === 'bookings' && (
                isManager ? 'Booking Requests' : 'My Bookings'
              )}
              {activePage === 'payments' && (
                isManager ? 'Payment Management' : 'My Payments'
              )}
              {activePage === 'reports' && 'Equipment Reports'}
            </h1>

            <p>
              Welcome back, {user.full_name}!
            </p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={onRefresh}
          >
            ↻ Refresh Equipment
          </button>
        </header>

        {/* DASHBOARD HOME */}
        {activePage === 'dashboard' && (
          <DashboardHome
            user={user}
            isManager={isManager}
            equipment={equipment}
            loading={loading}
            error={equipmentError}
            setActivePage={setActivePage}
          />
        )}

        {/* EQUIPMENT MANAGEMENT */}
        {activePage === 'equipment' && (
          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h2>Farm Equipment</h2>
                <p>
                  {isManager
                    ? 'Add, update, and manage cooperative equipment.'
                    : 'Browse equipment available for rental.'}
                </p>
              </div>
            </div>

            <Equipment
              user={user}
              equipment={equipment}
              loading={loading}
              error={equipmentError}
              onRefresh={onRefresh}
            />
          </section>
        )}

        {/* BOOKING MANAGEMENT */}
        {activePage === 'bookings' && (
          <Bookings user={user} />
        )}

        {/* PAYMENT MANAGEMENT */}
        {activePage === 'payments' && (
          <Payments user={user} />
        )}

        {/* REPORTS */}
        {activePage === 'reports' && isManager && (
          <Reports
            icon="📈"
            title="Equipment Usage Reports"
            description="Monitor equipment usage and rental activity in your cooperative."
            note="This section will be connected after the reporting API is implemented."
          />
        )}

      </main>
    </div>
  )
}


// ==========================================
// DASHBOARD HOME
// ==========================================

function DashboardHome({
  user,
  isManager,
  equipment,
  loading,
  error,
  setActivePage
}) {
  const availableEquipment = equipment.filter(
    item => item.availability === 'available'
  ).length

  const unavailableEquipment = equipment.filter(
    item => item.availability !== 'available'
  ).length

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <span>🌱 TRACTOSHARE</span>
          <h2>
            {isManager
              ? 'Manage Your Cooperative.'
              : 'Welcome to Your Farm Community.'}
          </h2>
          <p>
            {isManager
              ? 'Manage equipment, review booking requests, and monitor rental payments.'
              : 'Explore shared farm equipment and keep track of your rentals.'}
          </p>
        </div>

        <div className="dashboard-welcome-icon">
          {isManager ? '👨‍🌾' : '🚜'}
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="dashboard-stats">
        <div className="stat-card">
          <span>🚜</span>
          <div>
            <p>Total Equipment</p>
            <h2>{loading ? '...' : equipment.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span>🌿</span>
          <div>
            <p>Available Equipment</p>
            <h2>{loading ? '...' : availableEquipment}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span>🔧</span>
          <div>
            <p>Unavailable / Maintenance</p>
            <h2>{loading ? '...' : unavailableEquipment}</h2>
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Choose what you want to do.</p>
          </div>
        </div>

        <div className="quick-actions">
          <button onClick={() => setActivePage('equipment')}>
            <span>🚜</span>
            <strong>
              {isManager ? 'View Equipment' : 'Browse Equipment'}
            </strong>
            <small>See cooperative equipment</small>
          </button>

          <button onClick={() => setActivePage('bookings')}>
            <span>📅</span>
            <strong>
              {isManager ? 'Review Bookings' : 'My Bookings'}
            </strong>
            <small>
              {isManager
                ? 'Review member requests'
                : 'Check your rental requests'}
            </small>
          </button>

          <button onClick={() => setActivePage('payments')}>
            <span>💰</span>
            <strong>
              {isManager ? 'Manage Payments' : 'My Payments'}
            </strong>
            <small>View rental payment records</small>
          </button>
        </div>
      </section>

      {/* EQUIPMENT PREVIEW */}
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Equipment Overview</h2>
            <p>Equipment registered in the database.</p>
          </div>

          <button
            className="text-action"
            onClick={() => setActivePage('equipment')}
          >
            View All →
          </button>
        </div>

        {loading ? (
          <p>Loading equipment...</p>
        ) : error ? (
          <p className="dashboard-note">{error}</p>
        ) : equipment.length === 0 ? (
          <p>No equipment records found.</p>
        ) : (
          <div className="dashboard-equipment-list">
            {equipment.map(item => (
              <div className="dashboard-equipment-item" key={item.id}>
                <span className="dashboard-equipment-icon">🚜</span>

                <div>
                  <h4>{item.equipment_name}</h4>
                  <p>
                    ₱{Number(item.rental_rate).toLocaleString()} / day
                  </p>
                </div>

                <span
                  className={`equipment-status ${
                    String(item.availability).toLowerCase()
                  }`}
                >
                  {item.availability}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}


// ==========================================
// COMING SOON / API PLACEHOLDER
// ==========================================

function ComingSoon({ icon, title, description, note }) {
  return (
    <section className="dashboard-panel empty-dashboard">
      <div className="empty-dashboard-icon">{icon}</div>

      <h2>{title}</h2>

      <p>{description}</p>

      <div className="dashboard-note">
        {note}
      </div>
    </section>
  )
}
