import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Review from '../../models/Review.js';
import User from '../../models/User.js';
import Event from '../../models/Event.js';
import Booking from '../../models/Booking.js';
import {
  createReview,
  getEventReviews,
  getUserReviews,
  updateReview,
  deleteReview,
  getEventAverageRating
} from '../reviewService.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({
    instance: {
      port: 27017,
      dbName: 'test',
      storageEngine: 'wiredTiger',
    },
    binary: {
      version: '7.0.0',
      downloadDir: './mongodb-binaries',
    },
  });
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 30000);

afterEach(async () => {
  await Review.deleteMany({});
  await User.deleteMany({});
  await Event.deleteMany({});
  await Booking.deleteMany({});
});

describe('Review Service', () => {
  describe('createReview', () => {
    it('should create review when user has attended event', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      await Booking.create({
        event: event._id,
        user: user._id,
        quantity: 1,
        totalAmount: 100,
        paymentStatus: 'completed'
      });

      const review = await createReview(user._id.toString(), event._id.toString(), 5, 'Great hike!');

      expect(review).toBeDefined();
      expect(review.rating).toBe(5);
      expect(review.comment).toBe('Great hike!');
      expect(review.user._id.toString()).toBe(user._id.toString());
      expect(review.event._id.toString()).toBe(event._id.toString());
    });

    it('should throw error when user has not attended event', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      await expect(
        createReview(user._id.toString(), event._id.toString(), 5, 'Great hike!')
      ).rejects.toThrow('You must attend the event before reviewing it');
    });

    it('should throw error when user already reviewed event', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      await Booking.create({
        event: event._id,
        user: user._id,
        quantity: 1,
        totalAmount: 100,
        paymentStatus: 'completed'
      });

      await Review.create({
        event: event._id,
        user: user._id,
        rating: 4,
        comment: 'First review'
      });

      await expect(
        createReview(user._id.toString(), event._id.toString(), 5, 'Second review')
      ).rejects.toThrow('You have already reviewed this event');
    });
  });

  describe('getEventReviews', () => {
    it('should retrieve reviews for an event with pagination', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      await Review.create([
        { event: event._id, user: user._id, rating: 5, comment: 'Great!' },
        { event: event._id, user: user._id, rating: 4, comment: 'Good!' }
      ]);

      const result = await getEventReviews(event._id.toString(), { page: 1, limit: 10 });

      expect(result.reviews).toHaveLength(2);
      expect(result.pagination.totalReviews).toBe(2);
      expect(result.pagination.currentPage).toBe(1);
    });
  });

  describe('getUserReviews', () => {
    it('should retrieve all reviews by a user', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event1 = await Event.create({
        title: 'Test Hike 1',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      const event2 = await Event.create({
        title: 'Test Hike 2',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      await Review.create([
        { event: event1._id, user: user._id, rating: 5, comment: 'Great!' },
        { event: event2._id, user: user._id, rating: 4, comment: 'Good!' }
      ]);

      const reviews = await getUserReviews(user._id.toString());

      expect(reviews).toHaveLength(2);
    });
  });

  describe('updateReview', () => {
    it('should update review when user is author', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      const review = await Review.create({
        event: event._id,
        user: user._id,
        rating: 4,
        comment: 'Original comment'
      });

      const updated = await updateReview(
        review._id.toString(),
        user._id.toString(),
        { rating: 5, comment: 'Updated comment' }
      );

      expect(updated.rating).toBe(5);
      expect(updated.comment).toBe('Updated comment');
    });

    it('should throw error when user is not author', async () => {
      const user1 = await User.create({
        name: 'User 1',
        email: 'user1@test.com',
        password: 'password123',
        role: 'user'
      });

      const user2 = await User.create({
        name: 'User 2',
        email: 'user2@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user1._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user1._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      const review = await Review.create({
        event: event._id,
        user: user1._id,
        rating: 4,
        comment: 'Original comment'
      });

      await expect(
        updateReview(review._id.toString(), user2._id.toString(), { rating: 5 })
      ).rejects.toThrow('Not authorized to update this review');
    });
  });

  describe('deleteReview', () => {
    it('should delete review when user is author', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      const review = await Review.create({
        event: event._id,
        user: user._id,
        rating: 4,
        comment: 'To delete'
      });

      await deleteReview(review._id.toString(), user._id.toString());

      const found = await Review.findById(review._id);
      expect(found).toBeNull();
    });

    it('should delete review when user is admin', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const admin = await User.create({
        name: 'Admin',
        email: 'admin@test.com',
        password: 'password123',
        role: 'admin'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      const review = await Review.create({
        event: event._id,
        user: user._id,
        rating: 4,
        comment: 'To delete'
      });

      await deleteReview(review._id.toString(), admin._id.toString());

      const found = await Review.findById(review._id);
      expect(found).toBeNull();
    });
  });

  describe('getEventAverageRating', () => {
    it('should calculate average rating for event', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      await Review.create([
        { event: event._id, user: user._id, rating: 5 },
        { event: event._id, user: user._id, rating: 4 },
        { event: event._id, user: user._id, rating: 3 }
      ]);

      const result = await getEventAverageRating(event._id.toString());

      expect(result.averageRating).toBe(4);
      expect(result.totalReviews).toBe(3);
    });

    it('should return zero when no reviews exist', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        createdBy: user._id,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      });

      const result = await getEventAverageRating(event._id.toString());

      expect(result.averageRating).toBe(0);
      expect(result.totalReviews).toBe(0);
    });
  });
});
