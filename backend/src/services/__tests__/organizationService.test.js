import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Organization from '../../models/Organization.js';
import User from '../../models/User.js';
import {
  createOrganization,
  getOrganizationById,
  getOrganizations,
  updateOrganization,
  deleteOrganization,
  addMember,
  removeMember,
  followOrganization,
  unfollowOrganization
} from '../organizationService.js';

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
  await Organization.deleteMany({});
  await User.deleteMany({});
});

describe('Organization Service', () => {
  describe('createOrganization', () => {
    it('should create organization with valid data and corporate user', async () => {
      const owner = await User.create({
        name: 'Corporate Owner',
        email: 'owner@corporate.com',
        password: 'password123',
        role: 'corporate'
      });

      const orgData = {
        name: 'Test Corporation',
        description: 'A test organization',
        accountType: 'Corporate',
        websiteUrl: 'https://testcorp.com'
      };

      const organization = await createOrganization(orgData, owner._id.toString());

      expect(organization).toBeDefined();
      expect(organization.name).toBe('Test Corporation');
      expect(organization.owner.toString()).toBe(owner._id.toString());
      expect(organization.members).toHaveLength(1);
      expect(organization.members[0].toString()).toBe(owner._id.toString());
      expect(organization.verificationStatus).toBe('unverified');
    });

    it('should throw error when owner does not exist', async () => {
      const fakeOwnerId = new mongoose.Types.ObjectId().toString();
      const orgData = {
        name: 'Test Org',
        accountType: 'NGO'
      };

      await expect(createOrganization(orgData, fakeOwnerId)).rejects.toThrow('Owner not found');
    });

    it('should throw error when owner is not corporate or admin', async () => {
      const regularUser = await User.create({
        name: 'Regular User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const orgData = {
        name: 'Test Org',
        accountType: 'NGO'
      };

      await expect(
        createOrganization(orgData, regularUser._id.toString())
      ).rejects.toThrow('Only corporate users can create organizations');
    });

    it('should throw error when organization name already exists', async () => {
      const owner = await User.create({
        name: 'Corporate Owner',
        email: 'owner@corporate.com',
        password: 'password123',
        role: 'corporate'
      });

      await Organization.create({
        name: 'Existing Org',
        owner: owner._id,
        accountType: 'Corporate'
      });

      const orgData = {
        name: 'Existing Org',
        accountType: 'NGO'
      };

      await expect(
        createOrganization(orgData, owner._id.toString())
      ).rejects.toThrow('Organization with this name already exists');
    });
  });

  describe('getOrganizationById', () => {
    it('should retrieve organization by ID with populated fields', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'NGO',
        members: [owner._id]
      });

      const retrieved = await getOrganizationById(org._id.toString());

      expect(retrieved).toBeDefined();
      expect(retrieved.name).toBe('Test Org');
      expect(retrieved.owner.name).toBe('Owner');
      expect(retrieved.members).toHaveLength(1);
    });

    it('should throw error when organization not found', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await expect(getOrganizationById(fakeId)).rejects.toThrow('Organization not found');
    });
  });

  describe('getOrganizations', () => {
    let owner;

    beforeEach(async () => {
      owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });
    });

    it('should retrieve all organizations without filters', async () => {
      await Organization.create([
        {
          name: 'Corp 1',
          owner: owner._id,
          accountType: 'Corporate'
        },
        {
          name: 'NGO 1',
          owner: owner._id,
          accountType: 'NGO'
        }
      ]);

      const result = await getOrganizations();

      expect(result.organizations).toHaveLength(2);
      expect(result.pagination.total).toBe(2);
    });

    it('should filter organizations by account type', async () => {
      await Organization.create([
        {
          name: 'Corp 1',
          owner: owner._id,
          accountType: 'Corporate'
        },
        {
          name: 'NGO 1',
          owner: owner._id,
          accountType: 'NGO'
        }
      ]);

      const result = await getOrganizations({ accountType: 'NGO' });

      expect(result.organizations).toHaveLength(1);
      expect(result.organizations[0].accountType).toBe('NGO');
    });

    it('should search organizations by name', async () => {
      await Organization.create([
        {
          name: 'Tech Corporation',
          owner: owner._id,
          accountType: 'Corporate'
        },
        {
          name: 'Health NGO',
          owner: owner._id,
          accountType: 'NGO'
        }
      ]);

      const result = await getOrganizations({ search: 'tech' });

      expect(result.organizations).toHaveLength(1);
      expect(result.organizations[0].name).toBe('Tech Corporation');
    });

    it('should support pagination', async () => {
      const orgs = Array.from({ length: 25 }, (_, i) => ({
        name: `Org ${i + 1}`,
        owner: owner._id,
        accountType: 'Community'
      }));
      await Organization.create(orgs);

      const page1 = await getOrganizations({}, { page: 1, limit: 20 });
      expect(page1.organizations).toHaveLength(20);
      expect(page1.pagination.total).toBe(25);
      expect(page1.pagination.pages).toBe(2);

      const page2 = await getOrganizations({}, { page: 2, limit: 20 });
      expect(page2.organizations).toHaveLength(5);
    });
  });

  describe('updateOrganization', () => {
    it('should update organization when user is owner', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Original Name',
        owner: owner._id,
        accountType: 'Corporate'
      });

      const updated = await updateOrganization(
        org._id.toString(),
        { name: 'Updated Name', description: 'New description' },
        owner._id.toString()
      );

      expect(updated.name).toBe('Updated Name');
      expect(updated.description).toBe('New description');
    });

    it('should update organization when user is admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const admin = await User.create({
        name: 'Admin',
        email: 'admin@test.com',
        password: 'password123',
        role: 'admin'
      });

      const org = await Organization.create({
        name: 'Original Name',
        owner: owner._id,
        accountType: 'Corporate'
      });

      const updated = await updateOrganization(
        org._id.toString(),
        { name: 'Admin Updated' },
        admin._id.toString()
      );

      expect(updated.name).toBe('Admin Updated');
    });

    it('should throw error when user is not owner or admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate'
      });

      await expect(
        updateOrganization(org._id.toString(), { name: 'Hacked' }, otherUser._id.toString())
      ).rejects.toThrow('Not authorized to update this organization');
    });
  });

  describe('deleteOrganization', () => {
    it('should delete organization and remove references from members', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'To Delete',
        owner: owner._id,
        accountType: 'Corporate',
        members: [owner._id]
      });

      owner.organization = org._id;
      await owner.save();

      await deleteOrganization(org._id.toString(), owner._id.toString());

      const found = await Organization.findById(org._id);
      expect(found).toBeNull();

      const updatedOwner = await User.findById(owner._id);
      expect(updatedOwner.organization).toBeUndefined();
    });

    it('should throw error when user is not owner or admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Protected Org',
        owner: owner._id,
        accountType: 'Corporate'
      });

      await expect(
        deleteOrganization(org._id.toString(), otherUser._id.toString())
      ).rejects.toThrow('Not authorized to delete this organization');
    });
  });

  describe('addMember', () => {
    it('should add member to organization', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const newMember = await User.create({
        name: 'New Member',
        email: 'member@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        members: [owner._id]
      });

      const updated = await addMember(
        org._id.toString(),
        newMember._id.toString(),
        owner._id.toString()
      );

      expect(updated.members).toHaveLength(2);
      expect(updated.members.map(m => m.toString())).toContain(newMember._id.toString());

      const updatedMember = await User.findById(newMember._id);
      expect(updatedMember.organization.toString()).toBe(org._id.toString());
    });

    it('should throw error when user is already a member', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        members: [owner._id]
      });

      await expect(
        addMember(org._id.toString(), owner._id.toString(), owner._id.toString())
      ).rejects.toThrow('User is already a member');
    });

    it('should throw error when requester is not owner or admin', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const newMember = await User.create({
        name: 'New Member',
        email: 'member@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        members: [owner._id]
      });

      await expect(
        addMember(org._id.toString(), newMember._id.toString(), otherUser._id.toString())
      ).rejects.toThrow('Not authorized to add members');
    });
  });

  describe('removeMember', () => {
    it('should remove member from organization', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const member = await User.create({
        name: 'Member',
        email: 'member@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        members: [owner._id, member._id]
      });

      member.organization = org._id;
      await member.save();

      const updated = await removeMember(
        org._id.toString(),
        member._id.toString(),
        owner._id.toString()
      );

      expect(updated.members).toHaveLength(1);
      expect(updated.members.map(m => m.toString())).not.toContain(member._id.toString());

      const updatedMember = await User.findById(member._id);
      expect(updatedMember.organization).toBeNull();
    });

    it('should throw error when trying to remove owner', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        members: [owner._id]
      });

      await expect(
        removeMember(org._id.toString(), owner._id.toString(), owner._id.toString())
      ).rejects.toThrow('Cannot remove organization owner');
    });

    it('should throw error when user is not a member', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const nonMember = await User.create({
        name: 'Non Member',
        email: 'nonmember@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        members: [owner._id]
      });

      await expect(
        removeMember(org._id.toString(), nonMember._id.toString(), owner._id.toString())
      ).rejects.toThrow('User is not a member');
    });
  });

  describe('followOrganization', () => {
    it('should add user to followers', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const follower = await User.create({
        name: 'Follower',
        email: 'follower@test.com',
        password: 'password123',
        role: 'user'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate'
      });

      const updated = await followOrganization(org._id.toString(), follower._id.toString());

      expect(updated.followers).toHaveLength(1);
      expect(updated.followers[0].toString()).toBe(follower._id.toString());
      expect(updated.followerCount).toBe(1);
    });

    it('should throw error when already following', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const follower = await User.create({
        name: 'Follower',
        email: 'follower@test.com',
        password: 'password123',
        role: 'user'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        followers: [follower._id]
      });

      await expect(
        followOrganization(org._id.toString(), follower._id.toString())
      ).rejects.toThrow('Already following this organization');
    });
  });

  describe('unfollowOrganization', () => {
    it('should remove user from followers', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const follower = await User.create({
        name: 'Follower',
        email: 'follower@test.com',
        password: 'password123',
        role: 'user'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate',
        followers: [follower._id],
        followerCount: 1
      });

      const updated = await unfollowOrganization(org._id.toString(), follower._id.toString());

      expect(updated.followers).toHaveLength(0);
      expect(updated.followerCount).toBe(0);
    });

    it('should throw error when not following', async () => {
      const owner = await User.create({
        name: 'Owner',
        email: 'owner@test.com',
        password: 'password123',
        role: 'corporate'
      });

      const user = await User.create({
        name: 'User',
        email: 'user@test.com',
        password: 'password123',
        role: 'user'
      });

      const org = await Organization.create({
        name: 'Test Org',
        owner: owner._id,
        accountType: 'Corporate'
      });

      await expect(
        unfollowOrganization(org._id.toString(), user._id.toString())
      ).rejects.toThrow('Not following this organization');
    });
  });
});
