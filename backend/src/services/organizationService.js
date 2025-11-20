import Organization from '../models/Organization.js';
import User from '../models/User.js';

/**
 * Create a new organization with owner assignment
 * @param {Object} organizationData - Organization data
 * @param {string} ownerId - User ID of the owner
 * @returns {Promise<Object>} Created organization object
 */
export const createOrganization = async (organizationData, ownerId) => {
  // Verify owner exists and has appropriate role
  const owner = await User.findById(ownerId);
  if (!owner) {
    const error = new Error('Owner not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Check if user has corporate or admin role
  if (owner.role !== 'corporate' && owner.role !== 'admin') {
    const error = new Error('Only corporate users can create organizations');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Check if organization name already exists
  const existingOrg = await Organization.findOne({ name: organizationData.name });
  if (existingOrg) {
    const error = new Error('Organization with this name already exists');
    error.statusCode = 409;
    error.code = 'ORGANIZATION_NAME_EXISTS';
    throw error;
  }

  // Create organization with owner assignment
  const organization = await Organization.create({
    ...organizationData,
    owner: ownerId,
    members: [ownerId] // Owner is automatically a member
  });

  // Update user's organization reference
  owner.organization = organization._id;
  await owner.save();

  return organization;
};

/**
 * Get single organization by ID
 * @param {string} organizationId - Organization ID
 * @returns {Promise<Object>} Organization object
 */
export const getOrganizationById = async (organizationId) => {
  const organization = await Organization.findById(organizationId)
    .populate('owner', 'name email role avatarUrl')
    .populate('members', 'name email role avatarUrl');

  if (!organization) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    error.code = 'ORGANIZATION_NOT_FOUND';
    throw error;
  }

  return organization;
};

/**
 * Get all organizations with optional filters
 * @param {Object} filters - Filter options (accountType, search, verificationStatus)
 * @param {Object} pagination - Pagination options (page, limit)
 * @returns {Promise<Object>} Organizations array and pagination info
 */
export const getOrganizations = async (filters = {}, pagination = {}) => {
  const { accountType, search, verificationStatus } = filters;
  const { page = 1, limit = 20 } = pagination;

  // Build query
  const query = {};

  if (accountType) {
    query.accountType = accountType;
  }

  if (verificationStatus) {
    query.verificationStatus = verificationStatus;
  }

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  // Calculate pagination
  const skip = (page - 1) * limit;
  const total = await Organization.countDocuments(query);
  const pages = Math.ceil(total / limit);

  // Fetch organizations
  const organizations = await Organization.find(query)
    .populate('owner', 'name email role avatarUrl')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  return {
    organizations,
    pagination: {
      page,
      limit,
      total,
      pages
    }
  };
};

/**
 * Update organization with owner verification
 * @param {string} organizationId - Organization ID
 * @param {Object} updates - Update data
 * @param {string} userId - User ID making the update
 * @returns {Promise<Object>} Updated organization object
 */
export const updateOrganization = async (organizationId, updates, userId) => {
  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    error.code = 'ORGANIZATION_NOT_FOUND';
    throw error;
  }

  // Get user to check role
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Verify ownership or admin role
  if (!organization.isOwner(userId) && user.role !== 'admin') {
    const error = new Error('Not authorized to update this organization');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Prevent changing owner, members, followers, and followerCount directly
  delete updates.owner;
  delete updates.members;
  delete updates.followers;
  delete updates.followerCount;

  // Update organization
  Object.assign(organization, updates);
  await organization.save();

  return organization;
};

/**
 * Delete organization with owner/admin verification
 * @param {string} organizationId - Organization ID
 * @param {string} userId - User ID making the deletion
 * @returns {Promise<Object>} Deleted organization object
 */
export const deleteOrganization = async (organizationId, userId) => {
  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    error.code = 'ORGANIZATION_NOT_FOUND';
    throw error;
  }

  // Get user to check role
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Verify ownership or admin role
  if (!organization.isOwner(userId) && user.role !== 'admin') {
    const error = new Error('Not authorized to delete this organization');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Remove organization reference from all members
  await User.updateMany(
    { organization: organizationId },
    { $unset: { organization: '' } }
  );

  // Delete organization
  await Organization.findByIdAndDelete(organizationId);

  return organization;
};

/**
 * Add a member to an organization
 * @param {string} organizationId - Organization ID
 * @param {string} userId - User ID to add as member
 * @param {string} requesterId - User ID making the request
 * @returns {Promise<Object>} Updated organization object
 */
export const addMember = async (organizationId, userId, requesterId) => {
  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    error.code = 'ORGANIZATION_NOT_FOUND';
    throw error;
  }

  // Verify requester is owner or admin
  const requester = await User.findById(requesterId);
  if (!requester) {
    const error = new Error('Requester not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (!organization.isOwner(requesterId) && requester.role !== 'admin') {
    const error = new Error('Not authorized to add members to this organization');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Verify user to add exists
  const userToAdd = await User.findById(userId);
  if (!userToAdd) {
    const error = new Error('User to add not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Check if user is already a member
  if (organization.isMember(userId)) {
    const error = new Error('User is already a member of this organization');
    error.statusCode = 409;
    error.code = 'USER_ALREADY_MEMBER';
    throw error;
  }

  // Add user to members array
  organization.members.push(userId);
  await organization.save();

  // Update user's organization reference
  userToAdd.organization = organizationId;
  await userToAdd.save();

  return organization;
};

/**
 * Remove a member from an organization
 * @param {string} organizationId - Organization ID
 * @param {string} userId - User ID to remove from members
 * @param {string} requesterId - User ID making the request
 * @returns {Promise<Object>} Updated organization object
 */
export const removeMember = async (organizationId, userId, requesterId) => {
  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    error.code = 'ORGANIZATION_NOT_FOUND';
    throw error;
  }

  // Verify requester is owner or admin
  const requester = await User.findById(requesterId);
  if (!requester) {
    const error = new Error('Requester not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (!organization.isOwner(requesterId) && requester.role !== 'admin') {
    const error = new Error('Not authorized to remove members from this organization');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Cannot remove the owner
  if (organization.isOwner(userId)) {
    const error = new Error('Cannot remove the owner from the organization');
    error.statusCode = 400;
    error.code = 'CANNOT_REMOVE_OWNER';
    throw error;
  }

  // Check if user is a member
  if (!organization.isMember(userId)) {
    const error = new Error('User is not a member of this organization');
    error.statusCode = 404;
    error.code = 'USER_NOT_MEMBER';
    throw error;
  }

  // Remove user from members array
  organization.members = organization.members.filter(
    memberId => memberId.toString() !== userId
  );
  await organization.save();

  // Remove organization reference from user
  const userToRemove = await User.findById(userId);
  if (userToRemove && userToRemove.organization?.toString() === organizationId) {
    userToRemove.organization = null;
    await userToRemove.save();
  }

  return organization;
};

/**
 * Follow an organization
 * @param {string} organizationId - Organization ID
 * @param {string} userId - User ID following the organization
 * @returns {Promise<Object>} Updated organization object
 */
export const followOrganization = async (organizationId, userId) => {
  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    error.code = 'ORGANIZATION_NOT_FOUND';
    throw error;
  }

  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Check if user is already following
  if (organization.isFollower(userId)) {
    const error = new Error('User is already following this organization');
    error.statusCode = 409;
    error.code = 'ALREADY_FOLLOWING';
    throw error;
  }

  // Add user to followers array
  organization.followers.push(userId);
  await organization.save();

  return organization;
};

/**
 * Unfollow an organization
 * @param {string} organizationId - Organization ID
 * @param {string} userId - User ID unfollowing the organization
 * @returns {Promise<Object>} Updated organization object
 */
export const unfollowOrganization = async (organizationId, userId) => {
  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error('Organization not found');
    error.statusCode = 404;
    error.code = 'ORGANIZATION_NOT_FOUND';
    throw error;
  }

  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Check if user is following
  if (!organization.isFollower(userId)) {
    const error = new Error('User is not following this organization');
    error.statusCode = 404;
    error.code = 'NOT_FOLLOWING';
    throw error;
  }

  // Remove user from followers array
  organization.followers = organization.followers.filter(
    followerId => followerId.toString() !== userId
  );
  await organization.save();

  return organization;
};
