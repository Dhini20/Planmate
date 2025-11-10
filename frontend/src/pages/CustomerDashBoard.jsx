import React, { useState } from 'react';
import BookingsView from './Customer/BookingsView';
import Footer from '../Components/Footer';

const Icon = ({ path, className, onClick, title }) => (
    <svg className={className} onClick={onClick} viewBox="0 0 24 24" fill="currentColor" title={title}>
        <path d={path} />
    </svg>
);

const HomeIcon = (props) => <Icon path="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" {...props} />;
const ClipboardListIcon = (props) => <Icon path="M13 9H7V7h6v2zm0 4H7v-2h6v2zm6-2c0-2.21-1.79-4-4-4h-4c-2.21 0-4 1.79-4 4v8c0 2.21 1.79 4 4 4h4c2.21 0 4-1.79 4-4V7h-2V5H5V3h14v10z" {...props} />;
const CalendarCheckIcon = (props) => <Icon path="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V8h14v12zm-9.35-7.35l-2.4 2.4-1.41-1.41L9.65 16l4.41-4.41-1.41-1.41-3 3z" {...props} />;
const StarIcon = (props) => <Icon path="M12 17.27l4.15 2.5-1.12-4.75 3.52-3.03-4.88-.42L12 5.11l-1.67 4.97-4.88.42 3.52 3.03-1.12 4.75L12 17.27z" {...props} />;
const TagsIcon = (props) => <Icon path="M20 18c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16zm-5-8l4.5 4.5-4.5 4.5V10zm-6 0v9l4.5-4.5-4.5-4.5z" {...props} />;
const UserCircleIcon = (props) => <Icon path="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.93 0 3.5 1.57 3.5 3.5S13.93 12 12 12s-3.5-1.57-3.5-3.5S10.07 5 12 5zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" {...props} />;
const MapPinIcon = (props) => <Icon path="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" {...props} />;

const navItems = [
    { name: 'Home', icon: HomeIcon, href: 'home' },
    { name: 'Services', icon: ClipboardListIcon, href: 'services' },
    { name: 'Bookings', icon: CalendarCheckIcon, href: 'bookings' },
    { name: 'Reviews', icon: StarIcon, href: 'reviews' },
    { name: 'Offers', icon: TagsIcon, href: 'offers' },
];

const upcomingBooking = {
    service: 'Wedding Photography Package A',
    shop: 'Studio One Media',
    date: 'Dec 15, 2025',
    time: '10:00 AM',
    location: 'Matara Beach Venue',
};

const UpcomingBookingCard = ({ booking, onViewDetails }) => (
    <div className="bg-indigo-600 text-white p-6 md:p-8 rounded-2xl shadow-xl transition transform hover:scale-[1.02] duration-300 relative overflow-hidden">
        <div className="absolute top-[-50px] right-[-50px] w-40 h-40 rounded-full bg-white opacity-10"></div>
        
        <div className="mb-4">
            <h3 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center">
                <CalendarCheckIcon className="w-6 h-6 mr-2 text-yellow-300" />
                Upcoming Appointment
            </h3>
            <p className="text-sm font-medium text-yellow-300 mt-0.5">Your Planning Partner</p>
        </div>

        <p className="text-sm font-medium opacity-80 mb-1">Service: {booking.service}</p>
        <p className="text-sm font-medium opacity-80 mb-4">Shop: {booking.shop}</p>
        
        <div className="flex justify-between items-end border-t border-white border-opacity-30 pt-4">
            <div>
                <p className="text-3xl md:text-4xl font-extrabold">{booking.date}</p>
                <p className="text-base font-semibold">{booking.time}</p>
            </div>
            <button onClick={onViewDetails} className="bg-white text-indigo-700 font-bold py-2 px-4 rounded-full shadow-md hover:bg-indigo-100 transition duration-150">
                View Details
            </button>
        </div>
    </div>
);

const QuickLinksGrid = ({ onNavigate }) => {
    const links = [
        { title: "Book New Service", desc: "Find a perfect vendor for your next event.", color: "bg-green-500", icon: ClipboardListIcon, page: "services" },
        { title: "Edit Profile", desc: "Update your contact and payment details.", color: "bg-blue-500", icon: UserCircleIcon, page: "profile" },
        { title: "View Transaction History", desc: "Review all past payments and receipts.", color: "bg-yellow-500", icon: TagsIcon, page: "transactions" },
        { title: "Contact Support", desc: "Get help with any issue or query.", color: "bg-red-500", icon: StarIcon, page: "support" },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {links.map((link) => (
                <button 
                    key={link.title} 
                    onClick={() => onNavigate(link.page)}
                    className={`p-5 rounded-xl text-white shadow-lg transition transform hover:-translate-y-1 duration-200 text-left ${link.color}`}
                >
                    <link.icon className="w-8 h-8 mb-2" />
                    <h4 className="text-lg font-bold">{link.title}</h4>
                    <p className="text-sm opacity-90">{link.desc}</p>
                </button>
            ))}
        </div>
    );
};

const CustomerDashBoard = () => {
    const [activeLink, setActiveLink] = useState('Home');
    
    const handleNavigation = (page) => {
        console.log(`Navigating to: ${page}`);
        setActiveLink(page.charAt(0).toUpperCase() + page.slice(1));
    };

    const handleLogout = () => {
        console.log("User logged out");
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
            
            <header className="fixed top-0 left-0 right-0 z-40 bg-white shadow-lg border-b border-indigo-100">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    
                    <button onClick={() => handleNavigation('home')} className="flex items-center space-x-2">
                        <span className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">PlanMate</span>
                    </button>

                    <nav className="hidden md:flex space-x-6 lg:space-x-8">
                        {navItems.map((item) => (
                            <button 
                                key={item.name}
                                onClick={() => handleNavigation(item.href)}
                                className={`flex items-center space-x-1 py-1 text-base font-semibold transition duration-150 ease-in-out 
                                    ${activeLink === item.name 
                                        ? 'text-indigo-600 border-b-2 border-indigo-600' 
                                        : 'text-gray-500 hover:text-indigo-600'
                                    }`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.name}</span>
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center space-x-4">
                        <button onClick={() => handleNavigation('profile')} className="h-10 w-10 hover:opacity-80 transition">
                            <UserCircleIcon className="w-full h-full text-indigo-600" />
                        </button>
                        <button 
                            onClick={handleLogout}
                            className="text-sm font-semibold text-red-600 hover:text-white hover:bg-red-600 border border-red-600 px-3 py-1 rounded-lg transition duration-200 hidden md:inline"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>
            
            <main className="flex-grow pt-24 container mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                
                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-8">Dashboard Overview</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    
                    <div className="lg:col-span-1">
                        <UpcomingBookingCard booking={upcomingBooking} onViewDetails={() => handleNavigation('bookings')} />
                    </div>

                    <div className="lg:col-span-2 bg-white p-8 md:p-10 rounded-2xl shadow-xl border border-indigo-100">
                        <div className="grid md:grid-cols-2 gap-6 items-center">
                            
                            <div className="h-64 rounded-xl overflow-hidden shadow-md">
                                <img 
                                    src="https://images.unsplash.com/photo-1519167758481-83f29da8c2b0?w=800" 
                                    alt="Event planning"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            
                            <div className="flex flex-col justify-center space-y-3">
                                <p className="text-lg font-semibold text-indigo-600">Welcome Back!</p>
                                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Your Planning Partner</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    Beautiful command center for planning every event. From here you can view and manage upcoming bookings, explore tailored service recommendations, and snag seasonal offers all in one place.
                                </p>
                                <button onClick={() => handleNavigation('services')} className="self-start bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-5 rounded-lg transition duration-200 shadow-md">
                                    Browse Services
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
                    <QuickLinksGrid onNavigate={handleNavigation} />
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-indigo-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                        <MapPinIcon className="w-6 h-6 mr-2 text-red-500" />
                        Popular Services Near You
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        {['Cake Artists', 'Decorators', 'DJs & Music', 'Wedding Cars'].map((service) => (
                            <button 
                                key={service} 
                                onClick={() => handleNavigation('services')}
                                className="p-4 border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition duration-200 bg-gray-50 text-gray-700 hover:bg-indigo-50 hover:border-indigo-300"
                            >
                                {service}
                            </button>
                        ))}
                    </div>
                </div>

            </main>

            <footer className="bg-gray-900 text-white py-12">
               <div className="container mx-auto px-4">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-gray-700 pb-8 mb-8">
                        <div>
                            <h3 className="text-xl font-semibold mb-4">Contact Info</h3>
                            <div className="space-y-2 text-gray-400">
                                <p className="flex items-center space-x-2"><span>📞</span><span>+94768762763</span></p>
                                <p className="flex items-center space-x-2"><span>✉️</span><span>planmate@gmail.com</span></p>
                                <p className="flex items-center space-x-2"><span>📍</span><span>Matara, Sri Lanka</span></p>
                            </div>
                        </div>
                        <div className="md:text-right">
                            <h3 className="text-xl font-semibold mb-4">Follow Us</h3>
                            <div className="flex justify-start md:justify-end space-x-4">
                                <a href="#" className="text-gray-400 hover:text-white transition-colors">Facebook</a>
                                <a href="#" className="text-gray-400 hover:text-white transition-colors">Twitter</a>
                                <a href="#" className="text-gray-400 hover:text-white transition-colors">Instagram</a>
                            </div>
                        </div>
                   </div>
                   <div className="text-center text-gray-500 text-sm">
                       <p>© 2025 PlanMate. All rights reserved.</p>
                   </div>
               </div>
            </footer>
            
        </div>
    );
};

export default CustomerDashBoard;