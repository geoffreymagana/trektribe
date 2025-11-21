/**
 * Manual test script for Review routes
 * This script tests the review endpoints manually
 * 
 * Prerequisites:
 * 1. MongoDB should be running
 * 2. Server should be running (npm start)
 * 3. You should have a valid JWT token from login
 * 
 * Usage: node test-review-routes.js
 */

import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Test configuration
let authToken = '';
let userId = '';
let eventId = '';
let reviewId = '';

async function testReviewRoutes() {
  try {
    console.log('🧪 Testing Review Routes\n');

    // Step 1: Register a test user
    console.log('1️⃣  Registering test user...');
    const registerRes = await axios.post(`${API_URL}/auth/register`, {
      name: 'Review Tester',
      email: `reviewer${Date.now()}@test.com`,
      password: 'password123',
      role: 'user'
    });
    authToken = registerRes.data.token;
    userId = registerRes.data.data._id;
    console.log('✅ User registered successfully\n');

    // Step 2: Create a test event
    console.log('2️⃣  Creating test event...');
    const eventRes = await axios.post(
      `${API_URL}/events`,
      {
        title: 'Test Hike for Reviews',
        organizerType: 'User',
        organizer: userId,
        coordinates: { type: 'Point', coordinates: [36.8219, -1.2921] },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 86400000).toISOString()
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    eventId = eventRes.data.data._id;
    console.log('✅ Event created successfully\n');

    // Step 3: Create a booking (to simulate attendance)
    console.log('3️⃣  Creating booking...');
    const bookingRes = await axios.post(
      `${API_URL}/bookings`,
      {
        eventId: eventId,
        quantity: 1,
        totalAmount: 100
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    const bookingId = bookingRes.data.data._id;
    console.log('✅ Booking created successfully\n');

    // Step 4: Update booking payment status to completed
    console.log('4️⃣  Completing payment...');
    await axios.patch(
      `${API_URL}/bookings/${bookingId}/payment`,
      {
        paymentStatus: 'completed',
        transactionId: 'TEST-TXN-123'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    console.log('✅ Payment completed\n');

    // Step 5: Create a review
    console.log('5️⃣  Creating review...');
    const createReviewRes = await axios.post(
      `${API_URL}/reviews`,
      {
        eventId: eventId,
        rating: 5,
        comment: 'Amazing hike! Highly recommended.'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    reviewId = createReviewRes.data.data._id;
    console.log('✅ Review created:', createReviewRes.data.data);
    console.log('');

    // Step 6: Get event reviews
    console.log('6️⃣  Getting event reviews...');
    const eventReviewsRes = await axios.get(`${API_URL}/reviews/event/${eventId}`);
    console.log('✅ Event reviews:', eventReviewsRes.data);
    console.log('');

    // Step 7: Get user reviews
    console.log('7️⃣  Getting user reviews...');
    const userReviewsRes = await axios.get(`${API_URL}/reviews/user/${userId}`);
    console.log('✅ User reviews:', userReviewsRes.data);
    console.log('');

    // Step 8: Update review
    console.log('8️⃣  Updating review...');
    const updateReviewRes = await axios.put(
      `${API_URL}/reviews/${reviewId}`,
      {
        rating: 4,
        comment: 'Updated: Great hike, but a bit challenging.'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    console.log('✅ Review updated:', updateReviewRes.data.data);
    console.log('');

    // Step 9: Delete review
    console.log('9️⃣  Deleting review...');
    const deleteReviewRes = await axios.delete(`${API_URL}/reviews/${reviewId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Review deleted:', deleteReviewRes.data);
    console.log('');

    // Step 10: Verify review is deleted
    console.log('🔟 Verifying deletion...');
    const finalEventReviewsRes = await axios.get(`${API_URL}/reviews/event/${eventId}`);
    console.log('✅ Event reviews after deletion:', finalEventReviewsRes.data);
    console.log('');

    console.log('🎉 All review route tests passed!\n');
  } catch (error) {
    console.error('❌ Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

// Run tests
testReviewRoutes();
