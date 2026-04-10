import { useState } from 'react';
import API from '../api';

const STATUS_COLORS = {
  Applied: 'bg-blue-100 text-blue-700',
  Screening: 'bg-yellow-100 text-yellow-700',
  Interview: 'bg-purple-100 text-purple-700',
  Offer: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

const STATUS_ICONS = {
  Applied: '📋',
  Screening: '🔍',
  Interview: '🎯',
  Offer: '🎉',
  Rejected: '❌',
};

const NEXT_STATUS = {
  Applied: 'Screening',
  Screening: 'Interview',
  Interview: 'Offer',
  Offer: null,
  Rejected: null,
};

const JobList = ({ jobs, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [expandedId, setExpandedId] = useState(null);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      await API.delete('/jobs/' + id);
      onRefresh();
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    await API.put('/jobs/' + id, { status: newStatus });
    onRefresh();
  };

  const filtered = jobs.filter(job => {
    const matchSearch =
      job.companyName.toLowerCase().includes(search.toLowerCase()) ||
      job.jobTitle.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || job.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div>
      <div className="flex gap-3 mb-5">
        <input
          type="text"
          placeholder="Search company or role..."
          className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Applied">Applied</option>
          <option value="Screening">Screening</option>
          <option value="Interview">Interview</option>
          <option value="Offer">Offer</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border p-16 text-center">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-gray-500 font-medium">No applications found</p>
          <p className="text-gray-400 text-sm mt-1">Try changing your search or filter</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((job, index) => (
            <div key={job._id} className="bg-white rounded-xl border hover:border-blue-300 transition">

              {/* Main Row */}
              <div className="flex items-center gap-4 p-4">
                <div className="w-6 text-center text-xs text-gray-400 font-medium">
                  {index + 1}
                </div>

                <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center font-bold text-blue-700 text-lg flex-shrink-0">
                  {job.companyName.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-800 text-sm">{job.companyName}</p>
                    {job.salary ? (
                      <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full border border-green-200">
                        {job.salary}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{job.jobTitle}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={'px-3 py-1 rounded-full text-xs font-semibold ' + (STATUS_COLORS[job.status] || '')}>
                    {STATUS_ICONS[job.status]} {job.status}
                  </span>

                  <span className="text-xs text-gray-400">
                    {new Date(job.appliedDate).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </span>

                  <button
                    onClick={() => setExpandedId(expandedId === job._id ? null : job._id)}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition font-medium"
                  >
                    {expandedId === job._id ? 'Hide ▲' : 'Details ▼'}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedId === job._id && (
                <div className="border-t px-5 py-4 bg-gray-50 rounded-b-xl">

                  {/* Progress Pipeline */}
                  <div className="mb-5">
                    <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">
                      Application Pipeline
                    </p>
                    <div className="flex items-center gap-1">
                      {['Applied', 'Screening', 'Interview', 'Offer'].map((stage, i) => {
                        const stages = ['Applied', 'Screening', 'Interview', 'Offer'];
                        const currentIndex = stages.indexOf(job.status);
                        const isCompleted = i <= currentIndex;
                        const isCurrent = stage === job.status;
                        const isRejected = job.status === 'Rejected';

                        return (
                          <div key={stage} className="flex items-center flex-1">
                            <div className="flex-1">
                              <div className={'flex flex-col items-center gap-1'}>
                                <div className={'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ' +
                                  (isRejected ? 'bg-gray-200 text-gray-400' :
                                    isCurrent ? 'bg-blue-600 text-white' :
                                      isCompleted ? 'bg-green-500 text-white' :
                                        'bg-gray-200 text-gray-400')}>
                                  {isRejected ? i + 1 : isCompleted ? '✓' : i + 1}
                                </div>
                                <span className={'text-xs font-medium ' +
                                  (isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400')}>
                                  {stage}
                                </span>
                              </div>
                            </div>
                            {i < 3 && (
                              <div className={'h-0.5 flex-1 mx-1 ' +
                                (isRejected ? 'bg-gray-200' : i < currentIndex ? 'bg-green-400' : 'bg-gray-200')} />
                            )}
                          </div>
                        );
                      })}
                      {job.status === 'Rejected' && (
                        <div className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full font-semibold">
                          ❌ Rejected
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Company</p>
                      <p className="text-sm font-semibold text-gray-700">{job.companyName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Role</p>
                      <p className="text-sm font-semibold text-gray-700">{job.jobTitle}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Salary</p>
                      <p className="text-sm font-semibold text-gray-700">{job.salary ? job.salary : '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Applied Date</p>
                      <p className="text-sm font-semibold text-gray-700">
                        {new Date(job.appliedDate).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </p>
                    </div>
                    {job.interviewDate ? (
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Interview Date</p>
                        <p className="text-sm font-semibold text-purple-600">
                          {new Date(job.interviewDate).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'long', year: 'numeric'
                          })}
                        </p>
                      </div>
                    ) : null}
                    {job.jobUrl ? (
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Job Link</p>
                        <a
                          href={job.jobUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-blue-500 hover:underline font-medium"
                        >
                          View Job Post
                        </a>
                      </div>
                    ) : null}
                  </div>

                  {job.notes ? (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                      <p className="text-xs text-yellow-700 font-semibold mb-1">📝 Notes</p>
                      <p className="text-xs text-yellow-800">{job.notes}</p>
                    </div>
                  ) : null}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2">
                    {NEXT_STATUS[job.status] ? (
                      <button
                        onClick={() => handleStatusUpdate(job._id, NEXT_STATUS[job.status])}
                        className="bg-blue-600 text-white text-xs px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                      >
                        Move to {NEXT_STATUS[job.status]} →
                      </button>
                    ) : null}

                    {job.status !== 'Rejected' && job.status !== 'Offer' ? (
                      <button
                        onClick={() => handleStatusUpdate(job._id, 'Rejected')}
                        className="bg-red-50 text-red-500 border border-red-200 text-xs px-4 py-2 rounded-lg font-semibold hover:bg-red-100 transition"
                      >
                        Mark Rejected
                      </button>
                    ) : null}

                    {job.status === 'Rejected' ? (
                      <button
                        onClick={() => handleStatusUpdate(job._id, 'Applied')}
                        className="bg-blue-50 text-blue-600 border border-blue-200 text-xs px-4 py-2 rounded-lg font-semibold hover:bg-blue-100 transition"
                      >
                        Reapply — Reset to Applied
                      </button>
                    ) : null}

                    <button
                      onClick={() => handleDelete(job._id)}
                      className="bg-gray-100 text-gray-500 text-xs px-4 py-2 rounded-lg font-semibold hover:bg-red-50 hover:text-red-500 transition"
                    >
                      Delete Application
                    </button>
                  </div>

                </div>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobList;
