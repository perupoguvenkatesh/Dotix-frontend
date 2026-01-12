import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:3001';

function classNames(...arr) {
  return arr.filter(Boolean).join(' ');
}

function Badge({ children, color = 'gray' }) {
  const map = {
    gray: 'bg-gray-100 text-gray-800',
    green: 'bg-green-100 text-green-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    blue: 'bg-blue-100 text-blue-800',
    red: 'bg-red-100 text-red-800'
  };
  return (
    <span className={classNames('px-2 py-1 rounded text-xs font-medium', map[color])}>
      {children}
    </span>
  );
}

function JobForm({ onCreated }) {
  const [taskName, setTaskName] = useState('');
  const [priority, setPriority] = useState('Low');
  const [payloadText, setPayloadText] = useState('{"message":"hello"}');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    let payload;
    try {
      payload = JSON.parse(payloadText);
    } catch {
      setError('Payload must be valid JSON.');
      return;
    }
    try {
      const res = await axios.post(`${API_BASE}/jobs`, { taskName, priority, payload });
      onCreated?.(res.data);
      setTaskName('');
      setPriority('Low');
      setPayloadText('{"message":"hello"}');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create job.');
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 bg-white p-4 rounded shadow">
      <h2 className="text-lg font-semibold">Create job</h2>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div>
        <label className="block text-sm font-medium mb-1">Task name</label>
        <input
          className="w-full border rounded px-3 py-2"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="Send welcome email"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Priority</label>
        <select
          className="w-full border rounded px-3 py-2"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Payload (JSON)</label>
        <textarea
          className="w-full border rounded px-3 py-2 font-mono text-sm h-28"
          value={payloadText}
          onChange={(e) => setPayloadText(e.target.value)}
        />
      </div>
      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        Create
      </button>
    </form>
  );
}

function Filters({ status, setStatus, priority, setPriority }) {
  return (
    <div className="flex gap-3 items-end">
      <div>
        <label className="block text-sm font-medium mb-1">Status</label>
        <select
          className="border rounded px-3 py-2"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All</option>
          <option>pending</option>
          <option>running</option>
          <option>completed</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Priority</label>
        <select
          className="border rounded px-3 py-2"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>
    </div>
  );
}

function JobTable({ jobs, onRun, onSelect }) {
  return (
    <div className="bg-white rounded shadow overflow-hidden">
      <table className="min-w-full divide-y">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-semibold">ID</th>
            <th className="px-4 py-2 text-left text-sm font-semibold">Task</th>
            <th className="px-4 py-2 text-left text-sm font-semibold">Priority</th>
            <th className="px-4 py-2 text-left text-sm font-semibold">Status</th>
            <th className="px-4 py-2 text-left text-sm font-semibold">Created</th>
            <th className="px-4 py-2 text-left text-sm font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {jobs.map((j) => (
            <tr key={j.id} className="hover:bg-gray-50">
              <td className="px-4 py-2">{j.id}</td>
              <td className="px-4 py-2">
                <button className="text-blue-600 hover:underline" onClick={() => onSelect(j)}>
                  {j.taskName}
                </button>
              </td>
              <td className="px-4 py-2">
                <Badge color={j.priority === 'High' ? 'red' : j.priority === 'Medium' ? 'yellow' : 'gray'}>
                  {j.priority}
                </Badge>
              </td>
              <td className="px-4 py-2">
                <Badge color={j.status === 'completed' ? 'green' : j.status === 'running' ? 'blue' : 'gray'}>
                  {j.status}
                </Badge>
              </td>
              <td className="px-4 py-2 text-sm">{new Date(j.createdAt).toLocaleString()}</td>
              <td className="px-4 py-2">
                <button
                  className="px-3 py-1 rounded bg-indigo-600 text-white text-sm hover:bg-indigo-700 disabled:opacity-50"
                  onClick={() => onRun(j.id)}
                  disabled={j.status !== 'pending'}
                >
                  Run job
                </button>
              </td>
            </tr>
          ))}
          {jobs.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">
                No jobs found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function JobDetail({ job, onClose }) {
  const payload = useMemo(() => {
    try { return JSON.parse(job?.payload || '{}'); } catch { return job?.payload; }
  }, [job]);

  if (!job) return null;

  return (
    <div className="bg-white rounded shadow p-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Job detail</h3>
        <button className="text-sm text-gray-600 hover:underline" onClick={onClose}>Close</button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-gray-500">Task name</div>
          <div className="font-medium">{job.taskName}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Priority</div>
          <div className="font-medium">{job.priority}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Status</div>
          <div className="font-medium">{job.status}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Created at</div>
          <div className="font-medium">{new Date(job.createdAt).toLocaleString()}</div>
        </div>
      </div>
      <div className="mt-4">
        <div className="text-sm text-gray-500 mb-1">Payload</div>
        <pre className="bg-gray-100 rounded p-3 text-sm overflow-auto">
{JSON.stringify(payload, null, 2)}
        </pre>
      </div>
    </div>
  );
}

function App() {
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (status) params.status = status;
      if (priority) params.priority = priority;
      const res = await axios.get(`${API_BASE}/jobs`, { params });
      setJobs(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadJobs(); }, [status, priority]);

  const onRun = async (id) => {
    await axios.post(`${API_BASE}/run-job/${id}`);
    // re-poll jobs after a short delay to reflect running → completed
    setTimeout(loadJobs, 500);
    setTimeout(loadJobs, 3500);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Job Scheduler & Automation Dashboard</h1>
        <button className="text-sm text-gray-600 hover:underline" onClick={loadJobs} disabled={loading}>
          Refresh
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <JobForm onCreated={() => loadJobs()} />
        </div>
        <div className="md:col-span-2 space-y-3">
          <Filters status={status} setStatus={setStatus} priority={priority} setPriority={setPriority} />
          <JobTable jobs={jobs} onRun={onRun} onSelect={setSelected} />
        </div>
      </div>

      {selected && <JobDetail job={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export default App;