import React, { useState, useEffect, useRef } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';

const Landing = () => {
    const [isLoginOverlayActive, setIsLoginOverlayActive] = useState(false);
    const [isRegisterOverlayActive, setIsRegisterOverlayActive] = useState(false);
    const [isForgotPasswordActive, setIsForgotPasswordActive] = useState(false);
    const [isResetPasswordActive, setIsResetPasswordActive] = useState(false);
    const [isNavbarHidden, setIsNavbarHidden] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeTab, setActiveTab] = useState('customer');
    const [isResetting, setIsResetting] = useState(false);
    const lastScrollY = useRef(0);

    // Individual state for each form to prevent data persistence
    const [loginData, setLoginData] = useState({
        email: '',
        password: '',
        userType: 'customer'
    });

    const [registerData, setRegisterData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        userType: 'customer'
    });

    const [resetPasswordData, setResetPasswordData] = useState({
        newPassword: '',
        confirmNewPassword: ''
    });

    const [contactData, setContactData] = useState({
        name: '',
        email: '',
        message: ''
    });

    // Individual state for errors and UI
    const [loginError, setLoginError] = useState('');
    const [registerError, setRegisterError] = useState('');
    const [registerSuccess, setRegisterSuccess] = useState('');
    const [contactError, setContactError] = useState('');
    const [contactSuccess, setContactSuccess] = useState('');
    const [forgotPasswordError, setForgotPasswordError] = useState('');
    const [forgotPasswordSuccess, setForgotPasswordSuccess] = useState('');
    const [resetPasswordError, setResetPasswordError] = useState('');
    const [resetPasswordSuccess, setResetPasswordSuccess] = useState('');
    
    // Individual state for password visibility
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showRegisterPassword, setShowRegisterPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
    
    // Individual state for forgot password
    const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
    const [resetEmailSent, setResetEmailSent] = useState(false);
    const [resetToken, setResetToken] = useState('');

    useEffect(() => {
        AOS.init({
            duration: 1000,
            once: false,
            mirror: true,
        });
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            setScrolled(currentScrollY > 50);
            
            if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
                setIsNavbarHidden(true);
            } else {
                setIsNavbarHidden(false);
            }
            lastScrollY.current = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSmoothScroll = (e, targetId) => {
        e.preventDefault();
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    };

    // Clear all form data functions
    const clearLoginForm = () => {
        setLoginData({
            email: '',
            password: '',
            userType: 'customer'
        });
        setLoginError('');
        setShowLoginPassword(false);
    };

    const clearRegisterForm = () => {
        setRegisterData({
            fullName: '',
            email: '',
            password: '',
            confirmPassword: '',
            userType: 'customer'
        });
        setRegisterError('');
        setRegisterSuccess('');
        setShowRegisterPassword(false);
        setShowConfirmPassword(false);
    };

    const clearContactForm = () => {
        setContactData({
            name: '',
            email: '',
            message: ''
        });
        setContactError('');
        setContactSuccess('');
    };

    const clearForgotPasswordForm = () => {
        setForgotPasswordEmail('');
        setForgotPasswordError('');
        setForgotPasswordSuccess('');
        setResetEmailSent(false);
        setIsResetting(false);
    };

    const clearResetPasswordForm = () => {
        setResetPasswordData({
            newPassword: '',
            confirmNewPassword: ''
        });
        setResetPasswordError('');
        setResetPasswordSuccess('');
        setShowNewPassword(false);
        setShowConfirmNewPassword(false);
        setIsResetting(false);
    };

    // Updated Login Handler with Dashboard Redirect
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginError('');
        
        try {
            console.log('Attempting login...', loginData);
            
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(loginData),
            });

            const data = await response.json();
            console.log('Login response:', data);

            if (response.ok && data.success) {
                // Save token to localStorage
                localStorage.setItem('userToken', data.data.token);
                localStorage.setItem('userData', JSON.stringify(data.data));
                
                // Show success message
                alert('Login successful! Redirecting to dashboard...');
                
                // Clear login form
                clearLoginForm();
                closeLoginOverlay();
                
                // Redirect to appropriate dashboard based on userType
                setTimeout(() => {
                    const userType = data.data.userType || loginData.userType;
                    console.log('Redirecting user type:', userType);
                    
                    if (userType === 'customer') {
                        window.location.href = '/customer-dashboard';
                    } else if (userType === 'shopOwner') {
                        window.location.href = '/vendor-dashboard';
                    } else {
                        // Fallback to customer dashboard if userType is not specified
                        window.location.href = '/customer-dashboard';
                    }
                }, 1000);
                
            } else {
                setLoginError(data.message || 'Login failed. Please check your credentials.');
            }
        } catch (error) {
            console.error('Login error:', error);
            setLoginError('Network error. Please make sure the server is running.');
        }
    };

    // Updated Register Handler - Only register, don't auto-login
    const handleRegister = async (e) => {
        e.preventDefault();
        setRegisterError('');
        setRegisterSuccess('');
        
        // Basic validation
        if (registerData.password !== registerData.confirmPassword) {
            setRegisterError("Passwords don't match!");
            return;
        }

        if (registerData.password.length < 6) {
            setRegisterError("Password must be at least 6 characters long!");
            return;
        }

        try {
            console.log('Attempting registration...', registerData);
            
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fullName: registerData.fullName,
                    email: registerData.email,
                    password: registerData.password,
                    userType: registerData.userType
                }),
            });

            const data = await response.json();
            console.log('Register response:', data);

            if (response.ok && data.success) {
                setRegisterSuccess('User registered successfully! Please login with your credentials.');
                
                // Clear register form and open login after delay
                setTimeout(() => {
                    clearRegisterForm();
                    closeRegisterOverlay();
                    openLoginOverlay();
                }, 2000);
                
            } else {
                setRegisterError(data.message || 'Registration failed. Please try again.');
            }
        } catch (error) {
            console.error('Registration error:', error);
            setRegisterError('Network error. Please make sure the server is running.');
        }
    };

    // Updated Contact Handler with proper clearing
    const handleContactSubmit = async (e) => {
        e.preventDefault();
        setContactError('');
        setContactSuccess('');
        
        // Basic validation
        if (!contactData.name || !contactData.email || !contactData.message) {
            setContactError('Please fill in all fields');
            return;
        }

        if (!/\S+@\S+\.\S+/.test(contactData.email)) {
            setContactError('Please enter a valid email address');
            return;
        }

        try {
            console.log('Sending contact message...', contactData);
            
            const response = await fetch('http://localhost:5000/api/messages/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(contactData),
            });

            const data = await response.json();
            console.log('Contact response:', data);

            if (response.ok && data.success) {
                setContactSuccess('Message sent successfully! We will get back to you soon.');
                
                // Clear contact form immediately after successful submission
                clearContactForm();
                
                // Clear success message after 3 seconds
                setTimeout(() => {
                    setContactSuccess('');
                }, 3000);
                
            } else {
                setContactError(data.message || 'Failed to send message. Please try again.');
            }
        } catch (error) {
            console.error('Contact form error:', error);
            setContactError('Network error. Please try again later.');
        }
    };

    // Updated Forgot Password Handler
    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setForgotPasswordError('');
        setForgotPasswordSuccess('');
        
        if (!forgotPasswordEmail) {
            setForgotPasswordError('Please enter your email address');
            return;
        }

        if (!/\S+@\S+\.\S+/.test(forgotPasswordEmail)) {
            setForgotPasswordError('Please enter a valid email address');
            return;
        }

        setIsResetting(true);

        try {
            console.log('Sending password reset request...', forgotPasswordEmail);
            
            const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: forgotPasswordEmail
                }),
            });

            const data = await response.json();
            console.log('Forgot password response:', data);

            if (response.ok && data.success) {
                setForgotPasswordSuccess(data.message);
                setResetEmailSent(true);
                
                // Simulate sending email (in production, this would be real)
                setTimeout(() => {
                    // Generate a mock reset token for demo purposes
                    const mockToken = 'reset_' + Math.random().toString(36).substr(2, 9);
                    setResetToken(mockToken);
                    
                    // In production, this would come from the email link
                    // For demo, we'll auto-proceed to reset password
                    setIsForgotPasswordActive(false);
                    setIsResetPasswordActive(true);
                }, 2000);
                
            } else {
                setForgotPasswordError(data.message || 'Failed to send reset email. Please try again.');
            }
        } catch (error) {
            console.error('Forgot password error:', error);
            setForgotPasswordError('Network error. Please try again.');
        } finally {
            setIsResetting(false);
        }
    };

    // Reset Password Handler
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setResetPasswordError('');
        setResetPasswordSuccess('');
        
        // Validation
        if (resetPasswordData.newPassword !== resetPasswordData.confirmNewPassword) {
            setResetPasswordError("Passwords don't match!");
            return;
        }

        if (resetPasswordData.newPassword.length < 6) {
            setResetPasswordError("Password must be at least 6 characters long!");
            return;
        }

        setIsResetting(true);

        try {
            console.log('Resetting password with token:', resetToken);
            
            const response = await fetch(`http://localhost:5000/api/auth/reset-password/${resetToken}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    password: resetPasswordData.newPassword
                }),
            });

            const data = await response.json();
            console.log('Reset password response:', data);

            if (response.ok && data.success) {
                setResetPasswordSuccess(data.message);
                
                // Clear form and close modal after success
                setTimeout(() => {
                    setIsResetPasswordActive(false);
                    clearResetPasswordForm();
                    
                    // Open login modal
                    openLoginOverlay();
                }, 3000);
                
            } else {
                setResetPasswordError(data.message || 'Failed to reset password. Please try again.');
            }
        } catch (error) {
            console.error('Reset password error:', error);
            setResetPasswordError('Network error. Please try again.');
        } finally {
            setIsResetting(false);
        }
    };

    const openLoginOverlay = () => {
        setIsLoginOverlayActive(true);
        setIsRegisterOverlayActive(false);
        setIsForgotPasswordActive(false);
        setIsResetPasswordActive(false);
        clearLoginForm();
    };

    const closeLoginOverlay = () => {
        setIsLoginOverlayActive(false);
        clearLoginForm();
    };

    const openRegisterOverlay = () => {
        setIsRegisterOverlayActive(true);
        setIsLoginOverlayActive(false);
        setIsForgotPasswordActive(false);
        setIsResetPasswordActive(false);
        clearRegisterForm();
    };

    const closeRegisterOverlay = () => {
        setIsRegisterOverlayActive(false);
        clearRegisterForm();
    };

    const openForgotPasswordOverlay = () => {
        setIsForgotPasswordActive(true);
        setIsLoginOverlayActive(false);
        setIsResetPasswordActive(false);
        clearForgotPasswordForm();
    };

    const closeForgotPasswordOverlay = () => {
        setIsForgotPasswordActive(false);
        clearForgotPasswordForm();
    };

    const openResetPasswordOverlay = () => {
        setIsResetPasswordActive(true);
        setIsForgotPasswordActive(false);
        clearResetPasswordForm();
    };

    const closeResetPasswordOverlay = () => {
        setIsResetPasswordActive(false);
        clearResetPasswordForm();
    };

    // Password visibility toggle functions
    const toggleLoginPasswordVisibility = () => {
        setShowLoginPassword(!showLoginPassword);
    };

    const toggleRegisterPasswordVisibility = () => {
        setShowRegisterPassword(!showRegisterPassword);
    };

    const toggleConfirmPasswordVisibility = () => {
        setShowConfirmPassword(!showConfirmPassword);
    };

    const toggleNewPasswordVisibility = () => {
        setShowNewPassword(!showNewPassword);
    };

    const toggleConfirmNewPasswordVisibility = () => {
        setShowConfirmNewPassword(!showConfirmNewPassword);
    };

    return (
        <div className="font-['Inter']">
            {/* Navigation Bar */}
            <nav
                className={`fixed top-0 w-full z-[999] transition-all duration-300 ease-in-out ${
                isNavbarHidden ? "-translate-y-full" : "translate-y-0"
                } bg-[rgba(58,74,63,0.85)] 800/85 text-white dark:bg-black/80 backdrop-blur-md shadow-lg font-weight: bold font-family: 'Segoe UI', sans-serif`}
            >
                <div className="max-w-[1400px] mx-auto flex items-center justify-between p-4 lg:px-8">
                {/* Logo + Brand Name */}
                <a
                    href="#home"
                    onClick={(e) => handleSmoothScroll(e, "home")}
                    className="flex items-center space-x-2 text-4xl font-bold font-['Baskerville Old Face', sans-serif] text-white"
                >
                    <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-9 h-9 text-indigo-400"
                    >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 7V3m8 4V3m-9 8h10m-9 8h8a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                    </svg>
                    <span>PlanMate</span>
                </a>

                {/* Navigation Links */}
                <ul className="hidden md:flex space-x-6 list-none p-0 m-0">
                    <li>
                    <a
                        href="#home"
                        onClick={(e) => handleSmoothScroll(e, "home")}
                        className="relative text-1.5xl font-bold pb-1 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full hover:text-white"
                    >
                        Home
                    </a>
                    </li>
                    <li>
                    <a
                        href="#about"
                        onClick={(e) => handleSmoothScroll(e, "about")}
                        className="relative text-1.5xl font-bold pb-1 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full hover:text-white"
                    >
                        About
                    </a>
                    </li>
                    <li>
                    <a
                        href="#services"
                        onClick={(e) => handleSmoothScroll(e, "services")}
                        className="relative text-1.5xl font-bold pb-1 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full hover:text-white"
                    >
                        Services
                    </a>
                    </li>
                    <li>
                    <a
                        href="#contact"
                        onClick={(e) => handleSmoothScroll(e, "contact")}
                        className="relative text-1.5xl font-bold pb-1 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full hover:text-white"
                    >
                        Contact
                    </a>
                    </li>
                </ul>

                {/* Login / Register Buttons */}
                <div className="flex items-center gap-4">
                    <button
                    onClick={openLoginOverlay}
                    className={`px-5 py-2 font-semibold transition-all duration-300 rounded-lg ${
                    scrolled
                        ? "text-gray-700 hover:text-indigo-600"
                        : "text-white hover:text-indigo-300"
                    }`}
                    >
                    Log In
                    </button>
                    <button
                    onClick={openRegisterOverlay}
                    className="px-6 py-2.5 font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
                    >
                    Get Started
                    </button>
                </div>
                </div>
            </nav>

            {/* Home Section */}
            <section
                id="home"
                className="relative min-h-screen flex items-center justify-center text-white section-padding overflow-hidden"
            >
                {/* Background Video */}
                <video
                className="absolute inset-0 w-full h-full object-cover"
                src="/14114596_1920_1080_25fps.mp4"
                autoPlay
                muted
                loop
                playsInline
                ></video>

                {/* Overlay for readability */}
                <div className="absolute inset-0 bg-black/50"></div>

                {/* Hero Content */}
                <div className="relative z-10 text-center px-4" data-aos="fade-up">
                <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
                    Plan Your Perfect Event with{" "}
                    <span className="text-indigo-300">PlanMate</span>
                </h1>
                <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
                    Discover and compare event services in Matara, Sri Lanka, tailored to your
                    location, category, event type, and budget.
                </p>
                <a
                    href="#services"
                    onClick={(e) => handleSmoothScroll(e, "services")}
                    className="bg-white text-indigo-600 px-10 py-3 rounded-full text-lg font-semibold hover:bg-gray-100 transition-transform transform hover:scale-105 shadow-lg"
                >
                    Explore Services
                </a>
                </div>
            </section>

            <br></br> <br></br> <br></br>

            {/* Welcome Text */}
            <h1
                className="text-4xl font-bold font-['Agency_FB',cursive] text-indigo-700 dark:text-indigo-400 tracking-wide drop-shadow-[2px_2px_6px_rgba(0,119,124,0.3)] mb-8 text-center transition-all duration-700 ease-in-out"
                data-aos="zoom-in"
            >
                Welcome to{" "}
                <span className="font-['Agency_FB',sans-serif] text-indigo-700 dark:text-indigo-400 font-extrabold uppercase">
                PlanMate
                </span>
            </h1>

            <p
                className="max-w-[900px] mx-auto mb-8 text-[1.125rem] leading-[1.75rem] text-gray-700 dark:text-gray-300 text-left"
                data-aos="fade-up"
            >
                Your trusted guide to planning unforgettable moments. Whether you're
                organizing a wedding, corporate event, or private celebration, we connect
                you with Matara's finest venues, caterers, decorators, and more all in one
                place. Discover handpicked service providers, compare real reviews, and
                book everything you need with confidence and ease. From coastal villas to
                garden ceremonies, we bring your vision to life with trusted local talent
                and transparent pricing. PlanMate is where meaningful memories begin. Start
                your journey with us and let your celebration unfold exactly the way you
                imagined it.
            </p>

            {/* About Section */}
            <section id="about" className="bg-white dark:bg-gray-900 transition-colors duration-300 section-padding">
                <div className="container mx-auto px-7 py-20 relative">
                {/* Blurred Background Image with Overlay */}
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('https://media-cdn.tripadvisor.com/media/photo-s/15/98/63/64/patio.jpg')` }}>
                    <div className="absolute inset-0 bg-white bg-opacity-100 dark:bg-gray-900 dark:bg-opacity-100 backdrop-blur-md"></div>
                </div>
        
                {/* About Section Heading (Centered) */}
                <div className="relative z-10 text-center mb-12">
                    <h2 className="text-5xl font-bold text-indigo-700 dark:text-indigo-400" data-aos="fade-down">About PlanMate</h2>
                </div>

                {/* Content Wrapper */}
                <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center mb-12">
                    <div data-aos="fade-right" className="text-gray-800 dark:text-gray-200">
                    <p className="text-lg leading-relaxed">
                        A modern event planning platform that simplifies the process of organizing special occasions by connecting users with trusted local service providers in one easy-to-use system. From weddings and birthday parties to corporate functions and private events, users can compare venues, catering options, decorators, and photographers without browsing multiple websites or making endless phone calls. The platform also supports local businesses by helping them showcase their services, attract new clients, and grow their brands. By offering real customer reviews, exclusive offers, and a streamlined booking experience, PlanMate aims to make unforgettable events easier to plan while saving time, money, and stress.
                    </p>
                    </div>
                    <div className="flex justify-center" data-aos="fade-left">
                    <img src='https://media-cdn.tripadvisor.com/media/photo-s/15/98/63/64/patio.jpg' alt="About PlanMate" className="rounded-lg shadow-xl w-full max-w-md" />
                    </div>
                </div>

                {/* Vision & Mission Section */}
                <div className="relative z-10 grid md:grid-cols-2 gap-8 mt-12">
                    {/* Vision Block */}
                    <div 
                    className="p-8 rounded-2xl bg-gradient-to-br via-purple-50 to-pink-50 border border-purple-100 shadow-md hover:shadow-xl transition-shadow duration-300"
                    data-aos="fade-up"                  
                    >
                    <h3 className="text-2xl font-bold text-indigo-600 mb-4">Vision</h3>
                    <p className="text-gray-400">
                        To become the go-to digital event planning platform that connects people with reliable, budget-friendly service providers tailored to their specific location and occasion.
                    </p>
                    </div>
                    {/* Mission Block */}
                    <div
                    className="p-8 rounded-2xl bg-gradient-to-br via-purple-50 to-pink-50 border border-purple-100 shadow-md hover:shadow-xl transition-shadow duration-300"
                    data-aos="fade-up"   
                    >
                    <h3 className="text-2xl font-bold text-indigo-600 mb-4">Mission</h3>
                    <p className="text-gray-400">
                        Empower customers by making event planning smarter, faster, and more accessible. We support local service providers and help customers compare, customize, and confirm bookings with ease.
                    </p>
                    </div>
                </div>
                </div>
            </section>

            {/* Services Section */}
            <section id="services" className="py-20 px-6 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
                <div className="max-w-7xl mx-auto">
                <h2
                    className="text-5xl font-black text-center text-indigo-600 dark:text-indigo-400 mb-16"
                    data-aos="fade-down"
                >
                    Our Services
                </h2>

                <div className="grid md:grid-cols-2 gap-10">
                {/* Venues */}
                    <div
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                    data-aos="fade-up"
                    >
                    <img
                        src="https://imgs.search.brave.com/1Gxz6XdwvtbZR7DzSxQs1uklMfPZrFuHQgFi-1hOnpI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5pc3RvY2twaG90/by5jb20vaWQvMTMw/NTE0NjY0OC9waG90/by9wbGFjZS1mb3It/d2VkZGluZy1jZXJl/bW9ueS13aXRoLXdl/ZGRpbmctYXJjaC1k/ZWNvcmF0ZWQtd2l0/aC1wYWxtLWxlYXZl/cy1vcmNoaWQtZmxv/d2Vycy1hbmQuanBn/P3M9NjEyeDYxMiZ3/PTAmaz0yMCZjPWhk/SEsySmV6b1p2Z2ZC/SVk1SVR6M2RwS1c3/X2hVdHNUZ293M1Uw/amdZRnM9"
                        alt="Venues"
                        className="w-full h-56 object-cover rounded-xl mb-6"
                    />
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 group-hover:text-indigo-600 transition-colors">
                        Venues
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        Whether you're dreaming of a romantic garden ceremony, an elegant indoor banquet, or a serene beachfront celebration, our curated selection of venues offers the perfect setting for your special day. Each location is handpicked for its beauty, convenience, and atmosphere ensuring a truly unforgettable experience for you and your guests.
                    </p>
                    </div>

                {/* Catering */}
                    <div
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                    data-aos="fade-up"
                    data-aos-delay="100"
                    >
                    <img
                        src="https://imgs.search.brave.com/NyFkAhn7G75eMYWiPcIDWPp7QNCom_OW71aZdNz7Pb4/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zdC5k/ZXBvc2l0cGhvdG9z/LmNvbS80NDU5NzUz/LzU0MzQ2L2kvNDUw/L2RlcG9zaXRwaG90/b3NfNTQzNDY2MDE0/LXN0b2NrLXBob3Rv/LWZvb2QtYnVmZmV0/LWNhdGVyaW5nLWRp/bmluZy1lYXRpbmcu/anBn"
                        alt="Catering"
                        className="w-full h-56 object-cover rounded-xl mb-6"
                    />
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 group-hover:text-indigo-600 transition-colors">
                        Catering
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        Food is one of the most memorable elements of any event and at PlanMate, we treat it as a centerpiece. Our catering partners offer an impressive variety of cuisines, from traditional Sri Lankan dishes to international gourmet spreads. Every dish is prepared with fresh, high-quality ingredients to delight your guests and enhance your event's experience.
                    </p>
                    </div>

                {/* Decorations */}
                    <div
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                    data-aos="fade-up"
                    data-aos-delay="200"
                    >
                    <img
                        src="https://imgs.search.brave.com/KHcTe9BCxL1RxQQ9hHn9svlItwCe9IpD-Nmc1gOZepQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS1hcGkueG9ncnAu/Y29tL2ltYWdlcy8y/MGM5MThlMy05NTFj/LTRhYzAtOTFlYS1h/YjU1ZWRhYTVkNTB-/cnNfNzY4LmgtY3Jf/MC4wLjEzMDQuOTc4"
                        alt="Decorations"
                        className="w-full h-56 object-cover rounded-xl mb-6"
                    />
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 group-hover:text-indigo-600 transition-colors">
                        Decorations
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        Decor sets the tone for your celebration, turning an ordinary space into something magical. Whether you envision a floral wonderland, rustic chic elegance, or vibrant traditional motifs, our decorators bring your style to life through color, lighting, and artistic design—creating picture-perfect backdrops that reflect your unique taste.
                    </p>
                    </div>

                {/* Photography */}
                    <div
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                    data-aos="fade-up"
                    data-aos-delay="300"
                    >
                    <img
                        src="https://imgs.search.brave.com/FNyi7I6oVPeH0PQy2wTL9sflldrZBG-CaWx0z5Ne4_Q/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5pc3RvY2twaG90/by5jb20vaWQvMTM1/ODg0MzM5MS9waG90/by9hLW1hbi1waG90/b2dyYXBoZXItd2l0/aC1hLWNhbWVyYS10/YWtlcy1hLXBob3Rv/LWluLXRoZS1kYXJr/LWNvcHktc3BhY2Uu/anBnP3M9NjEyeDYx/MiZ3PTAmaz0yMCZj/PTZ3cE43eHRvOHQx/M0lTMURUTUNZMDVC/Wm1fZEdJbWc0S2cy/RHJqdGJZYnc9"
                        alt="Photography"
                        className="w-full h-56 object-cover rounded-xl mb-6"
                    />
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 group-hover:text-indigo-600 transition-colors">
                        Photography
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        Great photography captures more than just images—it preserves emotions and timeless moments. PlanMate connects you with expert photographers who specialize in event coverage, using the latest cinematic tools to ensure every detail is captured beautifully and every memory becomes a story worth reliving.
                    </p>
                    </div>
                </div>
                </div>
            </section>

            {/* Who We Serve Section */}
            <section className="py-20 px-6 bg-gray-50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h3 className="text-5xl font-black text-gray-900 mb-4">Who We Serve</h3>
                        <p className="text-xl text-gray-600">Empowering both planners and providers</p>
                    </div>

                    <div className="flex justify-center mb-8">
                        <div className="inline-flex rounded-lg border-2 border-indigo-200 bg-white p-1 shadow-md">
                            <button onClick={() => setActiveTab('customer')} className={`px-8 py-3 rounded-md font-bold transition-all ${activeTab === 'customer' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' : 'text-gray-700 hover:text-indigo-600'}`}>
                                Event Planners
                            </button>
                            <button onClick={() => setActiveTab('vendor')} className={`px-8 py-3 rounded-md font-bold transition-all ${activeTab === 'vendor' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' : 'text-gray-700 hover:text-indigo-600'}`}>
                                Service Providers
                            </button>
                        </div>
                    </div>

                    <div className="max-w-3xl mx-auto">
                        {activeTab === 'customer' ? (
                            <div className="bg-white rounded-2xl shadow-xl p-10 border-2 border-indigo-100">
                                <h4 className="text-3xl font-black text-indigo-600 mb-6">For Event Planners</h4>
                                <ul className="space-y-4">
                                    {[
                                        'Smart budget allocation across multiple service categories',
                                        'Instant matches with verified local vendors in Matara',
                                        'Access to exclusive special offers and promotions',
                                        'Review and rate services to help the community'
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-start">
                                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center mt-0.5">
                                                <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                                            </div>
                                            <span className="ml-4 text-gray-700 text-lg">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <button onClick={openRegisterOverlay} className="mt-8 w-full px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-2xl hover:scale-105 transition-all text-lg">
                                    Sign Up as Customer
                                </button>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl shadow-xl p-10 border-2 border-purple-100">
                                <h4 className="text-3xl font-black text-purple-600 mb-6">For Service Providers</h4>
                                <ul className="space-y-4">
                                    {[
                                        'Showcase your business to customers actively planning events',
                                        'Manage your services, pricing, and availability easily',
                                        'Create special offers to attract more bookings',
                                        'Build your reputation with customer reviews'
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-start">
                                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center mt-0.5">
                                                <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                                            </div>
                                            <span className="ml-4 text-gray-700 text-lg">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <button onClick={openRegisterOverlay} className="mt-8 w-full px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-2xl hover:scale-105 transition-all text-lg">
                                    Sign Up as Vendor
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </section>
            
            {/* Contact Section */}
            <section id="contact" className="py-20 px-6 bg-gradient-to-br from-indigo-600 to-purple-600">
                <div className="max-w-2xl mx-auto">
                    <h2 className="text-5xl font-black text-center text-white mb-12">Get In Touch</h2>
                    
                    {contactSuccess && (
                        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg text-center">
                            {contactSuccess}
                        </div>
                    )}
                    
                    {contactError && (
                        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
                            {contactError}
                        </div>
                    )}
                    
                    <form onSubmit={handleContactSubmit} className="space-y-6">
                        <div>
                            <input 
                                type="text" 
                                value={contactData.name}
                                onChange={(e) => setContactData({...contactData, name: e.target.value})}
                                placeholder="Your Name" 
                                className="w-full px-6 py-4 rounded-xl bg-white/10 backdrop-blur-lg border-2 border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50" 
                                required
                            />
                        </div>
                        <div>
                            <input 
                                type="email" 
                                value={contactData.email}
                                onChange={(e) => setContactData({...contactData, email: e.target.value})}
                                placeholder="Your Email" 
                                className="w-full px-6 py-4 rounded-xl bg-white/10 backdrop-blur-lg border-2 border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50" 
                                required
                            />
                        </div>
                        <div>
                            <textarea 
                                rows={6} 
                                value={contactData.message}
                                onChange={(e) => setContactData({...contactData, message: e.target.value})}
                                placeholder="Your Message" 
                                className="w-full px-6 py-4 rounded-xl bg-white/10 backdrop-blur-lg border-2 border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                                required
                            ></textarea>
                        </div>
                        <button type="submit" className="w-full py-4 bg-white text-indigo-600 rounded-xl font-bold hover:bg-gray-50 hover:scale-105 transition-all shadow-2xl text-lg">
                            Send Message
                        </button>
                    </form>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-3 gap-12 mb-12">
                        <div>
                            <div className="flex items-center space-x-2 mb-6">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-indigo-400">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10m-9 8h8a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <h3 className="text-2xl font-black">PlanMate</h3>
                            </div>
                            <p className="text-gray-400 leading-relaxed">
                                Your trusted partner for event planning in Matara, Sri Lanka. Making celebrations effortless and memorable.
                            </p>
                        </div>
                        
                        <div>
                            <h4 className="text-xl font-bold mb-6">Quick Links</h4>
                            <ul className="space-y-3 text-gray-400">
                                <li><button onClick={openLoginOverlay} className="hover:text-white transition-colors">Sign In</button></li>
                                <li><button onClick={openRegisterOverlay} className="hover:text-white transition-colors">Customer Registration</button></li>
                                <li><button onClick={openRegisterOverlay} className="hover:text-white transition-colors">Vendor Registration</button></li>
                                <li><button onClick={(e) => handleSmoothScroll(e, 'about')} className="hover:text-white transition-colors">About Us</button></li>
                            </ul>
                        </div>
                        
                        <div>
                            <h4 className="text-xl font-bold mb-6">Contact</h4>
                            <div className="space-y-3 text-gray-400">
                                <p className="flex items-center"><span className="mr-2">📞</span>+94768762763</p>
                                <p className="flex items-center"><span className="mr-2">✉️</span>planmate@gmail.com</p>
                                <p className="flex items-center"><span className="mr-2">📍</span>Matara, Sri Lanka</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="pt-8 border-t border-gray-800 text-center text-gray-400">
                        <p>© 2025 PlanMate. Making event planning effortless.</p>
                    </div>
                </div>
            </footer>

            {/* Login Modal */}
            {isLoginOverlayActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeLoginOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center space-x-3">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-indigo-600">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10m-9 8h8a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome Back</h2>
                            </div>
                            <button onClick={closeLoginOverlay} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        
                        {loginError && (
                            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {loginError}
                            </div>
                        )}
                        
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Email</label>
                                <input 
                                    type="email" 
                                    value={loginData.email}
                                    onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                                    placeholder="your.email@example.com" 
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Password</label>
                                <div className="relative">
                                    <input 
                                        type={showLoginPassword ? "text" : "password"}
                                        value={loginData.password}
                                        onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                                        placeholder="••••••••" 
                                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={toggleLoginPasswordVisibility}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showLoginPassword ? (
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
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Login as</label>
                                <select 
                                    value={loginData.userType}
                                    onChange={(e) => setLoginData({...loginData, userType: e.target.value})}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                >
                                    <option value="customer">Customer</option>
                                    <option value="shopOwner">Shop Owner</option>
                                </select>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <label className="flex items-center text-gray-700 dark:text-gray-300">
                                    <input type="checkbox" className="mr-2 rounded" />
                                    Remember me
                                </label>
                                <button 
                                    onClick={openForgotPasswordOverlay}
                                    className="text-indigo-600 hover:text-indigo-800 font-semibold"
                                >
                                    Forgot Password?
                                </button>
                            </div>
                            <button type="submit" className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all">
                                Log In
                            </button>
                            <p className="text-center text-gray-700 dark:text-gray-300 text-sm">
                                Don't have an account? <button type="button" onClick={openRegisterOverlay} className="text-indigo-600 font-bold hover:text-indigo-800">Sign up</button>
                            </p>
                        </form>
                    </div>
                </div>
            )}

            {/* Register Modal */}
            {isRegisterOverlayActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeRegisterOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center space-x-3">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-indigo-600">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                </svg>
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Join PlanMate</h2>
                            </div>
                            <button onClick={closeRegisterOverlay} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        
                        {registerError && (
                            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                {registerError}
                            </div>
                        )}

                        {registerSuccess && (
                            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                                {registerSuccess}
                            </div>
                        )}
                        
                        <form onSubmit={handleRegister} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                                <input 
                                    type="text" 
                                    value={registerData.fullName}
                                    onChange={(e) => setRegisterData({...registerData, fullName: e.target.value})}
                                    placeholder="Your Full Name" 
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Email</label>
                                <input 
                                    type="email" 
                                    value={registerData.email}
                                    onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                                    placeholder="your.email@example.com" 
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Password</label>
                                <div className="relative">
                                    <input 
                                        type={showRegisterPassword ? "text" : "password"}
                                        value={registerData.password}
                                        onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                                        placeholder="••••••••" 
                                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={toggleRegisterPasswordVisibility}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showRegisterPassword ? (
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
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Confirm Password</label>
                                <div className="relative">
                                    <input 
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={registerData.confirmPassword}
                                        onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                                        placeholder="••••••••" 
                                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={toggleConfirmPasswordVisibility}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showConfirmPassword ? (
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
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Register as</label>
                                <select 
                                    value={registerData.userType}
                                    onChange={(e) => setRegisterData({...registerData, userType: e.target.value})}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                >
                                    <option value="customer">Customer</option>
                                    <option value="shopOwner">Shop Owner</option>
                                </select>
                            </div>
                            <button type="submit" className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all">
                                Create Account
                            </button>
                            <p className="text-center text-gray-700 dark:text-gray-300 text-sm">
                                Already have an account? <button type="button" onClick={openLoginOverlay} className="text-indigo-600 font-bold hover:text-indigo-800">Log in</button>
                            </p>
                        </form>
                    </div>
                </div>
            )}

            {/* Forgot Password Modal */}
            {isForgotPasswordActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeForgotPasswordOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center space-x-3">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-indigo-600">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                </svg>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Reset Password</h2>
                            </div>
                            <button onClick={closeForgotPasswordOverlay} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        
                        {!resetEmailSent ? (
                            <>
                                <p className="text-gray-700 dark:text-gray-300 mb-6">
                                    Enter your email address and we'll send you a link to reset your password.
                                </p>
                                
                                {forgotPasswordError && (
                                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                        {forgotPasswordError}
                                    </div>
                                )}
                                
                                {forgotPasswordSuccess && (
                                    <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                                        {forgotPasswordSuccess}
                                    </div>
                                )}
                                
                                <form onSubmit={handleForgotPassword} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Email Address
                                        </label>
                                        <input 
                                            type="email" 
                                            value={forgotPasswordEmail}
                                            onChange={(e) => setForgotPasswordEmail(e.target.value)}
                                            placeholder="your.email@example.com" 
                                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                            required
                                            disabled={isResetting}
                                        />
                                    </div>
                                    
                                    <button 
                                        type="submit"
                                        disabled={isResetting}
                                        className={`w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all ${
                                            isResetting ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                                        }`}
                                    >
                                        {isResetting ? (
                                            <div className="flex items-center justify-center">
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                                Sending Reset Link...
                                            </div>
                                        ) : (
                                            'Send Reset Link'
                                        )}
                                    </button>
                                </form>
                                
                                <p className="text-center text-gray-700 dark:text-gray-300 text-sm mt-6">
                                    Remember your password?{' '}
                                    <button 
                                        onClick={openLoginOverlay} 
                                        className="text-indigo-600 font-bold hover:text-indigo-800"
                                        disabled={isResetting}
                                    >
                                        Back to Login
                                    </button>
                                </p>
                            </>
                        ) : (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Check Your Email</h3>
                                <p className="text-gray-600 mb-4">
                                    We've sent a password reset link to <strong>{forgotPasswordEmail}</strong>
                                </p>
                                <p className="text-gray-500 text-sm">
                                    Redirecting to password reset page...
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Reset Password Modal */}
            {isResetPasswordActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeResetPasswordOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center space-x-3">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-indigo-600">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Password</h2>
                            </div>
                            <button onClick={closeResetPasswordOverlay} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        
                        {resetPasswordSuccess ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Password Reset Successful!</h3>
                                <p className="text-gray-600 mb-4">
                                    {resetPasswordSuccess}
                                </p>
                                <p className="text-gray-500 text-sm">
                                    Redirecting to login...
                                </p>
                            </div>
                        ) : (
                            <>
                                <p className="text-gray-700 dark:text-gray-300 mb-6">
                                    Create a new password for your account. Make sure it's strong and secure.
                                </p>
                                
                                {resetPasswordError && (
                                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                                        {resetPasswordError}
                                    </div>
                                )}
                                
                                <form onSubmit={handleResetPassword} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <input 
                                                type={showNewPassword ? "text" : "password"}
                                                value={resetPasswordData.newPassword}
                                                onChange={(e) => setResetPasswordData({...resetPasswordData, newPassword: e.target.value})}
                                                placeholder="Enter new password" 
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                                required
                                                disabled={isResetting}
                                                minLength={6}
                                            />
                                            <button
                                                type="button"
                                                onClick={toggleNewPasswordVisibility}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                                disabled={isResetting}
                                            >
                                                {showNewPassword ? (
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
                                        <p className="text-xs text-gray-500 mt-1">
                                            Must be at least 6 characters long
                                        </p>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Confirm New Password
                                        </label>
                                        <div className="relative">
                                            <input 
                                                type={showConfirmNewPassword ? "text" : "password"}
                                                value={resetPasswordData.confirmNewPassword}
                                                onChange={(e) => setResetPasswordData({...resetPasswordData, confirmNewPassword: e.target.value})}
                                                placeholder="Confirm new password" 
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                                required
                                                disabled={isResetting}
                                            />
                                            <button
                                                type="button"
                                                onClick={toggleConfirmNewPasswordVisibility}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                                disabled={isResetting}
                                            >
                                                {showConfirmNewPassword ? (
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
                                    
                                    <button 
                                        type="submit"
                                        disabled={isResetting}
                                        className={`w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all ${
                                            isResetting ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                                        }`}
                                    >
                                        {isResetting ? (
                                            <div className="flex items-center justify-center">
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                                Resetting Password...
                                            </div>
                                        ) : (
                                            'Reset Password'
                                        )}
                                    </button>
                                </form>
                                
                                <p className="text-center text-gray-700 dark:text-gray-300 text-sm mt-6">
                                    Remember your password?{' '}
                                    <button 
                                        onClick={openLoginOverlay} 
                                        className="text-indigo-600 font-bold hover:text-indigo-800"
                                        disabled={isResetting}
                                    >
                                        Back to Login
                                    </button>
                                </p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Landing;  