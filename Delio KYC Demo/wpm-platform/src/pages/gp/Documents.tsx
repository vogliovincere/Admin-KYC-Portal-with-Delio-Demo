import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Settings, Folder, MoreHorizontal, FileText, Upload, BookOpen } from 'lucide-react';
import { documents } from '../../data/mockData';

type TabType = 'opportunities' | 'portfolio' | 'users';
type SubNavType = 'documents' | 'bulk_uploads' | 'user_guides';

export function Documents() {
  const [activeTab, setActiveTab] = useState<TabType>('opportunities');
  const [activeSubNav, setActiveSubNav] = useState<SubNavType>('documents');
  const [searchQuery, setSearchQuery] = useState('');

  const tabs: { id: TabType; label: string }[] = [
    { id: 'opportunities', label: 'Opportunities' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'users', label: 'Users' },
  ];

  const subNavItems: { id: SubNavType; label: string; icon: React.ReactNode }[] = [
    { id: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'bulk_uploads', label: 'Bulk Uploads', icon: <Upload className="w-4 h-4" /> },
    { id: 'user_guides', label: 'User Guides', icon: <BookOpen className="w-4 h-4" /> },
  ];

  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span>Document Management</span>
        <span>/</span>
        <span className="text-gray-900">Opportunities</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Document Management</h1>
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
          <Settings className="w-4 h-4" />
          Settings
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'text-wpm-primary border-wpm-primary'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sub Navigation */}
        <div className="w-48 flex-shrink-0">
          <nav className="space-y-1">
            {subNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSubNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeSubNav === item.id
                    ? 'bg-wpm-light text-wpm-primary font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-gray-200">
            {/* Table Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="font-medium text-gray-900">Opportunities</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent w-48"
                />
              </div>
            </div>

            {/* Table */}
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="w-8 px-6 py-3"></th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Name</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Signatures</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Size</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Modified</th>
                  <th className="w-12 px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Folder className="w-5 h-5 text-wpm-secondary" />
                        <span className="text-sm text-gray-900">{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {doc.signatures || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {doc.size || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {doc.modifiedAt || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
