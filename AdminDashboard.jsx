import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

// Icon Components
const Icon = ({ path, className, onClick, title, size = 24, stroke = "currentColor", fill = "currentColor" }) => (
    <svg 
        className={className} 
        onClick={onClick} 
        viewBox="0 0 24 24" 
        fill={fill}
        stroke={stroke}
        strokeWidth="0"
        width={size}
        height={size}
        title={title}
    >
        <path d={path} />
    </svg>
);

const DashboardIcon = (props) => <Icon path="M3 13h2v8H3zm4-8h2v16H7zm4-2h2v18h-2zm4 4h2v14h-2zm4-2h2v16h-2z" {...props} />;
const UsersIcon = (props) => <Icon path="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.89 1.97 1.74 1.97 2.95V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" {...props} />;
const ShoppingIcon = (props) => <Icon path="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" {...props} />;
const StarIcon = (props) => <Icon path="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2l-2.81 6.63L2 9.24l5.46 4.73L5.82 21z" {...props} />;
const BookingsIcon = (props) => <Icon path="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zm-5.04-6.71l-2.75 3.54-1.3-1.54-1.41 1.41L10.5 17l4.04-5.12z" {...props} />;
const SettingsIcon = (props) => <Icon path="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.62l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.48.1.62l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.62l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.48-.12-.62l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" {...props} />;
const HomeIcon = (props) => <Icon path="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" {...props} />;
const LogoutIcon = (props) => <Icon path="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" {...props} />;

const AdminDashboard = () => {
    const [activePage, setActivePage] = useState('dashboard');
    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    const [shopsAdmin, setShopsAdmin] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ totalBookings: 0, totalServices: 0, revenue: 0 });

    // Fetch all data on mount
    useEffect(() => {
        fetchDashboardData();

        // Socket connection to get realtime booking events
        let socket;
        (async () => {
            try {
                const { io } = await import('socket.io-client');
                socket = io((process.env.REACT_APP_API_URL || 'http://localhost:5000'));
                socket.on('connect', () => {
                    try { const adminEmail = process.env.ADMIN_EMAIL || null; if (adminEmail) socket.emit('identify', { email: adminEmail }); } catch (e) {}
                });
                socket.on('bookingCreated', () => {
                    try { fetchDashboardData(); } catch (e) { console.error(e); }
                });
                socket.on('bookingDeleted', (payload) => {
                    try { fetchDashboardData(); } catch (e) { console.error('Socket bookingDeleted error:', e); }
                });
                socket.on('notificationDeleted', (payload) => {
                    try { fetchDashboardData(); } catch (e) { console.error('Socket notificationDeleted error:', e); }
                });

                socket.on('bookingUpdated', (payload) => {
                    try { fetchDashboardData(); } catch (e) { console.error('Socket bookingUpdated error:', e); }
                });
            } catch (e) { console.warn('Socket not available:', e.message); }
        })();

        return () => { try { socket && socket.disconnect(); } catch (e) {} };
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('userToken');
            const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
            const suffix = token ? '' : '?adminPreview=true';

            // Use auth header (or adminPreview suffix in dev) for admin-only endpoints
            const [bookingsRes, servicesRes, shopsRes] = await Promise.all([
                // If we don't have a token, request adminPreview in dev so the dashboard can load bookings
                fetch(`${API_BASE_URL}/bookings${suffix}`, { headers: authHeaders }).catch(() => ({ ok: false })),

                // Public services
                fetch(`${API_BASE_URL}/services`).catch(() => ({ ok: false })),

                // Admin shops (suffix allows dev preview without auth)
                fetch(`${API_BASE_URL}/shops/admin${suffix}`, { headers: authHeaders }).catch(() => ({ ok: false }))
            ]);

            let bookingsData = [];
            let servicesData = [];

            if (bookingsRes.ok) {
                const data = await bookingsRes.json();
                bookingsData = data.data || [];
                setBookings(bookingsData);
            } else {
                try { const errJson = await bookingsRes.json(); console.warn('Bookings fetch failed:', errJson.message); } catch(e) {}
            }

            if (servicesRes.ok) {
                const data = await servicesRes.json();
                servicesData = data.data || [];
                setServices(servicesData);
            }

            if (shopsRes.ok) {
                const data = await shopsRes.json();
                setShopsAdmin(data.data || []);
            }

            setStats({
                totalBookings: bookingsData.length || bookings.length,
                totalServices: servicesData.length || services.length,
                revenue: (bookingsData.length ? bookingsData.reduce((sum, b) => sum + (b.totalCost || b.totalAmount || 0), 0) : bookings.reduce((sum, b) => sum + (b.totalCost || b.totalAmount || 0), 0))
            });
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    // Admin actions
    const approveShop = async (id) => {
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const res = await fetch(`${API_BASE_URL}/shops/admin/${id}/approve${suffix}`, { method: 'PUT', headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            const json = await res.json();
            if (res.ok && json.success) { setShopsAdmin(prev => prev.map(s => s._id === id ? json.data : s)); alert('Shop approved'); }
            else alert(json.message || 'Failed');
        } catch (e) { console.error(e); alert('Network error'); }
    };

    const rejectShop = async (id) => {
        const message = prompt('Optional rejection message');
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const res = await fetch(`${API_BASE_URL}/shops/admin/${id}/reject${suffix}`, { method: 'PUT', headers: token ? { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` } : { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) });
            const json = await res.json();
            if (res.ok && json.success) { setShopsAdmin(prev => prev.map(s => s._id === id ? json.data : s)); alert('Shop rejected'); }
            else alert(json.message || 'Failed');
        } catch (e) { console.error(e); alert('Network error'); }
    };

    // Admin: change booking status (confirm/complete/cancel/rejected)
    const changeBookingStatus = async (bookingId, status) => {
        if (!confirm(`Set booking ${bookingId} status to ${status}?`)) return;
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status${suffix}`, { method: 'PATCH', headers: token ? { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` } : { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
            const json = await res.json();
            if (res.ok && json.success) {
                // If booking was rejected it may have been removed server-side
                if (status === 'rejected' && json.data && json.data.id) {
                    setBookings(prev => (prev || []).filter(b => (b._id || b.id) !== json.data.id));
                } else {
                    setBookings(prev => prev.map(b => (b._id === bookingId ? json.data : b)));
                }
                alert('Booking status updated');
            } else alert(json.message || 'Failed');
        } catch (e) { console.error(e); alert('Network error'); }
    };

    // Admin: cancel/delete a booking
    const cancelBookingAdmin = async (bookingId) => {
        if (!confirm('Cancel and delete this booking?')) return;
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel${suffix}`, { method: 'PATCH', headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            const json = await res.json();
            if (res.ok && json.success) {
                setBookings(prev => prev.filter(b => (b._id || b.id) !== bookingId));
                alert('Booking cancelled and removed');
            } else alert(json.message || 'Failed');
        } catch (e) { console.error(e); alert('Network error'); }
    };

    // Admin: toggle service availability
    const toggleServiceAvailability = async (id, isAvailable) => {
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const res = await fetch(`${API_BASE_URL}/vendor/services/${id}${suffix}`, {
                method: 'PUT',
                headers: token ? { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` } : { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isAvailable: !isAvailable })
            });
            const json = await res.json();
            if (res.ok && json.success) {
                setServices(prev => prev.map(s => s._id === id ? json.data : s));
                alert('Service availability updated');
            } else alert(json.message || 'Failed');
        } catch (e) { console.error(e); alert('Network error'); }
    };

    // Admin: delete a service
    const deleteServiceAdmin = async (id) => {
        if (!confirm('Delete this service?')) return;
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const res = await fetch(`${API_BASE_URL}/vendor/services/${id}${suffix}`, { method: 'DELETE', headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            const json = await res.json();
            if (res.ok && json.success) { setServices(prev => prev.filter(s => s._id !== id)); alert('Deleted'); }
            else alert(json.message || 'Failed');
        } catch (e) { console.error(e); alert('Network error'); }
    };

    const exitAdminMode = () => {
        window.location.href = '/';
    };

    const renderContent = () => {
        switch (activePage) {
            case 'dashboard':
                return (
                    <div className="space-y-6">
                        <h1 className="text-3xl font-bold text-white mb-6">Dashboard Overview</h1>
                        
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-6 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-green-100">Total Bookings</p>
                                        <p className="text-3xl font-bold mt-2">{stats.totalBookings}</p>
                                    </div>
                                    <BookingsIcon className="w-12 h-12 text-green-200" />
                                </div>
                            </div>

                            <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-6 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-purple-100">Total Services</p>
                                        <p className="text-3xl font-bold mt-2">{stats.totalServices}</p>
                                    </div>
                                    <ShoppingIcon className="w-12 h-12 text-purple-200" />
                                </div>
                            </div>

                            <div className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg p-6 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-amber-100">Revenue</p>
                                        <p className="text-3xl font-bold mt-2">LKR {stats.revenue.toLocaleString()}</p>
                                    </div>
                                    <ShoppingIcon className="w-12 h-12 text-amber-200" />
                                </div>
                            </div>
                        </div>
                    </div>
                );



            case 'bookings':
                return (
                    <div className="space-y-6">
                        <h1 className="text-3xl font-bold text-white mb-6">Bookings Management</h1>
                        <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
                            <table className="w-full">
                                <thead className="bg-gray-900 border-b border-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Customer</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Service</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Location</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Status</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Cost</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map((booking, i) => {
                                        const customerName = booking.customer && booking.customer.fullName ? booking.customer.fullName : (booking.customerName || (booking.customer && booking.customer.email) || 'N/A');
                                        const serviceLabel = booking.service && booking.service.name ? booking.service.name : (booking.package && booking.package.title ? booking.package.title : (booking.items && booking.items.length ? `${booking.items.length} item(s)` : 'N/A'));
                                        const location = booking.service && booking.service.location ? booking.service.location : 'N/A';
                                        const cost = Number(booking.totalAmount || booking.totalCost || booking.subtotal || 0);

                                        return (
                                            <tr key={i} className="border-b border-gray-700 hover:bg-gray-700/50">
                                                <td className="px-6 py-4 text-white">{customerName}</td>
                                                <td className="px-6 py-4 text-gray-300">{serviceLabel}</td>
                                                <td className="px-6 py-4 text-gray-300">{location}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : booking.status === 'completed' ? 'bg-indigo-500/20 text-indigo-400' : booking.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                                        {booking.status || 'Pending'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-white">LKR {cost.toLocaleString()}</td>
                                                <td className="px-6 py-4 text-gray-300">
                                                    <div className="flex items-center gap-2">
                                                        <select defaultValue="" onChange={(e) => { if (!e.target.value) return; changeBookingStatus(booking._id || booking.id, e.target.value); e.target.value = ''; }} className="px-2 py-1 rounded-lg bg-gray-700 border border-gray-600 text-white text-sm">
                                                            <option value="">Set status</option>
                                                            <option value="confirmed">Confirm</option>
                                                            <option value="completed">Complete</option>
                                                            <option value="cancelled">Cancel</option>
                                                            <option value="rejected">Reject</option>
                                                        </select>
                                                        <button onClick={() => cancelBookingAdmin(booking._id || booking.id)} className="px-3 py-1 bg-rose-600 text-white rounded-lg text-sm">Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'services':
                return (
                    <div className="space-y-6">
                        <h1 className="text-3xl font-bold text-white mb-6">Services Management</h1>
                        <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
                            <table className="w-full">
                                <thead className="bg-gray-900 border-b border-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Name</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Hotel Name</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Location</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Category</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Price</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Availability</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {services.map((service, i) => (
                                        <tr key={i} className="border-b border-gray-700 hover:bg-gray-700/50">
                                            <td className="px-6 py-4 text-white">{service.name}</td>
                                            <td className="px-6 py-4 text-gray-300">{service.shopName || (service.shopOwner ? service.shopOwner.fullName : 'N/A')}</td>
                                            <td className="px-6 py-4 text-gray-300">{service.location || 'N/A'}</td>
                                            <td className="px-6 py-4 text-gray-300">{service.category}</td>
                                            <td className="px-6 py-4 text-white">LKR {service.price}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${service.isAvailable ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                    {service.isAvailable ? 'Available' : 'Unavailable'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-300">
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => toggleServiceAvailability(service._id, service.isAvailable)} className="px-3 py-1 bg-yellow-600 text-white rounded-lg text-sm">{service.isAvailable ? 'Disable' : 'Enable'}</button>
                                                    <button onClick={() => deleteServiceAdmin(service._id)} className="px-3 py-1 bg-rose-600 text-white rounded-lg text-sm">Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );



            case 'shops':
                return (
                    <div className="space-y-6">
                        <h1 className="text-3xl font-bold text-white mb-6">Shops Moderation</h1>
                        <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
                            <table className="w-full">
                                <thead className="bg-gray-900 border-b border-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Shop Name</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Owner</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Status</th>
                                        <th className="px-6 py-3 text-left text-sm font-semibold text-white">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {shopsAdmin.map((s, i) => (
                                        <tr key={i} className="border-b border-gray-700 hover:bg-gray-700/50">
                                            <td className="px-6 py-4 text-white">{s.shopName}</td>
                                            <td className="px-6 py-4 text-gray-300">{s.owner?.fullName || s.owner?.email}</td>
                                            <td className="px-6 py-4 text-white">{s.status}</td>
                                            <td className="px-6 py-4 text-gray-300">
                                                <div className="flex gap-2">
                                                    <button className="px-3 py-1 bg-emerald-600 text-white rounded-lg" onClick={() => approveShop(s._id)}>Approve</button>
                                                    <button className="px-3 py-1 bg-rose-600 text-white rounded-lg" onClick={() => rejectShop(s._id)}>Reject</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );



            case 'settings':
                return (
                    <div className="space-y-6">
                        <h1 className="text-3xl font-bold text-white mb-6">Admin Settings</h1>
                        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-8 border border-gray-700">
                            <h2 className="text-xl font-semibold text-white mb-4">System Information</h2>
                            <div className="space-y-3 text-gray-300">
                                <div className="flex justify-between py-2 border-b border-gray-700">
                                    <span>System Status</span>
                                    <span className="text-green-400 font-semibold">Online</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-gray-700">
                                    <span>Database</span>
                                    <span className="text-green-400 font-semibold">Connected</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-gray-700">
                                    <span>Admin Mode</span>
                                    <span className="text-yellow-400 font-semibold">Dev Preview (No Auth)</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-gray-700">
                                    <span>Last Refresh</span>
                                    <span>{new Date().toLocaleString()}</span>
                                </div>
                            </div>
                            <button onClick={fetchDashboardData} className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                                Refresh Data
                            </button>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black text-white font-sans">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-lg border-b border-gray-800">
                <div className="w-full px-4 lg:px-8 flex items-center justify-between h-20">
                    <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-lg bg-transparent p-1 flex items-center justify-center overflow-hidden">
                            <img src="/logos/Green%20and%20Pink%20Elegant%20Floral%20Indian%20Wedding%20Logo.png" alt="PlanMate logo" onError={(e) => { e.currentTarget.src = '/Black Gold Luxury Logo.png'; e.currentTarget.classList.add('bg-transparent'); }} className="w-full h-full object-contain bg-transparent" />
                        </div>
                        <div>
                            <span className="text-2xl font-bold">PlanMate Admin</span>
                            <span className="text-xs text-gray-400 block">System Control Panel</span>
                        </div>
                    </div>
                    
                    <button onClick={exitAdminMode} className="flex items-center space-x-2 px-4 py-2 bg-red-600/20 text-red-400 border border-red-600/50 rounded-lg hover:bg-red-600/30">
                        <LogoutIcon className="w-5 h-5" />
                        <span>Exit Admin</span>
                    </button>
                </div>
            </header>

            {/* Main Container */}
            <div className="flex h-[calc(100vh-80px)]">
                {/* Sidebar */}
                <aside className="w-64 bg-gray-800 border-r border-gray-700 overflow-y-auto">
                    <nav className="p-4 space-y-2">
                        {[
                            { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
                            { id: 'bookings', label: 'Bookings', icon: BookingsIcon },
                            { id: 'services', label: 'Services', icon: ShoppingIcon },
                            { id: 'shops', label: 'Shops', icon: HomeIcon },
                            { id: 'settings', label: 'Settings', icon: SettingsIcon }
                        ].map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActivePage(item.id)}
                                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                                    activePage === item.id
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-gray-300 hover:bg-gray-700'
                                }`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-gray-900 via-gray-900 to-black">
                    {loading ? (
                        <div className="flex items-center justify-center h-96">
                            <p className="text-gray-400">Loading...</p>
                        </div>
                    ) : (
                        renderContent()
                    )}
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
