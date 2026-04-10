import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import JobList from '../components/JobList';
import AddJobModal from '../components/AddJobModal';
import StatusChart from '../components/StatusChart';

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchJobs = async () => {
    const { data } = await API.get('/jobs');
    setJobs(data);
  };

  const fetchStats = async () => {
    const { data } = await API.get('/jobs/stats');
    setStats(data);
  };

  const fetchAll = async () => {
    setLoading(true);
    await Promise.all([fetchJobs(), fetchStats()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getCount = (status) => jobs.filter((j) => j.status === status).length;

  const statCards = [
    { label: 'Total Applied', value: jobs.length, color: 'bg-blue-50 text-blue-700 border-blue-200', icon: '📋' },
    { label: 'Screening', value: getCount('Screening'), color: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: '🔍' },
    { label: 'Interviews', value: getCount('Interview'), color: 'bg-purple-50 text-purple-700 border-purple-200', icon: '🎯' },
    { label: 'Offers', value: getCount('Offer'), color: 'bg-green-50 text-green-700 border-green-200', icon: '🎉' },
    { label: 'Rejected', value: getCount('Rejected'), color: 'bg-red-50 text-red-700 border-red-200', icon: '❌' },
  ];

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'applications', label: 'Applications', icon: '📋' },
    { id: 'companies', label: 'Companies', icon: '🏢' },
    { id: 'resume', label: 'Resume Tips', icon: '📄' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* Sidebar */}
      <div className="w-64 bg-white border-r min-h-screen flex flex-col fixed left-0 top-0 z-10">
        <div className="p-5 border-b">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💼</span>
            <div>
              <h1 className="text-base font-bold text-gray-800">Job Tracker</h1>
              <p className="text-xs text-gray-400">Pro Dashboard</p>
            </div>
          </div>
        </div>

        <div className="p-4 border-b">
          <div className="bg-blue-50 rounded-xl p-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm mb-2">
              {user ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <p className="text-sm font-semibold text-gray-800">{user ? user.name : ''}</p>
            <p className="text-xs text-gray-400">{user ? user.email : ''}</p>
          </div>
        </div>

        <nav className="p-4 flex-1">
          <p className="text-xs text-gray-400 font-semibold mb-3 uppercase tracking-wider">Menu</p>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-1 transition ' +
                (activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100')}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={() => setShowModal(true)}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition mb-2"
          >
            + Add Application
          </button>
          <button
            onClick={handleLogout}
            className="w-full text-sm text-red-500 hover:bg-red-50 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 flex-1 p-8">

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-4xl mb-3 animate-bounce">💼</div>
              <p className="text-gray-400">Loading your applications...</p>
            </div>
          </div>
        ) : (
          <div>

            {/* DASHBOARD TAB */}
            {activeTab === 'dashboard' && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Good day, {user ? user.name : ''}! 👋
                  </h2>
                  <p className="text-gray-400 text-sm mt-1">
                    Here is your job search summary
                  </p>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                  {statCards.map((stat) => (
                    <div key={stat.label} className={'rounded-xl p-4 border ' + stat.color}>
                      <div className="text-2xl mb-2">{stat.icon}</div>
                      <p className="text-xs font-medium opacity-80">{stat.label}</p>
                      <p className="text-3xl font-bold mt-1">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Chart + Progress */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white rounded-xl border p-6 md:col-span-1">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Overview</h3>
                    <StatusChart stats={stats} />
                  </div>

                  <div className="bg-white rounded-xl border p-6 md:col-span-2">
                    <h3 className="text-sm font-semibold text-gray-700 mb-5">Status Breakdown</h3>
                    {jobs.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center py-8">No applications yet</p>
                    ) : (
                      <div className="space-y-4">
                        {[
                          { label: 'Applied', color: 'bg-blue-500', count: getCount('Applied') },
                          { label: 'Screening', color: 'bg-yellow-400', count: getCount('Screening') },
                          { label: 'Interview', color: 'bg-purple-500', count: getCount('Interview') },
                          { label: 'Offer', color: 'bg-green-500', count: getCount('Offer') },
                          { label: 'Rejected', color: 'bg-red-400', count: getCount('Rejected') },
                        ].map((item) => (
                          <div key={item.label}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600 font-medium">{item.label}</span>
                              <span className="text-gray-500">{item.count} / {jobs.length}</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2.5">
                              <div
                                className={item.color + ' h-2.5 rounded-full transition-all duration-700'}
                                style={{ width: jobs.length > 0 ? Math.round((item.count / jobs.length) * 100) + '%' : '0%' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Applications */}
                <div className="bg-white rounded-xl border p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-semibold text-gray-700">Recent Applications</h3>
                    <button
                      onClick={() => setActiveTab('applications')}
                      className="text-xs text-blue-500 hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  {jobs.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="text-4xl mb-3">📭</div>
                      <p className="text-gray-400 text-sm">No applications yet</p>
                      <button
                        onClick={() => setShowModal(true)}
                        className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg text-xs"
                      >
                        Add your first application
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {jobs.slice(0, 5).map((job) => (
                        <RecentJobCard key={job._id} job={job} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* APPLICATIONS TAB */}
            {activeTab === 'applications' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">All Applications</h2>
                    <p className="text-gray-400 text-sm mt-1">{jobs.length} total applications</p>
                  </div>
                  <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
                  >
                    + Add Application
                  </button>
                </div>
                <JobList jobs={jobs} onRefresh={fetchAll} />
              </div>
            )}

            {/* COMPANIES TAB */}
            {activeTab === 'companies' && (
              <CompaniesTab onApply={() => setShowModal(true)} />
            )}

            {/* RESUME TAB */}
            {activeTab === 'resume' && (
              <ResumeTab />
            )}

          </div>
        )}
      </div>

      {showModal ? (
        <AddJobModal onClose={() => setShowModal(false)} onRefresh={fetchAll} />
      ) : null}

    </div>
  );
};

const STATUS_COLORS = {
  Applied: 'bg-blue-100 text-blue-700',
  Screening: 'bg-yellow-100 text-yellow-700',
  Interview: 'bg-purple-100 text-purple-700',
  Offer: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

const RecentJobCard = ({ job }) => (
  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center font-bold text-blue-700 text-sm">
        {job.companyName.charAt(0)}
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800">{job.companyName}</p>
        <p className="text-xs text-gray-400">{job.jobTitle}</p>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <span className={'px-2 py-1 rounded-full text-xs font-semibold ' + (STATUS_COLORS[job.status] || '')}>
        {job.status}
      </span>
      <span className="text-xs text-gray-400">
        {new Date(job.appliedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
      </span>
    </div>
  </div>
);

const CompaniesTab = ({ onApply }) => {
  const companies = [
    { name: 'Google', logo: '🔵', role: 'Software Engineer', type: 'Product', location: 'Bangalore', package: '30-50 LPA', link: 'https://careers.google.com', color: 'bg-blue-50 border-blue-200' },
    { name: 'Microsoft', logo: '🟦', role: 'SDE-1', type: 'Product', location: 'Hyderabad', package: '25-45 LPA', link: 'https://careers.microsoft.com', color: 'bg-cyan-50 border-cyan-200' },
    { name: 'Amazon', logo: '🟠', role: 'SDE-1', type: 'Product', location: 'Bangalore', package: '20-40 LPA', link: 'https://amazon.jobs', color: 'bg-orange-50 border-orange-200' },
    { name: 'Flipkart', logo: '🛒', role: 'SDE-1', type: 'Product', location: 'Bangalore', package: '18-35 LPA', link: 'https://www.flipkartcareers.com', color: 'bg-yellow-50 border-yellow-200' },
    { name: 'Infosys', logo: '🏢', role: 'Systems Engineer', type: 'Service', location: 'Pune / Bangalore', package: '3.6-5 LPA', link: 'https://career.infosys.com', color: 'bg-indigo-50 border-indigo-200' },
    { name: 'TCS', logo: '🌐', role: 'Assistant System Engineer', type: 'Service', location: 'Pan India', package: '3.5-4.5 LPA', link: 'https://www.tcs.com/careers', color: 'bg-purple-50 border-purple-200' },
    { name: 'Wipro', logo: '💜', role: 'Project Engineer', type: 'Service', location: 'Pan India', package: '3.5-4.5 LPA', link: 'https://careers.wipro.com', color: 'bg-violet-50 border-violet-200' },
    { name: 'HCL', logo: '🔷', role: 'Graduate Engineer Trainee', type: 'Service', location: 'Pan India', package: '3.5-4 LPA', link: 'https://www.hcltech.com/careers', color: 'bg-blue-50 border-blue-200' },
    { name: 'Capgemini', logo: '🌍', role: 'Analyst', type: 'Service', location: 'Mumbai / Pune', package: '4-6 LPA', link: 'https://www.capgemini.com/careers', color: 'bg-teal-50 border-teal-200' },
    { name: 'Accenture', logo: '🔺', role: 'Associate Software Engineer', type: 'Service', location: 'Pan India', package: '4.5-6 LPA', link: 'https://www.accenture.com/in-en/careers', color: 'bg-pink-50 border-pink-200' },
    { name: 'Razorpay', logo: '💳', role: 'Frontend Engineer', type: 'Startup', location: 'Bangalore', package: '12-20 LPA', link: 'https://razorpay.com/jobs', color: 'bg-blue-50 border-blue-200' },
    { name: 'Zepto', logo: '⚡', role: 'Software Engineer', type: 'Startup', location: 'Mumbai', package: '10-18 LPA', link: 'https://www.zepto.com/careers', color: 'bg-yellow-50 border-yellow-200' },
    { name: 'Swiggy', logo: '🧡', role: 'SDE-1', type: 'Startup', location: 'Bangalore', package: '12-22 LPA', link: 'https://careers.swiggy.com', color: 'bg-orange-50 border-orange-200' },
    { name: 'Zomato', logo: '🍕', role: 'SDE-1', type: 'Startup', location: 'Gurgaon', package: '10-20 LPA', link: 'https://www.zomato.com/careers', color: 'bg-red-50 border-red-200' },
    { name: 'Paytm', logo: '💰', role: 'Software Developer', type: 'Startup', location: 'Noida', package: '8-16 LPA', link: 'https://paytm.com/careers', color: 'bg-sky-50 border-sky-200' },
    { name: 'Juspay', logo: '🚀', role: 'Software Engineer', type: 'Startup', location: 'Bangalore', package: '10-18 LPA', link: 'https://juspay.in/careers', color: 'bg-green-50 border-green-200' },
  ];

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const types = ['All', 'Product', 'Service', 'Startup'];

  const filtered = companies.filter(c => {
    const matchType = filter === 'All' || c.type === filter;
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Top Companies Hiring</h2>
        <p className="text-gray-400 text-sm mt-1">
          Browse companies and apply directly — track your application status
        </p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search company or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white flex-1 min-w-48"
        />
        <div className="flex gap-2">
          {types.map(t => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={'px-4 py-2 rounded-lg text-sm font-medium transition ' +
                (filter === t ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50')}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((company) => (
          <div key={company.name} className={'rounded-xl border p-5 ' + company.color}>
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center text-2xl border">
                  {company.logo}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">{company.name}</h3>
                  <span className="text-xs bg-white px-2 py-0.5 rounded-full text-gray-500 border">
                    {company.type}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 mb-4">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span>💼</span>
                <span>{company.role}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span>📍</span>
                <span>{company.location}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span>💰</span>
                <span>{company.package}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <a
                href={company.link}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-white border text-gray-700 text-xs py-2 rounded-lg text-center font-medium hover:bg-gray-50 transition"
              >
                View Jobs
              </a>
              <button
                onClick={onApply}
                className="flex-1 bg-blue-600 text-white text-xs py-2 rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Track Application
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ResumeTab = () => {
  const tips = [
    {
      category: 'ATS Tips',
      icon: '🤖',
      color: 'bg-blue-50 border-blue-200',
      items: [
        'Use keywords from the job description in your resume',
        'Avoid tables, columns, graphics — ATS cannot read them',
        'Use standard section headings: Experience, Education, Skills',
        'Save resume as .docx or .pdf — not .pages or .rtf',
        'Use simple fonts like Calibri, Arial, or Times New Roman',
      ]
    },
    {
      category: 'Resume Content',
      icon: '✍️',
      color: 'bg-purple-50 border-purple-200',
      items: [
        'Start every bullet point with a strong action verb',
        'Add numbers to your achievements — "Reduced load time by 40%"',
        'Keep resume to 1 page for freshers',
        'Add GitHub link with active projects',
        'Mention tech stack clearly in every project',
      ]
    },
    {
      category: 'Projects Section',
      icon: '🚀',
      color: 'bg-green-50 border-green-200',
      items: [
        'Add live deployment link for every project',
        'Mention the problem your project solves',
        'List the exact tech stack used — React, Node.js, MongoDB',
        'Add 3-4 strong bullet points per project',
        'Mention real features — JWT auth, REST API, real-time updates',
      ]
    },
    {
      category: 'Interview Prep',
      icon: '🎯',
      color: 'bg-orange-50 border-orange-200',
      items: [
        'Practice DSA on LeetCode — focus on Arrays, Strings, Trees',
        'Prepare to explain every line of your project code',
        'Know the WHY behind every technology choice you made',
        'Prepare STAR format answers for HR questions',
        'Research the company before every interview',
      ]
    },
    {
      category: 'Job Portals',
      icon: '🌐',
      color: 'bg-pink-50 border-pink-200',
      items: [
        'LinkedIn — Most important, keep profile 100% complete',
        'Naukri.com — Best for Indian IT companies',
        'Internshala — Great for fresher and internship roles',
        'Unstop — Competitions and fresher hiring',
        'AngelList / Wellfound — Best for startup jobs',
      ]
    },
    {
      category: 'Common Mistakes',
      icon: '⚠️',
      color: 'bg-red-50 border-red-200',
      items: [
        'Never add a photo or personal details like age/gender',
        'Do not use "Responsible for..." — use action verbs instead',
        'Do not list skills you cannot explain in an interview',
        'Never copy paste project descriptions from GitHub',
        'Do not have spelling or grammar mistakes — use Grammarly',
      ]
    },
  ];

  const [resumeLinks, setResumeLinks] = useState([
    { label: 'My Resume (Google Drive)', url: '', placeholder: 'Paste your Google Drive link here' },
    { label: 'LinkedIn Profile', url: '', placeholder: 'https://linkedin.com/in/yourname' },
    { label: 'GitHub Profile', url: '', placeholder: 'https://github.com/yourusername' },
    { label: 'Portfolio Website', url: '', placeholder: 'https://yourportfolio.com' },
  ]);

  const updateLink = (index, value) => {
    const updated = [...resumeLinks];
    updated[index].url = value;
    setResumeLinks(updated);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Resume & Interview Prep</h2>
        <p className="text-gray-400 text-sm mt-1">
          Everything you need to land your dream job
        </p>
      </div>

      {/* Resume Links Section */}
      <div className="bg-white rounded-xl border p-6 mb-8">
        <h3 className="text-sm font-bold text-gray-700 mb-4">
          📎 My Important Links
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resumeLinks.map((link, index) => (
            <div key={link.label}>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">
                {link.label}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={link.placeholder}
                  value={link.url}
                  onChange={(e) => updateLink(index, e.target.value)}
                  className="flex-1 border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                {link.url && (
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-blue-600 text-white px-3 py-2 rounded-lg text-xs font-medium hover:bg-blue-700 transition"
                  >
                    Open
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tips.map((section) => (
          <div key={section.category} className={'rounded-xl border p-5 ' + section.color}>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">{section.icon}</span>
              <h3 className="text-sm font-bold text-gray-800">{section.category}</h3>
            </div>
            <ul className="space-y-2">
              {section.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                  <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Checklist */}
      <div className="bg-white rounded-xl border p-6 mt-6">
        <h3 className="text-sm font-bold text-gray-700 mb-4">
          ✅ Before You Apply — Checklist
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            'Resume is updated with latest project',
            'GitHub has README for every project',
            'LinkedIn profile is 100% complete',
            'Resume is ATS friendly — no tables or graphics',
            'Projects are deployed with live links',
            'Cover letter is customized for this company',
            'Job description keywords are in resume',
            'Practiced common interview questions',
          ].map((item, i) => (
            <ChecklistItem key={i} text={item} />
          ))}
        </div>
      </div>

    </div>
  );
};

const ChecklistItem = ({ text }) => {
  const [checked, setChecked] = useState(false);
  return (
    <div
      onClick={() => setChecked(!checked)}
      className={'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ' +
        (checked ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200 hover:bg-gray-100')}
    >
      <div className={'w-5 h-5 rounded flex items-center justify-center text-xs flex-shrink-0 ' +
        (checked ? 'bg-green-500 text-white' : 'bg-white border-2 border-gray-300')}
      >
        {checked ? '✓' : ''}
      </div>
      <span className={'text-xs font-medium ' + (checked ? 'text-green-700 line-through' : 'text-gray-700')}>
        {text}
      </span>
    </div>
  );
};

export default Dashboard;
