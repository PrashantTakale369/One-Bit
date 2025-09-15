import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
    const [currentTest, setCurrentTest] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        // Initialize theme on component mount
        document.documentElement.setAttribute('data-theme', 'light');
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const startTest = async (testType) => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5001/api/${testType}`);
            const data = await response.json();
            setCurrentTest(testType);
            setQuestions(data.questions);
            setAnswers(new Array(data.questions.length).fill(null));
            setCurrentQuestion(0);
            setResults(null);
        } catch (error) {
            console.error('Error fetching questions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (value) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestion] = value;
        setAnswers(newAnswers);
    };

    const nextQuestion = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            submitTest();
        }
    };

    const prevQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1);
        }
    };

    const submitTest = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5001/api/${currentTest}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ answers }),
            });
            const result = await response.json();
            setResults(result);
        } catch (error) {
            console.error('Error submitting test:', error);
        } finally {
            setLoading(false);
        }
    };

    const resetTest = () => {
        setCurrentTest(null);
        setQuestions([]);
        setAnswers([]);
        setCurrentQuestion(0);
        setResults(null);
    };

    const abortTest = async () => {
        // Count answered questions for partial evaluation
        const answeredCount = answers.filter(answer => answer !== null && answer !== undefined).length;

        if (answeredCount > 0) {
            setLoading(true);
            try {
                const response = await fetch(`http://localhost:5001/api/${currentTest}/submit`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ answers: answers }),
                });
                const result = await response.json();
                setResults({
                    ...result,
                    partial: true,
                    answeredQuestions: answeredCount,
                    totalQuestions: questions.length
                });
            } catch (error) {
                console.error('Error submitting partial test:', error);
            } finally {
                setLoading(false);
            }
        } else {
            // Allow ending test even with no answers - just return to dashboard
            resetTest();
        }
    };

    // Progress based on current question position (starts at 0, updates after clicking next)
    const progress = currentTest ? (currentQuestion / questions.length) * 100 : 0;

    // Function to get color based on severity level
    const getSeverityColor = (severity) => {
        switch (severity?.toLowerCase()) {
            case 'minimal':
                return '#10b981'; // Green - No symptoms or minimal
            case 'mild':
                return '#3b82f6'; // Blue - Mild symptoms
            case 'moderate':
                return '#f59e0b'; // Orange/Yellow - Moderate symptoms
            case 'moderately severe':
                return '#ef4444'; // Red - Moderately severe symptoms
            case 'severe':
                return '#dc2626'; // Dark Red - Severe symptoms
            case 'unknown':
                return '#6b7280'; // Gray - Invalid/Unknown score
            default:
                return '#6b7280'; // Gray - Default fallback
        }
    };

    return (
        <div className="container">
            <header className="header">
                <div className="header-content">
                    <div className="logo">✦ MindEase</div>
                    <nav className="header-nav">
                        <a href="#" className="nav-link">Home</a>
                        <a href="#" className="nav-link">Features</a>
                        <a href="#" className="nav-link active">Testimonials</a>
                    </nav>
                    <div className="auth-buttons">
                        <button className="theme-toggle" onClick={toggleTheme}>
                            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
                        </button>
                        <button className="login-btn">Login</button>
                        <button className="signup-btn">Sign Up</button>
                    </div>
                </div>
            </header>
            <div className="main-layout">
                <aside className="sidebar">
                    <nav>
                        <ul>
                            <li><span className="icon dashboard-icon"></span> Student Dashboard</li>
                            <li
                                className="active clickable"
                                onClick={resetTest}
                                style={{ cursor: 'pointer' }}
                                title="Return to Screening Tests homepage"
                            >
                                <span className="icon screening-icon"></span> Screening Tests
                            </li>
                            <li><span className="icon chatbot-icon"></span> AI Chatbot</li>
                            <li><span className="icon support-icon"></span> Peer Support</li>
                            <li><span className="icon gamification-icon"></span> Gamification & Habits</li>
                            <li><span className="icon resource-icon"></span> Resource Hub</li>
                        </ul>
                    </nav>
                    <button className="logout"><span className="logout-icon"></span> Logout</button>
                </aside>
                <main className="main-content">
                    <h1>Screening Tests</h1>
                    {currentTest && !results && questions.length > 0 && (
                        <div className="progress-bar">
                            <div className="progress" style={{ width: `${progress}%` }}>
                                <span className="progress-text">{Math.round(progress)}%</span>
                            </div>
                            <span>Progress: {Math.round(progress)}% Complete</span>
                        </div>
                    )}

                    {!currentTest && !results && (
                        <div className="wellness-card">
                            <div className="card-left">
                                <h2>Your Mental Wellness Check-in</h2>
                                <p>Take a moment to assess your well-being with our quick and confidential assessments. We offer the PHQ-9 for depression screening and the GAD-7 for anxiety screening.</p>
                                <div className="assessment-info">
                                    <p>These assessments are designed to give you a clearer picture of your current state. Your responses are confidential and can help us suggest helpful resources.</p>
                                </div>
                                <p className="disclaimer">Please note: These tests are not a substitute for professional medical advice or diagnosis.</p>
                                <div className="button-group">
                                    <button
                                        className="btn-primary"
                                        onClick={() => startTest('phq9')}
                                        disabled={loading}
                                    >
                                        {loading ? 'Loading...' : 'Start PHQ-9 (Depression)'}
                                    </button>
                                    <button
                                        className="btn-secondary"
                                        onClick={() => startTest('gad7')}
                                        disabled={loading}
                                    >
                                        {loading ? 'Loading...' : 'Start GAD-7 (Anxiety)'}
                                    </button>
                                </div>
                            </div>
                            <div className="card-right">
                                <img src="/illustration.jpg" alt="Mental wellness illustration" />
                            </div>
                        </div>
                    )}

                    {currentTest && !results && questions.length > 0 && (
                        <div className="test-container">
                            <div className="test-header">
                                <div className="test-title">
                                    <h2>{currentTest.toUpperCase()} Assessment</h2>
                                    <p>Question {currentQuestion + 1} of {questions.length}</p>
                                </div>
                                <button
                                    className="btn-end-test"
                                    onClick={abortTest}
                                    title="End test and evaluate based on answered questions"
                                >
                                    End Test
                                </button>
                            </div>

                            <div className="question-card">
                                <h3>{questions[currentQuestion]?.question}</h3>
                                <p className="question-instruction">Over the last 2 weeks, how often have you been bothered by this problem?</p>

                                <div className="options-group">
                                    {questions[currentQuestion]?.options?.map((option) => (
                                        <label key={option.value} className="option-label">
                                            <input
                                                type="radio"
                                                name={`question-${currentQuestion}`}
                                                value={option.value}
                                                checked={answers[currentQuestion] === option.value}
                                                onChange={() => handleAnswer(option.value)}
                                            />
                                            <span className="option-text">{option.text}</span>
                                        </label>
                                    )) || []}
                                </div>

                                <div className="navigation-buttons">
                                    <button
                                        className="btn-secondary"
                                        onClick={prevQuestion}
                                        disabled={currentQuestion === 0}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        className="btn-primary"
                                        onClick={nextQuestion}
                                        disabled={answers[currentQuestion] === null || answers[currentQuestion] === undefined}
                                    >
                                        {currentQuestion === questions.length - 1 ? 'Submit' : 'Next'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {results && (
                        <div className="results-container">
                            <div className="results-card">
                                <h2>{results.test} Results {results.partial && '(Partial Evaluation)'}</h2>
                                {results.partial && (
                                    <div className="partial-notice">
                                        <p>⚠️ This evaluation is based on {results.answeredQuestions} out of {results.totalQuestions} questions answered.</p>
                                    </div>
                                )}
                                <div className="score-display">
                                    <div
                                        className="score-circle"
                                        style={{
                                            borderColor: getSeverityColor(results.interpretation.severity),
                                            backgroundColor: `${getSeverityColor(results.interpretation.severity)}15`,
                                            boxShadow: `0 8px 25px ${getSeverityColor(results.interpretation.severity)}25`
                                        }}
                                    >
                                        <span
                                            className="score-number"
                                            style={{ color: getSeverityColor(results.interpretation.severity) }}
                                        >
                                            {results.score}
                                        </span>
                                        <span
                                            className="score-max"
                                            style={{ color: getSeverityColor(results.interpretation.severity) }}
                                        >
                                            / {results.maxScore}
                                        </span>
                                    </div>
                                    <div className="score-info">
                                        <h3>{results.interpretation.severity}</h3>
                                        <p>{results.interpretation.description}</p>
                                    </div>
                                </div>

                                <div className="recommendations">
                                    <h4>Recommendations:</h4>
                                    <ul>
                                        {(results.recommendations || []).map((rec, index) => (
                                            <li key={index}>{rec}</li>
                                        ))}
                                    </ul>
                                </div>

                                {(results.interpretation.severity === 'Moderately Severe' || results.interpretation.severity === 'Severe') && (
                                    <div className="helpline-section">
                                        <h4>🚨 Immediate Support Available</h4>
                                        <p>If you're experiencing severe symptoms, please don't hesitate to reach out for immediate support:</p>
                                        <div className="helpline-numbers">
                                            <div className="helpline-item">
                                                <strong>National Mental Health Helpline</strong>
                                                <div className="helpline-number">📞 <a href="tel:08046110007">080-4611-0007</a></div>
                                                <small>24/7 • Toll-free • Multilingual support</small>
                                            </div>
                                            <div className="helpline-item">
                                                <strong>Vandrevala Foundation</strong>
                                                <div className="helpline-number">📞 <a href="tel:9999666555">9999-666-555</a></div>
                                                <small>24/7 • Crisis intervention & counseling</small>
                                            </div>
                                            <div className="helpline-item">
                                                <strong>Sneha India Foundation</strong>
                                                <div className="helpline-number">📞 <a href="tel:04424640050">044-2464-0050</a></div>
                                                <small>24/7 • Suicide prevention helpline</small>
                                            </div>
                                            <div className="helpline-item">
                                                <strong>Kiran Mental Health Helpline</strong>
                                                <div className="helpline-number">📞 <a href="tel:18005990019">1800-599-0019</a></div>
                                                <small>24/7 • Government of India initiative</small>
                                            </div>
                                        </div>
                                        <div className="emergency-note">
                                            <p><strong>⚠️ Emergency:</strong> If you're in immediate danger, call <strong>112</strong> (National Emergency Number) or visit your nearest emergency room.</p>
                                        </div>
                                    </div>
                                )}

                                <div className="results-actions">
                                    <button className="btn-primary" onClick={resetTest}>
                                        Take Another Test
                                    </button>
                                    <button className="btn-secondary" onClick={() => window.print()}>
                                        Print Results
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-links">
                        <span>Quick Links</span>
                        <span>Support</span>
                        <span>Legal</span>
                    </div>
                    <div className="social-icons">
                        <span>📘</span>
                        <span>🐦</span>
                        <span>📷</span>
                        <span>💼</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default App;
