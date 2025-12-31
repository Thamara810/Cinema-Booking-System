import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Home() {
    const [movies, setMovies] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                const res = await axios.get(`${API_URL}/api/movies`);
                setMovies(res.data);
            } catch (err) {
                console.error("Failed to fetch movies", err);
            }
        };
        fetchMovies();
    }, []);

    const handleSelectShowtime = (movieId, time) => {
        navigate(`/book/${movieId}/${selectedDate}/${encodeURIComponent(time)}`);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <h1 className="text-4xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                Now Showing
            </h1>

            {/* Date Picker */}
            <div className="flex justify-center mb-12">
                <div className="relative">
                    <label className="block text-gray-400 text-sm mb-2 text-center">Select Date</label>
                    <input
                        type="date"
                        value={selectedDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="bg-gray-800 text-white text-lg p-3 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 shadow-xl"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {movies.map(movie => (
                    <div key={movie._id} className="bg-gray-800 rounded-xl overflow-hidden shadow-2xl transition-transform hover:scale-105 border border-gray-700">
                        {movie.poster ? (
                            <img src={movie.poster} alt={movie.title} className="w-full h-96 object-cover" />
                        ) : (
                            <div className="w-full h-96 bg-gray-700 flex items-center justify-center text-gray-500">
                                No Poster
                            </div>
                        )}
                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-2">{movie.title}</h2>
                            <p className="text-gray-400 text-sm mb-4 line-clamp-3">{movie.description || "No description available."}</p>

                            <h3 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wide">Select Showtime</h3>
                            <div className="flex flex-wrap gap-2">
                                {movie.showtimes.map((time, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSelectShowtime(movie._id, time)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-full transition"
                                    >
                                        {time}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {movies.length === 0 && (
                <div className="text-center text-gray-500 mt-20">
                    <p className="text-xl">No movies currently showing.</p>
                </div>
            )}
        </div>
    );
}
