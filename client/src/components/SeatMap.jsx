import React, { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function SeatMap() {
    const { movieId, date, showtime } = useParams();
    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [config, setConfig] = useState(null);
    const { user, logout } = useAuth();
    const socketRef = useRef();
    const navigate = useNavigate();

    // Decode showtime from URL
    const decodedShowtime = showtime ? decodeURIComponent(showtime) : "";

    useEffect(() => {
        if (!movieId || !date || !decodedShowtime) return;

        socketRef.current = io(API_URL);

        // Join specific room
        socketRef.current.emit('join_room', { movieId, date, showtime: decodedShowtime });

        // Listeners
        socketRef.current.on('seat_locked', ({ seatId, lockedBy }) => {
            setSeats(prev => {
                // If it's me, I already updated local state usually, but let's be safe
                if (lockedBy === user.username) return prev;

                // Update specific seat
                const exists = prev.find(s => s.id === seatId);
                if (exists) return prev.map(s => s.id === seatId ? { ...s, status: 'locked', lockedBy } : s);
                return [...prev, { id: seatId, status: 'locked', lockedBy }];
            });
        });

        socketRef.current.on('seat_released', ({ seatId }) => {
            setSeats(prev => prev.filter(s => s.id !== seatId)); // Remove from 'active' list if it becomes available (default)
        });

        socketRef.current.on('seats_booked', (bookedIds) => {
            setSeats(prev => {
                // Mark these as booked
                const existingIds = prev.map(s => s.id);
                // Create new entries for newly booked ones that weren't in state
                const newBooked = bookedIds.filter(id => !existingIds.includes(id)).map(id => ({ id, status: 'booked' }));

                // Update existing
                const updated = prev.map(s => bookedIds.includes(s.id) ? { ...s, status: 'booked', lockedBy: null } : s);

                return [...updated, ...newBooked];
            });
            // Clear selection if my selected were booked
            setSelectedSeats(prev => prev.filter(id => !bookedIds.includes(id)));
        });


        const initData = async () => {
            try {
                const configRes = await axios.get(`${API_URL}/api/admin/config`);
                setConfig(configRes.data);

                // Fetch occupied seats for this movie/time
                const seatsRes = await axios.get(`${API_URL}/api/seats`, {
                    params: { movieId, date, showtime: decodedShowtime }
                });
                setSeats(seatsRes.data);
            } catch (e) {
                console.error(e);
            }
        };

        initData();

        return () => {
            socketRef.current.disconnect();
        };
    }, [movieId, date, decodedShowtime, user.username]);

    const handleSeatClick = (seatId) => {
        const seat = seats.find(s => s.id === seatId);
        const status = seat ? seat.status : 'available';

        if (status === 'booked') return;
        if (status === 'locked' && seat.lockedBy !== user?.username) return;

        if (selectedSeats.includes(seatId)) {
            setSelectedSeats(prev => prev.filter(id => id !== seatId));
            socketRef.current.emit('release_lock', { seatId, userId: user.username, movieId, date, showtime: decodedShowtime });
        } else {
            // Optimistic update? No, let's wait for socket/local feedback or just add to selection
            setSelectedSeats(prev => [...prev, seatId]);
            socketRef.current.emit('request_lock', { seatId, userId: user.username, movieId, date, showtime: decodedShowtime });
        }
    };

    const confirmBooking = async () => {
        if (selectedSeats.length === 0) return alert("No seats selected");

        try {
            await axios.post(`${API_URL}/api/seats/book`, {
                userId: user.id,
                seatIds: selectedSeats,
                movieId,
                date,
                showtime: decodedShowtime
            });
            alert("Booking Successful!");
            setSelectedSeats([]);
            navigate('/movies'); // Go back home
        } catch (e) {
            alert("Booking failed: " + (e.response?.data?.error || e.message));
        }
    };

    if (!config) return <div className="min-h-screen bg-gray-900 text-white flex justify-center items-center">Loading Cinema...</div>;

    const rows = Array.from({ length: config.rows }, (_, i) => String.fromCharCode(65 + i));
    const colsArr = Array.from({ length: config.cols }, (_, i) => i + 1);

    return (
        <div className="flex flex-col items-center min-h-screen bg-gray-900 text-white p-5">
            <header className="w-full flex justify-between items-center mb-8 p-4 bg-gray-800 rounded">
                <div>
                    <button onClick={() => navigate('/movies')} className="mr-4 text-blue-400">&larr; Back to Movies</button>
                    <span className="text-xl font-bold">Booking for {date} @ {decodedShowtime}</span>
                </div>
                <div>
                    <span className="mr-4">Welcome, {user?.username}</span>
                    {user?.isAdmin && (
                        <button onClick={() => navigate('/admin')} className="bg-purple-600 px-3 py-1 rounded hover:bg-purple-700 mr-2">Admin</button>
                    )}
                    <button onClick={logout} className="bg-red-600 px-3 py-1 rounded hover:bg-red-700">Logout</button>
                </div>
            </header>

            <div className="mb-8">
                <div className="w-64 h-8 bg-gray-500 text-center rounded mb-8 mx-auto leading-8 shadow-[0_10px_20px_rgba(255,255,255,0.2)]">SCREEN</div>

                <div className="grid" style={{ gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`, gap: `${config.gap}px` }}>
                    {rows.map(row => (
                        colsArr.map(col => {
                            const id = `${row}${col}`;
                            const seat = seats.find(s => s.id === id);
                            const status = seat ? seat.status : 'available';
                            const isMyLock = status === 'locked' && seat?.lockedBy === user.username;
                            const isSelected = selectedSeats.includes(id);

                            let colorClass = "bg-gray-300 hover:bg-gray-400"; // Available
                            if (status === 'booked') colorClass = "bg-red-600 cursor-not-allowed";
                            else if (status === 'locked' && !isMyLock) colorClass = "bg-yellow-500 cursor-not-allowed";
                            else if (isSelected || isMyLock) colorClass = "bg-green-500 ring-2 ring-white";

                            return (
                                <button
                                    key={id}
                                    disabled={status === 'booked' || (status === 'locked' && !isMyLock)}
                                    onClick={() => handleSeatClick(id)}
                                    className={`w-10 h-10 rounded-t-lg transition-all transform hover:scale-105 ${colorClass}`}
                                >
                                    {id}
                                </button>
                            )
                        })
                    ))}
                </div>
            </div>

            <div className="flex gap-4 mb-4">
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-300"></div> Available</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500"></div> Selected</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-yellow-500"></div> Occupied</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-600"></div> Booked</div>
            </div>

            <button onClick={confirmBooking} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded shadow-lg text-xl">
                Confirm Booking
            </button>
        </div>
    );
}
