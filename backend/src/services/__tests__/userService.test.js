import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../../models/User.js';
import Event from '../../models/Event.js';
import {
  getUserProfile,
  updatePreferences,
  saveEvent,
  unsaveEvent,
  addToAttendingHistory,
  getRecommendations
} from '../userService.js';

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
  await User.deleteMany({});
  await Event.deleteMany({});
});

describe('User Service', () => {
  describe('getUserProfile', () => {
    it('should retrieve user profile with populated saved events', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      user.savedEvents.push(event._id);
      await user.save();

      const profile = await getUserProfile(user._id.toString());

      expect(profile).toBeDefined();
      expect(profile.name).toBe('Test User');
      expect(profile.email).toBe('test@test.com');
      expect(profile.password).toBeUndefined();
      expect(profile.savedEvents).toHaveLength(1);
      expect(profile.savedEvents[0].title).toBe('Test Event');
    });

    it('should throw error when user not found', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(getUserProfile(fakeId)).rejects.toThrow('User not found');
    });
  });

  describe('updatePreferences', () => {
    it('should update user event type preferences', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const updated = await updatePreferences(user._id.toString(), {
        eventTypes: ['hike', 'marathon']
      });

      expect(updated.preferences.eventTypes).toEqual(['hike', 'marathon']);
    });

    it('should update user difficulty preferences', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const updated = await updatePreferences(user._id.toString(), {
        difficulty: ['easy', 'moderate']
      });

      expect(updated.preferences.difficulty).toEqual(['easy', 'moderate']);
    });

    it('should update user theme preferences', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const updated = await updatePreferences(user._id.toString(), {
        themes: ['Adventure', 'Charity']
      });

      expect(updated.preferences.themes).toEqual(['Adventure', 'Charity']);
    });

    it('should update max distance preference', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const updated = await updatePreferences(user._id.toString(), {
        maxDistance: 50
      });

      expect(updated.preferences.maxDistance).toBe(50);
    });

    it('should update multiple preferences at once', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const updated = await updatePreferences(user._id.toString(), {
        eventTypes: ['hike'],
        difficulty: ['hard'],
        themes: ['Adventure'],
        maxDistance: 100
      });

      expect(updated.preferences.eventTypes).toEqual(['hike']);
      expect(updated.preferences.difficulty).toEqual(['hard']);
      expect(updated.preferences.themes).toEqual(['Adventure']);
      expect(updated.preferences.maxDistance).toBe(100);
    });

    it('should throw error when user not found', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(
        updatePreferences(fakeId, { eventTypes: ['hike'] })
      ).rejects.toThrow('User not found');
    });
  });

  describe('saveEvent', () => {
    it('should add event to user savedEvents', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      const updated = await saveEvent(user._id.toString(), event._id.toString());

      expect(updated.savedEvents).toHaveLength(1);
      expect(updated.savedEvents[0].toString()).toBe(event._id.toString());
    });

    it('should throw error when event not found', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const fakeEventId = new mongoose.Types.ObjectId().toString();
      await expect(
        saveEvent(user._id.toString(), fakeEventId)
      ).rejects.toThrow('Event not found');
    });

    it('should throw error when event already saved', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      await saveEvent(user._id.toString(), event._id.toString());

      await expect(
        saveEvent(user._id.toString(), event._id.toString())
      ).rejects.toThrow('Event already saved');
    });

    it('should throw error when user not found', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      const fakeUserId = new mongoose.Types.ObjectId().toString();
      await expect(
        saveEvent(fakeUserId, event._id.toString())
      ).rejects.toThrow('User not found');
    });
  });

  describe('unsaveEvent', () => {
    it('should remove event from user savedEvents', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      user.savedEvents.push(event._id);
      await user.save();

      const updated = await unsaveEvent(user._id.toString(), event._id.toString());

      expect(updated.savedEvents).toHaveLength(0);
    });

    it('should throw error when event not in savedEvents', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      await expect(
        unsaveEvent(user._id.toString(), event._id.toString())
      ).rejects.toThrow('Event not in saved events');
    });

    it('should throw error when user not found', async () => {
      const fakeUserId = new mongoose.Types.ObjectId().toString();
      const fakeEventId = new mongoose.Types.ObjectId().toString();
      await expect(
        unsaveEvent(fakeUserId, fakeEventId)
      ).rejects.toThrow('User not found');
    });
  });

  describe('addToAttendingHistory', () => {
    it('should add event to user attending history', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      const updated = await addToAttendingHistory(user._id.toString(), event._id.toString());

      expect(updated.attendingHistory).toHaveLength(1);
      expect(updated.attendingHistory[0].toString()).toBe(event._id.toString());
    });

    it('should throw error when event not found', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user'
      });

      const fakeEventId = new mongoose.Types.ObjectId().toString();
      await expect(
        addToAttendingHistory(user._id.toString(), fakeEventId)
      ).rejects.toThrow('Event not found');
    });

    it('should throw error when event already in attending history', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      await addToAttendingHistory(user._id.toString(), event._id.toString());

      await expect(
        addToAttendingHistory(user._id.toString(), event._id.toString())
      ).rejects.toThrow('Event already in attending history');
    });

    it('should throw error when user not found', async () => {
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
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id
      });

      const fakeUserId = new mongoose.Types.ObjectId().toString();
      await expect(
        addToAttendingHistory(fakeUserId, event._id.toString())
      ).rejects.toThrow('User not found');
    });
  });

  describe('getRecommendations', () => {
    let user;

    beforeEach(async () => {
      user = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123',
        role: 'user',
        preferences: {
          eventTypes: ['hike', 'marathon'],
          difficulty: ['easy', 'moderate'],
          themes: ['Adventure', 'Charity']
        }
      });
    });

    it('should return events matching user preferences', async () => {
      await Event.create([
        {
          title: 'Matching Hike',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id,
          verified: true
        },
        {
          title: 'Non-matching Event',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Environmental',
          difficulty: 'hard',
          eventType: 'bike-ride',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        }
      ]);

      const recommendations = await getRecommendations(user._id.toString(), 10);

      // Should only return the matching event since non-matching doesn't match preferences
      expect(recommendations).toHaveLength(1);
      expect(recommendations[0].title).toBe('Matching Hike');
    });

    it('should exclude events in attending history', async () => {
      const event1 = await Event.create({
        title: 'Already Attending',
        organizerType: 'User',
          organizer: user._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id,
        verified: true
      });

      await Event.create({
        title: 'New Event',
        organizerType: 'User',
          organizer: user._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000),
        createdBy: user._id,
        verified: true
      });

      user.attendingHistory.push(event1._id);
      await user.save();

      const recommendations = await getRecommendations(user._id.toString(), 10);

      expect(recommendations).toHaveLength(1);
      expect(recommendations[0].title).toBe('New Event');
    });

    it('should sort recommendations by relevance score', async () => {
      await Event.create([
        {
          title: 'Perfect Match',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Adventure',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id,
          verified: true
        },
        {
          title: 'Partial Match',
          organizerType: 'User',
          organizer: user._id,
          coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
          theme: 'Environmental',
          difficulty: 'easy',
          eventType: 'hike',
          eventDate: new Date(Date.now() + 86400000),
          createdBy: user._id
        }
      ]);

      const recommendations = await getRecommendations(user._id.toString(), 10);

      expect(recommendations[0].title).toBe('Perfect Match');
    });

    it('should respect limit parameter', async () => {
      const events = Array.from({ length: 15 }, (_, i) => ({
        title: `Event ${i + 1}`,
        organizerType: 'User',
        organizer: user._id,
        coordinates: { type: 'Point', coordinates: [28.0473, -26.2041] },
        theme: 'Adventure',
        difficulty: 'easy',
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000 + i * 1000),
        createdBy: user._id,
        verified: true
      }));
      await Event.create(events);

      const recommendations = await getRecommendations(user._id.toString(), 5);

      expect(recommendations).toHaveLength(5);
    });

    it('should throw error when user not found', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(getRecommendations(fakeId)).rejects.toThrow('User not found');
    });
  });
});
