import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Event from '../../models/Event.js';
import User from '../../models/User.js';
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventsByDistance
} from '../eventService.js';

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
  
  // Ensure indexes are created for geospatial queries
  await Event.createIndexes();
  await User.createIndexes();
}, 120000); // 120 second timeout for MongoDB Memory Server startup

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 30000); // 30 second timeout for cleanup

afterEach(async () => {
  await Event.deleteMany({});
  await User.deleteMany({});
});

describe('Event Service', () => {
  describe('createEvent', () => {
    it('should create event with valid data and corporate user', async () => {
      const user = await User.create({
        name: 'Test Corporate',
        email: 'corporate@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const eventData = {
        title: 'Mountain Hike',
        organizerType: 'User',
        organizer: user._id,
        coordinates: {
          type: 'Point',
          coordinates: [28.0473, -26.2041] // Johannesburg
        },
        theme: 'Adventure',
        difficulty: 'moderate',
        distance: 10,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000) // Tomorrow
      };

      const event = await createEvent(eventData, user._id.toString());

      expect(event).toBeDefined();
      expect(event.title).toBe('Mountain Hike');
      expect(event.verified).toBe(true); // Corporate users get verified events
      expect(event.createdBy.toString()).toBe(user._id.toString());
    });

    it('should create event with verified false for regular user', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const eventData = {
        title: 'Community Run',
        organizerType: 'User',
        organizer: user._id,
        coordinates: {
          type: 'Point',
          coordinates: [28.0473, -26.2041]
        },
        theme: 'Community',
        difficulty: 'easy',
        eventType: 'marathon',
        eventDate: new Date(Date.now() + 86400000)
      };

      const event = await createEvent(eventData, user._id.toString());

      expect(event.verified).toBe(false); // Regular users don't get auto-verified
    });

    it('should throw error when creator does not exist', async () => {
      const fakeUserId = new mongoose.Types.ObjectId().toString();
      const eventData = {
        title: 'Test Event',
        organizerType: 'User',
        organizer: fakeUserId,
        coordinates: {
          type: 'Point',
          coordinates: [28.0473, -26.2041]
        },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000)
      };

      await expect(createEvent(eventData, fakeUserId)).rejects.toThrow('Creator not found');
    });
  });

  describe('getEvents', () => {
    let user;

    beforeEach(async () => {
      user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'corporate'
      });
    });

    it('should retrieve all events without filters', async () => {
      await Event.create([
        {
          title: 'Hike 1',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        },
        {
          title: 'Marathon 1',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Charity',
          difficulty: 'hard',
          eventType: 'marathon',
          eventDate: new Date(Date.now() + 172800000),
          createdBy: user._id
        }
      ]);

      const result = await getEvents();

      expect(result.events).toHaveLength(2);
      expect(result.pagination.total).toBe(2);
    });

    it('should filter events by eventType', async () => {
      await Event.create([
        {
          title: 'Hike 1',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        },
        {
          title: 'Marathon 1',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Charity',
          difficulty: 'hard',
          eventType: 'marathon',
          eventDate: new Date(Date.now() + 172800000),
          createdBy: user._id
        }
      ]);

      const result = await getEvents({ eventType: 'hike' });

      expect(result.events).toHaveLength(1);
      expect(result.events[0].eventType).toBe('hike');
    });

    it('should filter events by difficulty', async () => {
      await Event.create([
        {
          title: 'Easy Hike',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        },
        {
          title: 'Hard Hike',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'hard',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 172800000),
          createdBy: user._id
        }
      ]);

      const result = await getEvents({ difficulty: 'easy' });

      expect(result.events).toHaveLength(1);
      expect(result.events[0].difficulty).toBe('easy');
    });

    it('should filter events by theme', async () => {
      await Event.create([
        {
          title: 'Adventure Hike',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        },
        {
          title: 'Charity Run',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Charity',
          difficulty: 'easy',
          eventType: 'marathon',
          eventDate: new Date(Date.now() + 172800000),
          createdBy: user._id
        }
      ]);

      const result = await getEvents({ theme: 'Charity' });

      expect(result.events).toHaveLength(1);
      expect(result.events[0].theme).toBe('Charity');
    });

    it('should filter events by snacksAvailable', async () => {
      await Event.create([
        {
          title: 'Hike with Snacks',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          snacksAvailable: true,
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        },
        {
          title: 'Hike without Snacks',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          snacksAvailable: false,
          eventDate: new Date(Date.now() + 172800000),
          createdBy: user._id
        }
      ]);

      const result = await getEvents({ snacksAvailable: true });

      expect(result.events).toHaveLength(1);
      expect(result.events[0].snacksAvailable).toBe(true);
    });

    it('should support pagination', async () => {
      // Create 25 events
      const events = Array.from({ length: 25 }, (_, i) => ({
        title: `Event ${i + 1}`,
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000 + i * 1000),
        createdBy: user._id
      }));
      await Event.create(events);

      const page1 = await getEvents({}, { page: 1, limit: 20 });
      expect(page1.events).toHaveLength(20);
      expect(page1.pagination.page).toBe(1);
      expect(page1.pagination.total).toBe(25);
      expect(page1.pagination.pages).toBe(2);

      const page2 = await getEvents({}, { page: 2, limit: 20 });
      expect(page2.events).toHaveLength(5);
      expect(page2.pagination.page).toBe(2);
    });
  });

  describe('getEventById', () => {
    it('should retrieve event by ID', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Test Event',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      const retrieved = await getEventById(event._id.toString());

      expect(retrieved).toBeDefined();
      expect(retrieved.title).toBe('Test Event');
      expect(retrieved.views).toBe(1); // Views should increment
    });

    it('should throw error when event not found', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(getEventById(fakeId)).rejects.toThrow('Event not found');
    });
  });

  describe('updateEvent', () => {
    it('should update event when user is owner', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Original Title',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      const updated = await updateEvent(
        event._id.toString(),
        { title: 'Updated Title' },
        user._id.toString()
      );

      expect(updated.title).toBe('Updated Title');
    });

    it('should update event when user is admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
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
        title: 'Original Title',
        organizerType: 'User',
        organizer: owner._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: owner._id
      });

      const updated = await updateEvent(
        event._id.toString(),
        { title: 'Admin Updated' },
        admin._id.toString()
      );

      expect(updated.title).toBe('Admin Updated');
    });

    it('should throw error when user is not owner or admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'user'
      });

      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Original Title',
        organizerType: 'User',
        organizer: owner._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: owner._id
      });

      await expect(
        updateEvent(event._id.toString(), { title: 'Hacked' }, otherUser._id.toString())
      ).rejects.toThrow('Not authorized to update this event');
    });
  });

  describe('deleteEvent', () => {
    it('should delete event when user is owner', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'To Delete',
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      await deleteEvent(event._id.toString(), user._id.toString());

      const found = await Event.findById(event._id);
      expect(found).toBeNull();
    });

    it('should delete event when user is admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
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
        title: 'To Delete',
        organizerType: 'User',
        organizer: owner._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: owner._id
      });

      await deleteEvent(event._id.toString(), admin._id.toString());

      const found = await Event.findById(event._id);
      expect(found).toBeNull();
    });

    it('should throw error when user is not owner or admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'user'
      });

      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@test.com',
        password: 'password123',
        role: 'user'
      });

      const event = await Event.create({
        title: 'Protected Event',
        organizerType: 'User',
        organizer: owner._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Test',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: owner._id
      });

      await expect(
        deleteEvent(event._id.toString(), otherUser._id.toString())
      ).rejects.toThrow('Not authorized to delete this event');
    });
  });

  describe('getEventsByDistance', () => {
    let user;

    beforeEach(async () => {
      user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });
      
      // Ensure geospatial index exists for this test suite
      await Event.collection.createIndex({ 'coordinates': '2dsphere' });
    });

    it('should return events within specified distance', async () => {
      // Create events at different locations
      await Event.create([
        {
          title: 'Nearby Event',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] }, // Johannesburg
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        },
        {
          title: 'Far Event',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [18.4241, -33.9249] }, // Cape Town (~1400km away)
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        }
      ]);

      // Search near Johannesburg with 100km radius
      const result = await getEventsByDistance(28.0473, -26.2041, 100000);

      expect(result.events).toHaveLength(1);
      expect(result.events[0].title).toBe('Nearby Event');
    });

    it('should apply additional filters with geolocation', async () => {
      await Event.create([
        {
          title: 'Nearby Hike',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        },
        {
          title: 'Nearby Marathon',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0500, -26.2000] }, // Very close
          theme: 'Charity',
          difficulty: 'hard',
          eventType: 'marathon',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        }
      ]);

      const result = await getEventsByDistance(
        28.0473,
        -26.2041,
        50000,
        { eventType: 'hike' }
      );

      expect(result.events).toHaveLength(1);
      expect(result.events[0].eventType).toBe('hike');
    });
  });
});
