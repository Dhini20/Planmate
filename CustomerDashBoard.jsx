import React, { useState, useEffect, useRef } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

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

// Icon Components
const HomeIcon = (props) => <Icon path="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" {...props} />;
const ClipboardListIcon = (props) => <Icon path="M13 9H7V7h6v2zm0 4H7v-2h6v2zm6-2c0-2.21-1.79-4-4-4h-4c-2.21 0-4 1.79-4 4v8c0 2.21 1.79 4 4 4h4c2.21 0 4-1.79 4-4V7h-2V5H5V3h14v10z" {...props} />;
const CalendarCheckIcon = (props) => <Icon path="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V8h14v12zm-9.35-7.35l-2.4 2.4-1.41-1.41L9.65 16l4.41-4.41-1.41-1.41-3 3z" {...props} />;
const StarIcon = (props) => <Icon path="M12 17.27l4.15 2.5-1.12-4.75 3.52-3.03-4.88-.42L12 5.11l-1.67 4.97-4.88.42 3.52 3.03-1.12 4.75L12 17.27z" {...props} />;
const TagsIcon = (props) => <Icon path="M20 18c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16zm-5-8l4.5 4.5-4.5 4.5V10zm-6 0v9l4.5-4.5-4.5-4.5z" {...props} />;
const UserCircleIcon = (props) => <Icon path="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.93 0 3.5 1.57 3.5 3.5S13.93 12 12 12s-3.5-1.57-3.5-3.5S10.07 5 12 5zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" {...props} />;
const MapPinIcon = (props) => <Icon path="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" {...props} />;
const BellIcon = (props) => <Icon path="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z" {...props} />;

const WalletIcon = (props) => <Icon path="M18 4H6C3.79 4 2 5.79 2 8v8c0 2.21 1.79 4 4 4h12c2.21 0 4-1.79 4-4V8c0-2.21-1.79-4-4-4zm-1.86 9.77c-.24.2-.57.28-.88.2L4.15 11.25C4.45 10.52 5.16 10 6 10h12c.67 0 1.27.32 1.63.82l-3.49 2.95zM6 6h12c1.1 0 2 .9 2 2v.55c-.59-.34-1.27-.55-2-.55H6c-.73 0-1.41.21-2 .55V8c0-1.1.9-2 2-2z" {...props} />;
const LogoutIcon = (props) => <Icon path="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" {...props} />;
const CalculatorIcon = (props) => <Icon path="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 12h-2v2h2v-2zm0-4h-2v2h2v-2zm-4-4h-2v2h2V7zm4 0h-2v2h2V7zm2 6h2v-2h-2v2zm0-4h2V7h-2v2z" {...props} />;
const ServicesIcon = (props) => <Icon path="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" {...props} />;
const CameraIcon = (props) => <Icon path="M12 9c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm0-5c-4.42 0-8 3.58-8 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm0 14.5c-3.57 0-6.5-2.93-6.5-6.5S8.43 5.5 12 5.5s6.5 2.93 6.5 6.5-2.93 6.5-6.5 6.5z" {...props} />;
const LockIcon = (props) => <Icon path="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" {...props} />;
const CheckCircleIcon = (props) => <Icon path="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" {...props} />;
const EyeIcon = (props) => <Icon path="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" {...props} />;
const EyeOffIcon = (props) => <Icon path="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z" {...props} />;
const ClockIcon = (props) => <Icon path="M12 1a11 11 0 100 22 11 11 0 000-22zm1 12V7h-2v6h6v-2h-4z" {...props} />;

// Navigation Items
const navItems = [
    { name: 'Home', icon: HomeIcon, id: 'home' },
    { name: 'Services', icon: ServicesIcon, id: 'services' },
    { name: 'Bookings', icon: CalendarCheckIcon, id: 'bookings' },
    { name: 'Reviews', icon: StarIcon, id: 'reviews' },
    { name: 'Offers', icon: TagsIcon, id: 'offers' },
];

// --- Service Planning Utility Functions and Components ---

const formatCurrency = (value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return 'LKR 0';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num).replace('LKR', 'LKR ');
};

const MOCK_SUGGESTIONS = {
    venues: [
        { id: 1, name: "Sunset Grand Hall (Wedding Offer)", location: "Coastal Road", price: "Starting LKR 150,000", rating: 4.8, offer: "Free Bridal Suite for 1 night", image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=400&q=80" },
        { id: 2, name: "Garden Pavilion (Corporate Package)", location: "Hill Country", price: "LKR 95,000", rating: 4.5, offer: "50% off Projector rental", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80" },
    ],
    catering: [
        { id: 3, name: "Royal Caterers (Buffet Discount)", location: "City Center", price: "LKR 2,500/person", rating: 4.6, offer: "10% off for 150+ guests", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=400&q=80" },
        { id: 4, name: "Gourmet Eats (Fusion Launch)", location: "Suburbs", price: "LKR 3,200/person", rating: 4.9, offer: "Free dessert station upgrade", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80" },
    ],
    decoration: [
        { id: 5, name: "Dream Decorators (Minimalist Deal)", location: "Matara", price: "LKR 80,000", rating: 4.7, offer: "Free welcome board design", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=400&q=80" },
        { id: 6, name: "Flora Events (Luxury Setup)", location: "Galle Road", price: "LKR 120,000", rating: 4.5, offer: "Bonus fresh flower arch", image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=400&q=80" },
    ],
    photography: [
        { id: 7, name: "Studio One Media (Full Day Offer)", location: "Matara", price: "LKR 50,000", rating: 4.9, offer: "Free pre-shoot session", image: "https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?auto=format&fit=crop&w=400&q=80" },
        { id: 8, name: "Captura Moments (Drone Special)", location: "Colombo", price: "LKR 75,000", rating: 4.7, offer: "Complimentary video highlights reel", image: "https://images.unsplash.com/photo-1560252813-8d0c4e032b9c?auto=format&fit=crop&w=400&q=80" },
    ],
};

const generateIntegratedPackage = (budgetBreakdown, eventType, totalBudget) => {
    // Treat a service as included when the toggle is on, OR when a budget > 0 or a specific item is provided.
    const includedServices = Object.keys(budgetBreakdown).filter(key => (
        budgetBreakdown[key].included ||
        (parseFloat(budgetBreakdown[key].budget) || 0) > 0 ||
        (budgetBreakdown[key].specificItem && String(budgetBreakdown[key].specificItem).trim().length > 0)
    ));

    if (includedServices.length === 0) return null;

    const servicesSummary = includedServices.map(s => {
        const item = budgetBreakdown[s].specificItem;
        return item ? `${s.charAt(0).toUpperCase() + s.slice(1)} (${item})` : s.charAt(0).toUpperCase() + s.slice(1);
    }).join(', ');
    
    const totalAllocated = includedServices.reduce((sum, key) => sum + (parseFloat(budgetBreakdown[key].budget) || 0), 0);
    const packagePrice = totalAllocated * 0.95;
    
    return {
        id: 101,
        type: "Integrated Event Package",
        name: "Grand Ballroom Matara - All-Inclusive Deal",
        description: `This resort offers a tailored package covering the selected services: ${servicesSummary}. Based on your budget allocation, we estimate this comprehensive package.`,
        location: "Matara Grand Hotel & Convention Center",
        priceEstimate: formatCurrency(packagePrice),
        details: budgetBreakdown,
        image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80",
        rating: 4.9,
    };
};

const EventForm = ({ eventType, setEventType, numGuests, setNumGuests, totalBudget, setTotalBudget, eventTypes, clearErrors }) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="space-y-2">
            <label htmlFor="eventType" className="text-sm font-medium text-gray-300">Event Type</label>
            <select
                id="eventType"
                value={eventType}
                onChange={(e) => { clearErrors && clearErrors(); setEventType(e.target.value); }}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 text-white"
            >
                {eventTypes.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                ))}
            </select>
        </div>
        <div className="space-y-2">
            <label htmlFor="numGuests" className="text-sm font-medium text-gray-300">Number of Guests</label>
            <input
                id="numGuests"
                type="number"
                value={numGuests}
                onChange={(e) => { clearErrors && clearErrors(); setNumGuests(e.target.value); }}
                placeholder="Ex: 150"
                min="1"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 text-white placeholder-gray-500"
            />
        </div>
        <div className="space-y-2">
            <label htmlFor="totalBudget" className="text-sm font-medium text-gray-300">Total Budget (LKR)</label>
            <input
                id="totalBudget"
                type="number"
                value={totalBudget}
                onChange={(e) => { clearErrors && clearErrors(); setTotalBudget(e.target.value); }}
                placeholder="Ex: 500000"
                min="0"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 text-white placeholder-gray-500"
            />
        </div>
    </div>
);

const BudgetBreakdown = ({ totalBudget, budgetBreakdown, setBudgetBreakdown, totalAllocated, remaining, clearErrors }) => {
    const services = [
        { key: 'venues', label: 'Venues', placeholder: 'e.g., Kamatha Hotel, The Blue Lagoon' },
        { key: 'catering', label: 'Catering', placeholder: 'e.g., Nimal Catering, Foodie Express' },
        { key: 'decoration', label: 'Decoration', placeholder: 'e.g., Dream Decorators, Flora Events' },
        { key: 'photography', label: 'Photography', placeholder: 'e.g., Studio One Media, Photo Pros' },
    ];

    const [exceeded, setExceeded] = useState(false);

    // Suggestions state per category
    const [shopSuggestions, setShopSuggestions] = useState({ venues: [], catering: [], decoration: [], photography: [] });
    const [suggestionVisible, setSuggestionVisible] = useState({ venues: false, catering: false, decoration: false, photography: false });
    const [shopNotRegistered, setShopNotRegistered] = useState({ venues: false, catering: false, decoration: false, photography: false });
    const debounceTimers = useRef({});

    // Re-evaluate exceeded whenever totals change (covers edits to other fields)
    useEffect(() => {
        const tb = parseFloat(totalBudget) || 0;
        const ta = parseFloat(totalAllocated) || 0;
        setExceeded(ta > tb);
    }, [totalAllocated, totalBudget]);

    const catKeyMapLocal = { venues: 'venue', catering: 'catering', decoration: 'decoration', photography: 'photography' };

    const fetchShops = async (key, q = '') => {
        try {
            const cat = catKeyMapLocal[key];
            const url = `${API_BASE_URL}/shop/search?category=${encodeURIComponent(cat)}${q ? '&query=' + encodeURIComponent(q) : ''}`;
            const res = await fetch(url);
            if (!res.ok) return setShopSuggestions(prev => ({ ...prev, [key]: [] }));
            const data = await res.json();
            if (data && data.success) {
                setShopSuggestions(prev => ({ ...prev, [key]: data.data || [] }));
            } else {
                setShopSuggestions(prev => ({ ...prev, [key]: [] }));
            }
        } catch (err) {
            console.error('Error fetching shops for', key, err);
            setShopSuggestions(prev => ({ ...prev, [key]: [] }));
        }
    };

    const handleBudgetChange = (key, value) => {
        const rawVal = parseFloat(value) || 0;
        const current = parseFloat(budgetBreakdown[key].budget) || 0;
        const otherAllocated = totalAllocated - current;
        const allowed = Math.max(0, (parseFloat(totalBudget) || 0) - otherAllocated);

        // Allow the user to type the value but mark a warning if it exceeds allowed amount.
        if (rawVal > allowed) {
            setExceeded(true);
            clearErrors && clearErrors();
            setBudgetBreakdown(prev => ({
                ...prev,
                [key]: { ...prev[key], budget: String(rawVal) }
            }));
            return;
        }

        // Clear previous warnings if any
        setExceeded(false);
        clearErrors && clearErrors();

        setBudgetBreakdown(prev => ({ 
            ...prev, 
            [key]: { ...prev[key], budget: String(rawVal) } 
        }));
    };
    
    const handleSpecificItemChange = (key, value) => {
        clearErrors && clearErrors();
        setShopNotRegistered(prev => ({ ...prev, [key]: false }));
        setBudgetBreakdown(prev => ({ 
            ...prev, 
            [key]: { ...prev[key], specificItem: value } 
        }));

        // Debounce search requests
        if (debounceTimers.current[key]) clearTimeout(debounceTimers.current[key]);
        debounceTimers.current[key] = setTimeout(() => {
            fetchShops(key, value);
            setSuggestionVisible(prev => ({ ...prev, [key]: true }));
        }, 300);
    };

    const handleSpecificItemBlur = (key) => {
        const val = (budgetBreakdown[key].specificItem || '').trim();
        if (!val) {
            setSuggestionVisible(prev => ({ ...prev, [key]: false }));
            setShopNotRegistered(prev => ({ ...prev, [key]: false }));
            return;
        }

        const list = shopSuggestions[key] || [];
        const exact = list.find(s => (s.name || '').toLowerCase() === val.toLowerCase());
        if (!exact) {
            // Not found; fetch full list and show warning
            fetchShops(key, '');
            setShopNotRegistered(prev => ({ ...prev, [key]: true }));
            setSuggestionVisible(prev => ({ ...prev, [key]: true }));
        } else {
            setShopNotRegistered(prev => ({ ...prev, [key]: false }));
            setSuggestionVisible(prev => ({ ...prev, [key]: false }));
        }
    };

    const handleSelectSuggestion = (key, shop) => {
        setBudgetBreakdown(prev => ({ ...prev, [key]: { ...prev[key], specificItem: shop.name } }));
        setSuggestionVisible(prev => ({ ...prev, [key]: false }));
        setShopNotRegistered(prev => ({ ...prev, [key]: false }));
    };

    const handleIncludeToggle = (key) => {
        setBudgetBreakdown(prev => {
            const newIncluded = !prev[key].included;
            if (!newIncluded) {
                return { 
                    ...prev, 
                    [key]: { budget: "", included: false, specificItem: "" } 
                };
            }
            // When including, fetch shops for category so dropdown is ready
            fetchShops(key, '');
            return {
                ...prev, 
                [key]: { ...prev[key], included: true }
            };
        });
    };
    
    return (
        <div className="mt-8">
            <h3 className="text-xl font-semibold text-white mb-6 border-b border-gray-700 pb-3">
                Service Budget Allocation
            </h3>
            
            <div className="bg-gray-800/50 p-6 rounded-2xl shadow-inner mb-6 border border-gray-700">
                <div className="flex justify-between font-bold text-white mb-3">
                    <span>Total Budget: {formatCurrency(totalBudget)}</span>
                    <span className={remaining < 0 ? 'text-red-400' : 'text-emerald-400'}>
                        Remaining: {formatCurrency(remaining)}
                    </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3 mt-2">
                    <div 
                        className={`h-3 rounded-full ${remaining < 0 ? 'bg-red-500' : 'bg-indigo-500'}`} 
                        style={{ width: `${Math.min(100, (totalAllocated / parseFloat(totalBudget)) * 100) || 0}%` }}
                    ></div>
                </div>

                {/* Inline warning when allocations exceed total budget */}
                {(exceeded || remaining < 0) && (
                    <p className="text-sm text-red-400 mt-3">⚠️ Warning: Budget allocation exceeds the total budget. Please adjust your allocations.</p>
                )}

                {services.map(({ key, label, placeholder }) => (
                    <div key={key} className="flex flex-col lg:flex-row items-start lg:items-center gap-4 bg-gray-800/50 p-6 rounded-2xl border border-gray-700 shadow-lg">
                        <div className="flex flex-col items-start w-full lg:w-40 shrink-0">
                            <span className="text-sm font-medium text-gray-300 mb-2">Include?</span>
                            <div className="flex border border-indigo-500 rounded-xl overflow-hidden w-full shadow-md">
                                <button
                                    onClick={() => handleIncludeToggle(key)}
                                    className={`flex-1 py-3 text-sm font-bold transition-colors duration-200 ${
                                        budgetBreakdown[key].included ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                    }`}
                                >
                                    Yes
                                </button>
                                <button
                                    onClick={() => handleIncludeToggle(key)}
                                    className={`flex-1 py-3 text-sm font-bold transition-colors duration-200 ${
                                        !budgetBreakdown[key].included ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                    }`}
                                >
                                    No
                                </button>
                            </div>
                        </div>

                        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            <div className="space-y-2">
                                <label htmlFor={key} className="text-sm font-medium text-gray-300">{label} Budget (LKR)</label>
                                <input
                                    id={key}
                                    type="number"
                                    value={budgetBreakdown[key].budget}
                                    onChange={(e) => handleBudgetChange(key, e.target.value)}
                                    placeholder="0"
                                    min="0"
                                    className={`w-full px-4 py-3 bg-gray-800 rounded-xl focus:ring-2 ${exceeded ? 'focus:ring-red-400 border-red-500 focus:border-red-500' : 'focus:ring-indigo-500 focus:border-indigo-500 border border-gray-700'} text-white`}
                                    disabled={!budgetBreakdown[key].included}
                                />
                            </div>

                            {budgetBreakdown[key].included && (
                                <div className="space-y-2 relative">
                                    <label htmlFor={`${key}-item`} className="text-sm font-medium text-gray-300">
                                        Specific Item/Vendor <span className="text-xs text-gray-500 font-normal">(Optional)</span>
                                    </label>
                                    <input
                                        id={`${key}-item`}
                                        type="text"
                                        value={budgetBreakdown[key].specificItem}
                                        onChange={(e) => handleSpecificItemChange(key, e.target.value)}
                                        onBlur={() => setTimeout(() => handleSpecificItemBlur(key), 150)}
                                        onFocus={() => { fetchShops(key, budgetBreakdown[key].specificItem || ''); setSuggestionVisible(prev => ({ ...prev, [key]: true })); }}
                                        placeholder={placeholder}
                                        className="w-full px-4 py-3 bg-gray-800 border-2 border-indigo-500/50 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-gray-500"
                                    />

                                    {/* Shop not registered notice and suggestions dropdown */}
                                    {shopNotRegistered[key] && (
                                        <div className="mt-2 text-sm text-yellow-300">The shop you named is not registered. Please select from the registered shops below.</div>
                                    )}

                                    {suggestionVisible[key] && Array.isArray(shopSuggestions[key]) && shopSuggestions[key].length > 0 && (
                                        <div className="absolute z-50 left-0 right-0 bg-gray-800 border border-gray-700 rounded-xl mt-2 shadow-lg max-h-44 overflow-auto">
                                            {shopSuggestions[key].map((s, i) => (
                                                <button key={i} onMouseDown={(e) => { e.preventDefault(); handleSelectSuggestion(key, s); }} className="w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors text-sm text-gray-200 border-b last:border-b-0">{s.name} <span className="text-xs text-gray-400 ml-2">{s.ownerEmail ? `(${s.ownerEmail})` : ''}</span></button>
                                            ))}
                                        </div>
                                    )}

                                    {/* If visible but list empty */}
                                    {suggestionVisible[key] && Array.isArray(shopSuggestions[key]) && shopSuggestions[key].length === 0 && (
                                        <div className="mt-2 text-sm text-gray-400">No registered shops found for this category.</div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const CustomAlert = ({ message, onClose }) => (
    <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-md w-full border border-gray-700">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                    <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                </div>
                <h4 className="text-xl font-bold text-white">Validation Error</h4>
            </div>
            <p className="text-gray-300 mb-6">{message}</p>
            <button
                onClick={onClose}
                className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-xl hover:from-red-700 hover:to-red-800 transition duration-150 shadow-lg"
            >
                Close
            </button>
        </div>
    </div>
);

// SuggestionCard removed — suggestions are now presented inside the Available Services list (highlighted & prioritized).

// SearchResults component removed — suggestions are shown directly in the Available Services section and highlighted for clarity.

// --- Services View Component (Plan Events only) ---
const ServicesView = ({ services = [], user = null }) => {
    const [eventType, setEventType] = useState("");
    const [numGuests, setNumGuests] = useState("");
    const [totalBudget, setTotalBudget] = useState("");
    const [budgetBreakdown, setBudgetBreakdown] = useState({
        venues: { budget: "", included: false, specificItem: "" },
        catering: { budget: "", included: false, specificItem: "" },
        decoration: { budget: "", included: false, specificItem: "" },
        photography: { budget: "", included: false, specificItem: "" },
    });
    const [compareSelections, setCompareSelections] = useState([]);
    const [showCompareModal, setShowCompareModal] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    
    // Modal state for viewing a service/shop details
    const [selectedService, setSelectedService] = useState(null);
    const [showServiceModal, setShowServiceModal] = useState(false);
    // Control whether the validation error modal should be shown. We keep error messages in state
    // but suppress the modal while the user is actively filling the form.
    const [showValidationModal, setShowValidationModal] = useState(false);

    // Matched services produced after running the search (used to filter Available Services)
    // This will store an array of diagnostics: { service, matches: boolean, reasons: [] }
    const [matchedServices, setMatchedServices] = useState(null);
    // Simplified UX: remove global diagnostics panel; allow user to show only matched vendors
    const [showOnlyMatched, setShowOnlyMatched] = useState(false);

    const categoryKeyMap = { venues: 'venue', catering: 'catering', decoration: 'decoration', photography: 'photography' };

    const computeMatchingServices = () => {
        const includedServicesRaw = Object.keys(budgetBreakdown).filter(key => (
            budgetBreakdown[key].included ||
            (parseFloat(budgetBreakdown[key].budget) || 0) > 0 ||
            (budgetBreakdown[key].specificItem && String(budgetBreakdown[key].specificItem).trim().length > 0)
        ));

        const usingFallbackBudgets = includedServicesRaw.length === 0;
        const parsedTotalBudget = parseFloat(totalBudget) || 0;

        // Helper maps (1-based indices for numeric entries saved by vendors)
        const categoriesList = ['venue','catering','photography','decoration','entertainment','other'];
        const eventTypesList = ['', 'wedding','birthday','corporate','anniversary','festival'];

        const normalizeCategory = (cat) => {
            if (cat == null) return null;
            if (typeof cat === 'number' || /^\d+$/.test(String(cat))) {
                const idx = parseInt(cat, 10);
                return categoriesList[idx - 1] || String(cat).toLowerCase();
            }
            const c = String(cat).toLowerCase().trim();
            if (c.includes('venue')) return 'venue';
            if (c.includes('cater')) return 'catering';
            if (c.includes('photo')) return 'photography';
            if (c.includes('decor')) return 'decoration';
            if (c.includes('entertain')) return 'entertainment';
            return c.replace(/s$/,'');
        };

        const normalizeEventType = (et) => {
            if (et == null) return null;
            if (typeof et === 'number' || /^\d+$/.test(String(et))) {
                const idx = parseInt(et, 10);
                return eventTypesList[idx] || String(et).toLowerCase();
            }
            const e = String(et).toLowerCase();
            if (e.includes('wedding')) return 'wedding';
            if (e.includes('birthday')) return 'birthday';
            if (e.includes('corporate') || e.includes('meeting')) return 'corporate';
            if (e.includes('anniversary')) return 'anniversary';
            if (e.includes('festival') || e.includes('cultural')) return 'festival';
            return e.replace(/[^a-z]/g,'');
        };

        const diagnostics = services.map(s => {
            const reasons = [];
            const normCat = normalizeCategory(s.category);
            const normEventTypes = (s.eventTypes || []).map(normalizeEventType).filter(Boolean);

            if (!s.category) reasons.push('No category specified');
            if (!s.shopOwner) reasons.push('Not registered by a shop owner');
            if (s.isAvailable === false) reasons.push('Marked as unavailable');

            if (eventType && Array.isArray(normEventTypes) && normEventTypes.length > 0 && !normEventTypes.includes(eventType)) {
                reasons.push(`Does not support event type "${eventType}"`);
            }

            if (!normCat) {
                reasons.push(`Category "${s.category}" not matched by planner categories`);
            } else {
                // Determine which budget key corresponds to this normalized category
                const svcKey = Object.keys(categoryKeyMap).find(k => categoryKeyMap[k] === normCat) || null;
                if (svcKey) {
                    let allocated = parseFloat(budgetBreakdown[svcKey]?.budget) || Infinity;
                    if (usingFallbackBudgets) {
                        if (svcKey === 'catering' && numGuests) {
                            allocated = parsedTotalBudget && parseFloat(numGuests) ? (parsedTotalBudget / parseFloat(numGuests)) : Infinity;
                        } else {
                            allocated = parsedTotalBudget || Infinity;
                        }
                    }

                    const price = parseFloat(s.price) || 0;
                    if (svcKey === 'catering' && numGuests) {
                        if (price * parseFloat(numGuests) > allocated) {
                            reasons.push(`Catering price (${price} per person) exceeds allocated per-person budget (${allocated}) when multiplied by ${numGuests} guests`);
                        }
                    } else {
                        if (price > allocated) {
                            reasons.push(`Price (${price}) exceeds allocated budget (${allocated})`);
                        }
                    }
                } else {
                    reasons.push(`Category "${s.category}" not supported by planner categories`);
                }
            }

            return { service: s, matches: reasons.length === 0, reasons };
        });

        return diagnostics;
    };

    const isShopOwner = user?.userType === 'shopOwner';
    
    const eventTypes = [
        { value: " ", label: " " },
        { value: "wedding", label: "Wedding" },
        { value: "birthday", label: "Birthday" },
        { value: "corporate", label: "Corporate Meeting" },
        { value: "dayout", label: "Dayout" },
        { value: "privetmeeting", label: "Privet party" },
    ];

    const calculateTotalAllocated = () => {
        return Object.values(budgetBreakdown).reduce(
            (sum, item) => sum + (parseFloat(item.budget) || 0),
            0
        );
    };

    const totalAllocated = calculateTotalAllocated();
    const remaining = parseFloat(totalBudget) - totalAllocated || 0;

    // Matching configuration simplified: proportional split and tolerance removed

    const handleContactOwner = (service) => {
        const owner = service.shopOwner;
        // if shopOwner is populated object
        const email = owner && (owner.email || (typeof owner === 'object' && owner.email));
        const phone = owner && (owner.phone || service.phone);
        if (email) {
            window.location.href = `mailto:${email}?subject=${encodeURIComponent('Inquiry about ' + (service.name || service.title))}`;
            return;
        }
        if (phone) {
            // copy phone to clipboard
            navigator.clipboard && navigator.clipboard.writeText(phone);
            alert('Phone number copied to clipboard: ' + phone);
            return;
        }
        alert('No owner contact available for this service.');
    };

    // Booking state & handler for matched services
    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingMsg, setBookingMsg] = useState(null);
    const [bookingError, setBookingError] = useState(null);

    const handleBook = async (service) => {
        if (!service) return;
        // Only allow booking for matched services when a match exists
        const diag = Array.isArray(matchedServices) ? matchedServices.find(m => String(m.service._id || m.service.id) === String(service._id || service.id)) : null;
        if (matchedServices && !diag?.matches) {
            setBookingError('This service is not suggested for your current criteria.');
            setTimeout(() => setBookingError(null), 3000);
            return;
        }

        const guestCount = parseInt(numGuests, 10);
        if (!guestCount || guestCount <= 0) {
            setErrorMsg('Please enter the Number of Guests before booking.');
            setShowValidationModal(true);
            return;
        }

        const token = localStorage.getItem('userToken');
        if (!token) {
            alert('Please login to book a service.');
            return;
        }

        const eventDate = new Date().toISOString().slice(0,10); // default to today (YYYY-MM-DD)
        const payload = {
            service: service._id || service.id,
            eventDate,
            guestCount: guestCount,
        };

        try {
            setBookingLoading(true);
            setBookingError(null);
            const res = await fetch(`${API_BASE_URL}/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setBookingMsg('Booking successful!');
                // close modal if open
                setShowServiceModal(false);
                setSelectedService(null);
                // notify other parts of the app to refresh bookings
                window.dispatchEvent(new Event('bookingsUpdated'));
                // clear after a short delay
                setTimeout(() => setBookingMsg(null), 3000);
            } else {
                const message = (data && data.message) ? data.message : 'Failed to create booking.';
                setBookingError(message);
                setTimeout(() => setBookingError(null), 4000);
            }
        } catch (err) {
            console.error('Booking error:', err);
            setBookingError('Network error. Please try again.');
            setTimeout(() => setBookingError(null), 4000);
        } finally {
            setBookingLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e && e.preventDefault && e.preventDefault();

        if (!eventType || !numGuests || !totalBudget || isNaN(parseFloat(totalBudget)) || parseFloat(totalBudget) <= 0) {
            setErrorMsg("Please fill in the Event Type, Number of Guests, and a valid Total Budget.");
            setShowValidationModal(true);
            setShowResults(false);
            return;
        }

        // For shop owners, skip budget allocation validation
        if (!isShopOwner) {
            if (remaining < 0) {
                setErrorMsg("Budget allocation exceeds the total budget! Please adjust your service budgets.");
                setShowValidationModal(true);
                setShowResults(false);
                return;
            }

            // Allow searches even when no individual service budgets are provided.
            // The matching logic will fallback to using the overall totalBudget where needed.
            // Clear any previous error here so results can display.
            setErrorMsg(null);
            setShowValidationModal(false);
        }

        // Validate any named specificItem vendors exist in the system before searching
        try {
            for (const key of Object.keys(budgetBreakdown)) {
                const item = (budgetBreakdown[key] && budgetBreakdown[key].specificItem) ? String(budgetBreakdown[key].specificItem).trim() : "";
                if (item && budgetBreakdown[key].included) {
                    const cat = categoryKeyMap[key] || key;
                    const res = await fetch(`${API_BASE_URL}/shop/search?category=${encodeURIComponent(cat)}&query=${encodeURIComponent(item)}`);
                    if (res.ok) {
                        const json = await res.json();
                        if (json && json.success && Array.isArray(json.data) && json.data.length === 0) {
                            setErrorMsg(`The shop you named for ${key} ("${item}") is not registered. Please select a registered shop from the suggestions.`);
                            setShowValidationModal(true);
                            setShowResults(false);
                            return;
                        }
                    }
                }
            }
        } catch (checkErr) {
            console.warn('Failed to validate named shops:', checkErr);
            // allow search to proceed if validation service is temporarily unreachable
        }

        const matches = computeMatchingServices();
        setMatchedServices(matches);

        // If there are matches, automatically show only suggested vendors in Available Services
        const matchedCount = Array.isArray(matches) ? matches.filter(m => m.matches).length : 0;
        if (matchedCount > 0) {
            setShowOnlyMatched(true);
            setErrorMsg(null);
            setShowValidationModal(false);
        } else {
            setShowOnlyMatched(false);
            setErrorMsg("No matching vendors found. Try adjusting budgets or criteria.");
            setShowValidationModal(true);
        }

        setShowResults(true);
    }; 

    // Matching is performed only when the user clicks the Find button (one-click).
    // When core criteria change, clear previous results so output only appears after the user submits.
    useEffect(() => {
        setMatchedServices(null);
        setShowResults(false);
        setShowOnlyMatched(false);
        // Hide validation modal while editing
        setShowValidationModal(false);
        setErrorMsg(null);
    }, [eventType, numGuests, totalBudget]);

    // Handle viewing shop details
    const handleViewShopDetails = (service) => {
        setSelectedService(service);
        setShowServiceModal(true);
    };

    // Shop Details Modal Component - Enhanced for better shop details view
    const ServiceDetailsModal = ({ service, onClose }) => {
        if (!service) return null;

        // Reviews - fetch public reviews for this shopOwner when modal is opened
        const [shopReviews, setShopReviews] = useState([]);
        const [reviewsLoading, setReviewsLoading] = useState(false);
        const [reviewsError, setReviewsError] = useState('');
        const [reviewSummary, setReviewSummary] = useState({ count: 0, averageRating: 0 });

        // Write-review form state
        const [showWriteForm, setShowWriteForm] = useState(false);
        const [writeForm, setWriteForm] = useState({ rating: 5, comment: '', wouldRecommend: true, customerName: '', customerEmail: '' });
        const [currentUserReview, setCurrentUserReview] = useState(null);
        const [writeLoading, setWriteLoading] = useState(false);
        const [writeError, setWriteError] = useState('');
        const [writeSuccess, setWriteSuccess] = useState('');

        // Fresh service fetch: ensure modal shows latest rating/price after vendor updates or reviews
        const [freshService, setFreshService] = useState(null);

        useEffect(() => {
            let active = true;
            const id = service && (service._id || service.id);
            if (!id) { setFreshService(null); return; }
            const fetchService = async () => {
                try {
                    const res = await fetch(`${API_BASE_URL}/services/${id}`);
                    const json = await res.json();
                    if (!active) return;
                    if (json.success && json.data) setFreshService(json.data);
                } catch (e) {
                    console.error('Error fetching service details:', e);
                }
            };
            fetchService();
            return () => { active = false; };
        }, [service && (service._id || service.id), writeSuccess]);

        const displayService = freshService || service;
        const owner = displayService.shopOwner || (displayService.shopOwner && displayService.shopOwner.fullName ? displayService.shopOwner : null);
        const img = (displayService.images && displayService.images[0]) || displayService.img || displayService.image || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80&blur=10';

        const formatDate = (d) => {
            if (!d) return 'Any';
            const dt = new Date(d);
            if (isNaN(dt.getTime())) return d;
            return dt.toLocaleDateString();
        };

        // Other services by this vendor (if services list is available)
        const ownerId = owner && (owner._id || owner.id || owner);
        const otherServices = Array.isArray(services) ? services.filter(svc => {
            const sid = svc.shopOwner && (svc.shopOwner._id || svc.shopOwner || svc.shopOwner.id);
            return sid && ownerId && String(sid) === String(ownerId) && String(svc._id || svc.id) !== String(displayService._id || displayService.id);
        }) : [];

        // (Review state moved higher to ensure fresh-service fetch can safely depend on writeSuccess)

        useEffect(() => {
            let active = true;
            const fetchReviews = async () => {
                if (!ownerId) {
                    setShopReviews([]);
                    setReviewsLoading(false);
                    return;
                }
                setReviewsLoading(true);
                setReviewsError('');
                try {
                    const res = await fetch(`${API_BASE_URL}/vendor/public/reviews?shopOwner=${ownerId}`);
                    const json = await res.json();
                    if (!active) return;
                    if (json.success) {
                        setShopReviews(json.data || []);
                        setReviewSummary(json.summary || { count: 0, averageRating: 0 });

                        // If logged-in, fetch user's own reviews and detect if they've reviewed this service
                        try {
                            const token = localStorage.getItem('userToken');
                            if (token) {
                                const meRes = await fetch(`${API_BASE_URL}/reviews/my`, { headers: { Authorization: `Bearer ${token}` } });
                                const meJson = await meRes.json();
                                if (meJson.success && Array.isArray(meJson.data)) {
                                    const mine = meJson.data.find(r => String(r.serviceId && (r.serviceId._id || r.serviceId)) === String(displayService._id || displayService.id));
                                    setCurrentUserReview(mine || null);
                                } else {
                                    setCurrentUserReview(null);
                                }
                            } else {
                                setCurrentUserReview(null);
                            }
                        } catch (e) {
                            setCurrentUserReview(null);
                        }
                    } else {
                        setShopReviews([]);
                        setReviewSummary({ count: 0, averageRating: 0 });
                        setReviewsError(json.message || 'Failed to load reviews');
                    }
                } catch (err) {
                    console.error('Error fetching shop reviews:', err);
                    if (!active) return;
                    setReviewsError('Failed to load reviews');
                    setShopReviews([]);
                } finally {
                    if (active) setReviewsLoading(false);
                }
            };
            fetchReviews();
            return () => { active = false; };
        }, [ownerId, displayService && (displayService._id || displayService.id), writeSuccess]);

        const submitReview = async () => {
            setWriteError('');
            setWriteSuccess('');
            if (!writeForm.comment || writeForm.comment.trim().length < 5) return setWriteError('Please provide a reasonable comment (5+ chars).');
            if (!writeForm.rating || writeForm.rating < 1 || writeForm.rating > 5) return setWriteError('Please select a rating between 1 and 5.');

            try {
                setWriteLoading(true);
                const token = localStorage.getItem('userToken');
                const payload = {
                    serviceId: displayService._id || displayService.id,
                    shopOwner: ownerId,
                    rating: Number(writeForm.rating),
                    comment: writeForm.comment,
                    wouldRecommend: !!writeForm.wouldRecommend
                };
                // include name/email for unauthenticated users
                if (!token) {
                    payload.customerName = writeForm.customerName || 'Guest';
                    payload.customerEmail = writeForm.customerEmail || '';
                }

                const res = await fetch(`${API_BASE_URL}/reviews`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                    body: JSON.stringify(payload)
                });
                const json = await res.json();
                if (!json.success) return setWriteError(json.message || 'Failed to submit review');

                setWriteSuccess('Review submitted');
                setShowWriteForm(false);
                setWriteForm({ rating: 5, comment: '', wouldRecommend: true, customerName: '', customerEmail: '' });
                // trigger refresh by toggling writeSuccess
                setTimeout(() => setWriteSuccess(''), 3000);
                setWriteSuccess(Date.now().toString());
            } catch (err) {
                console.error('Error submitting review:', err);
                setWriteError('Network error. Please try again.');
            } finally {
                setWriteLoading(false);
            }
        };

        const deleteMyReview = async (id) => {
            if (!confirm('Delete your review?')) return;
            try {
                const token = localStorage.getItem('userToken');
                if (!token) return alert('Please login to delete your review');
                const res = await fetch(`${API_BASE_URL}/reviews/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                const json = await res.json();
                if (!json.success) return alert(json.message || 'Failed to delete review');
                // refresh
                setWriteSuccess(Date.now().toString());
            } catch (err) {
                console.error('Error deleting review:', err);
                alert('Failed to delete review');
            }
        };

        const startEditMyReview = (r) => {
            setShowWriteForm(true);
            setCurrentUserReview(r);
            setWriteForm({ rating: r.rating || 5, comment: r.comment || '', wouldRecommend: r.wouldRecommend !== undefined ? r.wouldRecommend : true });
        };

        const saveEditMyReview = async () => {
            if (!currentUserReview) return;
            if (!writeForm.comment || writeForm.comment.trim().length < 5) return setWriteError('Please provide a reasonable comment (5+ chars).');
            try {
                const token = localStorage.getItem('userToken');
                if (!token) return setWriteError('You must be logged in to edit your review');
                const res = await fetch(`${API_BASE_URL}/reviews/${currentUserReview._id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ rating: Number(writeForm.rating), comment: writeForm.comment, wouldRecommend: !!writeForm.wouldRecommend })
                });
                const json = await res.json();
                if (!json.success) return setWriteError(json.message || 'Failed to update review');
                setWriteSuccess('Review updated');
                setShowWriteForm(false);
                setCurrentUserReview(null);
                setWriteForm({ rating: 5, comment: '', wouldRecommend: true, customerName: '', customerEmail: '' });
                setTimeout(() => setWriteSuccess(''), 3000);
                setWriteSuccess(Date.now().toString());
            } catch (err) {
                console.error('Error updating review:', err);
                setWriteError('Network error. Please try again.');
            }
        };

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto overflow-x-hidden modal-overlay animate">
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

                <div className="relative z-10 mx-auto w-full max-w-[95vw] md:max-w-6xl lg:max-w-[92vw] xl:max-w-[96vw] 2xl:max-w-[1400px] bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl shadow-2xl border border-gray-700 max-h-[98vh] overflow-auto modal-content animate">
                    <div>
                        {/* Left / Main (Image + Details) */}
                        <div className="md:col-span-2">
                            <div className="relative h-72 md:h-[56vh] lg:h-[60vh]">
                                <img src={img} alt={displayService.name || displayService.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                                <div className="absolute left-6 bottom-6 text-left max-w-[70%]">
                                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight">{displayService.name || displayService.title}</h2>
                                    <p className="text-sm text-gray-300 mt-1">{(displayService.category || '').charAt(0).toUpperCase() + (displayService.category || '').slice(1)} • {displayService.location || ''}</p>
                                    <div className="mt-4 flex items-center gap-3">
                                        <div className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm font-semibold">{displayService.price ? formatCurrency(displayService.price) : 'Contact for price'}</div>
                                        <div className="px-3 py-1 bg-amber-400/10 text-amber-300 rounded-full text-sm font-semibold flex items-center gap-2"><StarIcon className="w-4 h-4 text-amber-400 fill-amber-400" /> <span>{displayService.rating || 0}</span></div>
                                    </div>
                                </div>
                                <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white w-10 h-10 rounded-full flex items-center justify-center transition">×</button>
                            </div>

                            <div className="p-6 md:p-8">
                                <div className="flex items-center justify-between gap-3 mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="inline-flex items-center gap-2 px-2 py-1 bg-white/5 rounded-full">
                                            <StarIcon className="w-4 h-4 text-amber-400 fill-amber-400" />
                                            <span className="text-sm text-white font-semibold">{displayService.rating || 0} ★</span>
                                        </div>
                                        <div className="text-sm text-gray-300">{displayService.price ? formatCurrency(displayService.price) : 'Contact for price'}</div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {service.isFeatured && <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold">Featured</span>}
                                        {service.isAvailable === false ? <span className="px-2 py-1 bg-rose-500/20 text-rose-300 rounded-full text-xs">Not available</span> : <span className="px-2 py-1 bg-indigo-500/10 text-indigo-300 rounded-full text-xs">Available</span>}
                                    </div>
                                </div>

                                {displayService.description && (
                                    <div className="prose prose-invert max-w-none text-gray-300 mb-6">
                                        <p>{displayService.description}</p>
                                    </div>
                                )}

                                {Array.isArray(displayService.images) && displayService.images.length > 0 && (
                                    <div className="mb-4">
                                        <h3 className="text-sm font-semibold text-white mb-2">Gallery</h3>
                                        <div className="grid grid-cols-3 lg:grid-cols-4 gap-2">
                                            {displayService.images.slice(0,6).map((src, idx) => (
                                                <img key={idx} src={src} alt={`${displayService.name || 'img'}-${idx}`} className="w-full h-16 object-cover rounded-md border border-gray-700" />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {Array.isArray(displayService.features) && displayService.features.length > 0 && (
                                    <div className="mb-6">
                                        <h3 className="text-sm font-semibold text-white mb-2">Features</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {displayService.features.map((feature, idx) => (
                                                <span key={idx} className="px-3 py-1 bg-indigo-500/10 text-indigo-300 rounded-full text-sm">{feature}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {otherServices.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-3">Other services by this vendor</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {otherServices.map((os) => (
                                                <div key={os._id || os.id} className="bg-gray-800/40 p-3 rounded-lg border border-gray-700 flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm text-gray-400">{(os.category || '').charAt(0).toUpperCase() + (os.category || '').slice(1)}</p>
                                                        <h4 className="text-sm text-white font-semibold mt-1">{os.name || os.title}</h4>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button onClick={() => { setSelectedService(os); setShowServiceModal(true); }} className="px-3 py-1 bg-indigo-600 rounded-md text-white text-sm">View</button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Vendor-filled service details (capacity, duration, event types, availability, included, points, linked offers) */}
                                <div className="mb-4">
                                    <h3 className="text-sm font-semibold text-white mb-2">Service Details</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-300">
                                        <div><span className="text-gray-400">Capacity</span><div className="text-white">{displayService.maxGuests ?? displayService.capacity ?? '—'}</div></div>
                                        <div><span className="text-gray-400">Duration</span><div className="text-white">{displayService.duration || '—'}</div></div>
                                        <div><span className="text-gray-400">Event Types</span><div className="text-white">{(displayService.eventTypes || []).length > 0 ? (displayService.eventTypes || []).join(', ') : '—'}</div></div>
                                        <div><span className="text-gray-400">Availability</span><div className="text-white">{(displayService.availabilityStart || displayService.availabilityEnd) ? ( (displayService.availabilityStart ? new Date(displayService.availabilityStart).toLocaleDateString() : 'Any') + ' — ' + (displayService.availabilityEnd ? new Date(displayService.availabilityEnd).toLocaleDateString() : 'Any') ) : 'Any'}</div></div>
                                        <div className="sm:col-span-2"><span className="text-gray-400">Included</span><div className="text-white">{Array.isArray(displayService.included) ? displayService.included.join(', ') : (displayService.included || '—')}</div></div>
                                        {Array.isArray(displayService.points) && displayService.points.length > 0 && (
                                            <div className="sm:col-span-2">
                                                <span className="text-gray-400">Service Points</span>
                                                <ul className="list-disc list-inside mt-2 text-gray-300">
                                                    {displayService.points.map((p, idx) => <li key={idx}>{p}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                        {Array.isArray(displayService.linkedOffers) && displayService.linkedOffers.length > 0 && (
                                            <div className="sm:col-span-2"><span className="text-gray-400">Linked Offers</span><div className="text-white">{displayService.linkedOffers.map(lo => (typeof lo === 'string' ? lo : (lo.name || lo.title || lo._id))).join(', ')}</div></div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="sticky bottom-0 z-20 w-full px-4 md:px-8 py-4 bg-gradient-to-t from-gray-900/90 to-transparent rounded-b-3xl">
                                <div className="flex justify-end gap-3">
                                    <button className="px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg">Book Now</button>
                                    <button className="px-5 py-3 bg-gray-800 border border-gray-700 text-white rounded-xl">Contact Vendor</button>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-gray-800/50 p-6 rounded-xl">
                                    <h3 className="text-lg font-bold text-white mb-4">Contact Information</h3>
                                    {owner && (
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm text-gray-400">Shop Owner</p>
                                                <p className="text-white font-medium">{owner.fullName || owner.businessName || owner.name}</p>
                                            </div>
                                            {owner.email && (
                                                <div>
                                                    <p className="text-sm text-gray-400">Email</p>
                                                    <p className="text-white font-medium">{owner.email}</p>
                                                </div>
                                            )}
                                            {owner.phone && (
                                                <div>
                                                    <p className="text-sm text-gray-400">Phone</p>
                                                    <p className="text-white font-medium">{owner.phone}</p>
                                                </div>
                                            )}
                                            {owner.address && (
                                                <div>
                                                    <p className="text-sm text-gray-400">Address</p>
                                                    <p className="text-white font-medium">{owner.address}</p>
                                                </div>
                                            )}
                                            {owner.website && (
                                                <div>
                                                    <p className="text-sm text-gray-400">Website</p>
                                                    <p className="text-white font-medium"><a href={owner.website} className="text-indigo-400 underline" target="_blank" rel="noreferrer">{owner.website}</a></p>
                                                </div>
                                            )}
                                            {owner.openingHours && (
                                                <div>
                                                    <p className="text-sm text-gray-400">Opening Hours</p>
                                                    <p className="text-white font-medium">{owner.openingHours}</p>
                                                </div>
                                            )}


                                            <div className="bg-gray-800/50 p-6 rounded-xl">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h3 className="text-lg font-bold text-white">Reviews <span className="text-sm text-gray-400">({reviewSummary.count})</span></h3>
                                                    <div className="inline-flex items-center gap-3">
                                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full">
                                                            <StarIcon className="w-4 h-4 text-amber-400" />
                                                            <span className="text-sm font-semibold text-white">{reviewSummary.averageRating}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {reviewsLoading ? (
                                                    <div className="text-gray-400">Loading reviews...</div>
                                                ) : reviewsError ? (
                                                    <div className="text-rose-400">{reviewsError}</div>
                                                ) : (
                                                    <div className="space-y-4">
                                                        {/* Current user's review (editable) */}
                                                        {currentUserReview && (
                                                            <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-4 rounded-lg border border-gray-700">
                                                                <div className="flex items-start justify-between">
                                                                    <div className="flex items-start gap-3">
                                                                        <div className="w-10 h-10 rounded-full bg-indigo-700 flex items-center justify-center text-white font-semibold">{(currentUserReview.customerName||'U').charAt(0)}</div>
                                                                        <div>
                                                                            <p className="text-white font-medium">{currentUserReview.customerName} <span className="text-sm text-gray-400">· {currentUserReview.reviewerRole}</span></p>
                                                                            <div className="flex items-center mt-1">
                                                                                {Array.from({ length: 5 }).map((_, i) => (
                                                                                    <StarIcon key={i} className={`w-4 h-4 ${i < currentUserReview.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />
                                                                                ))}
                                                                                <span className="text-gray-400 text-sm ml-2">{currentUserReview.createdAt ? new Date(currentUserReview.createdAt).toLocaleDateString() : ''}</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex gap-2">
                                                                        <button onClick={() => startEditMyReview(currentUserReview)} className="px-3 py-1 bg-gray-700 text-white rounded-md text-sm">Edit</button>
                                                                        <button onClick={() => deleteMyReview(currentUserReview._id)} className="px-3 py-1 bg-red-700 text-white rounded-md text-sm">Delete</button>
                                                                    </div>
                                                                </div>
                                                                <p className="text-gray-300 mt-3">{currentUserReview.comment}</p>
                                                                {currentUserReview.response && (
                                                                    <div className="mt-3 p-3 bg-gray-800 rounded-md border border-gray-700">
                                                                        <p className="text-sm text-gray-400">Owner response</p>
                                                                        <p className="text-gray-300 mt-1">{currentUserReview.response}</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Other reviews list */}
                                                        <div className="space-y-3 max-h-44 overflow-y-auto text-sm">
                                                            {shopReviews.filter(rv => !currentUserReview || rv._id !== currentUserReview._id).map((rv) => (
                                                                <div key={rv._id} className="p-3 bg-gray-900/40 rounded-lg border border-gray-700">
                                                                    <div className="flex items-start gap-3">
                                                                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-white font-semibold">{(rv.customerName||'U').charAt(0)}</div>
                                                                        <div className="flex-1">
                                                                            <div className="flex items-center justify-between">
                                                                                <div>
                                                                                    <p className="text-white font-medium">{rv.customerName} <span className="text-xs text-gray-400">· {rv.reviewerRole}</span></p>
                                                                                    <div className="flex items-center mt-1">
                                                                                        {Array.from({ length: 5 }).map((_, i) => (
                                                                                            <StarIcon key={i} className={`w-4 h-4 ${i < rv.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />
                                                                                        ))}
                                                                                        <span className="text-gray-400 text-xs ml-2">{rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : ''}</span>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <p className="text-gray-300 mt-2">{rv.comment}</p>
                                                                            {rv.response && (
                                                                                <div className="mt-2 p-2 bg-gray-800 rounded-md border border-gray-700">
                                                                                    <p className="text-xs text-gray-400">Owner response</p>
                                                                                    <p className="text-gray-300 mt-1 text-sm">{rv.response}</p>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Write review UI */}
                                <div className="bg-gray-800/50 p-6 rounded-xl">
                                    <h3 className="text-lg font-bold text-white mb-4">Write a Review</h3>
                                    {writeSuccess && typeof writeSuccess === 'string' && writeSuccess.length > 0 && <div className="text-emerald-400 mb-3">Submission successful</div>}
                                    {writeError && <div className="text-rose-400 mb-3">{writeError}</div>}

                                    {currentUserReview && !showWriteForm ? (
                                        <div className="text-gray-300 mb-3">You have already reviewed this service. You can edit or delete it from the Reviews section above.</div>
                                    ) : (
                                        <>
                                            <div className="flex items-center gap-3 mb-3">
                                                <label className="text-sm text-gray-300">Rating</label>
                                                <select value={writeForm.rating} onChange={(e) => setWriteForm(prev => ({ ...prev, rating: Number(e.target.value) }))} className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white">
                                                    {[5,4,3,2,1].map(v => <option key={v} value={v}>{v}</option>)}
                                                </select>
                                            </div>

                                            <textarea placeholder="Write about your experience" value={writeForm.comment} onChange={(e) => setWriteForm(prev => ({ ...prev, comment: e.target.value }))} className="w-full p-3 bg-gray-900 border border-gray-700 rounded-xl text-white mb-3" rows={4} />

                                            {/* If no token, ask for name/email */}
                                            {!localStorage.getItem('userToken') && (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                                    <input placeholder="Your name" value={writeForm.customerName} onChange={(e) => setWriteForm(prev => ({ ...prev, customerName: e.target.value }))} className="w-full p-3 bg-gray-900 border border-gray-700 rounded-xl text-white" />
                                                    <input placeholder="Your email (optional)" value={writeForm.customerEmail} onChange={(e) => setWriteForm(prev => ({ ...prev, customerEmail: e.target.value }))} className="w-full p-3 bg-gray-900 border border-gray-700 rounded-xl text-white" />
                                                </div>
                                            )}

                                            <div className="flex gap-3 justify-end">
                                                {currentUserReview && !showWriteForm ? (
                                                    <button onClick={() => setShowWriteForm(true)} className="px-4 py-2 bg-gray-700 text-white rounded-xl">Edit your review</button>
                                                ) : (
                                                    <>
                                                        <button onClick={() => { setShowWriteForm(false); setWriteForm({ rating: 5, comment: '', wouldRecommend: true, customerName: '', customerEmail: '' }); }} className="px-4 py-2 bg-gray-700 text-white rounded-xl">Reset</button>
                                                        <button onClick={() => currentUserReview ? saveEditMyReview() : submitReview()} disabled={writeLoading} className="px-4 py-2 bg-emerald-600 text-white rounded-xl">{writeLoading ? 'Saving...' : (currentUserReview ? 'Save changes' : 'Submit Review')}</button>
                                                    </>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="flex flex-col gap-3">
                                    <button onClick={() => handleBook(service)} className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200">
                                        Book Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="w-full px-4 md:px-6 py-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                    {isShopOwner ? 'Find Integrated Packages' : 'Plan Event'}
                </h1>
                <p className="text-gray-400">
                    {isShopOwner 
                        ? 'Discover packages and suggestions for your event planning needs'
                        : 'Use the integrated planner to allocate budget and discover package suggestions'}
                </p>
            </div>

            {errorMsg && showValidationModal && (
                <CustomAlert 
                    message={errorMsg} 
                    onClose={() => { setErrorMsg(null); setShowValidationModal(false); }}
                />
            )}
            {bookingMsg && (
                <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg">
                    {bookingMsg}
                </div>
            )}

            {bookingError && (
                <div className="fixed top-6 right-6 z-50 bg-rose-600 text-white px-5 py-3 rounded-xl shadow-lg">
                    {bookingError}
                </div>
            )}

            {showServiceModal && selectedService && (
                <ServiceDetailsModal 
                    service={selectedService} 
                    onClose={() => {
                        setShowServiceModal(false);
                        setSelectedService(null);
                    }}
                    onBook={async (service, { eventDate, guestCount, specialRequests }) => {
                        // Reuse fetchBookings available in this scope
                        try {
                            setBookingError(null);
                            setBookingMsg(null);
                            setBookingLoading(true);

                            if (!guestCount || parseInt(guestCount, 10) <= 0) {
                                setBookingError('Please enter a valid number of guests');
                                setBookingLoading(false);
                                return;
                            }

                            const token = localStorage.getItem('userToken');
                            if (!token) {
                                alert('Please login to book a service.');
                                setBookingLoading(false);
                                return;
                            }

                            const payload = {
                                service: service._id || service.id,
                                eventDate: eventDate || new Date().toISOString().slice(0,10),
                                guestCount: parseInt(guestCount, 10),
                                specialRequests: specialRequests || ''
                            };

                            const res = await fetch(`${API_BASE_URL}/bookings`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                body: JSON.stringify(payload),
                            });

                            const data = await res.json();
                            if (res.ok && data.success) {
                                setBookingMsg('Booking successful!');
                                setShowServiceModal(false);
                                setSelectedService(null);
                                // notify other parts of the app to refresh bookings
                                window.dispatchEvent(new Event('bookingsUpdated'));
                                setTimeout(() => setBookingMsg(null), 3000);
                            } else {
                                setBookingError(data.message || 'Failed to create booking.');
                                setTimeout(() => setBookingError(null), 4000);
                            }
                        } catch (err) {
                            console.error('Booking error:', err);
                            setBookingError('Network error. Please try again.');
                            setTimeout(() => setBookingError(null), 4000);
                        } finally {
                            setBookingLoading(false);
                        }
                    }}
                />
            )} 

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-3">
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl shadow-2xl p-8 mb-8 border border-gray-700">
                        <h2 className="text-2xl font-bold text-white mb-6">
                            {isShopOwner ? 'Find Packages' : 'Plan Your Event'}
                        </h2>

                        <EventForm
                            eventType={eventType}
                            setEventType={setEventType}
                            numGuests={numGuests}
                            setNumGuests={setNumGuests}
                            totalBudget={totalBudget}
                            setTotalBudget={setTotalBudget}
                            eventTypes={eventTypes}
                            clearErrors={() => { setErrorMsg(null); setShowValidationModal(false); }}
                        />

                        {/* Show Budget Breakdown only for Customers */}
                        {!isShopOwner && eventType && (
                            <BudgetBreakdown
                                totalBudget={totalBudget}
                                budgetBreakdown={budgetBreakdown}
                                setBudgetBreakdown={setBudgetBreakdown}
                                totalAllocated={totalAllocated}
                                remaining={remaining}
                                clearErrors={() => { setErrorMsg(null); setShowValidationModal(false); }}
                            />
                        )}

                        {eventType && (
                            <>
                                <button
                                    onClick={handleSubmit}
                                    className="w-full mt-4 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold text-lg tracking-wide rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all duration-300 transform"
                                >
                                    {isShopOwner 
                                        ? 'Find Integrated Packages & Suggestions' 
                                        : 'Find Matching Vendors & Suggestions'}
                                </button>
                            </>
                        )} 
                    </div>

                    {showResults && (
                        <>
                            {/* Suggestions are now integrated into Available Services — no separate suggestions panel. */}

                            <div className="mt-4 p-4 bg-gray-800/50 rounded-2xl border border-gray-700">
                                <p className="text-sm text-gray-300 mb-2">Suggestions are highlighted in the <span className="font-semibold text-white">Available Services</span> below. Click <span className="font-semibold text-white">View</span> to see details or <span className="font-semibold text-white">Contact</span> to reach them directly.</p>
                                <div className="flex items-center gap-4">
                                    <label className="flex items-center gap-2 text-sm text-gray-300">
                                        <input type="checkbox" className="accent-indigo-500" checked={showOnlyMatched} onChange={(e) => setShowOnlyMatched(e.target.checked)} />
                                        Show only suggested vendors
                                    </label>

                                    <button className="text-sm text-indigo-400" onClick={() => { setMatchedServices(null); setShowResults(false); setShowOnlyMatched(false); }}>Clear Search</button>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Available Services (from backend) */}
                <div className="lg:col-span-3">
                    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl p-6 shadow-2xl border border-gray-700 mt-8">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Available Services</h2>
                                <p className="text-gray-400 mt-1">
                                    {isShopOwner 
                                        ? 'Your registered services' 
                                        : 'Services available for booking'}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="text-sm text-gray-300">
                                    {compareSelections.length > 0 && (<span className="mr-3">Compare: <strong className="text-emerald-300">{compareSelections.length}</strong></span>)}
                                    {showResults && Array.isArray(matchedServices) && (
                                        <span className="text-sm text-gray-300">Matched: <span className="font-semibold text-emerald-300">{matchedServices.filter(m => m.matches).length}</span></span>
                                    )}
                                </div>
                                <button onClick={() => setShowCompareModal(true)} disabled={compareSelections.length < 2} className={`px-3 py-2 rounded-lg ${compareSelections.length < 2 ? 'bg-white/5 text-gray-400 cursor-not-allowed' : 'bg-emerald-600 text-white'}`}>Compare</button>
                            </div>
                        </div>

                        {(() => {
                            const list = Array.isArray(services) ? services : [];
                            let displayList = list;

                            if (showResults && Array.isArray(matchedServices)) {
                                if (showOnlyMatched) {
                                    displayList = matchedServices.filter(m => m.matches).map(m => m.service);
                                } else {
                                    // If not filtering, sort matched vendors to the top for a friendlier UX
                                    const matchedIds = new Set(matchedServices.filter(m => m.matches).map(m => String(m.service._id || m.service.id)));
                                    displayList = list.slice().sort((a, b) => {
                                        const aHit = matchedIds.has(String(a._id || a.id)) ? -1 : 1;
                                        const bHit = matchedIds.has(String(b._id || b.id)) ? -1 : 1;
                                        return aHit - bHit;
                                    });
                                }
                            }

                            // If user is shop owner, still restrict to their services
                            const visible = isShopOwner
                                ? displayList.filter(s => {
                                    if (!s.shopOwner) return false;
                                    const ownerId = typeof s.shopOwner === 'string' 
                                        ? s.shopOwner 
                                        : s.shopOwner._id || s.shopOwner;
                                    return String(ownerId) === String(user?._id);
                                })
                                : displayList;

                            if (visible.length === 0) {
                                return (
                                    <div className="col-span-3 text-center text-gray-400 py-12">
                                        {isShopOwner 
                                            ? 'You have not registered any services yet.' 
                                            : (showResults ? 'No services match your search criteria.' : 'No services available.')}
                                    </div>
                                );
                            }

                            return visible.map(s => {
                                const diag = Array.isArray(matchedServices) ? matchedServices.find(m => String(m.service._id || m.service.id) === String(s._id || s.id)) : null;
                                const selected = compareSelections.some(c => String(c._id || c.id) === String(s._id || s.id));
                                return (
                                    <ServiceCard
                                        key={s._id || s.id}
                                        service={{
                                            img: (s.images && s.images[0]) || s.img || s.image,
                                            title: s.name || s.title,
                                            subtitle: `${(s.category || '').charAt(0).toUpperCase() + (s.category || '').slice(1)} • ${s.location || ''}`,
                                            rating: s.rating || 0,
                                            price: s.price ? formatCurrency(s.price) : 'Contact for price'
                                        }}
                                        onView={() => handleViewShopDetails(s)}
                                        onContact={() => handleContactOwner(s)}
                                        matched={diag ? diag.matches : false}
                                        selected={selected}
                                        onToggleCompare={(svc) => {
                                            setCompareSelections(prev => {
                                                const exists = prev.some(x => String(x._id || x.id) === String(svc._id || svc.id));
                                                if (exists) return prev.filter(x => String(x._id || x.id) !== String(svc._id || svc.id));
                                                if (prev.length >= 3) { alert('You can compare up to 3 services'); return prev; }
                                                return [...prev, svc];
                                            });
                                        }}
                                    />
                                );
                            });
                        })()}
                    </div>
                        </div>
                    </div>

                {showCompareModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/60" onClick={() => setShowCompareModal(false)} />
                        <div className="relative z-10 bg-gray-900 rounded-2xl p-6 w-full max-w-6xl overflow-auto border border-gray-700">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold text-white">Compare ({compareSelections.length})</h3>
                                <button onClick={() => setShowCompareModal(false)} className="px-3 py-2 bg-white/5 rounded-lg text-sm">Close</button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {compareSelections.map((it, idx) => (
                                    <div key={idx} className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                                        <h4 className="text-lg font-semibold text-white mb-2">{it.name || it.title}</h4>
                                        <p className="text-sm text-gray-300">Price: {it.price ? formatCurrency(it.price) : 'Contact'}</p>
                                        <p className="text-sm text-gray-300">Rating: {it.rating || it.stars || 'N/A'}</p>
                                        <p className="text-sm text-gray-300">Location: {it.location || 'N/A'}</p>
                                        <p className="text-sm text-gray-300">Capacity: {it.capacity || 'N/A'}</p>
                                        <p className="text-sm text-gray-300">Contact: {it.contact || it.phone || '—'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

        </div>
    );
};

// --- Existing Components ---

// Upcoming Booking Card Component
const UpcomingBookingCard = ({ booking, onViewDetails }) => {
    const getShopShort = (b) => {
        try {
            const val = (b && (b.shop ?? b.vendor ?? b.service)) ?? 'N/A';
            if (typeof val === 'string') {
                return val.split(' ')[0] || val;
            }
            if (val && typeof val === 'object') {
                return val.name || val.title || val.businessName || val.fullName || val.shopName || String(val._id || val.id || 'N/A');
            }
            return String(val);
        } catch (err) {
            return 'N/A';
        }
    };

    const getText = (val) => {
        if (val == null) return 'N/A';
        if (typeof val === 'string') return val;
        if (typeof val === 'number' || typeof val === 'boolean') return String(val);
        if (typeof val === 'object') return val.name || val.title || val.businessName || val.fullName || val.shopName || String(val._id || val.id || 'N/A');
        return String(val);
    };

    return (
        <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-800 text-white p-6 rounded-3xl shadow-2xl transition-all duration-300 hover:shadow-indigo-500/25 relative overflow-hidden group">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-white opacity-[0.02] rounded-full blur-3xl group-hover:opacity-[0.05] transition-opacity duration-500"></div>
            <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-gradient-to-r from-purple-500 to-pink-500 opacity-[0.03] rounded-full blur-3xl group-hover:opacity-[0.08] transition-opacity duration-500"></div>
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <CalendarCheckIcon className="w-7 h-7 text-emerald-300" />
                            <span className="text-sm font-semibold text-emerald-300 uppercase tracking-wider">Upcoming Appointment</span>
                        </div>
                        <h3 className="text-xl font-bold mt-1">{getText(booking.service)}</h3>
                    </div>
                    <div className="px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-xs font-medium border border-white/20">
                        Confirmed
                    </div>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <ClipboardListIcon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-white/70">Service</p>
                            <p className="font-semibold">{getText(booking.service)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <MapPinIcon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-white/70">Location</p>
                            <p className="font-semibold">{booking.location}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-white/20">
                    <div className="text-center">
                        <p className="text-sm text-white/70 mb-1">Date</p>
                        <p className="text-xl font-bold">{booking.date}</p>
                    </div>
                    <div className="h-12 w-px bg-white/20"></div>
                    <div className="text-center">
                        <p className="text-sm text-white/70 mb-1">Time</p>
                        <p className="text-xl font-bold">{booking.time}</p>
                    </div>
                    <div className="h-12 w-px bg-white/20"></div>
                    <div className="text-center">
                        <p className="text-sm text-white/70 mb-1">Shop</p>
                        <p className="text-xl font-bold">{getShopShort(booking)}</p>
                    </div>
                </div>

                <button 
                    onClick={onViewDetails}
                    className="mt-8 w-full py-3.5 bg-white text-indigo-900 font-bold rounded-xl hover:bg-indigo-50 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-indigo-500/20"
                >
                    View Full Details
                </button>
            </div>
        </div>
    );
};

// Quick Links Grid Component - Updated
const QuickLinksGrid = ({ onNavigate }) => {
    const links = [
        { title: "Service Planning", desc: "Plan and budget your entire event.", color: "from-indigo-500 to-purple-600", icon: ServicesIcon, page: "services" },
        { title: "View Bookings", desc: "Check your upcoming and past appointments.", color: "from-emerald-500 to-emerald-600", icon: CalendarCheckIcon, page: "bookings" },
        { title: "Edit Profile", desc: "Update your contact and payment details.", color: "from-blue-500 to-blue-600", icon: UserCircleIcon, page: "profile" },
        { title: "Write Reviews", desc: "Share your experience with services.", color: "from-amber-500 to-amber-600", icon: StarIcon, page: "reviews" },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {links.map((link) => (
                <button 
                    key={link.title} 
                    onClick={() => onNavigate(link.page)}
                    className="group relative bg-gradient-to-br to-gray-900 from-gray-800 p-5 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-left overflow-hidden border border-gray-700"
                >
                    <div className={`absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${link.color}`}></div>
                    <div className="relative z-10">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-3 rounded-xl bg-gradient-to-br ${link.color} shadow-md`}>
                                <link.icon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-white/5 text-white/70">Quick</span>
                        </div>
                        <h4 className="text-lg font-bold text-white mb-2">{link.title}</h4>
                        <p className="text-sm text-gray-400">{link.desc}</p>
                    </div>
                </button>
            ))}
        </div>
    );
};

// Stats Card Component
const StatCard = ({ icon, label, value, change, color, onClick }) => (
    <div 
        className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border border-gray-700"
        onClick={onClick}
    >
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
                <span className="text-2xl">{icon}</span>
            </div>
            {change && (
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${change > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {change > 0 ? '+' : ''}{change}%
                </span>
            )}
        </div>
        <h3 className="text-2xl font-bold text-white mb-1">{value}</h3>
        <p className="text-sm text-gray-400">{label}</p>
    </div>
);

// Service Recommendation Card
const ServiceCard = ({ service, onView, onContact, matched = false, onToggleCompare, selected = false }) => {
    return (
        <div className={`group bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border ${matched ? 'border-emerald-400 ring-1 ring-emerald-300/20' : 'border-gray-700'}`}>
            <div className="h-48 overflow-hidden relative">
                <img 
                    src={service.img} 
                    alt={service.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60"></div>
                <div className="absolute top-4 right-4 px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full text-sm font-medium text-white">
                    {service.rating} ★
                </div>
                {matched && (
                    <div className="absolute top-4 left-4 px-2 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full">Suggested</div>
                )}
            </div>
            <div className="p-5">
                <h3 className="text-lg font-bold text-white mb-1">{service.title}</h3>
                <p className="text-sm text-gray-400 mb-3">{service.subtitle}</p>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-500">Price</p>
                        <p className="text-lg font-bold text-white">{service.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={onView}
                            className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-xl hover:from-indigo-600 hover:to-purple-600 active:scale-95 transition-all duration-200"
                        >
                            View Details
                        </button>
                        <button onClick={() => onToggleCompare && onToggleCompare(service)} className={`px-3 py-2 rounded-lg text-sm ${selected ? 'bg-emerald-600 text-white' : 'bg-white/5 text-white hover:bg-white/10'}`}>{selected ? 'Selected' : 'Compare'}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Service / Shop Details Modal
const ServiceDetailsModal = ({ service, onClose, onBook }) => {
    if (!service) return null;

    const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0,10));
    const [guestCount, setGuestCount] = useState(1);
    const [specialRequests, setSpecialRequests] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

// Compare modal component
const CompareModal = ({ items = [], onClose }) => {
    if (!items || items.length < 2) return null;
    const headers = ['Name','Price','Rating','Location','Capacity','Contact'];
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative z-10 bg-gray-900 rounded-2xl p-6 w-full max-w-6xl overflow-auto border border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">Compare Services ({items.length})</h3>
                    <button onClick={onClose} className="px-3 py-2 bg-white/5 rounded-lg text-sm">Close</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {items.map((it, idx) => (
                        <div key={idx} className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                            <h4 className="text-lg font-semibold text-white mb-2">{it.name || it.title}</h4>
                            <p className="text-sm text-gray-300">Price: {it.price ? formatCurrency(it.price) : 'Contact'}</p>
                            <p className="text-sm text-gray-300">Rating: {it.rating || it.stars || 'N/A'}</p>
                            <p className="text-sm text-gray-300">Location: {it.location || 'N/A'}</p>
                            <p className="text-sm text-gray-300">Capacity: {it.capacity || 'N/A'}</p>
                            <p className="text-sm text-gray-300">Contact: {it.contact || it.phone || '—'}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

    const [freshService, setFreshService] = useState(null);

    useEffect(() => {
        let active = true;
        const id = service && (service._id || service.id);
        if (!id) { setFreshService(null); return; }
        const fetchService = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/services/${id}`);
                const json = await res.json();
                if (!active) return;
                if (json.success && json.data) setFreshService(json.data);
            } catch (e) {
                console.error('Error fetching service details:', e);
            }
        };
        fetchService();
        return () => { active = false; };
    }, [service && (service._id || service.id)]);

    const displayService = freshService || service;
    const owner = displayService.shopOwner || (displayService.shopOwner && displayService.shopOwner.fullName ? displayService.shopOwner : null);
    const img = (displayService.images && displayService.images[0]) || displayService.img || displayService.image || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80&blur=10';

    const handleLocalBook = async () => {
        if (!onBook) {
            alert('Booking handler not available.');
            return;
        }

        if (!guestCount || parseInt(guestCount, 10) <= 0) {
            alert('Please enter a valid number of guests');
            return;
        }

        setIsSubmitting(true);
        try {
            await onBook(displayService, { eventDate, guestCount, specialRequests });
        } catch (err) {
            console.error('Local booking error:', err);
            alert(err.message || 'Booking failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative z-10 w-full max-w-[95vw] md:max-w-3xl lg:max-w-5xl xl:max-w-6xl 2xl:max-w-[1200px] bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl shadow-2xl border border-gray-700 max-h-[96vh] overflow-hidden modal-animate ring-1 ring-white/5">
                <div className="flex flex-col md:flex-row h-full gap-6">
                    <div className="md:w-2/5 relative h-80 md:h-auto md:min-h-[70vh]">
                            <img src={img} alt={displayService.name || displayService.title} className="w-full h-full object-cover rounded-t-2xl md:rounded-l-3xl md:rounded-tr-none" />
                                <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition">×</button>
                    </div>
                    <div className="md:w-3/5 p-8 overflow-y-auto max-h-[90vh] modal-scrollbar">
                        <div className="flex items-start justify-between">
                            <div>
                                <h2 className="text-xl md:text-3xl font-bold text-white leading-tight mb-1">{displayService.name || displayService.title}</h2>
                                <p className="text-xs md:text-sm text-gray-400 mb-2">{(displayService.category || '').charAt(0).toUpperCase() + (displayService.category || '').slice(1)} • {displayService.location || ''}</p>
                                <p className="text-white font-semibold mb-2">{displayService.price ? formatCurrency(displayService.price) : ('price' in displayService ? displayService.price : 'LKR 0')}</p>
                                {displayService.description && <p className="text-sm text-gray-300 mb-3">{displayService.description}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-2">Event Date</label>
                                <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 text-white" />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-300 mb-2">Guests</label>
                                <input type="number" min={1} value={guestCount} onChange={(e) => setGuestCount(e.target.value)} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 text-white" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm text-gray-300 mb-2">Special Requests</label>
                                <input type="text" value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} placeholder="Dietary needs, setup notes" className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 text-white" />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button onClick={handleLocalBook} disabled={isSubmitting} className="flex-1 px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-semibold text-white">{isSubmitting ? 'Booking...' : 'Book Now'}</button>
                            <button className="px-5 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white" onClick={onClose}>Close</button>
                        </div>

                        <hr className="my-6 border-t border-gray-700" />

                        <div className="mt-4 text-sm text-gray-400">
                            <div className="inline-flex items-center gap-2">
                                <StarIcon className="w-4 h-4 text-amber-400 fill-amber-400" />
                                <span>{displayService.rating || 0} ★</span>
                            </div>
                            {owner && (
                                <div className="mt-2 text-xs text-gray-300">
                                    <div className="font-medium text-white">{owner.fullName || owner.businessName || owner.name}</div>
                                    {owner.email && <div>{owner.email}</div>}
                                    {owner.phone && <div>{owner.phone}</div>}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Booking Details Modal (responsive - sizes to window)
const BookingDetailsModalGlobal = ({ booking, onClose }) => {
    if (!booking) return null;

    const getServiceName = (b) => {
        const svc = b.service || (b.items && b.items[0] && b.items[0].service) || b.package || b.serviceName || b.title;
        if (!svc) return String(b.service || b.title || 'Service');
        if (typeof svc === 'string') return svc;
        return svc.name || svc.title || svc.serviceName || String(svc._id || svc.id || 'Service');
    };

    const getVendorName = (b) => {
        const svc = b.service;
        if (svc && typeof svc === 'object') {
            if (svc.shopName) return svc.shopName;
            if (svc.shop) return svc.shop.name || svc.shop;
            if (svc.shopOwner) return svc.shopOwner.fullName || svc.shopOwner.name || svc.shopOwner;
        }
        if (b.shop) return b.shop.name || b.shop;
        if (b.vendor) return b.vendor;
        return '';
    };

    const formatDate = (d) => {
        if (!d) return '-';
        const dt = new Date(d);
        if (isNaN(dt.getTime())) return String(d);
        return dt.toLocaleDateString();
    };

    const getTime = (b) => {
        const d = b.eventDate || b.date || b.createdAt;
        if (!d) return b.eventTime || b.time || '-';
        const dt = new Date(d);
        if (isNaN(dt.getTime())) return b.eventTime || b.time || '-';
        return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const serviceName = getServiceName(booking);
    const vendorName = getVendorName(booking);
    const date = formatDate(booking.eventDate || booking.date || booking.createdAt);
    const time = getTime(booking);

    const img = (booking.service && (booking.service.image || (booking.service.images && booking.service.images[0]))) || (booking.shop && (Array.isArray(booking.shop.shopPhotos) ? booking.shop.shopPhotos[0] : booking.shop.image)) || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80&sat=-20&auto=compress&cs=tinysrgb';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay overflow-y-auto overflow-x-hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative z-10 w-full max-w-[95vw] md:max-w-3xl lg:max-w-5xl xl:max-w-6xl 2xl:max-w-[1200px] bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-4 sm:p-6 md:p-8 overflow-hidden border border-gray-700 shadow-2xl modal-animate ring-1 ring-white/5">
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="lg:w-2/5 w-full relative h-64 lg:h-auto lg:min-h-[60vh] rounded-lg overflow-hidden">
                        <img src={img} alt={serviceName} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = img; }} />
                        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-semibold">{displayService.price ? formatCurrency(displayService.price) : 'LKR 0'}</div>
                        <div className="absolute top-4 right-4 bg-amber-400/10 text-amber-300 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
                            <StarIcon className="w-4 h-4 text-amber-400 fill-amber-400" />
                            <span>{displayService.rating || 0}</span>
                        </div>
                        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-16 bg-black/40 hover:bg-black/60 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition">×</button>
                    </div>
                    <div className="lg:w-3/5 w-full p-4 sm:p-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-xl md:text-2xl font-bold text-white">{serviceName}</h3>
                                {vendorName && <p className="text-sm text-gray-400">{vendorName}</p>}
                            </div>
                            <button onClick={onClose} className="text-white text-2xl leading-none">×</button>
                        </div>

                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-300">
                            <div>
                                <p className="text-xs text-gray-500">Date</p>
                                <p className="font-medium text-white">{date}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Time</p>
                                <p className="font-medium text-white">{time}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Guests</p>
                                <p className="font-medium text-white">{booking.guestCount || '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Amount</p>
                                <p className="font-medium text-white">{formatCurrency(booking.totalAmount || booking.subtotal || booking.amount || 0)}</p>
                            </div>
                        </div>

                        <div className="mt-4 text-sm text-gray-300">
                            <p className="text-xs text-gray-500">Special Requests</p>
                            <p className="mt-2">{booking.specialRequests || '—'}</p>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button onClick={onClose} className="px-4 py-2 rounded-xl bg-gray-800 border border-gray-700 text-white">Close</button>
                            <button className="px-4 py-2 rounded-xl bg-indigo-600 text-white">View Invoice</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
// Home View Component - Updated references
const HomeView = ({ upcomingBooking, onNavigate, user, services = [] }) => {

    const recommendations = services.slice(0,4).map((s, i) => ({
        id: s._id || i,
        title: s.name,
        subtitle: `${(s.category || '').charAt(0).toUpperCase() + (s.category || '').slice(1)} • ${s.location || ''}`,
        rating: s.rating || 0,
        price: s.price ? formatCurrency(s.price) : 'LKR 0',
        img: (s.images && s.images[0]) || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80&blur=10'
    }));

    return (
        <div className="w-full px-4 md:px-6 py-6 space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <p className="text-sm text-gray-400 mb-1">Welcome back,</p>
                    <h1 className="text-3xl md:text-4xl font-bold text-white">{user?.fullName || 'Customer'}</h1>
                    <p className="text-gray-400 mt-2 max-w-2xl">Plan your next event seamlessly with personalized recommendations and smart tools.</p>
                </div>

            </div>



            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Recommendations Section - Updated to point to services */}
                    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl p-6 shadow-2xl border border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Recommended Services</h2>
                                <p className="text-gray-400 mt-1">Personalized picks based on your preferences</p>
                            </div>
                            <button 
                                onClick={() => onNavigate('services')}
                                className="px-4 py-2 bg-gradient-to-r from-gray-700 to-gray-800 text-white font-medium rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-200 border border-gray-600"
                            >
                                Plan New Event
                            </button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {recommendations.map((service) => (
                                <ServiceCard 
                                    key={service.id} 
                                    service={service} 
                                    onView={() => onNavigate('services')}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl p-6 shadow-2xl border border-gray-700">
                        <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
                        <QuickLinksGrid onNavigate={onNavigate} />
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Upcoming Booking */}
                    <UpcomingBookingCard booking={upcomingBooking} onViewDetails={() => (typeof onViewBooking === 'function' ? onViewBooking(upcomingBooking) : onNavigate('bookings'))} />

                    {/* Wallet Balance */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl p-6 shadow-2xl border border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl">
                                    <WalletIcon className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">Wallet Balance</h3>
                                    <p className="text-sm text-gray-400">Available for bookings</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="mb-6">
                            <p className="text-4xl font-bold text-white mb-2">RS. 8,450</p>
                            <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full rounded-full" style={{ width: '65%' }}></div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">65% of monthly budget used</p>
                        </div>

                        <div className="flex gap-3">
                            <button className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium rounded-xl hover:from-emerald-600 hover:to-emerald-700 active:scale-95 transition-all duration-200">
                                Add Funds
                            </button>
                            <button className="flex-1 py-3 bg-gradient-to-r from-gray-700 to-gray-800 text-white font-medium rounded-xl hover:from-gray-600 hover:to-gray-700 active:scale-95 transition-all duration-200 border border-gray-600">
                                History
                            </button>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl p-6 shadow-2xl border border-gray-700">
                        <h3 className="text-xl font-bold text-white mb-6">Recent Activity</h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4 group hover:bg-gray-800/50 p-3 rounded-xl transition-colors duration-200">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                                    <CalendarCheckIcon className="w-5 h-5 text-indigo-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-white">Your booking for 'Beach Wedding' is confirmed!</p>
                                    <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 group hover:bg-gray-800/50 p-3 rounded-xl transition-colors duration-200">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                                    <ServicesIcon className="w-5 h-5 text-amber-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-white">New service plan created for corporate event</p>
                                    <p className="text-xs text-gray-500 mt-1">1 day ago</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 group hover:bg-gray-800/50 p-3 rounded-xl transition-colors duration-200">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center">
                                    <StarIcon className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-white">Your review for 'Studio One Media' was published</p>
                                    <p className="text-xs text-gray-500 mt-1">3 days ago</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Bookings View Component
const BookingsView = ({ bookings = [] }) => {
    // Normalize and categorize bookings coming from the API
    const normalized = (bookings || []).map(b => ({
        ...b,
        status: (b.status || '').toLowerCase(),
    }));

    const upcomingList = normalized.filter(b => !b.status || ['pending', 'confirmed'].includes(b.status));
    const pastList = normalized.filter(b => b.status === 'completed');
    const cancelledList = normalized.filter(b => b.status === 'cancelled');

    // totalSpent is computed from confirmed bookings only and excludes locally removed bookings (optimistic removal)

    const getServiceName = (b) => {
        const svc = b.service || (b.items && b.items[0] && b.items[0].service) || b.package;
        if (!svc) return b.serviceName || b.title || 'Service';
        if (typeof svc === 'string') return svc;
        return svc.name || svc.title || svc.serviceName || String(svc._id || svc.id || 'Service');
    };

    const getVendorName = (b) => {
        // Try common shapes returned by server
        const svc = b.service;
        if (svc && typeof svc === 'object') {
            if (svc.shopName) return svc.shopName;
            if (svc.shop) return svc.shop.name || svc.shop;
            if (svc.shopOwner) return svc.shopOwner.fullName || svc.shopOwner.name || svc.shopOwner;
        }
        if (b.shop) return b.shop.name || b.shop;
        if (b.vendor) return b.vendor;
        return '';
    };

    const formatDate = (d) => {
        if (!d) return '-';
        const dt = new Date(d);
        if (isNaN(dt.getTime())) return String(d);
        return dt.toLocaleDateString();
    };

    const [selectedBooking, setSelectedBooking] = useState(null);

    // Track deletion state and locally removed booking ids for immediate UI feedback
    const [deletingId, setDeletingId] = useState(null);
    const [removedIds, setRemovedIds] = useState([]);

    // Total spent should only include active/confirmed bookings and respect optimistic removals
    const totalSpent = normalized
        .filter(b => ((b.status || '').toLowerCase()) === 'confirmed' && !removedIds.includes(String(b._id || b.id)))
        .reduce((sum, b) => sum + Number(b.totalAmount || b.subtotal || b.amount || 0), 0);

    // Total for upcoming bookings (pending or confirmed), excluding locally removed bookings
    const upcomingTotal = normalized
        .filter(b => ['pending', 'confirmed'].includes(((b.status || '').toLowerCase())) && !removedIds.includes(String(b._id || b.id)))
        .reduce((sum, b) => sum + Number(b.totalAmount || b.subtotal || b.amount || 0), 0);

    const cancelBooking = async (bookingId) => {
        if (!bookingId) return;
        if (!window.confirm('Are you sure you want to cancel this booking?')) return;
        const token = localStorage.getItem('userToken');
        if (!token) { alert('Please login to cancel a booking.'); return; }

        try {
            setDeletingId(bookingId);
            const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok && data.success) {
                // Remove from local view immediately
                setRemovedIds(prev => Array.from(new Set([...(prev || []).map(String), String(bookingId)])));
                setBookingMsg('Booking canceled');
                setTimeout(() => setBookingMsg(null), 3000);
                // Trigger a global refresh for bookings list as well
                window.dispatchEvent(new Event('bookingsUpdated'));
            } else {
                alert(data.message || 'Failed to cancel booking');
            }
        } catch (err) {
            console.error('Cancel booking error:', err);
            alert('Network error while cancelling booking');
        } finally {
            setDeletingId(null);
        }
    }; 

    const BookingDetailsModal = ({ booking, onClose }) => {
        if (!booking) return null;
        const id = booking._id || booking.id || '';
        return (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 modal-overlay animate">
                <div className="bg-gray-900 rounded-2xl p-6 max-w-2xl w-full border border-gray-700 shadow-2xl modal-content animate">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <h3 className="text-xl font-bold text-white">{getServiceName(booking)}</h3>
                            <p className="text-sm text-gray-400">{getVendorName(booking)}</p>
                        </div>
                        <button onClick={onClose} className="text-gray-300 hover:text-white">Close</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
                        <div>
                            <p className="text-xs text-gray-500">Date</p>
                            <p className="font-medium text-white">{formatDate(booking.eventDate || booking.date || booking.createdAt)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Guests</p>
                            <p className="font-medium text-white">{booking.guestCount || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Status</p>
                            <p className="font-medium text-white">{((booking.status || '').toLowerCase() === 'completed') ? 'Finished' : ((booking.status || '').charAt(0).toUpperCase() + (booking.status || '').slice(1))}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Amount</p>
                            <p className="font-medium text-white">{formatCurrency(booking.totalAmount || booking.subtotal || booking.amount || 0)}</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-300">
                        <p className="text-xs text-gray-500">Special Requests</p>
                        <p className="mt-1">{booking.specialRequests || '—'}</p>
                    </div>
                    <div className="mt-6 flex gap-3">
                        <button onClick={onClose} className="px-4 py-2 rounded-xl bg-gray-800 border border-gray-700 text-white">Close</button>
                        <button className="px-4 py-2 rounded-xl bg-indigo-600 text-white">View Invoice</button>
                    </div>
                </div>
            </div>
        );
    };

    const BookingCard = ({ booking }) => {
        const id = booking._id || booking.id || Math.random().toString(36).slice(2,9);
        const serviceName = getServiceName(booking);
        const vendorName = getVendorName(booking);
        const date = formatDate(booking.eventDate || booking.date || booking.createdAt);
        const time = (() => {
            const d = booking.eventDate || booking.date || booking.createdAt;
            if (!d) return '-';
            const dt = new Date(d);
            if (isNaN(dt.getTime())) return booking.eventTime || booking.time || '-';
            return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        })();
        const amount = booking.totalAmount || booking.subtotal || booking.amount || 0;
        // Choose the best available image for the booking in order of preference:
        // 1. Shop (shopPhotos[0] or shop.image)
        // 2. Service (service.image or service.images[0])
        // 3. Package (package.image or package.images[0])
        // 4. Fallback default image
        const DEFAULT_IMG = 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80&sat=-20&auto=compress&cs=tinysrgb';

        const shopImg = (booking.shop && (Array.isArray(booking.shop.shopPhotos) ? booking.shop.shopPhotos[0] : booking.shop.image)) || (booking.service && booking.service.shop && Array.isArray(booking.service.shop.shopPhotos) ? booking.service.shop.shopPhotos[0] : null);
        const serviceImg = (booking.service && (booking.service.image || (booking.service.images && booking.service.images[0]))) || null;
        const packageImg = (booking.package && (booking.package.image || (booking.package.images && booking.package.images[0]))) || null;
        const img = shopImg || serviceImg || packageImg || DEFAULT_IMG;

        const displayStatus = ((booking.status || '').toLowerCase());
        const statusColor = displayStatus === 'confirmed' ? 'bg-emerald-500' : displayStatus === 'pending' ? 'bg-amber-400' : displayStatus === 'cancelled' ? 'bg-rose-500' : 'bg-gray-400';

        return (
            <div className="relative bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-4 md:p-6 shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-300">
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold ${statusColor} text-white`} style={{zIndex:10}}>
                    {((displayStatus === 'completed') ? 'Finished' : ((displayStatus || '').charAt(0).toUpperCase() + (displayStatus || '').slice(1)))}
                </div>

                <div className="flex flex-col md:flex-row items-start gap-4">
                    <div className="w-full md:w-44 flex-shrink-0">
                        <img
                            src={img}
                            alt={serviceName}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80&sat=-20&auto=compress&cs=tinysrgb'; }}
                            className="w-full h-32 md:h-36 object-cover rounded-xl border border-gray-700"
                        />
                    </div>

                    <div className="flex-1 flex flex-col justify-between w-full">
                        <div>
                            <h3 className="text-lg md:text-xl font-bold text-white">{serviceName}</h3>
                            {vendorName && <p className="text-sm text-gray-400 mt-1">{vendorName}</p>}

                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm text-gray-300">
                                <div className="flex items-center gap-2">
                                    <CalendarCheckIcon className="w-5 h-5 text-indigo-400" />
                                    <div>
                                        <p className="text-xs text-gray-400">Date</p>
                                        <p className="font-medium text-white">{date}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ClockIcon className="w-5 h-5 text-indigo-400" />
                                    <div>
                                        <p className="text-xs text-gray-400">Time</p>
                                        <p className="font-medium text-white">{time}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <UserCircleIcon className="w-5 h-5 text-indigo-400" />
                                    <div>
                                        <p className="text-xs text-gray-400">Guests</p>
                                        <p className="font-medium text-white">{booking.guestCount || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-3">
                            <div className="text-left">
                                <p className="text-xs text-gray-400">Booking ID</p>
                                <p className="font-mono text-sm text-gray-200">#{String(id).slice(0,8)}</p>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">Amount</p>
                                    <p className="text-lg font-bold text-white">{formatCurrency(amount)}</p>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => (displayStatus === 'pending' || displayStatus === 'confirmed') && cancelBooking(booking._id || booking.id || id)}
                                        disabled={deletingId === id || displayStatus === 'completed'}
                                        className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {deletingId === id ? 'Deleting...' : displayStatus === 'completed' ? 'Review' : (displayStatus === 'pending' || displayStatus === 'confirmed') ? 'Cancel' : 'Modify'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        );
    };

    return (
        <div className="w-full px-4 md:px-6 py-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">My Bookings</h1>
                <p className="text-gray-400">Manage your upcoming and past bookings in one place</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-6 shadow-lg border border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400">Upcoming</p>
                            <p className="text-3xl font-bold text-white">{upcomingList.length}</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                            <CalendarCheckIcon className="w-6 h-6 text-emerald-400" />
                        </div>
                    </div>
                </div>
                
                <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-6 shadow-lg border border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400">Total Spent</p>
                            <p className="text-3xl font-bold text-white"> {formatCurrency(upcomingTotal)}</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <WalletIcon className="w-6 h-6 text-purple-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bookings List (all bookings) */}
            <div className="space-y-6">
                {(() => {
                    const filteredBookings = normalized.filter(b => ((b.status || '').toLowerCase() !== 'cancelled') && !removedIds.includes(String(b._id || b.id)));
                    if (filteredBookings.length === 0) {
                        return (
                            <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl p-12 text-center border border-gray-700">
                                <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CalendarCheckIcon className="w-10 h-10 text-gray-500" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">No bookings</h3>
                                <p className="text-gray-400 mb-6">You don't have any bookings at the moment.</p>
                                <button className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-xl hover:from-indigo-600 hover:to-purple-600 transition-all duration-200">
                                    Create Service Plan
                                </button>
                            </div>
                        );
                    }
                    return filteredBookings.map((booking) => (
                        <BookingCard key={(booking._id || booking.id) ?? Math.random()} booking={booking} />
                    ));
                })()}
            </div> 

            {selectedBooking && <BookingDetailsModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
        </div>
    );
};

// Reviews View Component
const ReviewsView = () => {
    const [myReviews, setMyReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ rating: 5, comment: '' });

    useEffect(() => {
        const fetchMyReviews = async () => {
            const token = localStorage.getItem('userToken');
            if (!token) {
                setError('Please log in to view and manage your reviews.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError('');
                const res = await fetch(`${API_BASE_URL}/reviews/my`, { headers: { Authorization: `Bearer ${token}` } });
                const json = await res.json();
                if (json.success) setMyReviews(json.data || []);
                else setError(json.message || 'Failed to load your reviews');
            } catch (err) {
                console.error('Error fetching my reviews:', err);
                setError('Failed to load your reviews');
            } finally {
                setLoading(false);
            }
        };
        fetchMyReviews();
    }, []);

    const startEdit = (r) => {
        setEditingId(r._id);
        setEditForm({ rating: r.rating || 5, comment: r.comment || '' });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({ rating: 5, comment: '' });
    };

    const saveEdit = async (id) => {
        const token = localStorage.getItem('userToken');
        if (!token) return setError('You must be logged in to edit a review');
        try {
            const res = await fetch(`${API_BASE_URL}/reviews/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(editForm)
            });
            const json = await res.json();
            if (!json.success) return setError(json.message || 'Failed to update review');

            setMyReviews(prev => prev.map(r => r._id === id ? { ...r, ...json.data } : r));
            cancelEdit();
        } catch (err) {
            console.error('Error updating review:', err);
            setError('Failed to update review');
        }
    };

    const deleteReview = async (id) => {
        if (!confirm('Delete this review? This action cannot be undone.')) return;
        const token = localStorage.getItem('userToken');
        if (!token) return setError('You must be logged in to delete a review');
        try {
            const res = await fetch(`${API_BASE_URL}/reviews/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
            const json = await res.json();
            if (!json.success) return setError(json.message || 'Failed to delete review');

            setMyReviews(prev => prev.filter(r => r._id !== id));
        } catch (err) {
            console.error('Error deleting review:', err);
            setError('Failed to delete review');
        }
    };

    return (
        <div className="w-full px-4 md:px-6 py-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">My Reviews</h1>
                <p className="text-gray-400">Manage the reviews you've submitted</p>
            </div>

            <div className="space-y-6 max-w-3xl">
                {loading ? (
                    <div className="text-gray-400">Loading your reviews...</div>
                ) : error ? (
                    <div className="text-red-400">{error}</div>
                ) : myReviews.length === 0 ? (
                    <div className="text-gray-400">You haven't submitted any reviews yet.</div>
                ) : (
                    myReviews.map((r) => (
                        <div key={r._id} className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-6 shadow-lg border border-gray-700">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h3 className="text-lg font-bold text-white">{(r.shopId && r.shopId.shopName) || (r.serviceId && (r.serviceId.title || r.serviceId.name)) || 'Untitled'}</h3>
                                    <p className="text-gray-400 text-sm">{r.serviceId && (r.serviceId.title || r.serviceId.name)}</p>
                                </div>
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <StarIcon key={i} className={`w-5 h-5 ${i < (r.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />
                                    ))}
                                </div>
                            </div>

                            {!editingId || editingId !== r._id ? (
                                <>
                                    <p className="text-gray-300 mb-4 whitespace-pre-wrap">{r.comment}</p>
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                                        <span className="text-sm text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                                        <div className="flex gap-3">
                                            <button onClick={() => startEdit(r)} className="px-4 py-2 bg-gray-800 border border-gray-700 text-white rounded-xl hover:bg-gray-700 transition-colors text-sm">Edit</button>
                                            <button onClick={() => deleteReview(r._id)} className="px-4 py-2 bg-red-700 text-white rounded-xl hover:bg-red-800 transition-colors text-sm">Delete</button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="mt-4">
                                    <div className="flex items-center gap-3 mb-3">
                                        <label className="text-sm text-gray-300">Rating</label>
                                        <select value={editForm.rating} onChange={(e) => setEditForm(prev => ({ ...prev, rating: Number(e.target.value) }))} className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white">
                                            {[5,4,3,2,1].map(v => <option key={v} value={v}>{v}</option>)}
                                        </select>
                                    </div>
                                    <textarea value={editForm.comment} onChange={(e) => setEditForm(prev => ({ ...prev, comment: e.target.value }))} className="w-full p-3 bg-gray-900 border border-gray-700 rounded-xl text-white mb-3" rows={4} />
                                    <div className="flex gap-3 justify-end">
                                        <button onClick={cancelEdit} className="px-4 py-2 bg-gray-700 text-white rounded-xl">Cancel</button>
                                        <button onClick={() => saveEdit(r._id)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl">Save</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

// Offers View Component
const OffersView = () => {
    const [offers, setOffers] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOffers = async () => {
            try {
                setLoading(true);
                const res = await fetch(`${API_BASE_URL}/vendor/public/offers`);
                const json = await res.json();
                if (json.success) setOffers(json.data || []);
                else setOffers([]);
            } catch (err) {
                console.error('Error fetching offers:', err);
                setOffers([]);
            } finally {
                setLoading(false);
            }
        };
        fetchOffers();
    }, []);

    const filtered = offers.filter(o => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        const shopName = (o.shop && o.shop.shopName) ? o.shop.shopName.toLowerCase() : (o.shopOwner && o.shopOwner.fullName ? o.shopOwner.fullName.toLowerCase() : '');
        return (o.title && o.title.toLowerCase().includes(q)) || (o.description && o.description.toLowerCase().includes(q)) || shopName.includes(q);
    });

    return (
        <div className="w-full px-4 md:px-6 py-6">
            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Special Offers</h1>
                    <p className="text-gray-400">Exclusive deals and discounts from local shops</p>
                </div>
                <div className="flex items-center gap-3">
                    <input
                        id="offers-search"
                        type="text"
                        placeholder="Search offers or shop name..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-12">Loading offers...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                    {filtered.map((offer) => {
                        const title = offer.title || 'Special Offer';
                        const original = Number(offer.originalPrice || 0);
                        const discounted = Number(offer.discountedPrice || 0);
                        const discountPercent = offer.discount ? offer.discount : (original > 0 && discounted > 0 ? Math.round((1 - (discounted / original)) * 100) : 0);
                        const discountLabel = discountPercent ? `${discountPercent}% OFF` : (discounted ? `LKR ${discounted}` : 'Special Price');
                        const validUntil = offer.validUntil ? new Date(offer.validUntil).toLocaleDateString() : 'No expiry';
                        const code = offer.code || `OFFER-${(offer._id || '').toString().slice(-6)}`;
                        const image = offer.offerImage || (offer.shop && offer.shop.shopPhotos && offer.shop.shopPhotos[0]) || '';
                        const shopName = (offer.shop && offer.shop.shopName) || (offer.shopOwner && offer.shopOwner.fullName) || 'Local Shop';

                        return (
                            <div key={offer._id} className="group relative overflow-hidden rounded-3xl shadow-2xl bg-gradient-to-br from-gray-700/30 to-black/30">
                                {image && <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" />}
                                <div className={`relative p-6 h-full flex flex-col bg-gradient-to-br from-transparent to-black/40`}> 
                                    <div className="mb-2 flex items-start justify-between">
                                        <div>
                                            <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium text-white">
                                                {shopName}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-white text-sm">Valid until {validUntil}</span>
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
                                        <div className="text-4xl font-black text-white mb-4">{discountLabel}</div>
                                        <p className="text-white/80 mb-6 text-sm line-clamp-3">{offer.description || `Save on ${title} at ${shopName}`}</p>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-4 p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                                            <span className="text-white font-mono font-bold">{code}</span>
                                            <button
                                                onClick={() => { navigator.clipboard.writeText(code); alert('Offer code copied to clipboard'); }}
                                                className="text-white hover:text-white/80 transition-colors"
                                            >
                                                Copy
                                            </button>
                                        </div>

                                        <div className="text-center">
                                            <p className="text-white/60 text-sm">{shopName}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {filtered.length === 0 && (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">🎁</div>
                            <h3 className="text-xl font-semibold text-gray-300 mb-2">No offers found</h3>
                            <p className="text-gray-400">Check back later for new deals from local shops.</p>
                        </div>
                    )}
                </div>
            )}

            {/* How to Use */}
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl p-8 shadow-2xl border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-6">How to Use Offers</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-gray-800/50 rounded-2xl border border-gray-700">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-4">
                            <span className="text-white text-xl font-bold">1</span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">Select Service</h3>
                        <p className="text-gray-400">Select the service you want to book</p>
                    </div>
                    <div className="p-6 bg-gray-800/50 rounded-2xl border border-gray-700">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-4">
                            <span className="text-white text-xl font-bold">2</span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">Apply Code</h3>
                        <p className="text-gray-400">Enter the offer code during checkout process</p>
                    </div>
                    <div className="p-6 bg-gray-800/50 rounded-2xl border border-gray-700">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-4">
                            <span className="text-white text-xl font-bold">3</span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">Enjoy Discount</h3>
                        <p className="text-gray-400">Complete booking and enjoy your discounted rate</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Profile View Component - UPDATED
const ProfileView = ({ user, onProfileUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileImage, setProfileImage] = useState(user?.profileImage || null);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [formData, setFormData] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        contactNumber: user?.contactNumber || '',
        address: user?.address || '',
        bio: user?.bio || ''
    });

    useEffect(() => {
        setFormData({
            fullName: user?.fullName || '',
            email: user?.email || '',
            contactNumber: user?.contactNumber || '',
            address: user?.address || '',
            bio: user?.bio || ''
        });
        setProfileImage(user?.profileImage || null);
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setProfileError('');
    };

    const handleSaveProfile = async () => {
        setProfileError('');
        setProfileSuccess('');

        if (!formData.fullName.trim()) {
            setProfileError('Full name is required');
            return;
        }
        if (!formData.email.trim()) {
            setProfileError('Email is required');
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
            setProfileError('Please enter a valid email');
            return;
        }

        setIsSaving(true);
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/users/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    email: formData.email, // Email is now editable
                    contactNumber: formData.contactNumber,
                    address: formData.address,
                    bio: formData.bio
                })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setProfileSuccess('Profile updated successfully!');
                onProfileUpdate(data.data);
                setIsEditing(false);
                setTimeout(() => setProfileSuccess(''), 5000);
            } else {
                setProfileError(data.message || 'Failed to update profile');
            }
        } catch (err) {
            console.error('Profile update error:', err);
            setProfileError('Network error. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangePassword = async () => {
        setPasswordError('');
        setPasswordSuccess('');

        if (!passwordData.currentPassword) {
            setPasswordError('Current password is required');
            return;
        }
        if (!passwordData.newPassword) {
            setPasswordError('New password is required');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            setPasswordError('New password must be at least 6 characters');
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        setIsSaving(true);
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setPasswordSuccess('Password changed successfully!');
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
                setShowCurrentPassword(false);
                setShowNewPassword(false);
                setShowConfirmPassword(false);
                setTimeout(() => setPasswordSuccess(''), 5000);
            } else {
                setPasswordError(data.message || 'Failed to change password');
            }
        } catch (err) {
            console.error('Password change error:', err);
            setPasswordError('Network error. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setProfileError('Please select an image file');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setProfileError('Image size should be less than 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = async (event) => {
            const base64Image = event.target.result;
            setProfileImage(base64Image);
            
            try {
                const token = localStorage.getItem('userToken');
                const res = await fetch(`${API_BASE_URL}/users/profile-image`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ profileImage: base64Image })
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    setProfileSuccess('Profile image updated successfully!');
                    onProfileUpdate(data.data);
                } else {
                    setProfileError(data.message || 'Failed to update profile image');
                }
            } catch (err) {
                console.error('Profile image update error:', err);
                setProfileError('Failed to upload image');
            }
        };
        reader.readAsDataURL(file);
    };

    const handleResetForm = () => {
        setFormData({
            fullName: user?.fullName || '',
            email: user?.email || '',
            contactNumber: user?.contactNumber || '',
            address: user?.address || '',
            bio: user?.bio || ''
        });
        setIsEditing(false);
        setProfileError('');
    };

    const handleDeleteAccount = async () => {
        const confirmed = window.confirm('Are you sure you want to permanently delete your account? This action cannot be undone.');
        if (!confirmed) return;
        setProfileError('');
        setProfileSuccess('');
        setIsDeleting(true);
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/users/profile`, {
                method: 'DELETE',
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            const data = await res.json();
            if (res.ok && data.success) {
                try { localStorage.removeItem('userToken'); localStorage.removeItem('userData'); } catch (e) {}
                alert(data.message || 'Account deleted');
                window.location.href = '/';
            } else {
                setProfileError(data.message || 'Failed to delete account');
            }
        } catch (err) {
            console.error('Delete account error:', err);
            setProfileError('Network error. Please try again later.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="w-full px-4 md:px-6 py-6 space-y-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Profile Settings</h1>
                <p className="text-gray-400">Manage your account information and preferences</p>
            </div>

            {profileError && (
                <div className="p-4 bg-red-500/20 border border-red-500 rounded-xl text-red-400 text-sm">
                    {profileError}
                </div>
            )}
            {profileSuccess && (
                <div className="p-4 bg-emerald-500/20 border border-emerald-500 rounded-xl text-emerald-400 text-sm">
                    {profileSuccess}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Profile Info */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Profile Image Section */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-lg">
                        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                            <div className="relative group">
                                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-indigo-500/30">
                                    {profileImage ? (
                                        <img 
                                            src={profileImage} 
                                            alt="Profile" 
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                            <UserCircleIcon className="w-20 h-20 text-white" />
                                        </div>
                                    )}
                                </div>
                                <label 
                                    htmlFor="profileImageUpload"
                                    className="absolute bottom-2 right-2 w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-indigo-700 transition-colors group-hover:opacity-100 opacity-90"
                                    title="Change photo"
                                >
                                    <CameraIcon className="w-5 h-5 text-white" />
                                </label>
                                <input
                                    id="profileImageUpload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                            </div>
                            
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-2xl font-bold text-white">{formData.fullName}</h2>
                                        <p className="text-gray-400">{formData.email}</p>
                                    </div>
                                    <button
                                        onClick={() => setIsEditing(!isEditing)}
                                        className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                                            isEditing
                                                ? 'bg-gray-700 text-white hover:bg-gray-600'
                                                : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700'
                                        }`}
                                    >
                                        {isEditing ? 'Cancel' : 'Edit Profile'}
                                    </button>
                                </div>
                                
                                {formData.bio && (
                                    <p className="text-gray-300 mb-4">{formData.bio}</p>
                                )}
                                
                                <div className="flex items-center gap-4">
                                    <div className="px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-full text-sm">
                                        {user?.userType === 'shopOwner' ? 'Shop Owner' : 'Customer'}
                                    </div>
                                    <div className="text-sm text-gray-400">
                                        Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-lg">
                        <h3 className="text-xl font-bold text-white mb-6">Personal Information</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Full Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                    className={`w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors ${
                                        !isEditing ? 'opacity-60 cursor-not-allowed' : ''
                                    }`}
                                />
                            </div>

                            {/* Email (Now Editable) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                    className={`w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors ${
                                        !isEditing ? 'opacity-60 cursor-not-allowed' : ''
                                    }`}
                                    placeholder="your.email@example.com"
                                />
                            </div>

                            {/* Contact Number */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Contact Number</label>
                                <input
                                    type="tel"
                                    name="contactNumber"
                                    value={formData.contactNumber}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                    placeholder="+94 76 876 2763"
                                    className={`w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors ${
                                        !isEditing ? 'opacity-60 cursor-not-allowed' : ''
                                    }`}
                                />
                            </div>

                            {/* Address */}
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Address</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                    placeholder="123 Main Street, City, Country"
                                    className={`w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors ${
                                        !isEditing ? 'opacity-60 cursor-not-allowed' : ''
                                    }`}
                                />
                            </div>
                        </div>

                        {/* Bio */}
                        <div className="mt-6">
                            <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
                            <textarea
                                name="bio"
                                value={formData.bio}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                placeholder="Tell us about yourself..."
                                rows="3"
                                className={`w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none ${
                                    !isEditing ? 'opacity-60 cursor-not-allowed' : ''
                                }`}
                            />
                        </div>

                        {isEditing && (
                            <div className="flex gap-4 mt-8">
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={isSaving}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                                >
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button
                                    onClick={handleResetForm}
                                    disabled={isSaving}
                                    className="flex-1 px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - Security & Account */}
                <div className="space-y-8">
                    {/* Change Password */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-lg">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 rounded-xl bg-indigo-500/20">
                                <LockIcon className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">Change Password</h3>
                                <p className="text-sm text-gray-400">Update your security credentials</p>
                            </div>
                        </div>

                        {passwordSuccess && (
                            <div className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500 rounded-lg text-emerald-400 text-sm">
                                {passwordSuccess}
                            </div>
                        )}
                        {passwordError && (
                            <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-sm">
                                {passwordError}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Current Password</label>
                                <div className="relative">
                                    <input
                                        type={showCurrentPassword ? "text" : "password"}
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 pr-12"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                                    >
                                        {showCurrentPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 pr-12"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                                    >
                                        {showNewPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm New Password</label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 pr-12"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                                    >
                                        {showConfirmPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                            <button
                                onClick={handleChangePassword}
                                disabled={isSaving}
                                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                            >
                                {isSaving ? 'Changing...' : 'Change Password'}
                            </button>
                        </div>
                    </div>

                    {/* Account Information */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-lg">
                        <h3 className="text-lg font-bold text-white mb-6">Account Information</h3>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-400">Account Type</p>
                                    <p className="font-medium text-white">{user?.userType === 'shopOwner' ? 'Shop Owner' : 'Customer'}</p>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                                    <UserCircleIcon className="w-4 h-4 text-indigo-400" />
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-400">Member Since</p>
                                    <p className="font-medium text-white">
                                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                    </p>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                    <CalendarCheckIcon className="w-4 h-4 text-emerald-400" />
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-400">Last Updated</p>
                                    <p className="font-medium text-white">
                                        {user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'N/A'}
                                    </p>
                                </div>
                                <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                    <CheckCircleIcon className="w-4 h-4 text-amber-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Account Actions */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-700 shadow-lg">
                        <h3 className="text-lg font-bold text-white mb-4">Account Actions</h3>
                        <div className="space-y-3">
                            <button className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200">
                                Download My Data
                            </button>
                            <button className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all duration-200">
                                Privacy Settings
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                disabled={isDeleting}
                                className="w-full py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-medium rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isDeleting ? 'Deleting account...' : 'Delete Account'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Error Boundary to catch render-time errors in page components
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
        return { error };
    }
    componentDidCatch(error, info) {
        console.error('ErrorBoundary caught:', error, info);
    }
    render() {
        if (this.state.error) {
            return (
                <div className="p-6 m-8 rounded-xl bg-red-900/70 border border-red-700 text-white">
                    <h3 className="font-bold text-lg">An error occurred while rendering this section</h3>
                    <pre className="whitespace-pre-wrap text-sm mt-2">{String(this.state.error && this.state.error.message ? this.state.error.message : this.state.error)}</pre>
                    <button onClick={() => this.setState({ error: null })} className="mt-4 px-4 py-2 bg-white text-black rounded">Dismiss</button>
                </div>
            );
        }
        return this.props.children;
    }
}

// Main Customer Dashboard Component
const CustomerDashBoard = () => {
    const [activePage, setActivePage] = useState('home');
    const mainRef = useRef(null);

    // Helpful debug log to confirm component mount
    useEffect(() => {
        try { console.log('CustomerDashBoard mounted'); } catch (e) {}
    }, []);

    const [userData, setUserData] = useState(() => {
        try {
            const raw = localStorage.getItem('userData');
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    });

    // Subscription state
    const [subscriptionEmail, setSubscriptionEmail] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);
    const [subscriptionSuccess, setSubscriptionSuccess] = useState('');
    const [subscriptionError, setSubscriptionError] = useState('');

    // Notifications state
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notifLoading, setNotifLoading] = useState(false);
    const [batchSubject, setBatchSubject] = useState('');
    const [batchMessage, setBatchMessage] = useState('');
    const [batchResult, setBatchResult] = useState(null);

    const [notifUnread, setNotifUnread] = useState(0);

    const fetchNotificationCount = async () => {
        try {
            const token = localStorage.getItem('userToken');
            if (!token) { setNotifUnread(0); return; }
            const res = await fetch(`${API_BASE_URL}/notifications`, { headers: { Authorization: `Bearer ${token}` } });
            if (!res.ok) { setNotifUnread(0); return; }
            const data = await res.json();
            if (data.success && data.data) {
                const unread = (data.data || []).filter(n => !n.read).length;
                setNotifUnread(unread);
            } else setNotifUnread(0);
        } catch (err) {
            console.error('Error fetching notification count:', err);
            setNotifUnread(0);
        }
    };

    useEffect(() => {
        fetchNotificationCount();

        const onBookingsUpdated = () => fetchNotificationCount();
        window.addEventListener('bookingsUpdated', onBookingsUpdated);
        return () => window.removeEventListener('bookingsUpdated', onBookingsUpdated);
    }, []);

    // Fetch full notifications list
    const fetchNotifications = async () => {
        setNotifLoading(true);
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/notifications`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (!res.ok) {
                setNotifications([]);
                return [];
            }
            const data = await res.json();
            if (data.success && data.data) {
                setNotifications(data.data);
                return data.data;
            }
            setNotifications([]);
            return [];
        } catch (err) {
            console.error('Error fetching notifications:', err);
            setNotifications([]);
            return [];
        } finally {
            setNotifLoading(false);
        }
    };

    // Mark all notifications as read on the server and update local state
    const markAllNotificationsRead = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/notifications/mark-read`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                setNotifUnread(0);
                // locally mark all as read for immediate UI feedback
                setNotifications(prev => (prev || []).map(n => ({ ...n, read: true })));
                return true;
            }
        } catch (err) {
            console.error('Error marking notifications read:', err);
        }
        return false;
    };

    // Small toast for incoming notifications
    const [toast, setToast] = useState(null);
    const showToast = (note) => {
        setToast(note);
        setTimeout(() => setToast(null), 5000);
    };


    // Modal state for viewing a service/shop details (customer view)
    const [selectedService, setSelectedService] = useState(null);
    const [showServiceModal, setShowServiceModal] = useState(false);

    // Modal state for viewing booking details (used by Home & Bookings)
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showBookingModal, setShowBookingModal] = useState(false);

    useEffect(() => {
        const applyHash = () => {
            try {
                const h = window.location.hash ? window.location.hash.replace('#', '') : '';
                if (h) {
                    setActivePage(h);
                    mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            } catch (e) {}
        };
        applyHash();
        window.addEventListener('hashchange', applyHash);
        return () => window.removeEventListener('hashchange', applyHash);
    }, []);

    const handleSubscription = async (e) => {
        e && e.preventDefault && e.preventDefault();
        setSubscriptionError('');
        setSubscriptionSuccess('');
        if (!subscriptionEmail) {
            setSubscriptionError('Please enter your email address');
            return;
        }
        if (!/\S+@\S+\.\S+/.test(subscriptionEmail)) {
            setSubscriptionError('Please enter a valid email address');
            return;
        }
        setIsSubscribing(true);
        try {
            const res = await fetch(`${API_BASE_URL}/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: subscriptionEmail })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setSubscriptionSuccess(data.message || 'Thank you for subscribing!');
                setSubscriptionEmail('');
                setTimeout(() => setSubscriptionSuccess(''), 5000);
            } else {
                setSubscriptionError(data.message || 'Failed to subscribe.');
            }
        } catch (err) {
            console.error('Subscription error:', err);
            setSubscriptionError('Network error. Please try again later.');
        } finally {
            setIsSubscribing(false);
        }
    };

    // Mock data
    const [servicesData, setServicesData] = useState([]);
    const [bookingsData, setBookingsData] = useState([]);

    // Page error for render-time issues (shown in UI for debugging)
    const [pageError, setPageError] = useState(null);


    // derived upcoming booking (fallback if none)
    const upcomingBookingFallback = {
        service: 'Wedding Photography Package A',
        shop: 'Studio One Media',
        date: 'Dec 15, 2025',
        time: '10:00 AM',
        location: 'Matara Beach Venue',
    };

    const handleLogout = () => {
        console.log("User logged out");
        try {
            localStorage.removeItem('userToken');
            localStorage.removeItem('userData');
        } catch (e) {
            console.warn('Failed to clear localStorage on logout', e);
        }
        window.location.href = '/';
    };

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('userToken');
                if (!token) return;
                const res = await fetch(`${API_BASE_URL}/users/profile`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (!res.ok) return;
                const data = await res.json();
                if (data.success && data.data) {
                    setUserData(data.data);
                    try { localStorage.setItem('userData', JSON.stringify(data.data)); } catch (e) {}
                }
            } catch (err) {
                console.error('Error fetching user profile:', err);
            }
        };

        fetchProfile();
    }, []);

    // Make fetchBookings accessible so other parts (e.g., after creating a booking) can trigger a refresh.
    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('userToken');
            if (!token) return;
            const res = await fetch(`${API_BASE_URL}/bookings`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) return;
            const data = await res.json();
            if (data.success && data.data) {
                // Defensive filter: ensure customers only see their own bookings
                if (userData && userData.userType === 'customer') {
                    const custId = String(userData._id);
                    const filtered = (data.data || []).filter(b => String((b.customer && (b.customer._id || b.customer)) || b.customer) === custId);
                    setBookingsData(filtered);
                } else {
                    setBookingsData(data.data);
                }
            }
        } catch (err) {
            console.error('Error fetching bookings:', err);
        }
    };

    const fetchServices = async () => {
        try {
            const token = localStorage.getItem('userToken');
            const res = await fetch(`${API_BASE_URL}/services`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (!res.ok) return;
            const data = await res.json();
            if (data.success && data.data) setServicesData(data.data);
        } catch (err) {
            console.error('Error fetching services:', err);
        }
    };

    // Re-fetch bookings when user profile becomes available to ensure customer-filtering is applied
    useEffect(() => {
        if (userData) {
            fetchBookings();
        }
    }, [userData]);

    useEffect(() => {
        fetchServices();
        fetchBookings();

        const onBookingsUpdated = () => fetchBookings();
        window.addEventListener('bookingsUpdated', onBookingsUpdated);
        const onServicesUpdated = () => fetchServices();
        window.addEventListener('servicesUpdated', onServicesUpdated);

        // Setup Socket.IO client for realtime updates
        let socket;
        (async () => {
            try {
                const { io } = await import('socket.io-client');
                socket = io(import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || 'http://localhost:5000');

                const identify = () => {
                    try {
                        const id = userData?._id;
                        const email = userData?.email;
                        socket?.emit('identify', { userId: id, email });
                    } catch (e) {}
                };

                socket.on('connect', () => {
                    identify();
                });

                socket.on('notification', (rawNote) => {
                    try {
                        // Normalize incoming notification fields to match API shape
                        const note = rawNote && rawNote.id ? rawNote : {
                            id: rawNote._id || rawNote.id || String(Date.now()),
                            type: rawNote.type || 'info',
                            message: rawNote.message || rawNote.msg || JSON.stringify(rawNote),
                            time: rawNote.time || rawNote.createdAt || new Date().toISOString(),
                            read: rawNote.read || false,
                            data: rawNote.data || rawNote.payload || {}
                        };

                        setNotifications((prev) => [note, ...(prev || [])]);
                        setNotifUnread((n) => (n || 0) + 1);
                        // show a transient toast so the user notices new notifications
                        showToast(note);
                    } catch (e) { console.error('Socket notification error:', e); }
                });

                socket.on('bookingCreated', (payload) => {
                    try {
                        // If this customer is the booking owner, refresh bookings
                        if (userData && String(payload.customerId) === String(userData._id)) {
                            fetchBookings();
                            setBookingMsg('Booking successful!');
                            setTimeout(() => setBookingMsg(null), 3000);
                        }
                        // Also refresh services/bookings for shop owners
                        if (userData && userData.userType === 'shopOwner') {
                            fetchBookings();
                        }
                    } catch (e) { console.error('Socket bookingCreated error:', e); }
                });

                socket.on('bookingDeleted', (payload) => {
                    try {
                        // Refresh bookings to reflect deletions
                        fetchBookings();

                        // Remove any deleted notifications from local state
                        if (payload && payload.notificationIds && payload.notificationIds.length) {
                            setNotifications(prev => {
                                const before = prev || [];
                                const filtered = before.filter(n => !payload.notificationIds.includes(n._id));
                                // adjust unread count
                                const removedUnread = before.filter(n => !n.read && payload.notificationIds.includes(n._id)).length;
                                setNotifUnread(count => Math.max(0, (count || 0) - removedUnread));
                                return filtered;
                            });
                        }
                    } catch (e) { console.error('Socket bookingDeleted error:', e); }
                });

                socket.on('bookingUpdated', (payload) => {
                    try {
                        // If this customer is the owner of the booking, refresh bookings and show a short message
                        if (userData && payload && String(payload.bookingId)) {
                            // Refresh bookings to pick up status change
                            fetchBookings();
                            // Show a transient message to the user
                            setBookingMsg(`Booking ${payload.bookingId} is now ${payload.status}`);
                            setTimeout(() => setBookingMsg(null), 4000);
                        }
                    } catch (e) { console.error('Socket bookingUpdated error:', e); }
                });

                socket.on('notificationDeleted', (payload) => {
                    try {
                        if (payload && payload.notificationIds && payload.notificationIds.length) {
                            setNotifications(prev => {
                                const before = prev || [];
                                const filtered = before.filter(n => !payload.notificationIds.includes(n._id));
                                const removedUnread = before.filter(n => !n.read && payload.notificationIds.includes(n._id)).length;
                                setNotifUnread(count => Math.max(0, (count || 0) - removedUnread));
                                return filtered;
                            });
                        }
                    } catch (e) { console.error('Socket notificationDeleted error:', e); }
                });

            } catch (e) {
                console.warn('Socket.IO client not available', e.message);
            }
        })();

        // Global error catcher to surface runtime errors on the page
        const onError = (event) => {
            try {
                console.error('Window error:', event);
                setPageError(event?.message || (event?.error && event.error.message) || String(event));
            } catch (e) { console.error(e); }
        };
        const onRejection = (event) => {
            try {
                console.error('Unhandled rejection:', event);
                setPageError(event?.reason?.message || String(event?.reason || event));
            } catch (e) { console.error(e); }
        };
        window.addEventListener('error', onError);
        window.addEventListener('unhandledrejection', onRejection);

        return () => {
            window.removeEventListener('bookingsUpdated', onBookingsUpdated);
            window.removeEventListener('servicesUpdated', onServicesUpdated);
            window.removeEventListener('error', onError);
            window.removeEventListener('unhandledrejection', onRejection);
            try { socket && socket.disconnect(); } catch (e) {}
        };
    }, [userData]);

    const handleProfileUpdate = (updatedUser) => {
        setUserData(updatedUser);
        try {
            localStorage.setItem('userData', JSON.stringify(updatedUser));
        } catch (e) {
            console.warn('Failed to update userData in localStorage', e);
        }
    };

    const renderPage = () => {
        switch (activePage) {
            case 'home':
                return <HomeView upcomingBooking={bookingsData[0] || upcomingBookingFallback} onNavigate={setActivePage} onViewBooking={(b) => { setSelectedBooking(b || bookingsData[0] || upcomingBookingFallback); setShowBookingModal(true); }} user={userData} services={servicesData} />;
            case 'services':
                return <ServicesView services={servicesData} user={userData} />;
            case 'bookings':
                return <BookingsView bookings={bookingsData} />;
            case 'profile':
                return <ProfileView user={userData} onProfileUpdate={handleProfileUpdate} />;
            case 'reviews':
                return <ReviewsView />;
            case 'offers':
                return <OffersView />;
            default:
                return <HomeView upcomingBooking={bookingsData[0] || upcomingBookingFallback} onNavigate={setActivePage} onViewBooking={(b) => { setSelectedBooking(b || bookingsData[0] || upcomingBookingFallback); setShowBookingModal(true); }} services={servicesData} />;
        }
    };

    // Safely call renderPage and show errors visibly if rendering crashes
    let pageContent;
    try {
        pageContent = renderPage();
    } catch (err) {
        console.error('CustomerDashBoard render error:', err);
        try { setPageError(err && err.message ? err.message : String(err)); } catch (e) {}
        pageContent = (
            <div className="p-6 m-8 rounded-xl bg-red-900/70 border border-red-700 text-white">
                <h3 className="font-bold text-lg">An error occurred while rendering the dashboard</h3>
                <pre className="whitespace-pre-wrap text-sm mt-2">{String(err && err.message ? err.message : err)}</pre>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black text-white font-sans">



            {/* Navigation Bar */}
            <nav className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-lg border-b border-gray-800">
                <div className="w-full px-4 lg:px-8 flex items-center justify-between h-20">
                    {/* Logo */}
                    <button 
                        onClick={() => { setActivePage('home'); window.location.hash = '#home'; mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                        className="flex items-center space-x-3 group"
                    >
                        <div className="relative w-20 h-20 rounded-full bg-inherit p-0 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-300">
                            <img
                                src="/logos/Green%20and%20Pink%20Elegant%20Floral%20Indian%20Wedding%20Logo.png"
                                alt="PlanMate logo"
                                onError={(e) => { e.currentTarget.src = '/Black Gold Luxury Logo.png'; e.currentTarget.classList.add('bg-transparent'); }}
                                className="w-full h-full object-cover rounded-full"
                            />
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
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => { setActivePage(item.id); window.location.hash = `#${item.id}`; mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                                className={`flex items-center space-x-3 px-5 py-3 font-medium transition-all duration-300 ${activePage === item.id ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white'}`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span className="whitespace-nowrap">{item.name}</span>
                            </button>
                        ))}
                    </div>

                    {/* User Profile */}
                    <div className="flex items-center space-x-4">
                        <button onClick={() => {
                                setShowNotifications(true);
                                // fetch notifications and mark as read (uses helper functions)
                                (async () => {
                                    await fetchNotifications();
                                    await markAllNotificationsRead();
                                })();
                            }} className="p-3 rounded-xl bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors relative">
                            <BellIcon className="w-6 h-6 text-gray-300" />
                            {notifUnread > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[18px] h-4 px-1 bg-rose-500 rounded-full flex items-center justify-center text-xs font-semibold text-white">{notifUnread > 9 ? '9+' : notifUnread}</span>
                            )}
                        </button>
                        
                        <div className="flex items-center space-x-3">
                                <div 
                                onClick={() => { setActivePage('profile'); window.location.hash = '#profile'; mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                                className="flex items-center space-x-3 px-4 py-2 rounded-xl hover:bg-gray-800/50 transition-colors cursor-pointer group"
                            >
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center overflow-hidden border-2 border-gray-700 group-hover:border-indigo-500 transition-colors duration-300">
                                        {userData?.profileImage ? (
                                            <img src={userData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <UserCircleIcon className="w-6 h-6 text-white" />
                                        )}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-gray-900"></div>
                                </div>
                                <div className="hidden lg:block">
                                    <span className="text-sm font-semibold text-white">{userData?.fullName || 'Customer'}</span>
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
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => { setActivePage(item.id); window.location.hash = `#${item.id}`; mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${activePage === item.id ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white'}`}
                            >
                                <item.icon className="w-4 h-4" />
                                <span>{item.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </nav>
            
            {/* Main Content */}
            <main ref={mainRef} className="max-w-7xl mx-auto scroll-mt-20">
                <ErrorBoundary>
                    {renderPage()}
                </ErrorBoundary>
            </main>
            {showNotifications && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowNotifications(false)}>
                    <div className="bg-gray-900 rounded-2xl w-full max-w-3xl p-6 shadow-2xl border border-gray-700" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4">
                                <h3 className="text-xl font-bold text-white">Notifications</h3>
                                <button onClick={async () => { await markAllNotificationsRead(); }} className="text-sm px-3 py-1 bg-gray-800 border border-gray-700 rounded-md text-gray-300">Mark all read</button>
                            </div>

                            <div className="flex items-center gap-3">
                                <button onClick={() => setShowNotifications(false)} className="text-white text-xl">&times;</button>
                            </div>
                        </div>

                        {notifLoading ? (
                            <div className="py-12 text-center text-gray-400">Loading...</div>
                        ) : (
                            <div className="space-y-4 max-h-80 overflow-y-auto mb-4">
                                {(notifications || []).length > 0 ? (
                                    notifications.map((n) => (
                                        <div key={n.id || n.time} className={`p-4 rounded-xl border ${!n.read ? 'bg-gray-800/50 border-indigo-600' : 'bg-gray-800/30 border-gray-700'}`}>
                                            <div className="flex items-start justify-between">
                                                <div className="max-w-[80%]">
                                                    <p className="text-sm text-gray-300">{n.message}</p>
                                                    <p className="text-xs text-gray-500 mt-2">{new Date(n.time).toLocaleString()}</p>
                                                </div>
                                                <div className="text-xs text-gray-400 text-right">
                                                    <div className="mb-2">{n.type}</div>
                                                    <div>
                                                        <button onClick={() => {
                                                            try {
                                                                // Navigate if data contains url or ids
                                                                if (n.data && n.data.bookingId) {
                                                                    window.location.href = `/bookings/${n.data.bookingId}`;
                                                                } else if (n.data && n.data.serviceId) {
                                                                    window.location.href = `/services/${n.data.serviceId}`;
                                                                } else if (n.data && n.data.url) {
                                                                    window.location.href = n.data.url;
                                                                }
                                                            } catch (e) {}
                                                            // mark this item read locally
                                                            setNotifications(prev => (prev || []).map(item => item.id === n.id ? { ...item, read: true } : item));
                                                        }} className="text-xs text-indigo-400 underline">View</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-6 text-center text-gray-400">No notifications</div>
                                )}
                            </div>
                        )}

                        <div className="mt-4 border-t border-gray-800 pt-4">
                            <h4 className="text-sm font-semibold text-white mb-2">Send Batch Notification</h4>
                            {batchResult && (
                                <div className="mb-3 p-3 rounded-lg text-sm bg-emerald-100 text-emerald-800">{batchResult}</div>
                            )}
                            <input
                                type="text"
                                placeholder="Subject"
                                value={batchSubject}
                                onChange={(e) => setBatchSubject(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-md text-white mb-2"
                            />
                            <textarea
                                placeholder="Message"
                                value={batchMessage}
                                onChange={(e) => setBatchMessage(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-md text-white mb-3"
                                rows={3}
                            />
                            <div className="flex gap-3">
                                <button
                                    onClick={async () => {
                                        setBatchResult(null);
                                        try {
                                            const token = localStorage.getItem('userToken');
                                            const res = await fetch(`${API_BASE_URL}/notifications/batch`, {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                                                body: JSON.stringify({ subject: batchSubject, message: batchMessage })
                                            });
                                            const data = await res.json();
                                            if (res.ok && data.success) {
                                                setBatchResult(`Batch sent to ${data.recipientsCount || 0} subscribers.`);
                                            } else {
                                                setBatchResult(data.message || 'Failed to send batch.');
                                            }
                                        } catch (err) {
                                            console.error('Batch send error', err);
                                            setBatchResult('Network error sending batch.');
                                        }
                                    }}
                                    className="px-4 py-2 bg-indigo-600 rounded-md text-white font-medium"
                                >
                                    Send Batch
                                </button>
                                <button onClick={() => { setBatchSubject(''); setBatchMessage(''); setBatchResult(null); }} className="px-4 py-2 bg-gray-700 rounded-md text-white">Clear</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div className="fixed right-6 top-6 z-60">
                    <div className="bg-gray-900 border border-gray-700 px-4 py-3 rounded-lg shadow-lg flex items-start gap-3 max-w-sm">
                        <div className="flex-1">
                            <div className="text-sm text-white font-medium">{toast.type ? toast.type.toUpperCase() : 'Notice'}</div>
                            <div className="text-sm text-gray-300">{toast.message}</div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => { try { if (toast.data && toast.data.bookingId) window.location.href = `/bookings/${toast.data.bookingId}`; else if (toast.data && toast.data.serviceId) window.location.href = `/services/${toast.data.serviceId}`; } catch (e) {} setToast(null); }} className="text-sm text-indigo-400 underline">View</button>
                            <button onClick={() => setToast(null)} className="text-sm text-gray-500">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {showBookingModal && (
                <BookingDetailsModalGlobal booking={selectedBooking} onClose={() => { setShowBookingModal(false); setSelectedBooking(null); }} />
            )}
            
            {/* Footer */}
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
                                    {subscriptionSuccess && (
                                        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                                            {subscriptionSuccess}
                                        </div>
                                    )}

                                    {subscriptionError && (
                                        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                            {subscriptionError}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubscription} className="flex flex-col sm:flex-row gap-3">
                                        <input
                                            type="email"
                                            value={subscriptionEmail}
                                            onChange={(e) => setSubscriptionEmail(e.target.value)}
                                            placeholder="Enter your email address"
                                            className="flex-grow px-4 py-3 bg-gray-800/50 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                                    {navItems.map((item) => (
                                        <li key={item.id}>
                                                    <button 
                                                        onClick={() => { setActivePage(item.id); window.location.hash = `#${item.id}`; mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                                                        className="text-gray-400 hover:text-white transition-colors"
                                                    >
                                                        <span>{item.name}</span>
                                                    </button>
                                        </li>
                                    ))}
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
                                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center hover:shadow-lg hover:scale-110 transition-all group"
                                    title="Twitter/X"
                                >
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53A4.48 4.48 0 0022.4.36a9.09 9.09 0 01-2.88 1.1A4.52 4.52 0 0016.11 0c-2.5 0-4.52 2.02-4.52 4.52 0 .35.04.7.11 1.03C7.69 5.4 4.07 3.7 1.64.9c-.38.65-.6 1.4-.6 2.2 0 1.52.77 2.86 1.94 3.65A4.48 4.48 0 01.96 6v.06c0 2.13 1.52 3.91 3.54 4.31-.37.1-.76.16-1.16.16-.28 0-.55-.03-.81-.08.55 1.72 2.15 2.97 4.05 3A9.06 9.06 0 010 19.54a12.8 12.8 0 006.92 2.03c8.3 0 12.85-6.88 12.85-12.85 0-.2 0-.39-.01-.58A9.22 9.22 0 0023 3z"/></svg>
                                </a>
                                <a 
                                    href="https://facebook.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center hover:shadow-lg hover:scale-110 transition-all group"
                                    title="Facebook"
                                >
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35C.6 0 0 .6 0 1.326v21.348C0 23.4.6 24 1.326 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.92.001c-1.504 0-1.797.715-1.797 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.4 24 24 23.4 24 22.674V1.326C24 .6 23.4 0 22.675 0"/></svg>
                                </a>
                                <a 
                                    href="https://instagram.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500 flex items-center justify-center hover:shadow-lg hover:scale-110 transition-all group"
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
        </div>
    );
};

export default CustomerDashBoard;
