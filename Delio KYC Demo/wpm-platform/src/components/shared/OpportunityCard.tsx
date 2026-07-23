import { Link } from 'react-router-dom';
import { MoreVertical, Pencil, Settings2, Trash2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { Opportunity } from '../../types';

interface OpportunityCardProps {
  opportunity: Opportunity;
  linkTo: string;
  onEdit?: (opportunity: Opportunity) => void;
  onConfigureWorkflow?: (opportunity: Opportunity) => void;
}

export function OpportunityCard({ opportunity, linkTo, onEdit, onConfigureWorkflow }: OpportunityCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="block group relative">
      {/* Action Menu */}
      {(onEdit || onConfigureWorkflow) && (
        <div ref={menuRef} className="absolute top-3 right-3 z-10">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1.5 bg-white/90 backdrop-blur rounded-lg shadow-sm hover:bg-white transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onEdit(opportunity);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Pencil className="w-4 h-4" />
                  Edit Opportunity
                </button>
              )}
              {onConfigureWorkflow && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onConfigureWorkflow(opportunity);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Settings2 className="w-4 h-4" />
                  Configure Workflow
                </button>
              )}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>
      )}
      <Link to={linkTo} className="block">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
          <div className="relative h-40 overflow-hidden">
            <img
              src={opportunity.image}
              alt={opportunity.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {opportunity.daysLeft && (
              <span className="absolute top-3 left-3 bg-wpm-primary text-white text-xs px-2 py-1 rounded-full">
                {opportunity.daysLeft} days left
              </span>
            )}
            {opportunity.status === 'draft' && (
              <span className="absolute bottom-3 left-3 bg-gray-500 text-white text-xs px-2 py-1 rounded-full">
                Draft
              </span>
            )}
            {opportunity.status === 'awaiting_approval' && (
              <span className="absolute bottom-3 left-3 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
                Pending
              </span>
            )}
          </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-wpm-primary transition-colors">
            {opportunity.name}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-3 mb-4">
            {opportunity.description}
          </p>
          <div className="flex justify-between items-center text-sm">
            <div>
              <p className="text-gray-500">Min. Investment</p>
              <p className="font-semibold text-gray-900">
                {formatCurrency(opportunity.minInvestment, opportunity.currency)}
              </p>
            </div>
            {opportunity.fundingGoal && (
              <div className="text-right">
                <p className="text-gray-500">Funding Sought</p>
                <p className="font-semibold text-gray-900">
                  {formatCurrency(opportunity.fundingGoal, opportunity.currency)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  </div>
  );
}
