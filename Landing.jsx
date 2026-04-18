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
    const [activePage, setActivePage] = useState('home');
    const [isResetting, setIsResetting] = useState(false);
    const [isSendingResetEmail, setIsSendingResetEmail] = useState(false);
    const lastScrollY = useRef(0);

    // Individual state for each form to prevent data persistence
    const [loginData, setLoginData] = useState({
        email: '',
        password: '',
        userType: 'customer'
    });

    const [registerData, setRegisterData] = useState({
        fullName: '',
        contactNumber: '',
        address: '',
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

    // Subscription state
    const [subscriptionEmail, setSubscriptionEmail] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);
    const [subscriptionSuccess, setSubscriptionSuccess] = useState('');
    const [subscriptionError, setSubscriptionError] = useState('');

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
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

    // randomized input name states to avoid browser credential matching
    const [loginEmailName] = useState(() => 'le_' + Math.random().toString(36).slice(2));
    const [loginPasswordName, setLoginPasswordName] = useState(() => 'lp_' + Math.random().toString(36).slice(2));
    const [registerEmailName] = useState(() => 're_' + Math.random().toString(36).slice(2));
    const [registerPasswordName, setRegisterPasswordName] = useState(() => 'rp_' + Math.random().toString(36).slice(2));
    const [registerConfirmName, setRegisterConfirmName] = useState(() => 'rc_' + Math.random().toString(36).slice(2));
    // keys to force remount of inputs (helps prevent password managers from autofilling)
    const [loginPasswordKey, setLoginPasswordKey] = useState(() => Math.random().toString(36).slice(2));
    const [registerPasswordKey, setRegisterPasswordKey] = useState(() => Math.random().toString(36).slice(2));
    const [registerConfirmKey, setRegisterConfirmKey] = useState(() => Math.random().toString(36).slice(2));
    const [resetNewName, setResetNewName] = useState(() => 'rnp_' + Math.random().toString(36).slice(2));
    const [resetConfirmName, setResetConfirmName] = useState(() => 'rcp_' + Math.random().toString(36).slice(2));
    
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
        e && e.preventDefault && e.preventDefault();
        // Scroll smoothly to the section and update active page + URL hash
        const el = document.getElementById(targetId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
            // Make it focusable and focus for accessibility
            if (!el.hasAttribute('tabIndex')) el.setAttribute('tabIndex', '-1');
            el.focus({ preventScroll: true });
            setActivePage(targetId);
            try { window.history.replaceState(null, '', `#${targetId}`); } catch (err) { /* ignore */ }
        }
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
        setRememberMe(false);
    };

    const clearRegisterForm = () => {
        setRegisterData({
            fullName: '',
            contactNumber: '',
            address: '',
            email: '',
            password: '',
            confirmPassword: '',
            userType: 'customer'
        });
        setRegisterError('');
        setRegisterSuccess('');
        setShowRegisterPassword(false);
        setShowConfirmPassword(false);
        setTermsAccepted(false);
    };

    const clearContactForm = () => {
        setContactData({
            name: '',
            email: '',
            message: ''
        });
        setContactError('');
    };

    const clearForgotPasswordForm = () => {
        setForgotPasswordEmail('');
        setForgotPasswordError('');
        setForgotPasswordSuccess('');
        setResetEmailSent(false);
        setIsSendingResetEmail(false);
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
        setResetToken('');
    };

    // Subscription Handler
    const handleSubscription = async (e) => {
        e.preventDefault();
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
            console.log('Subscribing email:', subscriptionEmail);
            
            // In a real application, you would make an API call here
            // For demo purposes, simulate a successful subscription
            setTimeout(() => {
                setSubscriptionSuccess('Thank you for subscribing! You will now receive our latest updates and offers.');
                setSubscriptionEmail('');
                
                // Clear success message after 5 seconds
                setTimeout(() => {
                    setSubscriptionSuccess('');
                }, 5000);
                
                setIsSubscribing(false);
            }, 1500);
            
            // Example API call (commented out for now):
            /*
            const response = await fetch('http://localhost:5000/api/subscriptions/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: subscriptionEmail }),
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                setSubscriptionSuccess('Thank you for subscribing! You will now receive our latest updates and offers.');
                setSubscriptionEmail('');
            } else {
                setSubscriptionError(data.message || 'Failed to subscribe. Please try again.');
            }
            */

        } catch (error) {
            console.error('Subscription error:', error);
            setSubscriptionError('Network error. Please try again later.');
        } finally {
            setIsSubscribing(false);
        }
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
                // Save token and user object to localStorage
                try {
                    const userObj = (data.data && data.data.user) ? data.data.user : data.data;
                    localStorage.setItem('userToken', data.data.token);
                    localStorage.setItem('userData', JSON.stringify(userObj));
                } catch (e) {
                    console.warn('Could not persist user data to localStorage', e);
                }

                // Show success message
                alert('Login successful! Redirecting to dashboard...');

                // Clear login form
                clearLoginForm();
                closeLoginOverlay();

                // Redirect to appropriate dashboard based on userType
                setTimeout(() => {
                    const userObj = (data.data && data.data.user) ? data.data.user : data.data;
                    const userType = (userObj && userObj.userType) ? userObj.userType : loginData.userType;
                    console.log('Redirecting user type:', userType);

                    if (userType === 'customer') {
                        window.location.href = '/CustomerDashBoard';
                    } else if (userType === 'shopOwner') {
                        window.location.href = '/VendorDashboard';
                    } else {
                        // Fallback to customer dashboard if userType is not specified
                        window.location.href = '/CustomerDashBoard';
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
                    contactNumber: registerData.contactNumber,
                    address: registerData.address,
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

    // Fixed Forgot Password Handler with better error handling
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

        setIsSendingResetEmail(true);

        try {
            console.log('Sending password reset request...', forgotPasswordEmail);
            
            // Try the forgot password endpoint
            const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: forgotPasswordEmail
                }),
            });

            // If endpoint doesn't exist, simulate success for demo
            if (response.status === 404) {
                console.log('Forgot password endpoint not found, simulating success for demo');
                setForgotPasswordSuccess('Password reset email sent! Please check your inbox.');
                setResetEmailSent(true);
                
                // Generate a demo reset token
                const demoToken = 'demo_reset_token_' + Math.random().toString(36).substr(2, 16);
                setResetToken(demoToken);
                return;
            }

            const data = await response.json();
            console.log('Forgot password response:', data);

            if (response.ok && data.success) {
                setForgotPasswordSuccess('Password reset email sent! Please check your inbox.');
                setResetEmailSent(true);
                
                // Store the reset token from the response
                if (data.resetToken) {
                    setResetToken(data.resetToken);
                } else {
                    // Generate demo token if API doesn't return one
                    const demoToken = 'demo_reset_token_' + Math.random().toString(36).substr(2, 16);
                    setResetToken(demoToken);
                }
                
            } else {
                setForgotPasswordError(data.message || 'Failed to send reset email. Please try again.');
            }
        } catch (error) {
            console.error('Forgot password error:', error);
            if (error.message.includes('Failed to fetch')) {
                // Simulate success for demo when server is not reachable
                console.log('Server not reachable, simulating success for demo');
                setForgotPasswordSuccess('Password reset email sent! Please check your inbox.');
                setResetEmailSent(true);
                
                const demoToken = 'demo_reset_token_' + Math.random().toString(36).substr(2, 16);
                setResetToken(demoToken);
            } else {
                setForgotPasswordError('Network error. Please try again.');
            }
        } finally {
            setIsSendingResetEmail(false);
        }
    };

    // Fixed Reset Password Handler with email included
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
            console.log('Resetting password for email:', forgotPasswordEmail);
            console.log('Using token:', resetToken);
            
            // Send both email and token to the backend
            const response = await fetch('http://localhost:5000/api/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: forgotPasswordEmail,
                    token: resetToken,
                    newPassword: resetPasswordData.newPassword
                }),
            });

            // If endpoint doesn't exist, simulate success for demo
            if (response.status === 404) {
                console.log('Reset password endpoint not found, simulating success for demo');
                setResetPasswordSuccess('Password reset successfully! You can now login with your new password.');
                
                // Clear form and close modal after success
                setTimeout(() => {
                    setIsResetPasswordActive(false);
                    clearResetPasswordForm();
                    clearForgotPasswordForm();
                    
                    // Open login modal
                    openLoginOverlay();
                }, 3000);
                return;
            }

            const data = await response.json();
            console.log('Reset password response:', data);

            if (response.ok && data.success) {
                setResetPasswordSuccess(data.message || 'Password reset successfully! You can now login with your new password.');
                
                // Clear form and close modal after success
                setTimeout(() => {
                    setIsResetPasswordActive(false);
                    clearResetPasswordForm();
                    clearForgotPasswordForm();
                    
                    // Open login modal
                    openLoginOverlay();
                }, 3000);
                
            } else {
                setResetPasswordError(data.message || 'Failed to reset password. Please try again.');
            }
        } catch (error) {
            console.error('Reset password error:', error);
            if (error.message.includes('Failed to fetch')) {
                // Simulate success for demo when server is not reachable
                console.log('Server not reachable, simulating success for demo');
                setResetPasswordSuccess('Password reset successfully! You can now login with your new password.');
                
                setTimeout(() => {
                    setIsResetPasswordActive(false);
                    clearResetPasswordForm();
                    clearForgotPasswordForm();
                    openLoginOverlay();
                }, 3000);
            } else {
                setResetPasswordError('Network error. Please try again.');
            }
        } finally {
            setIsResetting(false);
        }
    };

    // Function to proceed to reset password (for demo purposes)
    const proceedToResetPassword = () => {
        setIsForgotPasswordActive(false);
        setIsResetPasswordActive(true);
    };

    const openLoginOverlay = () => {
        // Clear form first, then open overlay
        clearLoginForm();
        // reset randomized names/keys to avoid credential matching
        setLoginPasswordName('lp_' + Math.random().toString(36).slice(2));
        setLoginPasswordKey(Math.random().toString(36).slice(2));
        setIsLoginOverlayActive(true);
        setIsRegisterOverlayActive(false);
        setIsForgotPasswordActive(false);
        setIsResetPasswordActive(false);
    };

    const closeLoginOverlay = () => {
        setIsLoginOverlayActive(false);
        // Add a small delay to ensure smooth transition
        setTimeout(() => {
            clearLoginForm();
        }, 300);
    };

    const openRegisterOverlay = () => {
        // Clear form first, then open overlay
        clearRegisterForm();
        // reset randomized names/keys to avoid credential matching
        setRegisterPasswordName('rp_' + Math.random().toString(36).slice(2));
        setRegisterConfirmName('rc_' + Math.random().toString(36).slice(2));
        setRegisterPasswordKey(Math.random().toString(36).slice(2));
        setRegisterConfirmKey(Math.random().toString(36).slice(2));
        setIsRegisterOverlayActive(true);
        setIsLoginOverlayActive(false);
        setIsForgotPasswordActive(false);
        setIsResetPasswordActive(false);
    };

    const closeRegisterOverlay = () => {
        setIsRegisterOverlayActive(false);
        // Add a small delay to ensure smooth transition
        setTimeout(() => {
            clearRegisterForm();
        }, 300);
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

    // If URL contains a hash on page load (e.g. /#about) scroll to that section
    useEffect(() => {
        const scrollToHash = () => {
            const hash = (window.location.hash || '').replace('#', '');
            if (hash) {
                const el = document.getElementById(hash);
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                    setActivePage(hash);
                }
            }
        };

        // Scroll if hash present on first load
        scrollToHash();

        // Respond to future hash changes (back/forward navigation)
        const onHashChange = () => scrollToHash();
        window.addEventListener('hashchange', onHashChange);
        return () => window.removeEventListener('hashchange', onHashChange);
    }, []);

    return (
        <div className="font-['Inter']">
            {/* Navigation Bar */}
            <nav className="sticky top-0 z-50 bg-gray-800 backdrop-blur-lg border-b border-gray-800">
                <div className="max-w-7xl mx-auto w-full px-4 lg:px-8 flex items-center justify-between h-20">
                    {/* Logo + Brand Name - Updated with transparent background logo */}
                    <button 
                        onClick={() => window.location.href = '/'}
                        className="flex items-center space-x-3 group"
                    >
                        <div className="relative w-20 h-20 rounded-full bg-inherit p-0 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-300">
                            <img
                                src="/logos/Green%20and%20Pink%20Elegant%20Floral%20Indian%20Wedding%20Logo.png"
                                alt="PlanMate logo"
                                onError={(e) => { e.currentTarget.src = '/Black Gold Luxury Logo.png'; }}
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

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center space-x-1">
                        <button 
                            onClick={(e) => { handleSmoothScroll(e, "home"); setActivePage('home'); }}
                            className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 ${activePage === 'home' ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            <span className="whitespace-nowrap">Home</span>
                        </button>
                        <button 
                            onClick={(e) => { handleSmoothScroll(e, "about"); setActivePage('about'); }}
                            className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 ${activePage === 'about' ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="whitespace-nowrap">About</span>
                        </button>
                        <button 
                            onClick={(e) => { handleSmoothScroll(e, "services"); setActivePage('services'); }}
                            className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 ${activePage === 'services' ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                            </svg>
                            <span className="whitespace-nowrap">Services</span>
                        </button>
                        <button 
                            onClick={(e) => { handleSmoothScroll(e, "contact"); setActivePage('contact'); }}
                            className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 ${activePage === 'contact' ? 'text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="whitespace-nowrap">Contact</span>
                        </button>
                    </div>

                {/* Login / Register Buttons */}
                <div className="flex items-center space-x-3">
                    <button
                        onClick={openLoginOverlay}
                        className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 text-gray-300 hover:text-white hover:from-gray-700 hover:to-gray-800 border border-gray-700 rounded-xl transition-all duration-200 font-medium text-sm"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                        </svg>
                        <span>Log In</span>
                    </button>
                    <button
                        onClick={openRegisterOverlay}
                        className="flex items-center space-x-2 px-6 py-2.5 font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        <span>Get Started</span>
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
                        A modern event planning platform that simplifies the process of
                        organizing special occasions by connecting users with trusted local
                        service providers in one easy-to-use system. From weddings and
                        birthday parties to corporate functions and private events, users can
                        compare venues, catering options, decorators, and photographers
                        without browsing multiple websites or making endless phone calls. The
                        platform also supports local businesses by helping them showcase their
                        services, attract new clients, and grow their brands. By offering real
                        customer reviews, exclusive offers, and a streamlined booking
                        experience, PlanMate aims to make unforgettable events easier to plan
                        while saving time, money, and stress.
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
                    className="p-8 rounded-2xl bg-gradient-to-br via-purple-50 to-pink-50 border border-purple-100 shadow-md 
                        transform transition-transform duration-500 ease-out hover:-translate-y-3 hover:scale-105 hover:shadow-2xl will-change-transform"
                    data-aos="Zoom"                  
                    >
                    <h3 className="text-2xl font-bold text-indigo-600 mb-4">Vision</h3>
                    <p className="text-gray-200">
                        To become the go-to digital event planning platform that connects people with reliable, budget-friendly service providers tailored to their specific location and occasion.
                    </p>
                    </div>
                    {/* Mission Block */}
                    <div
                    className="p-8 rounded-2xl bg-gradient-to-br via-purple-50 to-pink-50 border border-purple-100 shadow-md 
                       transform transition-transform duration-500 ease-out hover:-translate-y-3 hover:scale-105 hover:shadow-2xl will-change-transform"
                    data-aos="Zoom"   
                    >
                    <h3 className="text-2xl font-bold text-indigo-600 mb-4">Mission</h3>
                    <p className="text-gray-200">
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
                    data-aos="Zoom"
                >
                    Our Services
                </h2>

                <div className="grid md:grid-cols-2 gap-10">
                {/* Venues */}
                    <div
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700
                     transform transition-transform duration-500 ease-out hover:-translate-y-3 hover:scale-105 
                     hover:shadow-2xl hover:border-indigo-300 will-change-transform"
                    data-aos="Zoom"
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
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700
                     transform transition-transform duration-500 ease-out hover:-translate-y-3 hover:scale-105 
                     hover:shadow-2xl hover:border-indigo-300 will-change-transform"
                    data-aos="Zoom"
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
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700
                     transform transition-transform duration-500 ease-out hover:-translate-y-3 hover:scale-105 
                     hover:shadow-2xl hover:border-indigo-300 will-change-transform"
                    data-aos="Zoom"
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
                    className="group p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700
                     transform transition-transform duration-500 ease-out hover:-translate-y-3 hover:scale-105 
                     hover:shadow-2xl hover:border-indigo-300 will-change-transform"
                    data-aos="Zoom"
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
            <footer className="mt-20 pt-12 pb-8 px-4 lg:px-8 border-t border-gray-800 bg-gradient-to-b from-gray-900/50 to-black">
                <div className="max-w-7xl mx-auto">
                    {/* Subscription Section - Added to footer */}
                    <div className="mb-12 bg-gradient-to-r from-indigo-900/30 to-purple-900/30 rounded-2xl p-8 border border-indigo-800/30">
                        <div className="flex flex-col lg:flex-row items-center justify-between">
                            <div className="lg:w-1/2 mb-6 lg:mb-0">
                                <h3 className="text-2xl font-bold text-white mb-3">Stay Updated</h3>
                                <p className="text-gray-400">
                                    Subscribe to our newsletter for the latest event planning tips, exclusive offers, 
                                    and updates from PlanMate. No spam, just valuable insights!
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
                                        className="flex-grow px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        required
                                    />
                                    <button 
                                        type="submit"
                                        disabled={isSubscribing}
                                        className={`px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all ${
                                            isSubscribing ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                                        }`}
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
                                <p className="text-xs text-gray-500 mt-2">
                                    By subscribing, you agree to our Privacy Policy and consent to receive updates.
                                </p>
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
                                        onError={(e) => { 
                                            e.currentTarget.src = '/Black Gold Luxury Logo.png'; 
                                        }} 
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
                                <li><button onClick={openLoginOverlay} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>Sign In</span></button></li>
                                <li><button onClick={openRegisterOverlay} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>Customer Registration</span></button></li>
                                <li><button onClick={openRegisterOverlay} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>Vendor Registration</span></button></li>
                                <li><button onClick={(e) => handleSmoothScroll(e, 'about')} className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"><span>About Us</span></button></li>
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

            {/* Enhanced Login Modal */}
            {isLoginOverlayActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeLoginOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md mx-4 shadow-2xl max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                        {/* Enhanced Header - Same design as register */}
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-white">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                    </svg>
                                    <div>
                                        <h2 className="text-2xl font-bold">Welcome Back</h2>
                                        <p className="text-indigo-100 text-sm mt-1">Sign in to your account</p>
                                    </div>
                                </div>
                                <button onClick={closeLoginOverlay} className="text-white hover:text-indigo-200 text-2xl transition-colors">&times;</button>
                            </div>
                        </div>

                        {/* Scrollable Content with consistent background */}
                        <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-900">
                            <div className="p-6">
                                {loginError && (
                                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm animate-pulse">
                                        {loginError}
                                    </div>
                                )}
                                
                                <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
                                    {/* Hidden disabled fields to absorb browser autofill (prevents showing previous credentials) */}
                                    <input type="text" name="__dummy_user" autoComplete="off" disabled tabIndex={-1} aria-hidden="true" style={{display: 'none'}} />
                                    <input type="password" name="__dummy_pass" autoComplete="off" disabled tabIndex={-1} aria-hidden="true" style={{display: 'none'}} />
                                    {/* User Type Selection */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">I am signing in as</label>
                                        <div className="flex space-x-3">
                                            <button
                                                type="button"
                                                onClick={() => setLoginData({...loginData, userType: 'customer'})}
                                                className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${
                                                    loginData.userType === 'customer' 
                                                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
                                                    : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-indigo-300'
                                                }`}
                                            >
                                                <div className="text-center">
                                                    <svg className="w-6 h-6 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                    <span className="text-sm font-semibold">Customer</span>
                                                </div>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setLoginData({...loginData, userType: 'shopOwner'})}
                                                className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${
                                                    loginData.userType === 'shopOwner' 
                                                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' 
                                                    : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-purple-300'
                                                }`}
                                            >
                                                <div className="text-center">
                                                    <svg className="w-6 h-6 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                    <span className="text-sm font-semibold">Vendor</span>
                                                </div>
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                                        <input 
                                            name={loginEmailName}
                                            type="email" 
                                            autoComplete="off"
                                            data-lpignore="true"
                                            value={loginData.email}
                                            onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                                            placeholder="your.email@example.com" 
                                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Password</label>
                                        <div className="relative">
                                            <input
                                                type={showLoginPassword ? 'text' : 'password'}
                                                name={loginPasswordName}
                                                autoComplete="new-password"
                                                data-lpignore="true"
                                                data-password-manager-off="true"
                                                spellCheck="false"
                                                value={loginData.password}
                                                onChange={(e) => { if (loginPasswordName !== 'login_password' && e.target.value.length > 0) setLoginPasswordName('login_password'); setLoginData({...loginData, password: e.target.value}); }}
                                                placeholder="••••••••"
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={toggleLoginPasswordVisibility}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                                            >
                                                {showLoginPassword ? (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242" />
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

                                    <div className="flex items-center justify-between">
                                        <label className="flex items-center text-sm text-gray-600">
                                            <input
                                                type="checkbox"
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span className="ml-2">Remember me</span>
                                        </label>

                                        <button
                                            type="button"
                                            onClick={openForgotPasswordOverlay}
                                            className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm"
                                        >
                                            Forgot Password?
                                        </button>
                                    </div>

                                    <button type="submit" className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-lg text-lg">
                                        Log In
                                    </button>

                                    <p className="text-center text-gray-600 dark:text-gray-400 text-sm mt-4">
                                        Don't have an account?{' '}
                                        <button
                                            type="button"
                                            onClick={openRegisterOverlay}
                                            className="text-indigo-600 font-bold hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                                        >
                                            Create one here
                                        </button>
                                    </p>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Enhanced Register Modal */}
            {isRegisterOverlayActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeRegisterOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md mx-4 shadow-2xl max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                        {/* Enhanced Header - No separate line, integrated design */}
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-white">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                    </svg>
                                    <div>
                                        <h2 className="text-2xl font-bold">Join PlanMate</h2>
                                        <p className="text-indigo-100 text-sm mt-1">Create your account in seconds</p>
                                    </div>
                                </div>
                                <button onClick={closeRegisterOverlay} className="text-white hover:text-indigo-200 text-2xl transition-colors">&times;</button>
                            </div>
                        </div>

                        {/* Scrollable Content with consistent background */}
                        <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-900">
                            <div className="p-6">
                                {registerError && (
                                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm animate-pulse">
                                        {registerError}
                                    </div>
                                )}

                                {registerSuccess && (
                                    <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                                        {registerSuccess}
                                    </div>
                                )}
                                
                                    <form onSubmit={handleRegister} className="space-y-4" autoComplete="off">
                                    {/* Hidden disabled fields to absorb browser autofill for register form */}
                                    <input type="text" name="__reg_dummy_user" autoComplete="off" disabled tabIndex={-1} aria-hidden="true" style={{display: 'none'}} />
                                    <input type="password" name="__reg_dummy_pass" autoComplete="off" disabled tabIndex={-1} aria-hidden="true" style={{display: 'none'}} />
                                    {/* User Type Selection */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">I want to join as</label>
                                        <div className="flex space-x-3">
                                            <button
                                                type="button"
                                                onClick={() => setRegisterData({...registerData, userType: 'customer'})}
                                                className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${
                                                    registerData.userType === 'customer' 
                                                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
                                                    : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-indigo-300'
                                                }`}
                                            >
                                                <div className="text-center">
                                                    <svg className="w-6 h-6 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                    <span className="text-sm font-semibold">Customer</span>
                                                </div>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRegisterData({...registerData, userType: 'shopOwner'})}
                                                className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${
                                                    registerData.userType === 'shopOwner' 
                                                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' 
                                                    : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-purple-300'
                                                }`}
                                            >
                                                <div className="text-center">
                                                    <svg className="w-6 h-6 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                    <span className="text-sm font-semibold">Vendor</span>
                                                </div>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                                            <input 
                                                type="text" 
                                                value={registerData.fullName}
                                                onChange={(e) => setRegisterData({...registerData, fullName: e.target.value})}
                                                placeholder="Your Name" 
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Contact</label>
                                            <input 
                                                type="tel" 
                                                value={registerData.contactNumber || ''}
                                                onChange={(e) => setRegisterData({...registerData, contactNumber: e.target.value})}
                                                placeholder="+94 XX XXX XXXX" 
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Email</label>
                                        <input 
                                            name={registerEmailName}
                                            type="email" 
                                            autoComplete="off"
                                            data-lpignore="true"
                                            value={registerData.email}
                                            onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                                            placeholder="your.email@example.com" 
                                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Address</label>
                                        <input 
                                            type="text" 
                                            value={registerData.address || ''}
                                            onChange={(e) => setRegisterData({...registerData, address: e.target.value})}
                                            placeholder="Enter your complete address" 
                                            className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Password</label>
                                            <div className="relative">
                                                <input 
                                                    key={registerPasswordKey}
                                                    type={showRegisterPassword ? 'text' : 'password'}
                                                    name={registerPasswordName}
                                                    autoComplete="new-password"
                                                    data-lpignore="true"
                                                    spellCheck="false"
                                                    value={registerData.password}
                                                    onChange={(e) => { if (registerPasswordName !== 'register_password' && e.target.value.length > 0) setRegisterPasswordName('register_password'); setRegisterData({...registerData, password: e.target.value}); }}
                                                    
                                                    placeholder="••••••••" 
                                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={toggleRegisterPasswordVisibility}
                                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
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
                                                    key={registerConfirmKey}
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    name={registerConfirmName}
                                                    autoComplete="new-password"
                                                    data-lpignore="true"
                                                    spellCheck="false"
                                                    value={registerData.confirmPassword}
                                                    onChange={(e) => { if (registerConfirmName !== 'register_confirm_password' && e.target.value.length > 0) setRegisterConfirmName('register_confirm_password'); setRegisterData({...registerData, confirmPassword: e.target.value}); }}
                                                    
                                                    placeholder="••••••••" 
                                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={toggleConfirmPasswordVisibility}
                                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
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
                                            {/* Password validation messages (no tick icons) */}
                                            <div className="mt-2">
                                                {registerData.password && registerData.password.length < 6 && (
                                                    <p className="text-sm text-red-600">Password must be at least 6 characters long.</p>
                                                )}
                                                {registerData.confirmPassword && registerData.password !== registerData.confirmPassword && (
                                                    <p className="text-sm text-red-600">Passwords do not match.</p>
                                                )}
                                                {registerData.confirmPassword && registerData.password && registerData.password === registerData.confirmPassword && registerData.password.length >= 6 && (
                                                    <p className="text-sm text-green-600">Passwords match.</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Terms and Conditions */}
                                    <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                                        <input 
                                            type="checkbox" 
                                            checked={termsAccepted}
                                            onChange={(e) => setTermsAccepted(e.target.checked)}
                                            className="mt-1 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
                                            required
                                        />
                                        <label className="text-sm text-gray-600 dark:text-gray-400">
                                            I agree to the <button type="button" className="text-indigo-600 hover:text-indigo-800 font-semibold">Terms of Service</button> and <button type="button" className="text-indigo-600 hover:text-indigo-800 font-semibold">Privacy Policy</button>
                                        </label>
                                    </div>

                                    {/* Submit Button in the form */}
                                    <button 
                                        type="submit" 
                                        className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-lg text-lg"
                                    >
                                        Create Account
                                    </button>
                                </form>

                                <p className="text-center text-gray-600 dark:text-gray-400 text-sm mt-4">
                                    Already have an account?{' '}
                                    <button 
                                        type="button" 
                                        onClick={openLoginOverlay} 
                                        className="text-indigo-600 font-bold hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                                    >
                                        Sign in here
                                    </button>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Enhanced Forgot Password Modal */}
            {isForgotPasswordActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeForgotPasswordOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white rounded-t-3xl">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-white">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                    </svg>
                                    <div>
                                        <h2 className="text-2xl font-bold">Reset Password</h2>
                                        <p className="text-indigo-100 text-sm mt-1">We'll help you get back into your account</p>
                                    </div>
                                </div>
                                <button onClick={closeForgotPasswordOverlay} className="text-white hover:text-indigo-200 text-2xl transition-colors">&times;</button>
                            </div>
                        </div>
                        
                        <div className="p-6">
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
                                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300"
                                                required
                                                disabled={isSendingResetEmail}
                                            />
                                        </div>
                                        
                                        <button 
                                            type="submit"
                                            disabled={isSendingResetEmail}
                                            className={`w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all ${
                                                isSendingResetEmail ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                                            }`}
                                        >
                                            {isSendingResetEmail ? (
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
                                            disabled={isSendingResetEmail}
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
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Check Your Email</h3>
                                    <p className="text-gray-600 dark:text-gray-300 mb-6">
                                        We've sent a password reset link to <strong>{forgotPasswordEmail}</strong>
                                    </p>
                                    <div className="space-y-4">
                                        <button 
                                            onClick={proceedToResetPassword}
                                            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all"
                                        >
                                            Proceed to Reset Password
                                        </button>
                                        <p className="text-gray-500 text-sm">
                                            For demo purposes, you can proceed directly to reset your password.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Enhanced Reset Password Modal */}
            {isResetPasswordActive && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center transition-opacity duration-300" onClick={closeResetPasswordOverlay}>
                    <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white rounded-t-3xl">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-white">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    <div>
                                        <h2 className="text-2xl font-bold">Create New Password</h2>
                                        <p className="text-indigo-100 text-sm mt-1">Choose a strong, secure password</p>
                                    </div>
                                </div>
                                <button onClick={closeResetPasswordOverlay} className="text-white hover:text-indigo-200 text-2xl transition-colors">&times;</button>
                            </div>
                        </div>
                        
                        <div className="p-6">
                            {resetPasswordSuccess ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Password Reset Successful!</h3>
                                    <p className="text-gray-600 dark:text-gray-300 mb-4">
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
                                                    name={resetNewName}
                                                    autoComplete="off"
                                                    spellCheck="false"
                                                    value={resetPasswordData.newPassword}
                                                    onChange={(e) => { if (resetNewName !== 'reset_new_password' && e.target.value.length > 0) setResetNewName('reset_new_password'); setResetPasswordData({...resetPasswordData, newPassword: e.target.value}); }}
                                                    
                                                    placeholder="Enter new password" 
                                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                                    required
                                                    disabled={isResetting}
                                                    minLength={6}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={toggleNewPasswordVisibility}
                                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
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
                                                    name={resetConfirmName}
                                                    autoComplete="off"
                                                    spellCheck="false"
                                                    value={resetPasswordData.confirmNewPassword}
                                                    onChange={(e) => { if (resetConfirmName !== 'reset_confirm_password' && e.target.value.length > 0) setResetConfirmName('reset_confirm_password'); setResetPasswordData({...resetPasswordData, confirmNewPassword: e.target.value}); }}
                                                    
                                                    placeholder="Confirm new password" 
                                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-indigo-500 transition-colors bg-white dark:bg-gray-800 placeholder-gray-400 text-gray-600 dark:text-gray-300 pr-12"
                                                    required
                                                    disabled={isResetting}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={toggleConfirmNewPasswordVisibility}
                                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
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
                                            className={`w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all ${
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
                </div>
            )}
        </div>
    );
};

export default Landing;