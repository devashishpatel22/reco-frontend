import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Updated endpoint to match the AuthController we'll set up
            const response = await axios.post('https://reco-backend-ls1t.onrender.com/api/auth/login', {
                username: username,
                password: password
            });

            // If the backend returns a token (JWT)
            if (response.data.token) {
                // 1. Save JWT to localStorage (standard practice)
                localStorage.setItem('token', response.data.token);

                // 2. Save username so we know who is 'Liking' posts
                localStorage.setItem('username', username);

                // 3. Redirect to home/dashboard
                // Using navigate(0) or window.location ensures the App state refreshes
                navigate('/');
                window.location.reload();
            } else {
                setError("Authentication failed: No token received.");
            }
        } catch (err) {
            console.error("Login error details:", err.response?.data || err.message);

            // Check if the server sent a specific error message
            const serverMessage = err.response?.data?.message || "Invalid username or password.";
            setError(serverMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Sign In</h2>
                <p style={styles.subtitle}>Welcome back to the community!</p>

                {error && <div style={styles.errorBox}>{error}</div>}

                <form onSubmit={handleLogin} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Username</label>
                        <input
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={styles.input}
                        />
                    </div>

                    <button
                        type="submit"
                        style={loading ? styles.buttonDisabled : styles.button}
                        disabled={loading}
                    >
                        {loading ? "Signing In..." : "Login"}
                    </button>
                </form>

                <p style={styles.footer}>
                    Don't have an account? <Link to="/signup" style={styles.link}>Sign Up</Link>
                </p>
            </div>
        </div>
    );
};

const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' },
    card: { backgroundColor: '#fff', padding: '40px', borderRadius: '15px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', width: '100%', maxWidth: '400px', textAlign: 'center' },
    title: { margin: '0 0 10px 0', fontSize: '1.8rem', color: '#2d3436' },
    subtitle: { margin: '0 0 30px 0', color: '#636e72', fontSize: '0.95rem' },
    errorBox: { backgroundColor: '#fff5f5', color: '#e53e3e', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', border: '1px solid #feb2b2' },
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    inputGroup: { textAlign: 'left' },
    label: { display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#2d3436' },
    input: { width: '100%', padding: '12px 15px', borderRadius: '8px', border: '1px solid #dfe6e9', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' },
    button: { backgroundColor: '#6c5ce7', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', marginTop: '10px' },
    buttonDisabled: { backgroundColor: '#b2bec3', padding: '12px', borderRadius: '8px', border: 'none', color: 'white', cursor: 'not-allowed' },
    footer: { marginTop: '25px', fontSize: '0.9rem', color: '#636e72' },
    link: { color: '#6c5ce7', textDecoration: 'none', fontWeight: '600' }
};

export default Login;