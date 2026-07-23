import { Link } from 'react-router-dom';
import { Plus, ChevronRight, Building2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OpportunityCard } from '../components/shared/OpportunityCard';
import { opportunities } from '../data/mockData';

export function Dashboard() {
  const { userRole } = useApp();
  const featuredOpportunities = opportunities.filter(o => o.status === 'published').slice(0, 3);

  return (
    <div className="p-6">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden mb-8">
        <div
          className="h-48 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=400&fit=crop)',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-wpm-dark/90 to-wpm-primary/70"></div>
          <div className="relative h-full flex flex-col justify-center px-8 text-white">
            <h1 className="text-2xl font-semibold mb-2">
              Welcome to the Windsor Private Markets – Your Digital Gateway to Premium Investment Opportunities
            </h1>
            <p className="text-sm text-white/80 max-w-3xl">
              The Windsor Private Markets Investment Hub is a cutting-edge digital platform designed to give investors access to a curated selection of premium investment opportunities. These opportunities span a range of sectors and strategies, offering varying levels of risk, return potential, and investment horizons to suit a broad spectrum of investor goals and preferences.
            </p>
          </div>
        </div>
      </div>

      {/* GP Quick Actions */}
      {userRole === 'gp' && (
        <div className="mb-8">
          <div className="flex gap-4">
            <Link
              to="/add-opportunity"
              className="flex items-center gap-2 px-4 py-2 bg-wpm-primary text-white rounded-lg hover:bg-wpm-dark transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add New Opportunity
            </Link>
            <Link
              to="/manage-opportunities"
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Building2 className="w-4 h-4" />
              Manage Opportunities
            </Link>
            <Link
              to="/transactions"
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              All Transactions
            </Link>
          </div>
        </div>
      )}

      {/* Featured Opportunities */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Featured Opportunities</h2>
          <Link
            to={userRole === 'gp' ? '/manage-opportunities' : '/explore'}
            className="flex items-center gap-1 text-sm text-wpm-primary hover:text-wpm-dark"
          >
            View All
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredOpportunities.map((opportunity) => (
            <OpportunityCard
              key={opportunity.id}
              opportunity={opportunity}
              linkTo={userRole === 'gp' ? `/opportunity/${opportunity.id}` : `/opportunity/${opportunity.id}`}
            />
          ))}
        </div>
      </div>

      {/* All Opportunities for LP */}
      {userRole === 'lp' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">All Opportunities</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {opportunities.filter(o => o.status === 'published').map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                linkTo={`/opportunity/${opportunity.id}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
