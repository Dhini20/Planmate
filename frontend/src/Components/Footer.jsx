import React from "react";

const Footer = ({ setIsLoginOverlayActive, setIsRegisterOverlayActive, handleSmoothScroll }) => {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Brand / Description */}
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-8 h-8 text-indigo-400"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 7V3m8 4V3m-9 8h10m-9 8h8a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <h3 className="text-2xl font-black">PlanMate</h3>
            </div>
            <p className="text-gray-400 leading-relaxed">
              Your trusted partner for event planning in Matara, Sri Lanka. Making celebrations effortless and memorable.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xl font-bold mb-6">Quick Links</h4>
            <ul className="space-y-3 text-gray-400">
              <li>
                <button
                  onClick={() => setIsLoginOverlayActive(true)}
                  className="hover:text-white transition-colors"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsRegisterOverlayActive(true)}
                  className="hover:text-white transition-colors"
                >
                  Customer Registration
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsRegisterOverlayActive(true)}
                  className="hover:text-white transition-colors"
                >
                  Vendor Registration
                </button>
              </li>
              <li>
                <button
                  onClick={(e) => handleSmoothScroll(e, "about")}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-xl font-bold mb-6">Contact</h4>
            <div className="space-y-3 text-gray-400">
              <p className="flex items-center">
                <span className="mr-2">📞</span>+94768762763
              </p>
              <p className="flex items-center">
                <span className="mr-2">✉️</span>planmate@gmail.com
              </p>
              <p className="flex items-center">
                <span className="mr-2">📍</span>Matara, Sri Lanka
              </p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>© 2025 PlanMate. Making event planning effortless.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
