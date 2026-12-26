
import { useEffect, useState } from "react";
import "./App.css";
import { Link } from "react-router-dom";
import monkeyCoconutLogo from "./assets/monkey-coconut-logo.jpeg";
import homeSlide1 from "./assets/home-slide-1.jpeg";
import homeSlide2 from "./assets/home-slide-2.jpeg";
import homeSlide3 from "./assets/home-slide-3.jpeg";
import monkeyTruck from "./assets/monkey-truck.jpeg";

function App() {
  const heroImages = [homeSlide1, homeSlide2, homeSlide3, monkeyTruck];
  const [heroImageIndex, setHeroImageIndex] = useState(0);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setHeroImageIndex((currentIndex) => (currentIndex + 1) % heroImages.length);
    }, 5000);

    return () => window.clearInterval(slideTimer);
  }, [heroImages.length]);

  return (
    <div className="home-page">
      <nav className="navbar">
        <div className="logo home-logo-brand">
          <img src={monkeyCoconutLogo} alt="Monkey Coconut Traders" />
          <span>Monkey Coconut Traders</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#contact">Contact Us</a>
         
        </div>

        <a href="#login" className="nav-button">
          Get Started →
        </a>
      </nav>

      <section
        className="hero"
        id="home"
        style={{
          "--hero-image": `url("${heroImages[heroImageIndex]}")`
        }}
      >
        <div className="hero-content">
          <span className="tag">🌱 Coconut Labour And Farm Management System</span>

          <h1>
            Manage Your Labours And Farm,
            <span> Grow Your Future.</span>
          </h1>

          <p>
            A smarter way to manage coconut farming, farmers,
            labourers, harvesting, attendance and payments
            all in one place.
          </p>

          <div className="hero-buttons">
            <a href="#login" className="primary-btn">
              Explore Login →
            </a>
            <a href="#about" className="secondary-btn">
              Learn More
            </a>
          </div>

          <div className="hero-info">
            <div>
              <strong>Easy</strong>
              <small>Farm Management</small>
            </div>
            <div>
              <strong>Secure</strong>
              <small>Role-Based Access</small>
            </div>
            <div>
              <strong>Smart</strong>
              <small>Digital Records</small>
            </div>
          </div>
        </div>
      </section>

      <section className="about" id="about">
        <span className="section-tag">ABOUT OUR SYSTEM</span>
        <h2>Everything Your Farm Needs</h2>
        <p>
          Manage your daily coconut farming activities with
          a simple, secure and organised digital platform.
        </p>
      </section>

      <section className="features" id="features">
        <div className="feature-card">
          <div className="feature-icon">👨‍🌾</div>
          <h3>Farmer Management</h3>
          <p>Maintain and manage farmer details and farm information.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">👷</div>
          <h3>Labour Management</h3>
          <p>Manage labour profiles, work assignments and records.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🌴</div>
          <h3>Farm Records</h3>
          <p>Keep farm details and plantation records organised.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🥥</div>
          <h3>Harvesting Records</h3>
          <p>Track coconut harvesting activities and production.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">💰</div>
          <h3>Labour Payments</h3>
          <p>Manage labour salaries, payments and attendance.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">📊</div>
          <h3>Expenses & Reports</h3>
          <p>Monitor farm expenses and view management reports.</p>
        </div>
      </section>

      <section className="login-section" id="login">
        <span className="section-tag">GET STARTED</span>
        <h2>Choose Your Login</h2>
        <p>Access your dashboard based on your role.</p>

        <div className="login-cards">
          <div className="login-card">
            <div className="login-icon">🛡️</div>
            <h3>Admin Login</h3>
            <p>Manage farmers, labourers, farms, payments and reports.</p>
            <Link to="/admin-login">Admin Login →</Link>
          </div>

          <div className="login-card">
            <div className="login-icon">👷</div>
            <h3>Labour Login</h3>
            <p>View your profile, assigned work, attendance and salary.</p>
            <Link to="/labour-login">Labour Login →</Link>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <span className="section-tag">CONTACT US</span>
        <h2>Let’s Grow Your Coconut Business</h2>
        <p>Get in touch with Monkey Coconut Traders for trading, labour and farm management support.</p>
      </section>

      <footer>
        <div className="logo home-logo-brand">
          <img src={monkeyCoconutLogo} alt="Monkey Coconut Traders" />
          <span>Monkey Coconut Traders</span>
        </div>
        <p>
          Coconut Labour And Farm Management System
        </p>
        <small>© 2026 CocoFarm. All Rights Reserved.</small>
      </footer>
    </div>
  );
}

export default App;
