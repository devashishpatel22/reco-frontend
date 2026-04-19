import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [newRec, setNewRec] = useState({ topic: '', content: '' });
    const [searchTerm, setSearchTerm] = useState('');

    // AI Specific States
    const [aiSearch, setAiSearch] = useState('');
    const [aiResult, setAiResult] = useState('');
    const [aiLoading, setAiLoading] = useState(false);

    // Animation State: Tracks which ID is currently being liked
    const [likingId, setLikingId] = useState(null);

    const navigate = useNavigate();

    // SECURE DATA RETRIEVAL
    const token = localStorage.getItem('token');
    const currentUser = localStorage.getItem('username');
    const isLoggedIn = !!token && !!currentUser;

    // Helper function for secure headers
    const getAuthHeader = useCallback(() => {
        return token ? { "Authorization": `Bearer ${token}` } : {};
    }, [token]);

    const fetchRecs = useCallback(async () => {
        try {
            // Viewing rankings is public, but we pass headers if available
            // so the backend knows which posts we've already liked
            const config = { headers: getAuthHeader() };
            const res = await axios.get("https://reco-backend-ls1t.onrender.com/api/recommendations", config);
            setRecommendations(res.data);
        } catch (err) {
            console.error("Fetch failed", err);
            if (err.response?.status === 401) {
                handleLogout(); // Session expired
            }
        }
    }, [getAuthHeader]);

    useEffect(() => {
        fetchRecs();
    }, [fetchRecs]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
        window.location.reload();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isLoggedIn) return alert("Please log in to post!");
        try {
            await axios.post("https://reco-backend-ls1t.onrender.com/api/recommendations", newRec, {
                headers: getAuthHeader()
            });
            setNewRec({ topic: '', content: '' });
            fetchRecs(); // Refresh list after new post
        } catch (err) {
            const msg = err.response?.data?.message || "Post failed. Your session might have expired.";
            alert(msg);
        }
    };

    const handleLike = async (id) => {
        if (!isLoggedIn) return alert("Please log in to like!");

        setLikingId(id); // Trigger Pop Animation

        try {
            const res = await axios.post(`https://reco-backend-ls1t.onrender.com/api/recommendations/${id}/like`, {}, {
                headers: getAuthHeader()
            });

            // INSTANT UI UPDATE: Use returned data for immediate ranking shift
            setRecommendations(prev =>
                prev.map(rec => rec.id === id ? res.data : rec)
            );

        } catch (err) {
            const msg = err.response?.data?.message || "Like failed.";
            alert(msg);
        } finally {
            setTimeout(() => setLikingId(null), 400);
        }
    };

    const handleAiSearch = async () => {
        if (!aiSearch.trim()) return;
        setAiLoading(true);
        setAiResult('');
        try {
            const res = await axios.get(`https://reco-backend-ls1t.onrender.com/api/ai/explain?topic=${aiSearch}`);
            setAiResult(res.data.explanation);
        } catch (err) {
            setAiResult("AI service is currently busy. Please try again later.");
        } finally {
            setAiLoading(false);
        }
    };

    // REAL-TIME RANKING & SEARCH LOGIC
    const filteredRecs = recommendations
        .filter(rec =>
            rec.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rec.content.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {
            const likesA = a.likedByUsers ? a.likedByUsers.length : 0;
            const likesB = b.likedByUsers ? b.likedByUsers.length : 0;
            return likesB - likesA; // Higher likes first
        });

    return (
        <div style={styles.containerMain}>
            <style>
                {`
                @keyframes heartPop {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.4); }
                    100% { transform: scale(1); }
                }
                .animate-like { animation: heartPop 0.4s ease-out; }
                .card-move { transition: all 0.5s ease-in-out; }
                `}
            </style>

            <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Segoe UI, sans-serif' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h2 style={{ color: '#2d3436', margin: 0 }}>🏆 Public Rankings</h2>
                    {!isLoggedIn ? (
                        <button onClick={() => navigate("/login")} style={styles.loginBtn}>Login to Participate</button>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <span style={{ fontSize: '0.9rem', color: '#636e72' }}>Logged in as <b>{currentUser}</b></span>
                            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
                        </div>
                    )}
                </div>

                {/* AI Assistant Section */}
                <div style={styles.aiCard}>
                    <h3 style={{ marginTop: 0, color: '#6c5ce7', fontSize: '1.1rem' }}>🤖 AI Smart Assistant</h3>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input
                            type="text"
                            placeholder="Ask Gemini for instant knowledge..."
                            value={aiSearch}
                            onChange={(e) => setAiSearch(e.target.value)}
                            style={{ ...styles.input, marginBottom: 0 }}
                        />
                        <button onClick={handleAiSearch} style={aiLoading ? styles.aiBtnDisabled : styles.aiBtn} disabled={aiLoading}>
                            {aiLoading ? "Thinking..." : "Ask AI"}
                        </button>
                    </div>
                    {aiResult && <div style={styles.aiResultBox}><strong>AI Analysis:</strong> {aiResult}</div>}
                </div>

                {/* Search */}
                <div style={{ marginBottom: '30px' }}>
                    <input
                        type="text"
                        placeholder="🔍 Search community rankings..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={styles.searchBar}
                    />
                </div>

                {/* Form */}
                {isLoggedIn ? (
                    <form onSubmit={handleSubmit} style={styles.formCard}>
                        <h3 style={{ marginTop: 0, fontSize: '1.2rem' }}>Share a Recommendation</h3>
                        <input
                            placeholder="Topic (e.g., Movies, Games etc)"
                            value={newRec.topic}
                            onChange={e => setNewRec({...newRec, topic: e.target.value})}
                            style={styles.input}
                            required
                        />
                        <textarea
                            placeholder="Your recommendation detail..."
                            value={newRec.content}
                            onChange={e => setNewRec({...newRec, content: e.target.value})}
                            style={styles.textarea}
                            required
                        />
                        <button type="submit" style={styles.submitBtn}>Post Recommendation</button>
                    </form>
                ) : (
                    <div style={styles.guestNotice}>
                        <p>You are viewing as a guest. <b>Sign in</b> to post and upvote!</p>
                    </div>
                )}

                <hr style={{ border: '0.5px solid #eee', margin: '30px 0' }} />

                {/* List */}
                {filteredRecs.length > 0 ? (
                    filteredRecs.map((rec, index) => {
                        const hasLiked = rec.likedByUsers?.some(u => u.username === currentUser);
                        const isAnimating = likingId === rec.id;

                        return (
                            <div key={rec.id} className="card-move" style={styles.recCard}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={styles.rankBadge}>#{index + 1}</span>
                                        <h4 style={{ margin: 0, color: '#2d3436', fontSize: '1.1rem' }}>{rec.topic}</h4>
                                    </div>
                                    {index === 0 && <span style={styles.topBadge}>🔥 Trending #1</span>}
                                </div>
                                <p style={{ color: '#636e72', lineHeight: '1.6', marginBottom: '20px' }}>{rec.content}</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <button
                                        onClick={() => handleLike(rec.id)}
                                        className={isAnimating ? 'animate-like' : ''}
                                        style={!isLoggedIn ? styles.disabledBtn : (hasLiked ? styles.activeLikeBtn : styles.likeBtn)}
                                    >
                                        <span style={{ marginRight: '5px' }}>{hasLiked ? "❤️" : "🤍"}</span>
                                        {hasLiked ? "Liked" : "Like"}
                                    </button>
                                    <span style={{ fontWeight: 'bold', color: '#2d3436' }}>
                                        {rec.likedByUsers ? rec.likedByUsers.length : 0} Likes
                                    </span>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p style={{ textAlign: 'center', color: '#b2bec3', marginTop: '50px' }}>No recommendations found.</p>
                )}
            </div>
        </div>
    );
};

const styles = {
    containerMain: { backgroundColor: '#fdfdfd', minHeight: '100vh' },
    searchBar: { width: '100%', padding: '14px 20px', borderRadius: '12px', border: '2px solid #6c5ce7', fontSize: '16px', outline: 'none', boxSizing: 'border-box' },
    formCard: { border: '1px solid #e0e0e0', padding: '25px', borderRadius: '15px', marginBottom: '30px', backgroundColor: '#fff', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' },
    input: { width: '100%', padding: '12px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #dfe6e9', boxSizing: 'border-box' },
    textarea: { width: '100%', padding: '12px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #dfe6e9', minHeight: '80px', boxSizing: 'border-box', fontFamily: 'inherit' },
    submitBtn: { width: '100%', padding: '12px', backgroundColor: '#00b894', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    loginBtn: { padding: '10px 25px', backgroundColor: '#6c5ce7', color: 'white', border: 'none', borderRadius: '30px', cursor: 'pointer', fontWeight: '600' },
    logoutBtn: { padding: '6px 15px', backgroundColor: '#fff', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem' },
    recCard: { backgroundColor: '#fff', border: '1px solid #f1f1f1', padding: '25px', marginBottom: '20px', borderRadius: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' },
    rankBadge: { color: '#6c5ce7', fontWeight: 'bold', backgroundColor: '#f0eeff', padding: '4px 10px', borderRadius: '8px', fontSize: '0.9rem' },
    topBadge: { color: '#ff7675', fontWeight: 'bold', fontSize: '0.85rem', textTransform: 'uppercase' },
    likeBtn: { padding: '8px 18px', cursor: 'pointer', borderRadius: '8px', border: '1px solid #dfe6e9', backgroundColor: '#fff', transition: '0.3s' },
    activeLikeBtn: { padding: '8px 18px', cursor: 'pointer', borderRadius: '8px', border: '1px solid #ff7675', backgroundColor: '#fff5f5', color: '#d63031', fontWeight: 'bold' },
    disabledBtn: { padding: '8px 18px', cursor: 'not-allowed', borderRadius: '8px', border: '1px solid #eee', backgroundColor: '#f8f9fa', color: '#b2bec3' },
    guestNotice: { padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '15px', marginBottom: '30px', textAlign: 'center', color: '#636e72', border: '1px dashed #dfe6e9' },
    aiCard: { backgroundColor: '#f8f7ff', border: '1px solid #dcd6f7', padding: '20px', borderRadius: '15px', marginBottom: '30px' },
    aiBtn: { padding: '10px 25px', backgroundColor: '#6c5ce7', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    aiBtnDisabled: { padding: '10px 25px', backgroundColor: '#b2bec3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'not-allowed' },
    aiResultBox: { marginTop: '15px', padding: '15px', backgroundColor: '#fff', borderRadius: '8px', borderLeft: '4px solid #6c5ce7', color: '#2d3436', fontSize: '0.95rem', lineHeight: '1.5' }
};

export default Dashboard;