import React, { useState } from 'react';

// --- Utility Functions ---

/**
 * Formats a number to a currency string in LKR (Sri Lankan Rupees).
 * @param {string | number} value - The numerical value to format.
 * @returns {string} The formatted currency string.
 */
const formatCurrency = (value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return 'LKR 0';
    // Using LKR currency format
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num).replace('LKR', 'LKR ');
};

// --- Mock Data ---

const MOCK_SUGGESTIONS = {
    venues: [
        { id: 1, name: "Sunset Grand Hall (Wedding Offer)", location: "Coastal Road", price: "Starting LKR 150,000", rating: 4.8, offer: "Free Bridal Suite for 1 night", image: "https://placehold.co/400x250/2563EB/ffffff?text=Venue+Offer" },
        { id: 2, name: "Garden Pavilion (Corporate Package)", location: "Hill Country", price: "LKR 95,000", rating: 4.5, offer: "50% off Projector rental", image: "https://placehold.co/400x250/10B981/ffffff?text=Venue+Offer" },
    ],
    catering: [
        { id: 3, name: "Royal Caterers (Buffet Discount)", location: "City Center", price: "LKR 2,500/person", rating: 4.6, offer: "10% off for 150+ guests", image: "https://placehold.co/400x250/F59E0B/ffffff?text=Catering+Offer" },
        { id: 4, name: "Gourmet Eats (Fusion Launch)", location: "Suburbs", price: "LKR 3,200/person", rating: 4.9, offer: "Free dessert station upgrade", image: "https://placehold.co/400x250/EF4444/ffffff?text=Catering+Offer" },
    ],
    decoration: [
        { id: 5, name: "Dream Decorators (Minimalist Deal)", location: "Matara", price: "LKR 80,000", rating: 4.7, offer: "Free welcome board design", image: "https://placehold.co/400x250/3B82F6/ffffff?text=Decor+Offer" },
        { id: 6, name: "Flora Events (Luxury Setup)", location: "Galle Road", price: "LKR 120,000", rating: 4.5, offer: "Bonus fresh flower arch", image: "https://placehold.co/400x250/A855F7/ffffff?text=Decor+Offer" },
    ],
    photography: [
        { id: 7, name: "Studio One Media (Full Day Offer)", location: "Matara", price: "LKR 50,000", rating: 4.9, offer: "Free pre-shoot session", image: "https://placehold.co/400x250/06B6D4/ffffff?text=Photo+Offer" },
        { id: 8, name: "Captura Moments (Drone Special)", location: "Colombo", price: "LKR 75,000", rating: 4.7, offer: "Complimentary video highlights reel", image: "https://placehold.co/400x250/F97316/ffffff?text=Photo+Offer" },
    ],
};

/**
 * Generates a mock integrated package result based on user selections and budget.
 */
const generateIntegratedPackage = (budgetBreakdown, eventType, totalBudget) => {
    const includedServices = Object.keys(budgetBreakdown).filter(key => budgetBreakdown[key].included);

    if (includedServices.length === 0) return null;

    const servicesSummary = includedServices.map(s => {
        const item = budgetBreakdown[s].specificItem;
        // Use the specific item name if provided, otherwise use the service name
        return item ? `${s.charAt(0).toUpperCase() + s.slice(1)} (${item})` : s.charAt(0).toUpperCase() + s.slice(1);
    }).join(', ');
    
    const totalAllocated = includedServices.reduce((sum, key) => sum + (parseFloat(budgetBreakdown[key].budget) || 0), 0);

    // Calculate package price based on allocated budget (assuming a 5% saving in the package)
    const packagePrice = totalAllocated * 0.95; 
    
    return {
        id: 101,
        type: "Integrated Event Package",
        name: "Grand Ballroom Matara - All-Inclusive Deal",
        description: `This resort offers a tailored package covering the selected services: ${servicesSummary}. Based on your budget allocation, we estimate this comprehensive package.`,
        location: "Matara Grand Hotel & Convention Center",
        priceEstimate: formatCurrency(packagePrice),
        details: budgetBreakdown,
        image: "https://placehold.co/400x250/6D28D9/ffffff?text=Grand+Hotel+Package",
        rating: 4.9,
    };
};

// --- Custom Components ---

/**
 * Event Details Form
 */
const EventForm = ({ eventType, setEventType, numGuests, setNumGuests, totalBudget, setTotalBudget, eventTypes }) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="space-y-1">
            <label htmlFor="eventType" className="text-sm font-medium text-gray-600">Event Type</label>
            <select
                id="eventType"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition duration-150"
            >
                {eventTypes.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                ))}
            </select>
        </div>
        <div className="space-y-1">
            <label htmlFor="numGuests" className="text-sm font-medium text-gray-600">Number of Guests</label>
            <input
                id="numGuests"
                type="number"
                value={numGuests}
                onChange={(e) => setNumGuests(e.target.value)}
                placeholder="Ex: 150"
                min="1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition duration-150"
            />
        </div>
        <div className="space-y-1">
            <label htmlFor="totalBudget" className="text-sm font-medium text-gray-600">Total Budget (LKR)</label>
            <input
                id="totalBudget"
                type="number"
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
                placeholder="Ex: 500000"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition duration-150"
            />
        </div>
    </div>
);

/**
 * Budget Allocation and Inclusion Form.
 */
const BudgetBreakdown = ({ totalBudget, budgetBreakdown, setBudgetBreakdown, totalAllocated, remaining }) => {
    const services = [
        { key: 'venues', label: 'Venues', placeholder: 'e.g., Kamatha Hotel, The Blue Lagoon' },
        { key: 'catering', label: 'Catering', placeholder: 'e.g., Nimal Catering, Foodie Express' },
        { key: 'decoration', label: 'Decoration', placeholder: 'e.g., Dream Decorators, Flora Events' },
        { key: 'photography', label: 'Photography', placeholder: 'e.g., Studio One Media, Photo Pros' },
    ];

    const handleBudgetChange = (key, value) => {
        setBudgetBreakdown(prev => ({ 
            ...prev, 
            [key]: { ...prev[key], budget: value } 
        }));
    };
    
    const handleSpecificItemChange = (key, value) => {
        setBudgetBreakdown(prev => ({ 
            ...prev, 
            [key]: { ...prev[key], specificItem: value } 
        }));
    };


    const handleIncludeToggle = (key) => {
        setBudgetBreakdown(prev => {
            const newIncluded = !prev[key].included;
            if (!newIncluded) {
                // If turning OFF (No), clear budget and specificItem for user-friendliness
                return { 
                    ...prev, 
                    [key]: { budget: "", included: false, specificItem: "" } 
                };
            }
            // If turning ON (Yes), just set included: true
            return {
                ...prev, 
                [key]: { ...prev[key], included: true }
            };
        });
    };

    return (
        <div className="mt-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Service Budget Allocation
            </h3>
            
            {/* Budget Summary Bar */}
            <div className="bg-indigo-50 p-4 rounded-lg shadow-inner mb-6">
                <div className="flex justify-between font-bold text-gray-700">
                    <span>Total Budget: {formatCurrency(totalBudget)}</span>
                    <span className={remaining < 0 ? 'text-red-600' : 'text-green-600'}>
                        Remaining: {formatCurrency(remaining)}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                    <div 
                        className={`h-2.5 rounded-full ${remaining < 0 ? 'bg-red-500' : 'bg-indigo-500'}`} 
                        // Ensure width calculation is clamped between 0 and 100%
                        style={{ width: `${Math.min(100, (totalAllocated / parseFloat(totalBudget)) * 100) || 0}%` }}
                    ></div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {services.map(({ key, label, placeholder }) => (
                    <div key={key} className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 bg-white p-4 rounded-xl border shadow-lg">
                        
                        {/* Include Toggle (User-Friendly Yes/No) */}
                        <div className="flex flex-col items-start w-full sm:w-32 shrink-0">
                            <span className="text-sm font-medium text-gray-700 mb-1">Include?</span>
                            <div className="flex border border-indigo-300 rounded-lg overflow-hidden w-full shadow-md">
                                <button
                                    onClick={() => handleIncludeToggle(key)}
                                    className={`flex-1 py-2 text-sm font-bold transition-colors duration-200 ${
                                        budgetBreakdown[key].included ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                    }`}
                                >
                                    Yes
                                </button>
                                <button
                                    onClick={() => handleIncludeToggle(key)}
                                    className={`flex-1 py-2 text-sm font-bold transition-colors duration-200 ${
                                        !budgetBreakdown[key].included ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                    }`}
                                >
                                    No
                                </button>
                            </div>
                        </div>
                        
                        {/* Dynamic Inputs - Enabled only if 'Included' is Yes */}
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            
                            {/* Budget Input */}
                            <div className="space-y-1">
                                <label htmlFor={key} className="text-sm font-medium text-gray-700">{label} Budget (LKR)</label>
                                <input
                                    id={key}
                                    type="number"
                                    value={budgetBreakdown[key].budget}
                                    onChange={(e) => handleBudgetChange(key, e.target.value)}
                                    placeholder="0"
                                    min="0"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500"
                                    disabled={!budgetBreakdown[key].included}
                                />
                            </div>

                            {/* Specific Item Input (Clearly labeled as Optional) */}
                            {budgetBreakdown[key].included && (
                                <div className="space-y-1">
                                    <label htmlFor={`${key}-item`} className="text-sm font-medium text-gray-700">
                                        Specific Item/Vendor <span className="text-xs text-gray-500 font-normal">(Optional)</span>
                                    </label>
                                    <input
                                        id={`${key}-item`}
                                        type="text"
                                        value={budgetBreakdown[key].specificItem}
                                        onChange={(e) => handleSpecificItemChange(key, e.target.value)}
                                        placeholder={placeholder}
                                        className="w-full px-3 py-2 border border-purple-500 rounded-lg focus:ring-purple-500 focus:border-purple-500 shadow-sm"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

/**
 * Custom alert message box (replaces window.alert).
 */
const CustomAlert = ({ message, setErrorMsg }) => (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full transform transition-all duration-300 scale-100">
            <h4 className="text-xl font-bold text-red-600 mb-3">Validation Error</h4>
            <p className="text-gray-700 mb-5">{message}</p>
            <button
                onClick={() => setErrorMsg(null)}
                className="w-full py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-150"
            >
                Close
            </button>
        </div>
    </div>
);

/**
 * Card for displaying individual suggestions/offers.
 */
const SuggestionCard = ({ item, category }) => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform duration-300 hover:scale-[1.03] border-t-4 border-yellow-500">
        <img
            src={item.image}
            alt={item.name}
            className="w-full h-32 object-cover"
            onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/400x250/5B21B6/ffffff?text=Image+Missing" }}
        />
        <div className="p-4">
            <p className="text-xs font-semibold uppercase text-purple-600 mb-1">{category} Offer</p>
            <h4 className="text-lg font-bold text-gray-800 line-clamp-1">{item.name}</h4>
            <div className="mt-2 p-2 bg-yellow-100 rounded-md">
                <p className="text-sm font-semibold text-yellow-800">✨ Special Offer: {item.offer}</p>
            </div>
            <p className="text-md font-bold text-green-600 mt-2">{item.price}</p>
            <p className="text-xs text-gray-500 mt-1">{item.location} | {item.rating} ★</p>
        </div>
    </div>
);

/**
 * Displays the main integrated result and individual suggestions.
 */
const SearchResults = ({ integratedPackage, budgetBreakdown }) => {
    const includedServices = Object.keys(budgetBreakdown).filter(key => budgetBreakdown[key].included);
    
    if (!integratedPackage) return (
        <div className="text-center p-8 bg-white rounded-2xl shadow-xl">
            <p className="text-lg text-gray-600">Please select services to find a matching integrated package.</p>
        </div>
    );

    return (
        <div className="space-y-12">
            
            {/* Integrated Package Result */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
                <h2 className="text-3xl font-extrabold text-center bg-gradient-to-r from-teal-500 to-cyan-600 bg-clip-text text-transparent mb-6">
                    Top Integrated Package Match
                </h2>
                
                <div className="flex flex-col lg:flex-row bg-purple-50 rounded-xl overflow-hidden shadow-inner border border-purple-200">
                    <img
                        src={integratedPackage.image}
                        alt={integratedPackage.name}
                        className="w-full lg:w-1/3 h-64 object-cover"
                        onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/400x250/6D28D9/ffffff?text=Resort+Image" }}
                    />
                    <div className="p-6 lg:p-8 flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{integratedPackage.name}</h3>
                        <p className="text-sm font-semibold text-purple-600 mb-3 flex items-center">
                            <svg className="w-4 h-4 mr-1 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.631-.921 1.932 0l1.242 3.824a1 1 0 00.95.691h4.024c.969 0 1.371 1.243.588 1.81l-3.257 2.365a1 1 0 00-.364 1.118l1.243 3.824c.3.921-.755 1.688-1.54 1.118l-3.257-2.365a1 1 0 00-1.176 0l-3.257 2.365c-.784.57-1.84-.197-1.54-1.118l1.243-3.824a1 1 0 00-.364-1.118L2.012 9.252c-.783-.567-.381-1.81.588-1.81h4.024a1 1 0 00.95-.691l1.242-3.824z"></path></svg>
                            {integratedPackage.rating} ({integratedPackage.location})
                        </p>
                        <p className="text-gray-700 mb-4">{integratedPackage.description}</p>
                        
                        <div className="bg-white p-3 rounded-lg border border-purple-300 shadow-sm">
                            <p className="text-lg font-bold text-gray-800">Estimated Package Price:</p>
                            <p className="text-2xl font-extrabold text-indigo-700 mt-1">{integratedPackage.priceEstimate}</p>
                        </div>

                        <div className="mt-4">
                            <h4 className="font-semibold text-gray-800 mb-2">Allocated Service Budget (LKR):</h4>
                            <div className="flex flex-wrap gap-3">
                                {includedServices.map(service => (
                                    <span key={service} className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded-full">
                                        {service.charAt(0).toUpperCase() + service.slice(1)}: {formatCurrency(budgetBreakdown[service].budget)}
                                        {/* Display specific item if provided */}
                                        {budgetBreakdown[service].specificItem && 
                                            <span className="ml-1 text-indigo-900 font-bold">({budgetBreakdown[service].specificItem})</span>
                                        }
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Individual Suggestions / Offers Section */}
            <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b-4 border-purple-500 inline-block pb-1">
                    Individual Service Suggestions & Offers
                </h2>
                <p className="text-gray-600 mb-6">Compare individual vendor packages and special offers available now.</p>

                {includedServices.map(serviceKey => (
                    <div key={serviceKey} className="mb-8">
                        <h3 className="text-xl font-semibold text-gray-800 mb-4 capitalize">{serviceKey} Offers</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {MOCK_SUGGESTIONS[serviceKey]?.map(item => (
                                <SuggestionCard key={item.id} item={item} category={serviceKey} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


// --- Main App Component ---

const App = () => {
    // --- State Management ---
    const [eventType, setEventType] = useState("");
    const [numGuests, setNumGuests] = useState("");
    const [totalBudget, setTotalBudget] = useState("");
    const [budgetBreakdown, setBudgetBreakdown] = useState({
        // State structure to track budget, inclusion, and specific vendor/item
        venues: { budget: "", included: false, specificItem: "" },
        catering: { budget: "", included: false, specificItem: "" },
        decoration: { budget: "", included: false, specificItem: "" },
        photography: { budget: "", included: false, specificItem: "" },
    });
    const [showResults, setShowResults] = useState(false);
    const [integratedPackage, setIntegratedPackage] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    // Mock event types for the dropdown
    const eventTypes = [
        { value: "", label: "Select Event Type" },
        { value: "wedding", label: "Wedding" },
        { value: "birthday", label: "Birthday Party" },
        { value: "corporate", label: "Corporate Meeting" },
        { value: "anniversary", label: "Anniversary" },
        { value: "festival", label: "Festival/Cultural Event" },
    ];

    // Calculate total allocated budget
    const calculateTotalAllocated = () => {
        return Object.values(budgetBreakdown).reduce(
            (sum, item) => sum + (parseFloat(item.budget) || 0),
            0
        );
    };

    const totalAllocated = calculateTotalAllocated();
    const remaining = parseFloat(totalBudget) - totalAllocated || 0;

    // --- Handlers ---

    const handleSubmit = (e) => {
        e.preventDefault();

        // Simple Validation for main inputs
        if (!eventType || !numGuests || !totalBudget || isNaN(parseFloat(totalBudget)) || parseFloat(totalBudget) <= 0) {
            setErrorMsg("Please fill in the Event Type, Number of Guests, and a valid Total Budget.");
            setShowResults(false);
            return;
        }

        // Budget allocation validation
        if (remaining < 0) {
            setErrorMsg("Budget allocation exceeds the total budget! Please adjust your service budgets.");
            setShowResults(false);
            return;
        }

        // Service inclusion check
        const included = Object.values(budgetBreakdown).some(v => v.included);
        if (!included) {
            setErrorMsg("Please include at least one service to generate a package and suggestions.");
            setShowResults(false);
            return;
        }

        // Generate the integrated package based on selections
        const result = generateIntegratedPackage(budgetBreakdown, eventType, totalBudget);

        setIntegratedPackage(result);
        setShowResults(true);
    };

    // --- Render ---

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            {/* Custom Alert Modal */}
            {errorMsg && <CustomAlert message={errorMsg} setErrorMsg={setErrorMsg} />}

            {/* Header */}
            <header className="bg-white shadow-lg sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                    <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-700 to-purple-600 bg-clip-text text-transparent">
                        PlanMate - Service Planning & Quotation
                    </h1>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
                
                {/* Input Card */}
                <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-10 mb-10 border-t-4 border-indigo-500">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">
                        Define Your Event Scope
                    </h2>

                    {/* Event Details Form */}
                    <EventForm
                        eventType={eventType}
                        setEventType={setEventType}
                        numGuests={numGuests}
                        setNumGuests={setNumGuests}
                        totalBudget={totalBudget}
                        setTotalBudget={setTotalBudget}
                        eventTypes={eventTypes}
                    />

                    {/* Budget Allocation and Inclusion */}
                    {eventType && (
                        <BudgetBreakdown
                            totalBudget={totalBudget}
                            budgetBreakdown={budgetBreakdown}
                            setBudgetBreakdown={setBudgetBreakdown}
                            totalAllocated={totalAllocated}
                            remaining={remaining}
                        />
                    )}

                    {/* Submit Button */}
                    {eventType && (
                        <button
                            onClick={handleSubmit}
                            className="w-full mt-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold text-lg tracking-wide rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all duration-300 transform"
                        >
                            Find Integrated Packages & Suggestions
                        </button>
                    )}
                </div>

                {/* Results Section */}
                {showResults && (
                    <SearchResults 
                        integratedPackage={integratedPackage}
                        budgetBreakdown={budgetBreakdown}
                    />
                )}
            </main>
        </div>
    );
};

export default App;
