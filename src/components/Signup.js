import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();

        // Front-end validation: Prevent sending empty/whitespace strings
        if (!username.trim() || !password.trim()) {
            return alert("Please enter both a username and a password.");
        }

        setLoading(true);
        try {
            const response = await axios.post('https://reco-backend-ls1t.onrender.com/api/auth/signup', {
                username: username.trim(),
                password: password // Keep password spaces if user intended
            });

            alert(response.data.message || "Registration successful!");
            navigate('/login');
        } catch (err) {
            console.error("Signup Error Details:", err.response);

            let errorMsg = "Network Error: Could not connect to server";
            if (err.response && err.response.data) {
                // Extracts the message from our Backend's Map.of("message", "...")
                errorMsg = err.response.data.message || JSON.stringify(err.response.data);
            }

            alert("Registration failed: " + errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Join the Community</h2>
                <p style={styles.subtitle}>Create an account to start ranking!</p>

                <form onSubmit={handleSignup} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Username</label>
                        <input
                            type="text"
                            placeholder="Choose a username"
                            style={styles.input}
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            placeholder="Create a password"
                            style={styles.input}
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        style={loading ? styles.buttonDisabled : styles.button}
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Sign Up"}
                    </button>
                </form>

                <p style={styles.footerText}>
                    Already have an account? <Link to="/login" style={styles.link}>Login here</Link>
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
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    inputGroup: { textAlign: 'left' },
    label: { display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: '600', color: '#2d3436' },
    input: { width: '100%', padding: '12px 15px', borderRadius: '8px', border: '1px solid #dfe6e9', fontSize: '1rem', outline: 'none', boxSizing: 'border-box' },
    button: { backgroundColor: '#007bff', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', marginTop: '10px' },
    buttonDisabled: { backgroundColor: '#b2bec3', padding: '12px', borderRadius: '8px', border: 'none', color: 'white', cursor: 'not-allowed' },
    footerText: { marginTop: '25px', fontSize: '0.9rem', color: '#636e72' },
    link: { color: '#007bff', textDecoration: 'none', fontWeight: '600' }
};

export default Signup;