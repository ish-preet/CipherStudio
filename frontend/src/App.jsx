import React, { useState, useEffect, useContext } from 'react';
import FileExplorer from './components/FileExplorer';
import Editor from './components/Editor';
import PreviewPane from './components/PreviewPane';
import axios from 'axios';
import ThemeToggle from './components/ThemeToggle';
import Login from './pages/Login';
import Register from './pages/Register';
import useAuth from './hooks/useAuth';
import { ThemeContext } from './context/ThemeContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const defaultFiles = [
  {
    path: 'src/App.jsx',
    content: `import React from 'react';
export default function App(){
  return <div style={{padding:20}}>
    <h1>Hello from CipherStudio</h1>
    <p>Edit files on the left and see live preview.</p>
  </div>
}`
  },
  {
    path: 'src/index.jsx',
    content: `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
const root = document.getElementById('root');
createRoot(root).render(<App />);`
  },
  {
    path: 'package.json',
    content: JSON.stringify(
      { name: 'cipherstudio-project', dependencies: { react: '^18.2.0', 'react-dom': '^18.2.0' } },
      null,
      2
    )
  }
];

export default function App() {
  const [files, setFiles] = useState(() => {
    const saved = localStorage.getItem('cipherstudio.files');
    return saved ? JSON.parse(saved) : defaultFiles;
  });
  const [activePath, setActivePath] = useState(files[0]?.path || '');
  const [projectId, setProjectId] = useState('');
  const [projectName, setProjectName] = useState('My CipherStudio Project');
  const [copied, setCopied] = useState(false);
  const { user, token, login, logout } = useAuth();
  const { theme } = useContext(ThemeContext);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      login({ user: JSON.parse(storedUser), token: storedToken });
    }
  }, []);

  function updateFile(path, content) {
    setFiles(f => f.map(x => x.path === path ? { ...x, content } : x));
  }

  function addFile() {
    const path = prompt('Enter new file path (e.g. src/MyComp.jsx)');
    if (!path) return;
    setFiles(f => [{ path, content: '// new file' }, ...f]);
    setActivePath(path);
  }

  function deleteFile(path) {
    if (!confirm('Delete ' + path + '?')) return;
    setFiles(f => f.filter(x => x.path !== path));
    if (activePath === path) setActivePath(files[0]?.path || '');
  }

  async function saveProject() {
    if (!projectName) {
      alert('Project name cannot be empty');
      return;
    }

    try {
      const headers = token ? { Authorization: 'Bearer ' + token } : {};
      const payload = { name: projectName, files };
      const res = await axios.post(`${API}/api/projects`, payload, { headers });

      if (res.data?.success && res.data.projectId) {
        const id = res.data.projectId;
        setProjectId(id);
        localStorage.setItem('cipherstudio.files', JSON.stringify(files));

        // Auto-copy ID
        navigator.clipboard.writeText(id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);

        alert('✅ Project saved successfully! Project ID copied: ' + id);
      } else {
        alert('❌ Save failed: ' + (res.data?.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Save Project Error:', err);
      alert('❌ Could not save project. Check backend and CORS settings.');
    }
  }

  async function loadProject() {
    const id = prompt('Enter project ID to load:');
    if (!id) return;

    try {
      const res = await axios.get(`${API}/api/projects/${id}`);
      if (res.data?.success && res.data.project) {
        const project = res.data.project;
        setFiles(project.files || []);
        setProjectName(project.name || 'Loaded Project');
        setProjectId(project._id);
        setActivePath(project.files[0]?.path || '');
        localStorage.setItem('cipherstudio.files', JSON.stringify(project.files || []));

        // Auto-copy ID
        navigator.clipboard.writeText(project._id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);

        alert('✅ Project loaded successfully! Project ID copied: ' + id);
      } else {
        alert('❌ Load failed: ' + (res.data?.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Load Project Error:', err);
      alert('❌ Could not load project. Check backend, project ID, and MongoDB connection.');
    }
  }

  function handleLogin(data) {
    login(data);
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.setItem('token', data.token);
  }

  function handleCopyId() {
    if (!projectId) {
      alert('❌ No Project ID available to copy');
      return;
    }
    navigator.clipboard.writeText(projectId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={`app ${theme}`}>
      <div className="panel">
        <div className="header">
          <div className="brand">CipherStudio</div>
          <div className="small">React IDE</div>
        </div>

        <div className="topbar">
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={addFile}>+ New File</button>
            <button
              className="btn"
              onClick={handleCopyId}
              disabled={!projectId}
              style={{
                opacity: projectId ? 1 : 0.5,
                cursor: projectId ? 'pointer' : 'not-allowed',
              }}
            >
              {copied ? "✅ Copied!" : "📋 Copy Project ID"}
            </button>
            <ThemeToggle />
          </div>
          <div>
            <input className="input" value={projectName} onChange={e => setProjectName(e.target.value)} />
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div className="small">Signed in as</div>
                <div>{user.username} • {user.email}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" onClick={() => { logout(); localStorage.clear(); }}>Logout</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Login onLogin={handleLogin} />
              <Register />
            </div>
          )}
        </div>

        <FileExplorer files={files} activePath={activePath} onSelect={setActivePath} onDelete={deleteFile} />

        <div style={{ marginTop: 12 }}>
          <div className="controls">
            <button className="btn" onClick={saveProject}>Save Project</button>
            <button className="btn" onClick={loadProject}>Load Project</button>
            <div className="small">ID: {projectId || '—'}</div>
          </div>
        </div>
      </div>

      <div className="panel editor-area">
        <Editor files={files} activePath={activePath} onChange={updateFile} />
      </div>

      <div className="panel preview-area">
        <PreviewPane files={files} />
      </div>
    </div>
  );
}
