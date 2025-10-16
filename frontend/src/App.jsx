import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom';

const API_URL = 'http://127.0.0.1:5001/api';

// --- Helper Components ---
const Navbar = ({ user, setUser }) => {
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('userId');
        setUser({ token: null, role: null, userId: null });
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-md">
            <div className="container mx-auto px-6 py-3 flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold text-gray-800 hover:text-blue-600 transition-colors">
                    MCQ Portal
                </Link>
                <div className="flex items-center">
                    {user.token ? (
                        <>
                            {user.role === 'admin' && <Link to="/admin" className="text-gray-600 hover:text-blue-600 mx-4 transition-colors">Admin Dashboard</Link>}
                            {user.role === 'student' && <Link to="/dashboard" className="text-gray-600 hover:text-blue-600 mx-4 transition-colors">Student Dashboard</Link>}
                            <button onClick={logout} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-px">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-600 hover:text-blue-600 mx-4 transition-colors">Login</Link>
                            <Link to="/register" className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

// --- Auth Pages ---
const AuthCard = ({ title, children }) => (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
            <div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">{title}</h2>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl space-y-6">
                {children}
            </div>
        </div>
    </div>
);

const Login = ({ setUser }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.role);
                localStorage.setItem('userId', data.user_id);
                setUser({ token: data.token, role: data.role, userId: data.user_id });
                if (data.role === 'admin') navigate('/admin');
                else navigate('/dashboard');
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to connect to the server.');
        }
    };

    return (
        <AuthCard title="Sign in to your account">
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                <div className="rounded-md shadow-sm -space-y-px">
                    <div>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm" placeholder="Email address" required />
                    </div>
                    <div>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm" placeholder="Password" required />
                    </div>
                </div>
                <button type="submit" className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform transform hover:-translate-y-1">
                    Sign in
                </button>
            </form>
        </AuthCard>
    );
};

const Register = () => {
    // A more complete registration form
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [department, setDepartment] = useState('');
    const [classSection, setClassSection] = useState('');
    const [rollNumber, setRollNumber] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, department, class_section: classSection, roll_number: rollNumber, role: 'student' }),
            });
            const data = await response.json();
            if (response.ok) {
                setSuccess('Registration successful! Please login.');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setError(data.message || 'Registration failed.');
            }
        } catch (err) {
            setError('Failed to connect to the server.');
        }
    };
    
    return (
        <AuthCard title="Create a new account">
             <form onSubmit={handleSubmit} className="space-y-4">
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                {success && <p className="text-green-500 text-sm text-center">{success}</p>}
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Email" required />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Password" required />
                <input type="text" value={department} onChange={e => setDepartment(e.target.value)} className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Department" required />
                <input type="text" value={classSection} onChange={e => setClassSection(e.target.value)} className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Class & Section" required />
                <input type="text" value={rollNumber} onChange={e => setRollNumber(e.target.value)} className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Roll Number (Optional)" />
                <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition-transform transform hover:-translate-y-1">
                    Register
                </button>
            </form>
        </AuthCard>
    )
};


// --- Student Pages ---
const StudentDashboard = ({ user }) => {
    const [tests, setTests] = useState([]);
    const [results, setResults] = useState([]);

    useEffect(() => {
        const fetchTests = async () => {
            try {
                const res = await fetch(`${API_URL}/student/tests`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (res.ok) {
                    setTests(await res.json());
                } else {
                    console.error('Failed to fetch tests');
                }
            } catch (err) {
                console.error('Error fetching tests:', err);
            }
        };
        
        const fetchResults = async () => {
            try {
                const res = await fetch(`${API_URL}/student/results/${user.userId}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (res.ok) {
                    setResults(await res.json());
                } else {
                    console.error('Failed to fetch results');
                }
            } catch (err) {
                console.error('Error fetching results:', err);
            }
        };
        
        fetchTests();
        fetchResults();
    }, [user.userId]);

    return (
        <div className="container mx-auto mt-8 px-4">
            <h1 className="text-4xl font-bold text-gray-800 mb-8">Student Dashboard</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-700">Available Tests</h2>
                    <div className="space-y-4">
                        {tests.length > 0 ? tests.map(test => (
                            <div key={test._id} className="p-5 border rounded-lg hover:shadow-md hover:border-blue-500 transition-all">
                                <h3 className="text-xl font-bold text-gray-800">{test.title}</h3>
                                <p className="text-gray-500">Class: {test.assigned_to_class}</p>
                                <Link to={`/test/${test._id}`} className="inline-block mt-3 bg-blue-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">Start Test</Link>
                            </div>
                        )) : <p className="text-gray-500">No available tests at the moment.</p>}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-700">Past Results</h2>
                    <div className="space-y-4">
                        {results.length > 0 ? results.map(result => (
                             <div key={result.result_id} className="p-5 border rounded-lg flex justify-between items-center">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">{result.test_title}</h3>
                                    <p className="text-gray-600">Score: <span className="font-bold">{result.score} / {result.total_questions}</span></p>
                                </div>
                                <Link to={`/result/${result.result_id}`} className="text-blue-500 hover:underline font-semibold">View Details</Link>
                            </div>
                        )) : <p className="text-gray-500">You haven't completed any tests yet.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

const TestPage = ({ user }) => {
    const { testId } = useParams();
    const [test, setTest] = useState(null);
    const [answers, setAnswers] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTest = async () => {
            try {
                const res = await fetch(`${API_URL}/tests/${testId}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (res.ok) {
                    setTest(await res.json());
                } else {
                    console.error('Failed to fetch test');
                    navigate('/dashboard');
                }
            } catch (err) {
                console.error('Error fetching test:', err);
                navigate('/dashboard');
            }
        };
        fetchTest();
    }, [testId, navigate]);

    const handleOptionChange = (questionIndex, option) => {
        setAnswers({ ...answers, [questionIndex]: option });
    };
    
    const handleSubmit = async () => {
        try {
            const res = await fetch(`${API_URL}/submit/${testId}`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ student_id: user.userId, answers: answers })
            });
            const data = await res.json();
            if(res.ok) {
                navigate(`/result/${data.result_id}`);
            } else {
                alert(data.message || "Submission failed!");
            }
        } catch (err) {
            console.error('Error submitting test:', err);
            alert("Failed to submit test. Please try again.");
        }
    };

    if (!test) return <div className="text-center mt-20">Loading Test...</div>;

    return (
        <div className="container mx-auto mt-8 max-w-4xl px-4">
            <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">{test.title}</h1>
            <div className="bg-white p-8 rounded-2xl shadow-2xl">
                {test.questions.map((q, index) => (
                    <div key={index} className="mb-8 pb-8 border-b last:border-b-0 last:pb-0">
                        <p className="font-semibold text-xl text-gray-800 mb-4">{index + 1}. {q.question}</p>
                        <div className="space-y-3">
                            {q.options.map((option, optIndex) => (
                                <label key={optIndex} className="flex items-center p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                                    <input type="radio" name={`question-${index}`} value={option} onChange={() => handleOptionChange(index, option)} className="h-5 w-5 text-blue-600 border-gray-300 focus:ring-blue-500"/>
                                    <span className="ml-3 text-gray-700">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
                <button onClick={handleSubmit} className="w-full bg-green-600 text-white p-4 rounded-lg font-bold text-lg hover:bg-green-700 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                    Submit Test
                </button>
            </div>
        </div>
    );
};

const ResultPage = () => {
    const { resultId } = useParams();
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const res = await fetch(`${API_URL}/results/${resultId}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (res.ok) {
                    setResult(await res.json());
                } else {
                    console.error('Failed to fetch result');
                    navigate('/dashboard');
                }
            } catch (err) {
                console.error('Error fetching result:', err);
                navigate('/dashboard');
            }
        };
        fetchResult();
    }, [resultId, navigate]);

    if (!result) return <div className="text-center mt-20">Loading Results...</div>;

    return (
        <div className="container mx-auto mt-8 max-w-4xl px-4">
            <h1 className="text-4xl font-bold text-center mb-6 text-gray-800">Test Results</h1>
            <div className="bg-white p-8 rounded-2xl shadow-2xl mb-8">
                 <p className="text-3xl font-bold text-center text-gray-800">Final Score: {result.score} / {result.total_questions}</p>
                 <div className="flex justify-center gap-8 mt-4">
                    <p className="text-lg text-green-600 font-semibold">Correct: {result.correct_answers}</p>
                    <p className="text-lg text-red-600 font-semibold">Wrong: {result.wrong_answers}</p>
                 </div>
            </div>

            <h2 className="text-3xl font-semibold mb-6 text-gray-700">Detailed Breakdown</h2>
            <div className="space-y-4">
                {result.details.map((detail, index) => (
                    <div key={index} className={`p-5 rounded-lg border-l-4 ${detail.is_correct ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                        <p className="font-bold text-lg text-gray-800">{index + 1}. {detail.question}</p>
                        <p className={`mt-2 ${detail.is_correct ? 'text-green-800' : 'text-red-800'}`}>Your Answer: {detail.your_answer || "Not Answered"}</p>
                        {!detail.is_correct && <p className="mt-1 text-gray-600">Correct Answer: {detail.correct_answer}</p>}
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Admin Pages ---
const AdminDashboard = () => {
    const [title, setTitle] = useState('');
    const [assignedClass, setAssignedClass] = useState('');
    const [questions, setQuestions] = useState([{ question: '', options: ['', '', '', ''], answer: '' }]);
    const [file, setFile] = useState(null);

    const handleQuestionChange = (index, field, value) => {
        const newQuestions = [...questions];
        if(field === 'options'){
            const optIndex = parseInt(value.index);
            newQuestions[index].options[optIndex] = value.value;
        } else {
             newQuestions[index][field] = value;
        }
        setQuestions(newQuestions);
    };

    const addQuestion = () => setQuestions([...questions, { question: '', options: ['', '', '', ''], answer: '' }]);
    const handleFileChange = (e) => setFile(e.target.files[0]);

    const handleFileUpload = async () => {
        // ... file upload logic remains the same
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await fetch(`${API_URL}/upload_word`, { method: 'POST', body: formData });
            if(res.ok) setQuestions(await res.json());
            else alert((await res.json()).error);
        } catch (err) { alert('File upload failed.'); }
    };
    
    const handleCreateTest = async () => {
        // ... create test logic remains the same
        try {
             const res = await fetch(`${API_URL}/tests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, questions, assigned_to_class: assignedClass })
            });
            if(res.ok){
                alert('Test created successfully!');
                setTitle(''); setAssignedClass(''); setQuestions([{ question: '', options: ['', '', '', ''], answer: '' }]);
            } else { alert('Failed to create test'); }
        } catch(err){ alert('Error creating test'); }
    };

    return (
        <div className="container mx-auto mt-8 px-4">
            <h1 className="text-4xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-semibold mb-4">Upload from Word</h2>
                    <input type="file" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    <button onClick={handleFileUpload} className="mt-4 w-full bg-purple-500 text-white p-3 rounded-lg font-semibold hover:bg-purple-600 transition-colors">Parse Document</button>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg lg:col-span-2">
                    <h2 className="text-2xl font-semibold mb-4">Create a New Test Manually</h2>
                    <div className="space-y-6">
                        <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Test Title" className="w-full p-3 border rounded-lg" />
                        <input type="text" value={assignedClass} onChange={e => setAssignedClass(e.target.value)} placeholder="Assign to Class (e.g., '10-A')" className="w-full p-3 border rounded-lg" />
                        
                        {questions.map((q, index) => (
                            <div key={index} className="p-4 border rounded-lg bg-gray-50 space-y-3">
                                <input type="text" value={q.question} onChange={e => handleQuestionChange(index, 'question', e.target.value)} placeholder={`Question ${index + 1}`} className="w-full p-2 border rounded" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {q.options.map((opt, optIndex) => (
                                        <input key={optIndex} type="text" placeholder={`Option ${optIndex + 1}`} value={opt} onChange={e => handleQuestionChange(index, 'options', {index: optIndex, value: e.target.value})} className="w-full p-2 border rounded" />
                                    ))}
                                </div>
                                <input type="text" value={q.answer} onChange={e => handleQuestionChange(index, 'answer', e.target.value)} placeholder="Correct Answer (must match an option exactly)" className="w-full p-2 border rounded bg-green-50" />
                            </div>
                        ))}
                        
                        <div className="flex gap-4">
                            <button onClick={addQuestion} className="w-full bg-gray-200 p-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors">Add Question</button>
                            <button onClick={handleCreateTest} className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">Create Test</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Main App Component ---
function App() {
    const [user, setUser] = useState({
        token: localStorage.getItem('token'),
        role: localStorage.getItem('role'),
        userId: localStorage.getItem('userId'),
    });

    return (
        <Router>
            <div className="bg-gray-50 min-h-screen">
                <Navbar user={user} setUser={setUser} />
                <main>
                    <Routes>
                        <Route path="/login" element={<Login setUser={setUser} />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/dashboard" element={user.role === 'student' ? <StudentDashboard user={user} /> : <Navigate to="/login" />} />
                        <Route path="/test/:testId" element={user.role === 'student' ? <TestPage user={user}/> : <Navigate to="/login" />} />
                        <Route path="/result/:resultId" element={user.role === 'student' ? <ResultPage /> : <Navigate to="/login" />} />
                        <Route path="/admin" element={user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
                        <Route path="/" element={user.token ? (user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;

