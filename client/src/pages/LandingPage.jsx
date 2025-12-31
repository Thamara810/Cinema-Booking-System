import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            {/* Navbar Overlay */}
            <nav className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
                    CINEWORLD
                </h1>
                <div className="space-x-4">
                    <Link to="/login" className="px-5 py-2 rounded-full border border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white transition">
                        Login
                    </Link>
                    <Link to="/register" className="px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 transition shadow-lg">
                        Sign Up
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative h-screen flex items-center justify-center overflow-hidden">
                {/* Background Image with Gradient Overlay */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop"
                        alt="Cinema Background"
                        className="w-full h-full object-cover opacity-30"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent"></div>
                </div>

                <div className="relative z-10 text-center max-w-4xl px-4">
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight">
                        Experience Cinema <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Like Never Before</span>
                    </h1>
                    <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
                        Immerse yourself in state-of-the-art Dolby Atmos sound, crystal clear 4K laser projection, and our signature reclining luxury seats.
                    </p>
                    <Link to="/movies" className="inline-block px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full text-xl font-bold shadow-lg transform hover:scale-105 transition hover:shadow-blue-500/50">
                        Book Your Tickets Now
                    </Link>
                </div>
            </div>

            {/* Features Section */}
            <div className="py-20 px-8 bg-gray-900">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-16 text-gray-100">Why Watch With Us?</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {/* Feature 1 */}
                        <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 hover:border-blue-500 transition duration-300 group">
                            <div className="w-16 h-16 bg-blue-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition">
                                <span className="text-3xl">🔊</span>
                            </div>
                            <h3 className="text-xl font-bold mb-4">Dolby Atmos Sound</h3>
                            <p className="text-gray-400">
                                Feel every dimension of sound with our 64-channel audio system that moves around you.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 hover:border-purple-500 transition duration-300 group">
                            <div className="w-16 h-16 bg-purple-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition">
                                <span className="text-3xl">🛋️</span>
                            </div>
                            <h3 className="text-xl font-bold mb-4">Premium Recliners</h3>
                            <p className="text-gray-400">
                                Every seat is the best seat. 180-degree reclining leather seats with personal warmers.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 hover:border-pink-500 transition duration-300 group">
                            <div className="w-16 h-16 bg-pink-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition">
                                <span className="text-3xl">🍿</span>
                            </div>
                            <h3 className="text-xl font-bold mb-4">Gourmet Experience</h3>
                            <p className="text-gray-400">
                                Order chef-curated snacks and beverages directly to your seat with a single click.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="py-10 text-center text-gray-500 text-sm border-t border-gray-800">
                <p>&copy; 2024 CineWorld Cinemas. All rights reserved.</p>
                <p className="mt-2">123 Fake Street, Movie City, MC 90210</p>
            </footer>
        </div>
    );
}
