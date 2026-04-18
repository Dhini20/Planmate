import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardHome from './DashboardHome';

// Read env variables using Vite's import.meta.env first, fall back to legacy REACT_APP_* vars and then localhost
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || 'http://localhost:5000') + '/api'; // can be overridden via VITE_API_URL or REACT_APP_API_URL

// Enhanced Icon Component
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

const HomeIcon = (props) => <Icon path="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" {...props} />;
const ClipboardListIcon = (props) => <Icon path="M13 9H7V7h6v2zm0 4H7v-2h6v2zm6-2c0-2.21-1.79-4-4-4h-4c-2.21 0-4 1.79-4 4v8c0 2.21 1.79 4 4 4h4c2.21 0 4-1.79 4-4V7h-2V5H5V3h14v10z" {...props} />;
const TagsIcon = (props) => <Icon path="M5.5 11H19c1.1 0 2 .9 2 2v7c0 1.1-.9 2-2 2H5.5c-.83 0-1.5-.67-1.5-1.5v-15C4 5.67 4.67 5 5.5 5H19c1.1 0 2 .9 2 2v3h-2V7H5.5v16zm0-2V7v2zm0 7h6v-2h-6v2z" {...props} />;
const EnvelopeIcon = (props) => <Icon path="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" {...props} />;
const StarIcon = (props) => <Icon path="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2l-2.81 6.63L2 9.24l5.46 4.73L5.82 21z" {...props} />;
const SparklesIcon = (props) => <Icon path="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" {...props} />;
const LogoutIcon = (props) => <Icon path="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" {...props} />;
const ServicesIcon = (props) => <Icon path="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" {...props} />;

const vendorNavItems = [
    { name: 'Home', icon: HomeIcon, id: 'home' },
    { name: 'Services', icon: ServicesIcon, id: 'services' },
    { name: 'Bookings', icon: ClipboardListIcon, id: 'bookings' },
    { name: 'Offers', icon: TagsIcon, id: 'offers' },
    { name: 'Inquiries', icon: EnvelopeIcon, id: 'inquiries' },
    { name: 'Reviews', icon: StarIcon, id: 'reviews' },
    { name: 'Shop Details', icon: SparklesIcon, id: 'shopDetails' },
];

const VendorDashboard = () => {
    const [activeSection, setActiveSection] = useState('home');
    // transient animation flags: plays when true then removed so content stays visible
    const [isAnimating, setIsAnimating] = useState(false);
    const [animateActive, setAnimateActive] = useState(false);
    const mainRef = useRef(null);
    const [vendorData, setVendorData] = useState(() => {
        try {
            const raw = localStorage.getItem('userData');
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    });

    const goToSection = (id) => {
        setActiveSection(id);
        try { window.location.hash = `#${id}`; } catch (e) {}
        // play a short entrance animation (transient)
        setIsAnimating(true);
        setAnimateActive(false);
        // activate the animation in the next tick so CSS transition runs
        setTimeout(() => setAnimateActive(true), 20);

        // scroll with offset for sticky header slightly after starting animation
        setTimeout(() => {
            try {
                const el = document.getElementById(id);
                const base = el ? (el.getBoundingClientRect().top + window.scrollY) : (mainRef.current ? (mainRef.current.getBoundingClientRect().top + window.scrollY) : 0);
                const offset = Math.max(0, base - 84);
                window.scrollTo({ top: offset, behavior: 'smooth' });

                // Focus offers search input if navigating to offers
                if (id === 'offers') {
                    setTimeout(() => {
                        try {
                            const searchInp = document.getElementById('offers-search');
                            if (searchInp) searchInp.focus();
                        } catch (e) {}
                    }, 400);
                }
            } catch (e) {}
        }, 60);

        // stop animation flags after it finishes so classes are removed and content stays visible
        setTimeout(() => {
            setAnimateActive(false);
            setIsAnimating(false);
        }, 620);
    };  
    const [services, setServices] = useState([]);
    const [offers, setOffers] = useState([]);
    const [inquiries, setInquiries] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    
    const [profileForm, setProfileForm] = useState({ businessName: '', contactNumber: '', address: '', businessType: '', fullName: '', email: '' });
    const [shopData, setShopData] = useState(null);
    const [shopForm, setShopForm] = useState({ shopName: '', description: '', shopPhotos: [], address: '', phone: '', openingHours: '', tags: '' });
    const [changePasswordForm, setChangePasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [showNotifications, setShowNotifications] = useState(false);
    
    // Password visibility states
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        const applyHash = () => {
            try {
                const h = window.location.hash ? window.location.hash.replace('#', '') : '';
                if (h) {
                    goToSection(h);
                }
            } catch (e) {}
        };
        applyHash();
        window.addEventListener('hashchange', applyHash);

        // Socket connection for vendor realtime notifications/bookings
        let socket;
        (async () => {
            try {
                const { io } = await import('socket.io-client');
                socket = io(import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || 'http://localhost:5000');
                socket.on('connect', () => {
                    try { socket.emit('identify', { userId: vendorData?._id, email: vendorData?.email }); } catch (e) {}
                });
                socket.on('notification', (note) => {
                    try { setVendorNotifications(prev => [note, ...(prev || [])]); } catch (e) { console.error(e); }
                });
                socket.on('bookingCreated', (payload) => {
                    try {
                        // If booking is for this vendor, refresh data
                        // We'll fetch latest notifications and bookings when this happens
                        fetchShopDetails();
                    } catch (e) { console.error(e); }
                });
                socket.on('bookingDeleted', (payload) => {
                    try {
                        fetchShopDetails();
                        // If there were related notifications deleted, update UI
                        if (payload && payload.notificationIds && payload.notificationIds.length) {
                            setVendorNotifications(prev => (prev || []).filter(n => !payload.notificationIds.includes(n._id)));
                            fetchVendorNotifCount();
                        }
                    } catch (e) { console.error(e); }
                });
                socket.on('notificationDeleted', (payload) => {
                    try {
                        if (payload && payload.notificationIds && payload.notificationIds.length) {
                            setVendorNotifications(prev => (prev || []).filter(n => !payload.notificationIds.includes(n._id)));
                            fetchVendorNotifCount();
                        }
                    } catch (e) { console.error(e); }
                });

                socket.on('bookingUpdated', (payload) => {
                    try {
                        // Refresh vendor shop details and bookings when a booking status changes
                        fetchShopDetails();
                        fetchBookings();
                    } catch (e) { console.error('Socket bookingUpdated error:', e); }
                });
            } catch (e) { console.warn('Socket not available:', e.message); }
        })();

        return () => {
            window.removeEventListener('hashchange', applyHash);
            try { socket && socket.disconnect(); } catch (e) {}
        };
    }, [vendorData]);

    const handleFileSelect = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const base64String = e.target.result;
            setProfileForm(prev => ({
                ...prev,
                profileImage: base64String
            }));
        };
        reader.readAsDataURL(file);
    };

    const handleShopFileSelect = (event) => {
        const files = event.target.files;
        if (!files) return;

        Array.from(files).forEach(file => {
            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const base64String = e.target.result;
                setShopForm(prev => ({
                    ...prev,
                    shopPhotos: [...prev.shopPhotos, base64String]
                }));
            };
            reader.readAsDataURL(file);
        });
    };

    const removeShopPhoto = (index) => {
        setShopForm(prev => ({
            ...prev,
            shopPhotos: prev.shopPhotos.filter((_, i) => i !== index)
        }));
    };

    const openProfileModal = async () => {
        setProfileForm({
            businessName: vendorData?.businessName || '',
            contactNumber: vendorData?.contactNumber || '',
            address: vendorData?.address || '',
            email: vendorData?.email || '',
            businessType: vendorData?.businessType || 'Event Services',
            fullName: vendorData?.fullName || '',
            profileImage: vendorData?.profileImage || ''
        });
        await fetchShopDetails();
        goToSection('profileShop');
    };

    const handleProfileSave = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/vendor/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(profileForm)
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setVendorData(data.data || profileForm);
                goToSection('profileShop');
                alert('Profile updated successfully');
            } else {
                alert(data.message || 'Failed to update profile');
            }
        } catch (err) {
            console.error('Profile save error:', err);
            alert('Network error while saving profile');
        }
    };

    const handleChangePassword = async (e) => {
        e && e.preventDefault();
        try {
            const token = localStorage.getItem('userToken');
            if (!changePasswordForm.currentPassword || !changePasswordForm.newPassword || !changePasswordForm.confirmPassword) {
                alert('Please fill all password fields');
                return;
            }
            if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
                alert('New password and confirm password do not match');
                return;
            }
            if (changePasswordForm.newPassword.length < 6) {
                alert('New password must be at least 6 characters long');
                return;
            }

            const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ currentPassword: changePasswordForm.currentPassword, newPassword: changePasswordForm.newPassword })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                alert('Password changed successfully');
                setChangePasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                // Reset visibility states
                setShowCurrent(false);
                setShowNew(false);
                setShowConfirm(false);
            } else {
                alert(data.message || 'Failed to change password');
            }
        } catch (err) {
            console.error('Change password error:', err);
            alert('Network error while changing password');
        }
    };

    const [subscribeEmail, setSubscribeEmail] = useState('');
    const [subscribeMsg, setSubscribeMsg] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);
    const handleSubscribe = async (e) => {
        e && e.preventDefault && e.preventDefault();
        setSubscribeMsg('');
        if (!/\S+@\S+\.\S+/.test(subscribeEmail)) {
            setSubscribeMsg('Please enter a valid email');
            return;
        }
        setIsSubscribing(true);
        try {
            const res = await fetch(`${API_BASE_URL}/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: subscribeEmail })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setSubscribeMsg('Subscribed! Thank you.');
                setSubscribeEmail('');
                setTimeout(() => setSubscribeMsg(''), 3000);
            } else {
                setSubscribeMsg(data.message || 'Subscribe failed');
            }
        } catch (err) {
            console.error('Subscribe error:', err);
            setSubscribeMsg('Network error, try again later');
        } finally {
            setIsSubscribing(false);
        }
    };

    useEffect(() => {
        try {
            const params = new URLSearchParams(window.location.search);
            const sectionParam = params.get('section');
            if (sectionParam) goToSection(sectionParam);
        } catch (e) {}
        fetchVendorData();
        fetchServices();
        fetchOffers();
        fetchInquiries();
        fetchReviews();
        fetchShopDetails();
        fetchBookings();
    }, []);

    const fetchVendorData = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    setVendorData(data.data);
                    setProfileForm({
                        businessName: data.data?.businessName || '',
                        contactNumber: data.data?.contactNumber || '',
                        address: data.data?.address || '',
                        email: data.data?.email || '',
                        businessType: data.data?.businessType || 'Event Services',
                        fullName: data.data?.fullName || '',
                        profileImage: data.data?.profileImage || ''
                    });
                }
            } else {
                const local = localStorage.getItem('userData');
                if (local) {
                    try { 
                        const localData = JSON.parse(local);
                        setVendorData(localData);
                        setProfileForm({
                            businessName: localData?.businessName || '',
                            contactNumber: localData?.contactNumber || '',
                            address: localData?.address || '',
                            email: localData?.email || '',
                            businessType: localData?.businessType || 'Event Services',
                            fullName: localData?.fullName || '',
                            profileImage: localData?.profileImage || ''
                        });
                    } catch (e) {}
                }
            }
        } catch (error) {
            console.error('Error fetching vendor data:', error);
            const local = localStorage.getItem('userData');
            if (local) {
                try { 
                    const localData = JSON.parse(local);
                    setVendorData(localData);
                } catch (e) {}
            }
        }
    };

    const fetchServices = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/services`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setServices(data.data);
            }
        } catch (error) {
            console.error('Error fetching services:', error);
        }
    };

    const fetchOffers = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/offers`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setOffers(data.data);
            }
        } catch (error) {
            console.error('Error fetching offers:', error);
        }
    };

    const fetchShopDetails = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/shop/details`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) return;
            const data = await response.json();
            if (data.success) {
                setShopData(data.data);
                setShopForm({
                    shopName: data.data.shopName || '',
                    description: data.data.description || '',
                    shopPhotos: data.data.shopPhotos || [],
                    address: data.data.address || '',
                    phone: data.data.phone || '',
                    openingHours: data.data.openingHours || '',
                    tags: Array.isArray(data.data.tags) ? data.data.tags.join(', ') : ''
                });
            }
        } catch (error) {
            console.error('Error fetching shop details:', error);
        }
    };

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/bookings`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
            if (!res.ok) { setBookings([]); return; }
            const json = await res.json();
            if (json.success) setBookings(json.data || []);
            else setBookings([]);
        } catch (err) {
            console.error('Error fetching bookings:', err);
            setBookings([]);
        }
    };

    const updateBookingStatus = async (bookingId, status, reason) => {
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const body = reason ? { status, reason } : { status };
            const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status${suffix}`, { method: 'PATCH', headers: token ? { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` } : { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            const json = await res.json();
            if (res.ok && json.success) {
                alert('Booking updated');
                fetchBookings();
            } else {
                alert(json.message || 'Failed to update booking');
            }
        } catch (e) { console.error(e); alert('Network error'); }
    };

    const fetchInquiries = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/inquiries`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setInquiries(data.data);
            }
        } catch (error) {
            console.error('Error fetching inquiries:', error);
        }
    };

    const fetchReviews = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/reviews`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setReviews(data.data);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleShopSave = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('userToken');
            const tagsArray = shopForm.tags
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag !== '');

            const response = await fetch(`${API_BASE_URL}/shop/details`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    shopName: shopForm.shopName,
                    description: shopForm.description,
                    shopPhotos: shopForm.shopPhotos,
                    address: shopForm.address,
                    phone: shopForm.phone,
                    openingHours: shopForm.openingHours,
                    tags: tagsArray
                })
            });

            const data = await response.json();
            if (data.success) {
                setShopData(data.data);
                alert('Shop details saved successfully!');
            } else {
                alert(data.message || 'Failed to save shop details');
            }
        } catch (error) {
            console.error('Error saving shop details:', error);
            alert('Error saving shop details');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userData');
        navigate('/');
    };

    const handleAddService = () => goToSection('services');
    const handleViewAnalytics = () => goToSection('analytics');
    const [vendorNotifications, setVendorNotifications] = useState([]);
    const [notifLoading, setNotifLoading] = useState(false);
    const [vendorNotifUnread, setVendorNotifUnread] = useState(0);

    const fetchVendorNotifCount = async () => {
        try {
            const token = localStorage.getItem('userToken');
            if (!token) { setVendorNotifUnread(0); return; }
            const res = await fetch(`${API_BASE_URL}/notifications`, { headers: { Authorization: `Bearer ${token}` } });
            if (!res.ok) { setVendorNotifUnread(0); return; }
            const data = await res.json();
            if (data.success && data.data) {
                const unread = (data.data || []).filter(n => !n.read).length;
                setVendorNotifUnread(unread);
            } else setVendorNotifUnread(0);
        } catch (err) {
            console.error('Error fetching vendor notification count:', err);
            setVendorNotifUnread(0);
        }
    };

    useEffect(() => {
        fetchVendorNotifCount();
        const onBookingsUpdated = () => fetchVendorNotifCount();
        window.addEventListener('bookingsUpdated', onBookingsUpdated);
        return () => window.removeEventListener('bookingsUpdated', onBookingsUpdated);
    }, []);

    const handleShowNotifications = () => setShowNotifications(true);

    useEffect(() => {
        if (!showNotifications) return;
        (async () => {
            setNotifLoading(true);
            try {
                const token = localStorage.getItem('userToken');
                const res = await fetch(`${API_BASE_URL}/notifications`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                if (!res.ok) {
                    setVendorNotifications([]);
                } else {
                    const data = await res.json();
                    if (data.success && data.data) setVendorNotifications(data.data);
                    else setVendorNotifications([]);

                    // mark as read
                    try {
                        await fetch(`${API_BASE_URL}/notifications/mark-read`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
                        setVendorNotifUnread(0);
                    } catch (e) {}
                }
            } catch (err) {
                console.error('Error fetching notifications:', err);
                setVendorNotifications([]);
            } finally {
                setNotifLoading(false);
            }
        })();
    }, [showNotifications]);


// Bookings section component (vendor)
const BookingsSection = ({ bookings = [], onRefresh, onUpdateStatus }) => {
    const [local, setLocal] = useState(bookings || []);

    useEffect(() => setLocal(bookings || []), [bookings]);

    const handleAction = async (id, status, reason) => {
        if (!confirm(`Set status to ${status}?`)) return;
        try {
            await onUpdateStatus(id, status, reason);
            if (onRefresh) onRefresh();
        } catch (e) { alert('Failed'); }
    };

    if (!local || local.length === 0) return (
        <div className="py-12 text-center text-gray-400">No bookings found</div>
    );

    // Cancel booking as vendor (or dev-admin)
    const cancelBookingVendor = async (bookingId) => {
        try {
            const token = localStorage.getItem('userToken');
            const suffix = token ? '' : '?adminPreview=true';
            const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel${suffix}`, { method: 'PATCH', headers: token ? { 'Authorization': `Bearer ${token}` } : {} });
            const json = await res.json();
            if (res.ok && json.success) {
                alert('Booking cancelled and removed');
                if (onRefresh) onRefresh();
            } else alert(json.message || 'Failed');
        } catch (e) { console.error(e); alert('Network error'); }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Bookings</h2>
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                <table className="w-full">
                    <thead className="bg-gray-900">
                        <tr>
                            <th className="text-left p-3 text-sm text-gray-300">Customer</th>
                            <th className="text-left p-3 text-sm text-gray-300">Service</th>
                            <th className="text-left p-3 text-sm text-gray-300">Date</th>
                            <th className="text-left p-3 text-sm text-gray-300">Status</th>
                            <th className="text-left p-3 text-sm text-gray-300">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {local.map(b => (
                            <tr key={b._id} className="border-b border-gray-700 hover:bg-gray-700/40">
                                <td className="p-3 text-white">{b.customer?.fullName || b.customerName || b.customer?.email}</td>
                                <td className="p-3 text-gray-300">{b.service?.name || b.package?.title || 'N/A'}</td>
                                <td className="p-3 text-white">{new Date(b.eventDate).toLocaleDateString()}</td>
                                <td className="p-3 text-white">{b.status}</td>
                                <td className="p-3 text-gray-300">
                                    <div className="flex gap-2 items-center">
                                        <select defaultValue="" onChange={async (e) => {
                                            const val = e.target.value;
                                            if (!val) return;
                                            if (val === 'rejected') {
                                                const reason = prompt('Optional rejection message');
                                                await handleAction(b._id, 'rejected', reason);
                                            } else {
                                                await handleAction(b._id, val);
                                            }
                                            e.target.value = '';
                                        }} className="px-2 py-1 rounded-lg bg-gray-700 border border-gray-600 text-white text-sm">
                                            <option value="">— Actions —</option>
                                            <option value="confirmed">Confirm</option>
                                            <option value="completed">Mark Completed</option>
                                            <option value="cancelled">Cancel</option>
                                            <option value="rejected">Reject</option>
                                        </select>
                                        <button onClick={async () => { if (!confirm('Cancel and delete this booking?')) return; await cancelBookingVendor(b._id); }} className="px-3 py-1 bg-rose-600 text-white rounded-lg">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

    const renderSection = () => {
        switch (activeSection) {
            case 'home':
                return (
                    <DashboardHome 
                        vendorData={vendorData} 
                        services={services} 
                        inquiries={inquiries} 
                        reviews={reviews} 
                        offers={offers}
                        shopData={shopData} 
                        onAddService={handleAddService} 
                        onViewAnalytics={handleViewAnalytics} 
                        onShowNotifications={handleShowNotifications} 
                    />
                );
            case 'services':
                return <ServicesSection services={services} onRefresh={fetchServices} />;
            case 'offers':
                return <OffersSection offers={offers} services={services} onRefresh={fetchOffers} />;
            case 'inquiries':
                return <InquiriesSection inquiries={inquiries} onRefresh={fetchInquiries} />;
            case 'reviews':
                return <ReviewsSection reviews={reviews} onRefresh={fetchReviews} />;
            case 'bookings':
                return <BookingsSection bookings={bookings} onRefresh={fetchBookings} onUpdateStatus={updateBookingStatus} />;
            case 'shopDetails':
                return <ShopDetailsSection shopData={shopData} shopForm={shopForm} setShopForm={setShopForm} onSave={handleShopSave} onFileSelect={handleShopFileSelect} onRemovePhoto={removeShopPhoto} />;
            case 'profileShop':
                return (
                    <ProfileShopSection
                        vendorData={vendorData}
                        profileForm={profileForm}
                        setProfileForm={setProfileForm}
                        onProfileSave={handleProfileSave}
                        onProfileFileSelect={handleFileSelect}
                        shopData={shopData}
                        shopForm={shopForm}
                        setShopForm={setShopForm}
                        onShopSave={handleShopSave}
                        onShopFileSelect={handleShopFileSelect}
                        onRemovePhoto={removeShopPhoto}
                        changePasswordForm={changePasswordForm}
                        setChangePasswordForm={setChangePasswordForm}
                        onChangePassword={handleChangePassword}
                        showCurrent={showCurrent}
                        setShowCurrent={setShowCurrent}
                        showNew={showNew}
                        setShowNew={setShowNew}
                        showConfirm={showConfirm}
                        setShowConfirm={setShowConfirm}
                    />
                );
            case 'analytics':
                return <AnalyticsSection vendorData={vendorData} services={services} inquiries={inquiries} reviews={reviews} shopData={shopData} />;
            default:
                return (
                    <DashboardHome 
                        vendorData={vendorData} 
                        services={services} 
                        inquiries={inquiries} 
                        reviews={reviews} 
                        offers={offers}
                        shopData={shopData} 
                        onAddService={handleAddService} 
                        onViewAnalytics={handleViewAnalytics} 
                        onShowNotifications={handleShowNotifications} 
                    />
                );
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-300"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            {/* Navigation Bar */}
            <nav className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-lg border-b border-gray-800">
                <div className="w-full px-4 lg:px-8 flex items-center justify-between h-20">
                    {/* Logo */}
                    <button 
                        onClick={() => goToSection('home') }
                        className="flex items-center space-x-3 group"
                    >
                        <div className="relative w-20 h-20 rounded-full bg-inherit p-0 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-300">
                            <img src="/logos/Green%20and%20Pink%20Elegant%20Floral%20Indian%20Wedding%20Logo.png" alt="PlanMate logo" onError={(e) => { e.currentTarget.src = '/Black Gold Luxury Logo.png'; }} className="w-full h-full object-cover rounded-full" />
                        </div>
                        <div className="flex flex-col items-start">
                            <span className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                PlanMate
                            </span>
                            <span className="text-xs text-gray-400">Event Planning</span>
                        </div>
                    </button>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-1">
                        {vendorNavItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => goToSection(item.id)}
                                className={`flex items-center space-x-3 px-5 py-3 font-medium transition-all duration-300 ${activeSection === item.id ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white'}`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span className="whitespace-nowrap">{item.name}</span>
                            </button>
                        ))}
                    </div>

                    {/* User Profile */}
                    <div className="flex items-center space-x-4">
                        <button onClick={() => setShowNotifications(true)} className="p-3 rounded-xl bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors relative">
                            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            {vendorNotifUnread > 0 && (
                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full flex items-center justify-center text-xs font-semibold text-white">{vendorNotifUnread > 9 ? '9+' : vendorNotifUnread}</span>
                            )}
                        </button>
                        
                        <div className="flex items-center space-x-3">
                            <div 
                                onClick={openProfileModal}
                                className="flex items-center space-x-3 px-4 py-2 rounded-xl hover:bg-gray-800/50 transition-colors cursor-pointer group"
                            >
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center overflow-hidden border-2 border-gray-700 group-hover:border-indigo-500 transition-colors duration-300">
                                        {vendorData?.profileImage ? (
                                            <img src={vendorData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                            </svg>
                                        )}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-gray-900"></div>
                                </div>
                                <div className="hidden lg:block">
                                    <span className="text-sm font-semibold text-white">{vendorData?.businessName || vendorData?.fullName || 'Vendor'}</span>
                                    <span className="text-xs text-gray-400 block">Premium Member</span>
                                </div>
                            </div>
                            
                            <button 
                                onClick={handleLogout}
                                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 text-gray-300 hover:text-white hover:from-gray-700 hover:to-gray-800 border border-gray-700 rounded-xl transition-all duration-200 font-medium text-sm"
                            >
                                <LogoutIcon className="w-4 h-4" />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation */}
                <div className="md:hidden px-4 pb-3">
                    <div className="flex items-center justify-between overflow-x-auto space-x-2">
                        {vendorNavItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => goToSection(item.id)}
                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${activeSection === item.id ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white'}`}
                            >
                                <item.icon className="w-4 h-4" />
                                <span>{item.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            <main ref={mainRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className={`transition-all duration-500 ease-out ${isAnimating ? (animateActive ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3') : ''}`}>
                    {renderSection()}
                </div>
            </main>

            <footer className="mt-20 pt-12 pb-8 px-4 lg:px-8 border-t border-gray-800 bg-gradient-to-b from-gray-900/50 to-black">
                <div className="max-w-7xl mx-auto">
                        {/* Subscription Section - Added to footer */}
                        <div className="mb-12 bg-gradient-to-r from-indigo-900/30 to-purple-900/30 rounded-2xl p-8 border border-indigo-800/30">
                            <div className="flex flex-col lg:flex-row items-center justify-between">
                                <div className="lg:w-1/2 mb-6 lg:mb-0">
                                    <h3 className="text-2xl font-bold text-white mb-3">Stay Updated</h3>
                                    <p className="text-gray-400">
                                        Subscribe to our newsletter for the latest event planning tips, exclusive offers, and updates from PlanMate.
                                    </p>
                                </div>
                                <div className="lg:w-1/2 lg:pl-8">
                                    {subscribeMsg && (
                                        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                                            {subscribeMsg}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                                        <input 
                                            type="email"
                                            value={subscribeEmail}
                                            onChange={(e) => setSubscribeEmail(e.target.value)}
                                            placeholder="Enter your email address"
                                            className="flex-grow px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            disabled={isSubscribing}
                                            className={`px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all ${isSubscribing ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                                        >
                                            {isSubscribing ? (
                                                <div className="flex items-center justify-center">
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                    Subscribing...
                                                </div>
                                            ) : (
                                                'Subscribe'
                                            )}
                                        </button>
                                    </form>
                                    <p className="text-xs text-gray-500 mt-2">By subscribing, you agree to our Privacy Policy.</p>
                                </div>
                            </div>
                        </div>

                    <div className="grid md:grid-cols-4 gap-8 mb-12">
                        <div>
                            <div className="flex items-center space-x-3 mb-6">
                                <div className="w-12 h-12 rounded-full bg-white p-0 flex items-center justify-center overflow-hidden shadow-sm ring-1 ring-indigo-300/25">
                                    <img 
                                        src="/logos/Green%20and%20Pink%20Elegant%20Floral%20Indian%20Wedding%20Logo.png" 
                                        alt="PlanMate logo" 
                                        onError={(e) => { e.currentTarget.src = '/Black Gold Luxury Logo.png'; }} 
                                        className="w-full h-full object-cover rounded-full" 
                                    />
                                </div>
                                <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                    PlanMate
                                </h3>
                            </div>
                            <p className="text-gray-400 leading-relaxed">
                                Your trusted partner for event planning in Matara, Sri Lanka. Making celebrations effortless and memorable.
                            </p>
                        </div>

                        <div>
                            <h4 className="text-lg font-semibold text-white mb-4">Quick Links</h4>
                            <ul className="space-y-3">
                                <li><button onClick={() => goToSection('home')} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>Home</span></button></li>
                                <li><button onClick={() => goToSection('services')} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>Services</span></button></li>
                                <li><button onClick={() => goToSection('offers')} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>Offers</span></button></li>
                                <li><button onClick={() => goToSection('inquiries')} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>Inquiries</span></button></li>
                            </ul>
                        </div>

                        <div>
                          <h4 className="text-lg font-semibold text-white mb-4">Contact Info</h4>
                          <div className="space-y-3 text-gray-400">
                            <p className="flex items-center space-x-3">
                              <span className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                                </svg>
                              </span>
                              <span>Matara, Sri Lanka</span>
                            </p>
                            <p className="flex items-center space-x-3">
                              <span className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">📞</span>
                              <span>+94 76 876 2763</span>
                            </p>
                            <p className="flex items-center space-x-3">
                              <span className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center">✉️</span>
                              <span>planmate@gmail.com</span>
                            </p>
                          </div>
                        </div>

                        <div>
                            <h4 className="text-lg font-semibold text-white mb-4">Follow Us</h4>
                            <p className="text-sm text-gray-400 mb-4">
                                Connect with us on social media for the latest updates.
                            </p>
                            <div className="flex items-center space-x-3">
                                <a 
                                    href="https://twitter.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center hover:shadow-lg hover:scale-110 transition-all group"
                                    title="Twitter/X"
                                >
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53A4.48 4.48 0 0022.4.36a9.09 9.09 0 01-2.88 1.1A4.52 4.52 0 0016.11 0c-2.5 0-4.52 2.02-4.52 4.52 0 .35.04.7.11 1.03C7.69 5.4 4.07 3.7 1.64.9c-.38.65-.6 1.4-.6 2.2 0 1.52.77 2.86 1.94 3.65A4.48 4.48 0 01.96 6v.06c0 2.13 1.52 3.91 3.54 4.31-.37.1-.76.16-1.16.16-.28 0-.55-.03-.81-.08.55 1.72 2.15 2.97 4.05 3A9.06 9.06 0 010 19.54a12.8 12.8 0 006.92 2.03c8.3 0 12.85-6.88 12.85-12.85 0-.2 0-.39-.01-.58A9.22 9.22 0 0023 3z"/></svg>
                                </a>
                                <a 
                                    href="https://facebook.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center hover:shadow-lg hover:scale-110 transition-all group"
                                    title="Facebook"
                                >
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35C.6 0 0 .6 0 1.326v21.348C0 23.4.6 24 1.326 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.92.001c-1.504 0-1.797.715-1.797 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.4 24 24 23.4 24 22.674V1.326C24 .6 23.4 0 22.675 0"/></svg>
                                </a>
                                <a 
                                    href="https://instagram.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500 flex items-center justify-center hover:shadow-lg hover:scale-110 transition-all group"
                                    title="Instagram"
                                >
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.308.975.974 1.246 2.242 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.308 3.608-.974.975-2.242 1.246-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.308-.975-.974-1.246-2.242-1.308-3.608C2.175 15.647 2.163 15.267 2.163 12s.012-3.584.07-4.85c.062-1.366.334-2.633 1.308-3.608.974-.975 2.242-1.246 3.608-1.308C8.416 2.175 8.796 2.163 12 2.163zm0-2.163C8.741 0 8.332.013 7.052.072 5.771.131 4.659.363 3.678 1.344c-.98.98-1.213 2.092-1.272 3.374C2.013 8.332 2 8.741 2 12c0 3.259.013 3.668.072 4.948.059 1.282.292 2.394 1.272 3.374.98.98 2.092 1.213 3.374 1.272C8.332 23.987 8.741 24 12 24c3.259 0 3.668-.013 4.948-.072 1.282-.059 2.394-.292 3.374-1.272.98-.98 1.213-2.092 1.272-3.374.059-1.28.072-1.689.072-4.948 0-3.259-.013-3.668-.072-4.948-.059-1.282-.292-2.394-1.272-3.374-.98-.98-2.092-1.213-3.374-1.272C15.668.013 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a3.999 3.999 0 110-7.998 3.999 3.999 0 010 7.998zm6.406-11.845a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z"/></svg>
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-gray-800 text-center">
                        <p className="text-gray-400">
                            © {new Date().getFullYear()} PlanMate. All rights reserved. Making event planning effortless.
                        </p>
                    </div>
                </div>
            </footer>

            {showNotifications && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowNotifications(false)}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
                        <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between">
                            <h3 className="text-xl font-bold">Notifications</h3>
                            <button onClick={() => setShowNotifications(false)} className="text-white text-xl">&times;</button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            {notifLoading ? (
                                <div className="py-6 text-center text-gray-400">Loading...</div>
                            ) : (vendorNotifications.length > 0 ? (
                                <div className="space-y-3">
                                    {vendorNotifications.map((note, idx) => (
                                        <div key={note.id || idx} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                            <p className="text-sm text-gray-800">{note.message}</p>
                                            <p className="text-xs text-gray-500 mt-1">{note.time ? new Date(note.time).toLocaleString() : ''}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-gray-600">No notifications</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Shop Details Section Component
const ProfileShopSection = ({ 
    vendorData, 
    profileForm, 
    setProfileForm, 
    onProfileSave, 
    onProfileFileSelect, 
    shopData, 
    shopForm, 
    setShopForm, 
    onShopSave, 
    onShopFileSelect, 
    onRemovePhoto, 
    changePasswordForm, 
    setChangePasswordForm, 
    onChangePassword,
    showCurrent,
    setShowCurrent,
    showNew,
    setShowNew,
    showConfirm,
    setShowConfirm
}) => {
    
    // Local state for forgot-password (no-token) flow
    const [forgotVisible, setForgotVisible] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [resetNewPassword, setResetNewPassword] = useState('');
    const [resetConfirmPassword, setResetConfirmPassword] = useState('');
    const [isResetting, setIsResetting] = useState(false);
    const [showResetNew, setShowResetNew] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    const handleForgotReset = async () => {
        try {
            if (!resetEmail || !resetNewPassword || !resetConfirmPassword) return alert('Please provide email and both password fields');
            if (resetNewPassword.length < 6) return alert('Password must be at least 6 characters');
            if (resetNewPassword !== resetConfirmPassword) return alert('Passwords do not match');
            setIsResetting(true);
            console.log('Attempting forgot-reset to:', `${API_BASE_URL}/auth/forgot-reset`);
            const res = await fetch(`${API_BASE_URL}/auth/forgot-reset`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resetEmail, newPassword: resetNewPassword, confirmPassword: resetConfirmPassword })
            });
            console.log('Response status:', res.status);
            const data = await res.json();
            console.log('Response data:', data);
            setIsResetting(false);
            if (res.ok && data.success) {
                alert('Password reset successful. You can now login with your new password.');
                setForgotVisible(false);
                setResetEmail(''); setResetNewPassword(''); setResetConfirmPassword('');
            } else {
                alert(data.message || 'Failed to reset password');
            }
        } catch (err) {
            setIsResetting(false);
            console.error('Forgot reset error:', err);
            alert('Network error: ' + err.message);
        }
    };

    // Prefill reset email with profile or vendor email when available
    useEffect(() => {
        if (profileForm?.email) setResetEmail(profileForm.email);
        else if (vendorData?.email) setResetEmail(vendorData.email);
    }, [profileForm?.email, vendorData?.email]);

    return (
        <div className="min-h-[70vh] w-full p-10 rounded-3xl">
            <div className="max-w-5xl mx-auto space-y-8">
                <h1 className="text-4xl font-bold text-white">Edit Profile & Shop</h1>

                <form onSubmit={onProfileSave} className="bg-white/5 p-8 rounded-2xl space-y-6">
                    <h2 className="text-2xl font-semibold text-white">Profile</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col items-center space-y-4">
                            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-200 to-purple-200 flex items-center justify-center overflow-hidden border-4 border-indigo-100">
                                {profileForm.profileImage ? (
                                    <img src={profileForm.profileImage} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <svg className="w-16 h-16 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                                )}
                            </div>
                            <label className="w-full max-w-xs">
                                <input type="file" accept="image/*" onChange={onProfileFileSelect} className="hidden" />
                                <div className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg cursor-pointer text-center">Choose Photo</div>
                            </label>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-gray-200 mt-4 mb-2">Full Name</label>
                            <input type="text" value={profileForm.fullName} onChange={(e) => setProfileForm({...profileForm, fullName: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />

                            <label className="block text-sm font-semibold text-gray-200 mt-4 mb-2">Contact Number</label>
                            <input type="tel" value={profileForm.contactNumber} onChange={(e) => setProfileForm({...profileForm, contactNumber: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />

                            <label className="block text-sm font-semibold text-gray-200 mt-4 mb-2">Email</label>
                            <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({...profileForm, email: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />

                            <label className="block text-sm font-semibold text-gray-200 mt-4 mb-2">Address</label>
                            <input type="text" value={profileForm.address} onChange={(e) => setProfileForm({...profileForm, address: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button type="submit" className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold">Save Profile</button>
                    </div>
                </form>

                {/* Fixed Change Password Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onChangePassword && onChangePassword();
                  }}
                  className="bg-white/6 p-6 rounded-2xl space-y-4"
                >
                  <h2 className="text-2xl font-semibold text-white">Change Password</h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Current Password */}
                    <div className="md:col-span-1">
                      <label className="block text-sm font-semibold text-gray-200 mb-2">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={showCurrent ? "text" : "password"}
                          value={changePasswordForm.currentPassword}
                          onChange={(e) =>
                            setChangePasswordForm((prev) => ({
                              ...prev,
                              currentPassword: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-2 rounded-lg bg-white text-gray-900 pr-12"
                        />

                        <button
                          type="button"
                          onClick={() => setShowCurrent((prev) => !prev)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
                        >
                          {showCurrent ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L9 9m13 11l-4-4m0 0l-4 4m4-4V5" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* New Password */}
                    <div className="md:col-span-1">
                      <label className="block text-sm font-semibold text-gray-200 mb-2">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showNew ? "text" : "password"}
                          value={changePasswordForm.newPassword}
                          onChange={(e) =>
                            setChangePasswordForm((prev) => ({
                              ...prev,
                              newPassword: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-2 rounded-lg bg-white text-gray-900 pr-12"
                        />

                        <button
                          type="button"
                          onClick={() => setShowNew((prev) => !prev)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
                        >
                          {showNew ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L9 9m13 11l-4-4m0 0l-4 4m4-4V5" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="md:col-span-1">
                      <label className="block text-sm font-semibold text-gray-200 mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirm ? "text" : "password"}
                          value={changePasswordForm.confirmPassword}
                          onChange={(e) =>
                            setChangePasswordForm((prev) => ({
                              ...prev,
                              confirmPassword: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-2 rounded-lg bg-white text-gray-900 pr-12"
                        />

                        <button
                          type="button"
                          onClick={() => setShowConfirm((prev) => !prev)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
                        >
                          {showConfirm ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L9 9m13 11l-4-4m0 0l-4 4m4-4V5" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg font-semibold"
                    >
                      Change Password
                    </button>
                  </div>
                </form>

                <div className="text-right mt-2">
                    <button type="button" onClick={() => setForgotVisible(v => !v)} className="text-sm text-blue-300 hover:underline">Forgot current password?</button>
                </div>

                {forgotVisible && (
                    <div className="bg-white/5 p-6 rounded-2xl mt-4 space-y-4">
                        <h3 className="text-lg font-semibold text-white">Reset Password (Forgot Current)</h3>
                        <div>
                            <label className="block text-sm text-gray-200 mb-1">Email</label>
                            <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-200 mb-1">New Password</label>
                            <div className="relative">
                                <input type={showResetNew ? 'text' : 'password'} value={resetNewPassword} onChange={(e) => setResetNewPassword(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900 pr-12" />
                                <button type="button" onClick={() => setShowResetNew(prev => !prev)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600">
                                    {showResetNew ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L9 9m13 11l-4-4m0 0l-4 4m4-4V5" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-200 mb-1">Confirm Password</label>
                            <div className="relative">
                                <input type={showResetConfirm ? 'text' : 'password'} value={resetConfirmPassword} onChange={(e) => setResetConfirmPassword(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900 pr-12" />
                                <button type="button" onClick={() => setShowResetConfirm(prev => !prev)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600">
                                    {showResetConfirm ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L9 9m13 11l-4-4m0 0l-4 4m4-4V5" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button type="button" onClick={handleForgotReset} disabled={isResetting} className="px-6 py-2 bg-gradient-to-r from-green-600 to-teal-500 text-white rounded-lg">{isResetting ? 'Resetting...' : 'Reset Password'}</button>
                        </div>
                    </div>
                )}

                <form onSubmit={onShopSave} className="bg-white/5 p-8 rounded-2xl space-y-6">
                    <h2 className="text-2xl font-semibold text-white">Shop Details</h2>
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-200 mb-2">Shop Name</label>
                            <input type="text" value={shopForm.shopName} onChange={(e) => setShopForm({...shopForm, shopName: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-200 mb-2">Description</label>
                            <textarea value={shopForm.description} onChange={(e) => setShopForm({...shopForm, description: e.target.value})} rows={3} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-200 mb-2">Photos</label>
                            {shopForm.shopPhotos && shopForm.shopPhotos.length > 0 && (
                                <div className="grid grid-cols-3 gap-3 mb-3">
                                    {shopForm.shopPhotos.map((p, i) => (
                                        <div key={i} className="relative group">
                                            <img src={p} alt={`shop-${i}`} className="w-full h-24 object-cover rounded-lg" />
                                            <button type="button" onClick={() => onRemovePhoto(i)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1">×</button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <label className="w-full">
                                <input type="file" accept="image/*" multiple onChange={onShopFileSelect} className="hidden" />
                                <div className="px-4 py-2 bg-blue-600 text-white rounded-lg inline-block cursor-pointer">Add Photos</div>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Phone</label>
                                <input type="tel" value={shopForm.phone} onChange={(e) => setShopForm({...shopForm, phone: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Opening Hours</label>
                                <input type="text" value={shopForm.openingHours} onChange={(e) => setShopForm({...shopForm, openingHours: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-200 mb-2">Address</label>
                            <textarea value={shopForm.address} onChange={(e) => setShopForm({...shopForm, address: e.target.value})} rows={2} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-200 mb-2">Tags (comma separated)</label>
                            <input type="text" value={shopForm.tags} onChange={(e) => setShopForm({...shopForm, tags: e.target.value})} className="w-full px-4 py-2 rounded-lg bg-white text-gray-900" />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button type="submit" className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-semibold">Save Shop Details</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ShopDetailsSection = ({ shopData, shopForm, setShopForm, onSave, onFileSelect, onRemovePhoto }) => {
    return (
            <div className="min-h-[70vh] w-full bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-900 p-10 rounded-3xl shadow-2xl">
                <div className="max-w-5xl mx-auto">
                <h1 className="text-4xl font-bold text-white mb-8">Shop Details</h1>
                
                <form onSubmit={onSave} className="space-y-8">
                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-lg">
                        <label className="block text-xl font-semibold text-white mb-4">Shop Name *</label>
                        <input
                            type="text"
                            value={shopForm.shopName}
                            onChange={(e) => setShopForm({...shopForm, shopName: e.target.value})}
                            placeholder="e.g., The Grand Ballroom"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-lg"
                            required
                        />
                    </div>

                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-lg">
                        <label className="block text-xl font-semibold text-white mb-4">Description</label>
                        <textarea
                            value={shopForm.description}
                            onChange={(e) => setShopForm({...shopForm, description: e.target.value})}
                            placeholder="Tell customers about your shop..."
                            rows="4"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-lg"
                        />
                    </div>

                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-lg">
                        <label className="block text-xl font-semibold text-white mb-4">Shop Photos</label>
                        {shopForm.shopPhotos.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                                {shopForm.shopPhotos.map((photo, index) => (
                                    <div key={index} className="relative group">
                                        <img src={photo} alt={`Shop ${index + 1}`} className="w-full h-32 object-cover rounded-lg border border-gray-300" />
                                        <button
                                            type="button"
                                            onClick={() => onRemovePhoto(index)}
                                            className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
                                        >
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <label className="w-full">
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={onFileSelect}
                                className="hidden"
                            />
                            <div className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer transition-colors text-center">
                                Add Photos
                            </div>
                        </label>
                        <p className="text-xs text-blue-200 mt-2">JPG, PNG or GIF (Max. 5MB each)</p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-lg">
                        <h3 className="text-xl font-semibold text-white mb-4">Contact Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-blue-200 mb-2">Phone</label>
                                <input
                                    type="tel"
                                    value={shopForm.phone}
                                    onChange={(e) => setShopForm({...shopForm, phone: e.target.value})}
                                    placeholder="+94 XX XXX XXXX"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-blue-200 mb-2">Opening Hours</label>
                                <input
                                    type="text"
                                    value={shopForm.openingHours}
                                    onChange={(e) => setShopForm({...shopForm, openingHours: e.target.value})}
                                    placeholder="e.g., 9 AM - 10 PM"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-lg">
                        <label className="block text-xl font-semibold text-white mb-4">Address</label>
                        <textarea
                            value={shopForm.address}
                            onChange={(e) => setShopForm({...shopForm, address: e.target.value})}
                            placeholder="Enter your shop's complete address"
                            rows="2"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-lg"
                        />
                    </div>

                    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-lg">
                        <label className="block text-xl font-semibold text-white mb-4">Tags</label>
                        <input
                            type="text"
                            value={shopForm.tags}
                            onChange={(e) => setShopForm({...shopForm, tags: e.target.value})}
                            placeholder="e.g., luxury, modern, spacious (comma separated)"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-lg"
                        />
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200"
                        >
                            Save Shop Details
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Services Section Component
const ServicesSection = ({ services, onRefresh }) => {
    const [localServices, setLocalServices] = React.useState(services || []);
    const nameInputRef = React.useRef(null);
    const initialForm = {
        category: 'Venue',
        name: '',
        location: '',
        capacity: '',
        price: '',
        description: '',
        duration: '',
        included: '',
        points: [],
        images: [],
        eventTypes: [],
        availabilityStart: '',
        availabilityEnd: '',
        linkedOffers: []
    };
    const [form, setForm] = React.useState(initialForm);

    const [newPoint, setNewPoint] = React.useState('');

    const addPointToForm = () => {
        const p = (newPoint || '').trim();
        if (!p) return;
        setForm(prev => ({ ...prev, points: [...(prev.points || []), p] }));
        setNewPoint('');
    };

    const removePointFromForm = (idx) => {
        setForm(prev => ({ ...prev, points: (prev.points || []).filter((_, i) => i !== idx) }));
    };
    const [editingId, setEditingId] = React.useState(null);
    const [saving, setSaving] = React.useState(false);
    const [selectedService, setSelectedService] = React.useState(null);

    React.useEffect(() => {
        setLocalServices(services || []);
    }, [services]);

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
        if (nameInputRef.current) nameInputRef.current.focus();
    };

    const toggleEventType = (type) => {
        setForm(prev => {
            const has = prev.eventTypes.includes(type);
            return { ...prev, eventTypes: has ? prev.eventTypes.filter(t => t !== type) : [...prev.eventTypes, type] };
        });
    };

    // Image selection for services (multiple images)
    const handleImageSelect = (event) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        Array.from(files).forEach(file => {
            if (file.size > 5 * 1024 * 1024) {
                alert('Each image must be less than 5MB');
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                const base64String = e.target.result;
                setForm(prev => ({ ...prev, images: [...(prev.images || []), base64String] }));
            };
            reader.readAsDataURL(file);
        });

        // reset file input value so selecting same file again triggers change
        if (event.target) event.target.value = '';
    };

    const removeImage = (index) => {
        setForm(prev => ({ ...prev, images: (prev.images || []).filter((_, i) => i !== index) }));
    };

    const handleSave = async (e) => {
        e && e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('userToken');
            // Map frontend form fields into API-friendly payload
            const payload = {
                name: form.name,
                description: form.description,
                price: form.price ? Number(form.price) : 0,
                category: form.category,
                location: form.location,
                duration: form.duration || undefined,
                included: Array.isArray(form.included) ? form.included : (form.included ? form.included.split(',').map(s => s.trim()).filter(Boolean) : undefined),
                points: form.points || [],
                images: form.images || [],
                // include capacity (frontend field) and also set backend's 'maxGuests'
                capacity: form.capacity !== undefined && form.capacity !== '' ? Number(form.capacity) : null,
                maxGuests: form.capacity !== undefined && form.capacity !== '' ? Number(form.capacity) : null,
                // event types array
                eventTypes: form.eventTypes || [],
                availabilityStart: form.availabilityStart || undefined,
                availabilityEnd: form.availabilityEnd || undefined,
            };

            if (editingId) {
                const res = await fetch(`${API_BASE_URL}/vendor/services/${editingId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                    if (res.ok && data.success) {
                    setLocalServices(prev => prev.map(s => (s._id === editingId || s.id === editingId ? data.data : s)));
                    resetForm();
                    // notify other parts of the app (customers) that services changed
                    try { window.dispatchEvent(new Event('servicesUpdated')); } catch(e) { /* ignore */ }
                    if (onRefresh) onRefresh();
                } else {
                    alert(data.message || 'Failed to update service');
                }
            } else {
                const res = await fetch(`${API_BASE_URL}/vendor/services`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    setLocalServices(prev => [data.data, ...prev]);
                    resetForm();
                    // notify other parts of the app (customers) that services changed
                    try { window.dispatchEvent(new Event('servicesUpdated')); } catch(e) { /* ignore */ }
                    if (onRefresh) onRefresh();
                } else {
                    alert(data.message || 'Failed to create service');
                }
            }
        } catch (err) {
            console.error('Save service error:', err);
            alert('Network error while saving service');
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (service) => {
        setEditingId(service._id || service.id || null);
        const formatDate = (val) => {
            if (!val) return '';
            const d = new Date(val);
            if (isNaN(d.getTime())) return '';
            return d.toISOString().slice(0,10);
        };
        setForm({
            category: service.category || 'Venue',
            name: service.name || '',
            location: service.location || '',
            capacity: service.capacity || service.maxGuests || '',
            price: service.price || '',
            description: service.description || '',
            duration: service.duration || '',
            included: Array.isArray(service.included) ? service.included.join(', ') : (service.included || ''),
            points: service.points || [],
            images: service.images || [],
            eventTypes: service.eventTypes || [],
            availabilityStart: formatDate(service.availabilityStart),
            availabilityEnd: formatDate(service.availabilityEnd),
            linkedOffers: (service.linkedOffers || []).map(lo => (lo && (lo._id || lo.id)) ? (lo._id || lo.id) : lo)
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this service?')) return;
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/vendor/services/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
            const data = await res.json();
            if (res.ok && data.success) {
                setLocalServices(prev => prev.filter(s => (s._id || s.id) !== id));
                // notify others
                try { window.dispatchEvent(new Event('servicesUpdated')); } catch(e) {}
                if (onRefresh) onRefresh();
            } else {
                alert(data.message || 'Failed to delete service');
            }
        } catch (err) {
            console.error('Delete error:', err);
            alert('Network error while deleting');
        }
    };

    const move = (index, direction) => {
        const to = direction === 'up' ? index - 1 : index + 1;
        if (to < 0 || to >= localServices.length) return;
        const arr = [...localServices];
        const tmp = arr[to]; arr[to] = arr[index]; arr[index] = tmp;
        setLocalServices(arr);
    };

    const addServicePoint = (serviceId) => {
        const point = prompt('Enter new service point/location name');
        if (!point) return;
        setLocalServices(prev => prev.map(s => {
            if ((s._id || s.id) === serviceId) {
                const points = Array.isArray(s.points) ? [...s.points, point] : [point];
                return { ...s, points };
            }
            return s;
        }));
    };

    // Balance services into left/right columns on large screens
    const half = Math.ceil(localServices.length / 2);
    const leftServices = localServices.slice(0, half);
    const rightServices = localServices.slice(half);

    const renderServiceCard = (service, idx) => {
        const id = service._id || service.id || idx;
        const priceFormatted = service.price ? Number(service.price).toLocaleString() : '0';
        const image = service.images && service.images.length > 0 ? service.images[0] : null;
        const maxGuests = service.maxGuests ?? service.capacity ?? '-';

        return (
            <div className="bg-white/5 rounded-2xl border border-white/6 hover:shadow-2xl transition-transform duration-200 transform hover:-translate-y-2 overflow-hidden flex flex-col h-full">
                <div className="relative h-56 overflow-hidden">
                    {image ? (
                        <img src={image} alt={service.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-white/5 flex items-center justify-center text-gray-400">
                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7l6 6 4-4 8 8" /></svg>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
                        <div className="w-full flex items-end justify-between gap-4">
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold text-white">{service.name || 'Untitled'}</h3>
                                <p className="text-sm text-white/80">{service.category || ''} • {service.location || ''}</p>
                                <div className="mt-1 flex items-center gap-2">
                                    {service.isAvailable === false ? (
                                        <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded">Unavailable</span>
                                    ) : (
                                        <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded">Available</span>
                                    )}
                                    {service.rating != null && (
                                        <span className="text-xs bg-yellow-500 text-black px-2 py-0.5 rounded">★ {Number(service.rating).toFixed(1)}</span>
                                    )}
                                </div>
                            </div>

                            <div className="text-right flex flex-col items-end">
                                <p className="text-lg font-bold text-indigo-300">₨ {priceFormatted}</p>
                                <p className="text-sm text-white/80">Capacity: {maxGuests}</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                    <p className="text-sm text-gray-300 leading-relaxed h-24 overflow-hidden">{service.description || 'No description provided.'}</p>

                    <div className="mt-3 flex flex-wrap gap-2">
                        {(service.eventTypes || []).slice(0,4).map((t, i) => (
                            <span key={i} className="px-2 py-1 rounded-full text-xs bg-indigo-700 text-white">{t}</span>
                        ))}
                        {service.duration && <span className="px-2 py-1 rounded-full text-xs bg-gray-700 text-white">{service.duration}</span>}
                    </div>

                    {service.included && ((Array.isArray(service.included) && service.included.length>0) || String(service.included).trim().length>0) && (
                        <div className="mt-3 text-sm text-gray-300">
                            <strong className="text-gray-200">Included:</strong> {(Array.isArray(service.included) ? service.included : String(service.included)).toString().slice(0,120)}{(String(service.included).length>120) ? '...' : ''}
                        </div>
                    )}

                    {(service.points && service.points.length > 0) && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {(service.points || []).map((p, i) => (
                                <span key={i} className="px-2 py-1 rounded-full text-xs bg-green-700 text-white">{p}</span>
                            ))}
                        </div>
                    )}

                    {(service.linkedOffers && service.linkedOffers.length > 0) && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {(service.linkedOffers || []).map((lo, i) => (
                                <span key={i} className="px-2 py-1 rounded-full text-xs bg-yellow-700 text-white">{typeof lo === 'string' ? lo : (lo.title || lo.name || lo._id || 'Offer')}</span>
                            ))}
                        </div>
                    )}

                    {(service.availabilityStart || service.availabilityEnd) && (
                        <div className="mt-2 text-xs text-gray-400">Available: {(service.availabilityStart ? new Date(service.availabilityStart).toISOString().slice(0,10) : 'Any')} – {(service.availabilityEnd ? new Date(service.availabilityEnd).toISOString().slice(0,10) : 'Any')}</div>
                    )}

                    <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <button onClick={() => setSelectedService(service)} className="px-3 py-1 bg-white/10 text-white rounded text-sm">View</button>
                            <button onClick={() => handleEdit(service)} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm">Edit</button>
                            <button onClick={() => handleDelete(id)} className="px-3 py-1 bg-red-600 text-white rounded text-sm">Delete</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 md:col-span-2 bg-white/5 p-10 rounded-2xl">
                <h2 className="text-2xl font-bold text-white mb-4">{editingId ? 'Edit Service' : 'Add New Service'}</h2>
                <form onSubmit={handleSave} className="space-y-6">
                    <div>
                        <label className="block text-sm text-gray-200 mb-2">Category</label>
                        <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100">
                            <option className="bg-gray-800 text-white">Venue</option>
                            <option className="bg-gray-800 text-white">Catering</option>
                            <option className="bg-gray-800 text-white">Photography</option>
                            <option className="bg-gray-800 text-white">Decorations</option>
                            <option className="bg-gray-800 text-white">All Categorys</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-200 mb-2">Services Name</label>
                        <input ref={nameInputRef} required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" placeholder="e.g., Full-day Wedding Photography" />
                    </div>

                    <div>
                        <label className="block text-sm text-gray-200 mb-2">Location</label>
                        <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" placeholder="City or venue" />
                    </div>

                        <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-200 mb-2">Capacity</label>
                            <input type="number" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" placeholder="e.g., 200" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-200 mb-2">Price (LKR)</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₨</span>
                                <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="pl-9 w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" placeholder="0" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-200 mb-2">Description</label>
                        <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={4} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" placeholder="Write a clear description of what this service includes..." />
                    </div>

                    <div>
                        <label className="block text-sm text-gray-200 mb-1">Event Types</label>
                        <div className="flex flex-wrap gap-2">
                          {['Wedding','Corporate Meeting','Birthday','Day Out','Privet Party'].map(type => (
                            <label key={type} className={`px-3 py-1 rounded-full cursor-pointer flex items-center gap-2 ${form.eventTypes.includes(type) ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-200'}`}>
                              <input type="checkbox" className="w-4 h-4 rounded" checked={form.eventTypes.includes(type)} onChange={() => toggleEventType(type)} />
                               {type}
                              </label>
                          ))}
                        </div>
                    </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-200 mb-2">Available From</label>
                            <input type="date" value={form.availabilityStart} onChange={e => setForm({...form, availabilityStart: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-200 mb-2">Available To</label>
                            <input type="date" value={form.availabilityEnd} onChange={e => setForm({...form, availabilityEnd: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-200 mb-2">Duration</label>
                            <input value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" placeholder="e.g., Full day / 4 hours" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-200 mb-2">Included (comma separated)</label>
                            <input value={form.included} onChange={e => setForm({...form, included: e.target.value})} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" placeholder="e.g., Decor, Sound system" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-200 mb-2">Points / Highlights</label>
                        <div className="flex gap-2">
                            <input value={newPoint} onChange={e => setNewPoint(e.target.value)} placeholder="Add a short highlight" className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-100" />
                            <button type="button" onClick={addPointToForm} className="px-4 py-2 bg-green-600 text-white rounded-lg">Add</button>
                        </div>
                        {form.points && form.points.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {form.points.map((p, i) => (
                                    <div key={i} className="flex items-center gap-2 bg-green-700 text-white text-sm px-2 py-1 rounded">
                                        <span>{p}</span>
                                        <button type="button" onClick={() => removePointFromForm(i)} className="bg-white/10 rounded w-6 h-6 flex items-center justify-center">×</button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm text-gray-200 mb-2">Images</label>
                        <input type="file" accept="image/*" multiple onChange={handleImageSelect} className="w-full text-sm text-gray-200" />
                        {form.images && form.images.length > 0 && (
                            <div className="mt-3 grid grid-cols-3 gap-3">
                                {form.images.map((img, i) => (
                                    <div key={i} className="relative w-full h-24 bg-white/5 rounded overflow-hidden border border-white/10">
                                        <img src={img} alt={`preview-${i}`} className="w-full h-full object-cover" />
                                        <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-red-600 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs">×</button>
                                    </div>
                                ))}
                            </div>
                        )}

                    </div>

                    <div className="flex justify-between">
                        <button type="button" onClick={resetForm} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:opacity-95">Reset Form</button>
                        <button type="submit" disabled={saving} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:opacity-95">{editingId ? 'Update Service' : 'Save Service'}</button>
                    </div>
                </form>
            </div>

            <div className="lg:col-span-3">
                <div className="mb-4"><h2 className="text-2xl font-bold text-white">My Services</h2></div>
                <div className="flex gap-6 overflow-x-auto pb-6 -mx-4 px-4">
                    {localServices.map((service, idx) => (
                        <div key={(service._id || service.id || idx)} className="w-[380px] h-[520px] flex-shrink-0">
                            {renderServiceCard(service, idx)}
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {selectedService && (
            <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center p-4 md:p-6 overflow-y-auto bg-black/60">
                <div className="bg-gray-900 rounded-2xl max-w-2xl w-full p-6 text-white relative max-h-[90vh] overflow-y-auto">
                    <button onClick={() => setSelectedService(null)} className="absolute top-4 right-4 text-gray-300 bg-white/5 rounded-full w-8 h-8 flex items-center justify-center">×</button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            {selectedService.images && selectedService.images.length > 0 ? (
                                <div className="space-y-2">
                                    {selectedService.images.map((img, i) => (
                                        <img key={i} src={img} alt={`s-${i}`} className="w-full h-40 object-cover rounded" />
                                    ))}
                                </div>
                            ) : (
                                <div className="w-full h-40 bg-white/5 flex items-center justify-center text-gray-400">No images</div>
                            )}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold mb-2">{selectedService.name}</h3>
                            <p className="text-sm text-gray-300 mb-2">{selectedService.description}</p>
                            <ul className="text-sm text-gray-300 space-y-1 mb-3">
                                <li><strong>Category:</strong> {selectedService.category || '-'}</li>
                                <li><strong>Location:</strong> {selectedService.location || '-'}</li>
                                <li><strong>Price:</strong> ₨ {Number(selectedService.price || 0).toLocaleString()}</li>
                                <li><strong>Capacity:</strong> {selectedService.maxGuests ?? selectedService.capacity ?? '-'}</li>
                                <li><strong>Duration:</strong> {selectedService.duration || '-'}</li>
                                <li><strong>Event Types:</strong> {(selectedService.eventTypes || []).join(', ') || '-'}</li>
                                <li><strong>Included:</strong> {(Array.isArray(selectedService.included) ? selectedService.included.join(', ') : (selectedService.included || '-'))}</li>
                                <li><strong>Availability:</strong> {(selectedService.availabilityStart ? new Date(selectedService.availabilityStart).toISOString().slice(0,10) : 'Any')} – {(selectedService.availabilityEnd ? new Date(selectedService.availabilityEnd).toISOString().slice(0,10) : 'Any')}</li>
                                <li><strong>ID:</strong> {selectedService._id || selectedService.id || '-'}</li>
                                {selectedService.linkedOffers && selectedService.linkedOffers.length > 0 && (
                                    <li><strong>Linked Offers:</strong> {(selectedService.linkedOffers || []).map(lo => (typeof lo === 'string' ? lo : (lo.title || lo.name || lo._id || 'Offer'))).join(', ')}</li>
                                )}
                            </ul>
                            <div className="flex gap-2">
                                <button onClick={() => { handleEdit(selectedService); setSelectedService(null); }} className="px-3 py-2 bg-indigo-600 rounded">Edit</button>
                                <button onClick={() => { if(confirm('Delete this service?')) { handleDelete(selectedService._id || selectedService.id); setSelectedService(null); } }} className="px-3 py-2 bg-red-600 rounded">Delete</button>
                                <button onClick={() => setSelectedService(null)} className="px-3 py-2 bg-white/10 rounded">Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
        </>
    );
};

// Offers Section Component
const OffersSection = ({ offers, services, onRefresh }) => {
    const [localOffers, setLocalOffers] = useState(offers || []);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    const initialForm = {
        title: '',
        serviceId: '',
        eventTypes: [],
        validFrom: '',
        validUntil: '',
        description: '',
        originalPrice: '',
        discountedPrice: '',
        discountPercent: '',
        offerImage: ''
    };
    
    const [form, setForm] = useState(initialForm);

    useEffect(() => {
        setLocalOffers(offers || []);
    }, [offers]);

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const base64String = e.target.result;
            setForm(prev => ({ ...prev, offerImage: base64String }));
        };
        reader.readAsDataURL(file);
    };

    const toggleEventType = (type) => {
        setForm(prev => {
            const has = prev.eventTypes.includes(type);
            return { 
                ...prev, 
                eventTypes: has ? prev.eventTypes.filter(t => t !== type) : [...prev.eventTypes, type] 
            };
        });
    };

    const calculateDiscount = () => {
        if (!form.originalPrice || !form.discountedPrice) return 0;
        const original = parseFloat(form.originalPrice);
        const discounted = parseFloat(form.discountedPrice);
        return Math.round(((original - discounted) / original) * 100);
    };

    const handleDiscountPercentChange = (val) => {
        const raw = String(val).replace('%', '').trim();
        const num = parseFloat(raw);
        setForm(prev => {
            const next = { ...prev, discountPercent: isNaN(num) ? '' : String(num) };
            if (!isNaN(num) && prev.originalPrice) {
                const orig = Number(prev.originalPrice) || 0;
                const discounted = Math.round(orig * (1 - (num / 100)));
                next.discountedPrice = discounted;
            }
            return next;
        });
    };

    const handleOriginalPriceChange = (val) => {
        setForm(prev => {
            const next = { ...prev, originalPrice: val };
            const pct = parseFloat(prev.discountPercent);
            if (!isNaN(pct)) {
                const orig = Number(val) || 0;
                next.discountedPrice = Math.round(orig * (1 - pct / 100));
            } else if (prev.discountedPrice) {
                const orig = Number(val) || 0;
                const dp = Number(prev.discountedPrice) || 0;
                if (orig > 0) next.discountPercent = Math.round(((orig - dp) / orig) * 100);
            }
            return next;
        });
    };

    const handleDiscountedPriceChange = (val) => {
        setForm(prev => {
            const next = { ...prev, discountedPrice: val };
            const orig = Number(prev.originalPrice) || 0;
            const dp = Number(val) || 0;
            if (orig > 0) next.discountPercent = Math.round(((orig - dp) / orig) * 100);
            return next;
        });
    };

    const handleSaveOffer = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('userToken');
            const offerData = {
                ...form,
                discount: calculateDiscount()
            };

            const url = editingId 
                ? `${API_BASE_URL}/vendor/offers/${editingId}`
                : `${API_BASE_URL}/vendor/offers`;
            
            const method = editingId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(offerData)
            });

            const data = await response.json();
            if (data.success) {
                if (onRefresh) onRefresh();
                resetForm();
                alert(editingId ? 'Offer updated successfully!' : 'Offer created successfully!');
            } else {
                alert(data.message || 'Failed to save offer');
            }
        } catch (error) {
            console.error('Error saving offer:', error);
            alert('Error saving offer');
        }
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (offer) => {
        setForm({
            title: offer.title || '',
            serviceId: offer.serviceId || '',
            eventTypes: offer.eventTypes || [],
            validFrom: offer.validFrom || '',
            validUntil: offer.validUntil || '',
            description: offer.description || '',
            originalPrice: offer.originalPrice || '',
            discountedPrice: offer.discountedPrice || '',
            offerImage: offer.offerImage || ''
        });
        setEditingId(offer._id || offer.id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this offer?')) return;
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/offers/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setLocalOffers(prev => prev.filter(offer => (offer._id || offer.id) !== id));
                if (onRefresh) onRefresh();
                alert('Offer deleted successfully!');
            } else {
                alert(data.message || 'Failed to delete offer');
            }
        } catch (error) {
            console.error('Error deleting offer:', error);
            alert('Error deleting offer');
        }
    };

    const filteredOffers = localOffers.filter(offer =>
        offer.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        offer.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div id="offers" className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white">Special Offers</h2>
                <button 
                    onClick={() => setShowForm(true)}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                    + Create Offer
                </button>
            </div>

            {/* Search Bar */}
            <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center space-x-4">
                    <div className="flex-1">
                        <input
                            id="offers-search"
                            type="text"
                            placeholder="Search offers by title or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>
                </div>
            </div>

            {/* Add/Edit Offer Form */}
            {showForm && (
                <div className="bg-white/5 rounded-2xl p-8">
                    <h3 className="text-2xl font-bold text-white mb-6">
                        {editingId ? 'Edit Offer' : 'Create New Offer'}
                    </h3>
                    
                    <form onSubmit={handleSaveOffer} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Offer Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.title}
                                    onChange={(e) => setForm({...form, title: e.target.value})}
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                                    placeholder="e.g., Summer Wedding Special"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Select Service *</label>
                                <select
                                    required
                                    value={form.serviceId}
                                    onChange={(e) => setForm({...form, serviceId: e.target.value})}
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                                >
                                    <option value="venue" className="bg-gray-800 text-white">Venue</option>
                                    <option value="catering" className="bg-gray-800 text-white">Catering</option>
                                    <option value="decorations" className="bg-gray-800 text-white">Decorations</option>
                                    <option value="photography" className="bg-gray-800 text-white">Photography</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-200 mb-2">Applicable Event Types</label>
                            <div className="flex flex-wrap gap-3">
                                {['Wedding', 'Corporate Meeting', 'Birthday', 'Day Out', 'Private Party'].map(type => {
                                    const selected = form.eventTypes.includes(type);
                                    return (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => toggleEventType(type)}
                                            aria-pressed={selected}
                                            className={`px-4 py-2 rounded-full transition-colors duration-150 text-sm font-medium ${selected ? 'bg-green-500 text-white shadow-lg' : 'bg-white/10 text-gray-200 hover:bg-white/20'}`}
                                        >
                                            {type}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Valid From *</label>
                                <input
                                    type="date"
                                    required
                                    value={form.validFrom}
                                    onChange={(e) => setForm({...form, validFrom: e.target.value})}
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Valid Until *</label>
                                <input
                                    type="date"
                                    required
                                    value={form.validUntil}
                                    onChange={(e) => setForm({...form, validUntil: e.target.value})}
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-200 mb-2">Short Description</label>
                            <textarea
                                value={form.description}
                                onChange={(e) => setForm({...form, description: e.target.value})}
                                rows="3"
                                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                                placeholder="Describe the offer details..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Original Price (LKR) *</label>
                                <input
                                    type="number"
                                    required
                                    value={form.originalPrice}
                                    onChange={(e) => handleOriginalPriceChange(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Discounted Price (LKR) *</label>
                                <input
                                    type="number"
                                    required
                                    value={form.discountedPrice}
                                    onChange={(e) => handleDiscountedPriceChange(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                                    placeholder="0"
                                />
                                {form.originalPrice && (
                                    <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-200 mb-1">Discount (%)</label>
                                            <input
                                                type="number"
                                                value={form.discountPercent || ''}
                                                onChange={(e) => handleDiscountPercentChange(e.target.value)}
                                                placeholder="0"
                                                min="0"
                                                max="100"
                                                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none"
                                            />
                                        </div>
                                        <div className="text-sm text-green-400 mt-1 md:mt-0">
                                            {(form.originalPrice && form.discountedPrice) ? `Discount: ${calculateDiscount()}% OFF` : ''}
                                        </div>
                                        <div className="text-sm text-white/80 mt-1 md:mt-0">
                                            Actual Price: <span className="font-semibold">₨ {form.discountedPrice || 0}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                            >
                                Clear Form
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
                            >
                                {editingId ? 'Update Offer' : 'Save Offer'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Existing Offers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredOffers.map((offer, index) => {
                    const discount = offer.discount || calculateDiscount();
                    const service = services.find(s => (s._id || s.id) === offer.serviceId);
                    
                    return (
                        <div key={offer._id || offer.id || index} className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                            {offer.offerImage && (
                                <div className="mb-4 rounded-lg overflow-hidden">
                                    <img src={offer.offerImage} alt={offer.title} className="w-full h-32 object-cover" />
                                </div>
                            )}
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-2xl">🎁</span>
                                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium">
                                    {discount}% OFF
                                </span>
                            </div>
                            <h3 className="text-xl font-bold mb-2">{offer.title}</h3>
                            {service && (
                                <p className="text-yellow-100 text-sm mb-2">Service: {service.name}</p>
                            )}
                            <p className="text-yellow-100 mb-4 line-clamp-2">{offer.description}</p>
                            <div className="flex flex-wrap gap-1 mb-4">
                                {offer.eventTypes?.map((type, idx) => (
                                    <span key={idx} className="bg-white/20 px-2 py-1 rounded text-xs">
                                        {type}
                                    </span>
                                ))}
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span>Valid: {new Date(offer.validFrom).toLocaleDateString()} - {new Date(offer.validUntil).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between mt-4">
                                <button 
                                    onClick={() => handleEdit(offer)}
                                    className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg text-sm font-semibold transition-colors"
                                >
                                    Edit
                                </button>
                                <button 
                                    onClick={() => handleDelete(offer._id || offer.id)}
                                    className="bg-red-500/20 hover:bg-red-500/30 px-3 py-1 rounded-lg text-sm font-semibold transition-colors"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredOffers.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-6xl mb-4">🎁</div>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No offers found</h3>
                    <p className="text-gray-400">Create your first offer to attract more customers!</p>
                </div>
            )}
        </div>
    );
};

// Inquiries Section Component
const InquiriesSection = ({ inquiries, onRefresh }) => {
    const [localInquiries, setLocalInquiries] = useState(inquiries || []);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedInquiry, setSelectedInquiry] = useState(null);
    const [replyMessage, setReplyMessage] = useState('');
    const [showReplyModal, setShowReplyModal] = useState(false);

    useEffect(() => {
        setLocalInquiries(inquiries || []);
    }, [inquiries]);

    const handleReply = async () => {
        if (!replyMessage.trim()) {
            alert('Please enter a reply message');
            return;
        }

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/inquiries/${selectedInquiry._id || selectedInquiry.id}/reply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ reply: replyMessage })
            });

            const data = await response.json();
            if (data.success) {
                setLocalInquiries(prev => prev.map(inq => 
                    (inq._id === selectedInquiry._id || inq.id === selectedInquiry.id) 
                        ? { ...inq, status: 'replied', reply: replyMessage }
                        : inq
                ));
                if (onRefresh) onRefresh();
                setShowReplyModal(false);
                setReplyMessage('');
                setSelectedInquiry(null);
                alert('Reply sent successfully!');
            } else {
                alert(data.message || 'Failed to send reply');
            }
        } catch (error) {
            console.error('Error sending reply:', error);
            alert('Error sending reply');
        }
    };

    const handleMarkAsReplied = async (inquiryId) => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/inquiries/${inquiryId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: 'replied' })
            });

            const data = await response.json();
            if (data.success) {
                setLocalInquiries(prev => prev.map(inq => 
                    (inq._id === inquiryId || inq.id === inquiryId) 
                        ? { ...inq, status: 'replied' }
                        : inq
                ));
                if (onRefresh) onRefresh();
                alert('Marked as replied!');
            } else {
                alert(data.message || 'Failed to update status');
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Error updating status');
        }
    };

    const handleDelete = async (inquiryId) => {
        if (!confirm('Are you sure you want to delete this inquiry?')) return;
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/inquiries/${inquiryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setLocalInquiries(prev => prev.filter(inq => (inq._id || inq.id) !== inquiryId));
                if (onRefresh) onRefresh();
                alert('Inquiry deleted successfully!');
            } else {
                alert(data.message || 'Failed to delete inquiry');
            }
        } catch (error) {
            console.error('Error deleting inquiry:', error);
            alert('Error deleting inquiry');
        }
    };

    const filteredInquiries = localInquiries.filter(inquiry => {
        const matchesSearch = 
            inquiry.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inquiry.customerPhone?.includes(searchTerm) ||
            inquiry.serviceType?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = filterStatus === 'all' || inquiry.status === filterStatus;
        
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'replied': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white">Customer Inquiries</h2>
                <div className="flex space-x-2">
                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="bg-white/10 text-white px-4 py-2 rounded-xl font-semibold hover:bg-white/20 transition-colors"
                    >
                        <option value="all" className="bg-gray-800 text-white">All Status</option>
                        <option value="pending" className="bg-gray-800 text-white">Pending</option>
                        <option value="replied" className="bg-gray-800 text-white">Replied</option>
                    </select>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center space-x-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Search by Phone, Email, or Service..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>
            </div>

            {/* Inquiries List */}
            <div className="space-y-4">
                {filteredInquiries.map((inquiry, index) => (
                    <div key={inquiry._id || inquiry.id || index} className="bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                                <div className="flex items-center space-x-4 mb-2">
                                    <h3 className="text-lg font-semibold text-white">{inquiry.customerName}</h3>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(inquiry.status)}`}>
                                        {inquiry.status || 'pending'}
                                    </span>
                                </div>
                                <p className="text-gray-300">{inquiry.customerEmail}</p>
                                {inquiry.customerPhone && (
                                    <p className="text-gray-300">Phone: {inquiry.customerPhone}</p>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">{new Date(inquiry.date || inquiry.createdAt).toLocaleDateString()}</p>
                                <p className="text-xs text-gray-500">{new Date(inquiry.date || inquiry.createdAt).toLocaleTimeString()}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm">
                            <div>
                                <span className="text-gray-400">Service:</span>
                                <p className="text-white font-medium">{inquiry.serviceType}</p>
                            </div>
                            <div>
                                <span className="text-gray-400">Event Type:</span>
                                <p className="text-white font-medium">{inquiry.eventType}</p>
                            </div>
                            <div>
                                <span className="text-gray-400">Guests:</span>
                                <p className="text-white font-medium">{inquiry.guestCount}</p>
                            </div>
                            <div>
                                <span className="text-gray-400">Preferred Date:</span>
                                <p className="text-white font-medium">{inquiry.preferredDate}</p>
                            </div>
                        </div>

                        <div className="mb-4">
                            <span className="text-gray-400">Message:</span>
                            <p className="text-white mt-1 bg-white/5 rounded-lg p-3">{inquiry.message}</p>
                        </div>

                        {inquiry.reply && (
                            <div className="mb-4 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                                <span className="text-green-400 text-sm font-semibold">Your Response:</span>
                                <p className="text-green-300 mt-1">{inquiry.reply}</p>
                            </div>
                        )}

                        <div className="flex justify-end space-x-3">
                            {!inquiry.reply && (
                                <>
                                    <button 
                                        onClick={() => {
                                            setSelectedInquiry(inquiry);
                                            setShowReplyModal(true);
                                        }}
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                                    >
                                        Reply
                                    </button>
                                    <button 
                                        onClick={() => handleMarkAsReplied(inquiry._id || inquiry.id)}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                                    >
                                        Mark as Replied
                                    </button>
                                </>
                            )}
                            <button 
                                onClick={() => handleDelete(inquiry._id || inquiry.id)}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredInquiries.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-6xl mb-4">📧</div>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No inquiries found</h3>
                    <p className="text-gray-400">Customer inquiries will appear here when they contact you.</p>
                </div>
            )}

            {/* Reply Modal */}
            {showReplyModal && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-gray-900 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
                        <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                            <h3 className="text-xl font-bold">Reply to Inquiry</h3>
                            <p className="text-indigo-100">From: {selectedInquiry?.customerEmail}</p>
                        </div>
                        <div className="p-6">
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Your Response</label>
                                <textarea
                                    value={replyMessage}
                                    onChange={(e) => setReplyMessage(e.target.value)}
                                    rows="6"
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Type your response here..."
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    onClick={() => {
                                        setShowReplyModal(false);
                                        setReplyMessage('');
                                        setSelectedInquiry(null);
                                    }}
                                    className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReply}
                                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
                                >
                                    Send Reply
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Reviews Section Component
const ReviewsSection = ({ reviews, onRefresh }) => {
    const [localReviews, setLocalReviews] = useState(reviews || []);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRating, setFilterRating] = useState('all');
    const [selectedReview, setSelectedReview] = useState(null);
    const [replyMessage, setReplyMessage] = useState('');
    const [showReplyModal, setShowReplyModal] = useState(false);

    useEffect(() => {
        setLocalReviews(reviews || []);
    }, [reviews]);

    const handleReply = async () => {
        if (!replyMessage.trim()) {
            alert('Please enter a reply message');
            return;
        }

        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/reviews/${selectedReview._id || selectedReview.id}/reply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ reply: replyMessage })
            });

            const data = await response.json();
            if (data.success) {
                setLocalReviews(prev => prev.map(review => 
                    (review._id === selectedReview._id || review.id === selectedReview.id) 
                        ? { ...review, reply: replyMessage }
                        : review
                ));
                if (onRefresh) onRefresh();
                setShowReplyModal(false);
                setReplyMessage('');
                setSelectedReview(null);
                alert('Reply sent successfully!');
            } else {
                alert(data.message || 'Failed to send reply');
            }
        } catch (error) {
            console.error('Error sending reply:', error);
            alert('Error sending reply');
        }
    };

    const handleHide = async (reviewId) => {
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/reviews/${reviewId}/visibility`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ visible: false })
            });

            const data = await response.json();
            if (data.success) {
                setLocalReviews(prev => prev.filter(review => (review._id || review.id) !== reviewId));
                if (onRefresh) onRefresh();
                alert('Review hidden successfully!');
            } else {
                alert(data.message || 'Failed to hide review');
            }
        } catch (error) {
            console.error('Error hiding review:', error);
            alert('Error hiding review');
        }
    };

    const handleDelete = async (reviewId) => {
        if (!confirm('Are you sure you want to delete this review?')) return;
        try {
            const token = localStorage.getItem('userToken');
            const response = await fetch(`${API_BASE_URL}/vendor/reviews/${reviewId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setLocalReviews(prev => prev.filter(review => (review._id || review.id) !== reviewId));
                if (onRefresh) onRefresh();
                alert('Review deleted successfully!');
            } else {
                alert(data.message || 'Failed to delete review');
            }
        } catch (error) {
            console.error('Error deleting review:', error);
            alert('Error deleting review');
        }
    };

    const filteredReviews = localReviews.filter(review => {
        const matchesSearch = 
            review.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.serviceName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.comment?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesRating = filterRating === 'all' || review.rating == filterRating;
        
        return matchesSearch && matchesRating;
    });

    const renderStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <span key={i} className={`text-lg ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                ⭐
            </span>
        ));
    };

    const getRatingStats = () => {
        const total = localReviews.length;
        if (total === 0) return { average: 0, distribution: {} };
        
        const sum = localReviews.reduce((acc, review) => acc + (review.rating || 0), 0);
        const average = (sum / total).toFixed(1);
        
        const distribution = {};
        for (let i = 1; i <= 5; i++) {
            distribution[i] = localReviews.filter(r => r.rating === i).length;
        }
        
        return { average, distribution };
    };

    const stats = getRatingStats();

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-white">Customer Reviews</h2>
                    <p className="text-gray-400 mt-1">{localReviews.length} total reviews</p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="text-center bg-white/5 rounded-2xl p-4">
                        <p className="text-3xl font-bold text-white">{stats.average}</p>
                        <p className="text-sm text-gray-400">Average Rating</p>
                    </div>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="bg-white/5 rounded-2xl p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <input
                            type="text"
                            placeholder="Search by Customer or Service Name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                    </div>
                    <div>
                        <select
                            value={filterRating}
                            onChange={(e) => setFilterRating(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        >
                            <option value="all" className="bg-gray-800 text-white">All Ratings</option>
                            <option value="5" className="bg-gray-800 text-white">5 Stars</option>
                            <option value="4" className="bg-gray-800 text-white">4 Stars</option>
                            <option value="3" className="bg-gray-800 text-white">3 Stars</option>
                            <option value="2" className="bg-gray-800 text-white">2 Stars</option>
                            <option value="1" className="bg-gray-800 text-white">1 Star</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Rating Distribution */}
            <div className="bg-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Rating Distribution</h3>
                <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map(rating => (
                        <div key={rating} className="flex items-center space-x-3">
                            <span className="text-sm text-gray-300 w-16">{rating} stars</span>
                            <div className="flex-1 bg-gray-700 rounded-full h-2">
                                <div 
                                    className="bg-yellow-400 h-2 rounded-full" 
                                    style={{ 
                                        width: `${localReviews.length ? (stats.distribution[rating] / localReviews.length) * 100 : 0}%` 
                                    }}
                                />
                            </div>
                            <span className="text-sm text-gray-300 w-12">
                                {stats.distribution[rating] || 0}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Reviews Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredReviews.map((review, index) => (
                    <div key={review._id || review.id || index} className="bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-colors">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <p className="font-semibold text-white text-lg">{review.customerName}</p>
                                <p className="text-sm text-gray-400">{review.serviceName}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">{new Date(review.date || review.createdAt).toLocaleDateString()}</p>
                                <div className="flex items-center space-x-1 mt-1">
                                    {renderStars(review.rating)}
                                </div>
                            </div>
                        </div>
                        
                        <p className="text-gray-300 mb-4 leading-relaxed">{review.comment}</p>

                        {review.reply && (
                            <div className="bg-indigo-500/10 rounded-xl p-4 border border-indigo-500/20 mb-4">
                                <p className="text-sm font-semibold text-indigo-300 mb-1">Your Response:</p>
                                <p className="text-indigo-200 text-sm">{review.reply}</p>
                            </div>
                        )}

                        <div className="flex justify-end space-x-3">
                            {!review.reply && (
                                <button 
                                    onClick={() => {
                                        setSelectedReview(review);
                                        setShowReplyModal(true);
                                    }}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors text-sm"
                                >
                                    Reply
                                </button>
                            )}
                            <button 
                                onClick={() => handleHide(review._id || review.id)}
                                className="px-4 py-2 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors text-sm"
                            >
                                Hide
                            </button>
                            <button 
                                onClick={() => handleDelete(review._id || review.id)}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors text-sm"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredReviews.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-6xl mb-4">⭐</div>
                    <h3 className="text-xl font-semibold text-gray-300 mb-2">No reviews found</h3>
                    <p className="text-gray-400">Customer reviews will appear here when they rate your services.</p>
                </div>
            )}

            {/* Reply Modal */}
            {showReplyModal && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-gray-900 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
                        <div className="p-6 bg-gradient-to-r from-yellow-500 to-amber-600 text-white">
                            <h3 className="text-xl font-bold">Reply to Review</h3>
                            <p className="text-amber-100">From: {selectedReview?.customerName}</p>
                            <div className="flex items-center space-x-1 mt-2">
                                {selectedReview && renderStars(selectedReview.rating)}
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="mb-4 p-4 bg-white/5 rounded-lg">
                                <p className="text-gray-300">{selectedReview?.comment}</p>
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-gray-200 mb-2">Your Response</label>
                                <textarea
                                    value={replyMessage}
                                    onChange={(e) => setReplyMessage(e.target.value)}
                                    rows="4"
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                    placeholder="Type your response to this review..."
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    onClick={() => {
                                        setShowReplyModal(false);
                                        setReplyMessage('');
                                        setSelectedReview(null);
                                    }}
                                    className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReply}
                                    className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-amber-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
                                >
                                    Send Reply
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Analytics Section Component
const AnalyticsSection = ({ vendorData, services, inquiries, reviews, shopData }) => {
    const totalServices = services.length;
    const totalInquiries = inquiries.length;
    const avgRating = reviews.length > 0 ? (reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length).toFixed(2) : 'N/A';
    const activeOffers = (shopData?.offers || []).length || (vendorData?.offers || []).length || 0;

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-br from-indigo-900 to-purple-700 rounded-3xl p-8 text-white shadow-lg">
                <h2 className="text-4xl font-bold">Analytics Overview</h2>
                <p className="text-indigo-100 mt-2 text-lg">Detailed analytics for {vendorData?.businessName || vendorData?.fullName}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Services</p>
                            <p className="text-3xl font-bold text-gray-900">{totalServices}</p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white text-lg">
                            🎯
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Active Offers</p>
                            <p className="text-3xl font-bold text-gray-900">{activeOffers}</p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white text-lg">
                            🎁
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">New Inquiries</p>
                            <p className="text-3xl font-bold text-gray-900">{totalInquiries}</p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white text-lg">
                            📧
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Average Rating</p>
                            <p className="text-3xl font-bold text-gray-900">{avgRating}</p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-xl flex items-center justify-center text-white text-lg">
                            ⭐
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                    <h3 className="font-bold text-xl mb-4">Inquiry Trends</h3>
                    <p className="text-sm text-gray-600 mb-4">Total inquiries: {totalInquiries}</p>
                    <div className="space-y-3">
                        {inquiries.slice(0, 6).map((iq, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="font-medium text-gray-700">{iq.customerName || iq.customerEmail}</span>
                                <span className={`px-2 py-1 rounded text-xs ${
                                    iq.status === 'new' ? 'bg-green-100 text-green-700' : 
                                    iq.status === 'responded' ? 'bg-blue-100 text-blue-700' : 
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                    {iq.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                    <h3 className="font-bold text-xl mb-4">Top Services</h3>
                    <div className="space-y-3">
                        {services.slice(0, 8).map((s, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="font-medium text-gray-700">{s.name}</span>
                                <span className="text-indigo-600 font-bold">{s.price ? `₨ ${s.price}` : 'Price N/A'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                <h3 className="font-bold text-xl mb-4">Recent Reviews Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {reviews.slice(0, 3).map((review, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-semibold text-gray-900">{review.customerName || 'Anonymous'}</span>
                                <div className="flex items-center space-x-1">
                                    <span className="text-yellow-400">⭐</span>
                                    <span className="text-sm font-semibold text-gray-600">{review.rating || '5'}.0</span>
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm line-clamp-2">{review.comment || 'Great service! Highly recommended.'}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VendorDashboard;