import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Signup from './components/Signup';

function App() {
    return (
        <AuthProvider>
            <Router>
                {/* Modern Navigation Bar */}
                <nav style={styles.navBar}>
                    <div style={styles.navContainer}>
                        <Link to="/" style={styles.logo}>🏆 RecoApp</Link>

                        <div style={styles.navLinks}>
                            <Link to="/" style={styles.link}>Home</Link>
                            <Link to="/login" style={styles.link}>Login</Link>
                            <Link to="/signup" style={styles.signupBtn}>SignUp</Link>
                        </div>
                    </div>
                </nav>

                {/* Main Content Area */}
                <div style={styles.mainContent}>
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

// Design Styles
const styles = {
    navBar: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparent glass effect
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #eaeaea',
        position: 'fixed',
        top: 0,
        width: '100%',
        zIndex: 1000,
        height: '70px',
        display: 'flex',
        alignItems: 'center',
    },
    navContainer: {
        maxWidth: '1000px',
        margin: '0 auto',
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 20px',
    },
    logo: {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: '#333',
        textDecoration: 'none',
        letterSpacing: '-0.5px',
    },
    navLinks: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
    },
    link: {
        textDecoration: 'none',
        color: '#666',
        fontWeight: '500',
        fontSize: '0.95rem',
        transition: 'color 0.2s ease',
    },
    signupBtn: {
        textDecoration: 'none',
        backgroundColor: '#007bff',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '25px',
        fontWeight: '600',
        fontSize: '0.9rem',
        transition: 'transform 0.2s ease, background-color 0.2s ease',
        boxShadow: '0 4px 12px rgba(0, 123, 255, 0.2)',
    },
    mainContent: {
        marginTop: '90px', // Prevents content from hiding behind fixed nav
        minHeight: '100vh',
        backgroundColor: '#f8f9fa',
        paddingBottom: '50px',
    },
};

export default App;