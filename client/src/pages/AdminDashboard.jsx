import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
    const [bookings, setBookings] = useState([]);
    const [config, setConfig] = useState({ rows: 5, cols: 8, gap: 10 });
    const [movies, setMovies] = useState([]);
    const [newMovie, setNewMovie] = useState({ title: '', poster: '', description: '', showtimes: '' });

    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated && user && !user.isAdmin) {
            navigate('/');
            return;
        }

        const fetchData = async () => {
            try {
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

                // Fetch Bookings
                const bookingsRes = await axios.get(`${API_URL}/api/admin/bookings`);
                setBookings(bookingsRes.data);

                // Fetch Config
                const configRes = await axios.get(`${API_URL}/api/admin/config`);
                setConfig(configRes.data);

                // Fetch Movies
                const moviesRes = await axios.get(`${API_URL}/api/movies`);
                setMovies(moviesRes.data);
            } catch (err) {
                console.error("Failed to fetch admin data", err);
            }
        };

        if (user && user.isAdmin) {
            fetchData();
        }
    }, [user, isAuthenticated, navigate]);

    const handleConfigChange = (e) => {
        const { name, value } = e.target;
        setConfig(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    };

    const saveConfig = async () => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            await axios.post(`${API_URL}/api/admin/config`, config);
            alert("Configuration saved!");
        } catch (e) {
            alert("Failed to save configuration");
        }
    };

    const handleAddMovie = async (e) => {
        e.preventDefault();
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const showtimesArray = newMovie.showtimes.split(',').map(s => s.trim());
            await axios.post(`${API_URL}/api/movies`, { ...newMovie, showtimes: showtimesArray });

            // Refresh
            const moviesRes = await axios.get(`${API_URL}/api/movies`);
            setMovies(moviesRes.data);
            setNewMovie({ title: '', poster: '', description: '', showtimes: '' });
            alert("Movie Added!");
        } catch (e) {
            alert("Failed to add movie");
        }
    };

    const handleDeleteMovie = async (id) => {
        if (!confirm("Are you sure?")) return;
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            await axios.delete(`${API_URL}/api/movies/${id}`);
            setMovies(prev => prev.filter(m => m._id !== id));
        } catch (e) {
            alert("Failed to delete");
        }
    };

    if (!user || !user.isAdmin) return <div className="text-white p-4">Access Denied</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

                {/* Configuration Section */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg h-fit">
                    <h2 className="text-xl font-semibold mb-4 text-blue-400">Seat Configuration</h2>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                        <div>
                            <label className="block text-gray-400 mb-1 text-sm">Rows</label>
                            <input type="number" name="rows" value={config.rows} onChange={handleConfigChange} className="w-full bg-gray-700 text-white p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-gray-400 mb-1 text-sm">Cols</label>
                            <input type="number" name="cols" value={config.cols} onChange={handleConfigChange} className="w-full bg-gray-700 text-white p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-gray-400 mb-1 text-sm">Gap</label>
                            <input type="number" name="gap" value={config.gap} onChange={handleConfigChange} className="w-full bg-gray-700 text-white p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                    </div>
                    <button onClick={saveConfig} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition w-full">
                        Save Config
                    </button>
                </div>

                {/* Movie Management Section */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold mb-4 text-green-400">Add Movie</h2>
                    <form onSubmit={handleAddMovie} className="space-y-4">
                        <div>
                            <input type="text" placeholder="Movie Title" className="w-full p-2 rounded bg-gray-700 text-white focus:outline-none"
                                value={newMovie.title} onChange={e => setNewMovie({ ...newMovie, title: e.target.value })} required />
                        </div>
                        <div>
                            <input type="text" placeholder="Poster URL" className="w-full p-2 rounded bg-gray-700 text-white focus:outline-none"
                                value={newMovie.poster} onChange={e => setNewMovie({ ...newMovie, poster: e.target.value })} />
                        </div>
                        <div>
                            <textarea placeholder="Description" className="w-full p-2 rounded bg-gray-700 text-white focus:outline-none h-24"
                                value={newMovie.description || ''} onChange={e => setNewMovie({ ...newMovie, description: e.target.value })} />
                        </div>
                        <div>
                            <input type="text" placeholder="Showtimes (comma separated, e.g. 10:00 AM, 6:00 PM)" className="w-full p-2 rounded bg-gray-700 text-white focus:outline-none"
                                value={newMovie.showtimes} onChange={e => setNewMovie({ ...newMovie, showtimes: e.target.value })} required />
                        </div>
                        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition w-full">
                            Add Movie
                        </button>
                    </form>

                    {/* Movie List */}
                    <div className="mt-6 border-t border-gray-700 pt-4">
                        <h3 className="text-lg font-semibold mb-2">Existing Movies</h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {movies.map(movie => (
                                <div key={movie._id} className="flex justify-between items-center bg-gray-700 p-2 rounded">
                                    <div>
                                        <p className="font-bold">{movie.title}</p>
                                        <p className="text-xs text-gray-400">{movie.showtimes.join(', ')}</p>
                                    </div>
                                    <button onClick={() => handleDeleteMovie(movie._id)} className="text-red-400 hover:text-red-300 text-sm">
                                        Delete
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <h2 className="text-2xl font-bold mb-4">Bookings</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-gray-800 rounded-lg overflow-hidden">
                    <thead className="bg-gray-700">
                        <tr>
                            <th className="py-3 px-4 text-left">Booking ID</th>
                            <th className="py-3 px-4 text-left">User</th>
                            <th className="py-3 px-4 text-left">Movie</th>
                            <th className="py-3 px-4 text-left">Date</th>
                            <th className="py-3 px-4 text-left">Showtime</th>
                            <th className="py-3 px-4 text-left">Seats</th>
                            <th className="py-3 px-4 text-left">Booked At</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {bookings.map((booking) => (
                            <tr key={booking._id} className="hover:bg-gray-750">
                                <td className="py-3 px-4 font-mono text-sm">{booking._id.slice(-6)}...</td>
                                <td className="py-3 px-4 text-blue-400">{booking.userId?.username || 'Unknown'}</td>
                                <td className="py-3 px-4 font-semibold text-white">{booking.movieId?.title || 'Unknown'}</td>
                                <td className="py-3 px-4 text-yellow-400">{booking.date || 'N/A'}</td>
                                <td className="py-3 px-4 text-green-400">{booking.showtime}</td>
                                <td className="py-3 px-4">
                                    {booking.seatIds.map(seat => (
                                        <span key={seat} className="inline-block bg-blue-600 text-xs px-2 py-1 rounded mr-1">
                                            {seat}
                                        </span>
                                    ))}
                                </td>
                                <td className="py-3 px-4 text-gray-400 text-sm">
                                    {new Date(booking.createdAt).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                        {bookings.length === 0 && (
                            <tr>
                                <td colSpan="4" className="text-center py-4 text-gray-500">No bookings found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
