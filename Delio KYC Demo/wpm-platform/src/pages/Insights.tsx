import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { insights } from '../data/mockData';
import { useApp } from '../context/AppContext';

type TabType = 'insight' | 'event';

export function Insights() {
  const [activeTab, setActiveTab] = useState<TabType>('insight');
  const { userRole } = useApp();

  const tabs: { id: TabType; label: string }[] = [
    { id: 'insight', label: 'Insights' },
    { id: 'event', label: 'Events' },
  ];

  const filteredInsights = insights.filter((item) => item.type === activeTab);

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span className="text-gray-900">Insights & Events</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Insights & Events</h1>
        {userRole === 'gp' && (
          <button className="px-4 py-2 text-sm text-wpm-primary hover:text-wpm-dark font-medium">
            Manage Insights
          </button>
        )}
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

      {/* Content */}
      <div className="space-y-6">
        {filteredInsights.length > 0 ? (
          filteredInsights.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="flex">
                <div className="w-80 h-48 flex-shrink-0 relative bg-wpm-light">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <button className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors">
                    <div className="w-12 h-12 bg-wpm-primary rounded-full flex items-center justify-center">
                      <Play className="w-5 h-5 text-white ml-1" />
                    </div>
                  </button>
                </div>
                <div className="flex-1 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-2 hover:text-wpm-primary cursor-pointer">
                    {item.title}
                  </h2>
                  <p className="text-sm text-gray-600 mb-4">
                    {item.excerpt}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="text-wpm-primary">{item.source}</span>
                    <span>-</span>
                    <span>{item.date}</span>
                  </div>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No {activeTab} available at the moment.</p>
          </div>
        )}
      </div>

      {/* Show more articles */}
      {activeTab === 'insight' && (
        <div className="mt-8">
          <article className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="flex">
              <div className="w-80 h-48 flex-shrink-0 bg-red-600">
                <img
                  src="https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=300&fit=crop"
                  alt="Westpac"
                  className="w-full h-full object-cover opacity-80"
                />
              </div>
              <div className="flex-1 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-2 hover:text-wpm-primary cursor-pointer">
                  Westpac's new brand platform: 'It takes a little Westpac'
                </h2>
                <p className="text-sm text-gray-600 mb-4">
                  Australians believe good banks should take actions behind the scenes to keep them moving forward, and that's the essence of Westpac's new brand platform.
                </p>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
