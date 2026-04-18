import React from 'react';

const DashboardHome = ({ vendorData, services, inquiries, reviews, offers, shopData, onAddService, onViewAnalytics, onShowNotifications }) => {
  const totalServices = Array.isArray(services) ? services.length : 0;
  const activeOffers = Array.isArray(offers) ? offers.length : 0;
  const newInquiries = Array.isArray(inquiries) ? inquiries.filter(inq => inq.status === 'new').length : 0;
  const averageRating = reviews && reviews.length > 0 ? 
    (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0';
  
  const recentReviews = reviews ? reviews.slice(0, 3) : [];
  const activity = [
    'New service "Wedding Planning" added',
    'Received 5 new inquiries this week',
    'Updated business profile information',
    'Added new promotional offer'
  ];

  const stats = [
    { 
      label: 'Total Services', 
      value: totalServices, 
      icon: '🎯',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-50 to-cyan-50'
    },
    { 
      label: 'Active Offers', 
      value: activeOffers, 
      icon: '🎁',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-50 to-emerald-50'
    },
    { 
      label: 'New Inquiries', 
      value: newInquiries, 
      icon: '📧',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'from-purple-50 to-pink-50'
    },
    { 
      label: 'Average Rating', 
      value: averageRating, 
      icon: '⭐',
      color: 'from-yellow-500 to-amber-500',
      bgColor: 'from-yellow-50 to-amber-50'
    }
  ];

  const quickActions = [
    {
      label: 'Add Service',
      icon: '+',
      color: 'bg-green-500',
      onClick: onAddService
    },
    {
      label: 'View Analytics',
      icon: '📊',
      color: 'bg-blue-500',
      onClick: onViewAnalytics
    },
  ];

  return (
    <div className="min-h-[70vh] w-full">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-2xl mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome back, {vendorData?.fullName || vendorData?.businessName || 'Vendor'}! </h1>
            <p className="text-indigo-100 text-lg">Here's what's happening with your business today</p>
            {(shopData?.shopName || vendorData?.businessName) && (
              <p className="text-indigo-100 text-sm mt-2">Shop: <span className="font-semibold">{shopData?.shopName || vendorData?.businessName}</span></p>
            )}
          </div>
          <div className="hidden md:block">
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className={`bg-gradient-to-br ${stat.bgColor} rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center text-white text-lg`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.onClick}
                  className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 border border-gray-200 group"
                >
                  <div className="text-center">
                    <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
                      <span className="text-white text-lg font-bold">{action.icon}</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-700 group-hover:text-indigo-600 transition-colors">
                      {action.label}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          {/* Recent Reviews */}
          <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Recent Reviews</h3>
              <button 
                onClick={() => console.log('Navigate to reviews')}
                className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm"
              >
                View All
              </button>
            </div>
            
            {recentReviews.length > 0 ? (
              <div className="space-y-4">
                {recentReviews.map((review, index) => (
                  <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="w-10 h-10 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {review.customerName?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-gray-900">{review.customerName || 'Anonymous'}</p>
                        <div className="flex items-center space-x-1">
                          <span className="text-yellow-400">⭐</span>
                          <span className="text-sm font-semibold text-gray-600">{review.rating || '5'}.0</span>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {review.comment || 'Great service! Highly recommended.'}
                      </p>
                      <p className="text-gray-400 text-xs mt-2">{review.date || 'Recently'}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💬</span>
                </div>
                <p className="text-gray-600">No reviews yet</p>
                <p className="text-gray-500 text-sm">Customer reviews will appear here</p>
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h3>
            <div className="space-y-3">
              {activity.map((item, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                  <p className="text-sm text-gray-700 flex-1">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Message */}
      <div className="mt-8 text-center">
        <p className="text-gray-600">
          Need help? Contact our support team at{" "}
          <span className="text-indigo-600 font-semibold">planmate@gmail.com</span>
        </p>
      </div>
    </div>
  );
};

export default DashboardHome;