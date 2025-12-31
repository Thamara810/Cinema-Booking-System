const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server'); // Assuming app is exported from server.js
const Booking = require('../models/Booking');
const User = require('../models/User');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('Booking API System Tests', () => {
    let adminToken;
    let userId;

    beforeEach(async () => {
        // Setup initial data
        const user = await User.create({ username: 'testuser', password: 'password123', isAdmin: false });
        userId = user._id;
    });

    describe('POST /api/seats/book', () => {
        it('should successfully create a booking for a valid date and showtime', async () => {
            const bookingData = {
                userId: userId,
                seatIds: ['A1', 'A2'],
                movieId: new mongoose.Types.ObjectId(),
                date: '2023-12-31',
                showtime: '10:00 AM'
            };

            const res = await request(app)
                .post('/api/seats/book')
                .send(bookingData);

            expect(res.statusCode).toEqual(201);
            expect(res.body.booking).toHaveProperty('seatIds');
            expect(res.body.booking.seatIds).toContain('A1');
        });

        it('should fail if required fields are missing', async () => {
            const res = await request(app)
                .post('/api/seats/book')
                .send({ userId: userId }); // Missing seats, movie, etc.

            expect(res.statusCode).toEqual(500);
        });
    });

    describe('GET /api/seats', () => {
        it('should return booked seats for specific movie/date/time', async () => {
            // Seed a booking
            await Booking.create({
                userId,
                seatIds: ['B5'],
                movieId: '65e2b7e9c9b1d8f1e4a1a1a1',
                date: '2023-12-31',
                showtime: '10:00 AM'
            });

            const res = await request(app)
                .get('/api/seats')
                .query({
                    movieId: '65e2b7e9c9b1d8f1e4a1a1a1',
                    date: '2023-12-31',
                    showtime: '10:00 AM'
                });

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveLength(1);
            expect(res.body[0].id).toEqual('B5');
            expect(res.body[0].status).toEqual('booked');
        });
    });
});
