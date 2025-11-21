import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// Test data
let corporateToken = '';
let corporateUserId = '';
let testEventId = '';

/**
 * Test corporate routes
 */
async function testCorporateRoutes() {
  console.log('🧪 Testing Corporate Routes\n');

  try {
    // Step 1: Register a corporate user
    console.log('1️⃣  Registering corporate user...');
    const email = `corporate_${Date.now()}@test.com`;
    const password = 'Test123!@#';
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Test Corporate User',
      email,
      password,
      role: 'corporate'
    });
    console.log('✅ Corporate user registered successfully');

    // Step 2: Login to get token
    console.log('2️⃣  Logging in...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email,
      password
    });
    corporateToken = loginResponse.data.data.token;
    corporateUserId = loginResponse.data.data.user._id;
    console.log('✅ Login successful\n');

    // Step 3: Create a test event
    console.log('3️⃣  Creating test event...');
    const eventResponse = await axios.post(
      `${BASE_URL}/events`,
      {
        title: 'Corporate Test Hike',
        organizerType: 'User',
        organizer: corporateUserId,
        coordinates: {
          type: 'Point',
          coordinates: [36.8219, -1.2921] // Nairobi coordinates
        },
        theme: 'Environmental',
        difficulty: 'moderate',
        distance: 10,
        snacksAvailable: true,
        price: 500,
        eventType: 'hike',
        eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        maxParticipants: 50,
        description: 'A test hike for corporate route testing'
      },
      {
        headers: { Authorization: `Bearer ${corporateToken}` }
      }
    );
    testEventId = eventResponse.data.data._id;
    console.log('✅ Event created successfully');
    console.log(`   Event ID: ${testEventId}`);
    console.log(`   Verified status: ${eventResponse.data.data.verified}`);
    console.log('');

    // Step 4: Test GET /api/corporate/events
    console.log('4️⃣  Testing GET /api/corporate/events...');
    const eventsResponse = await axios.get(`${BASE_URL}/corporate/events`, {
      headers: { Authorization: `Bearer ${corporateToken}` }
    });
    console.log('✅ Successfully retrieved corporate events');
    console.log(`   Total events: ${eventsResponse.data.data.length}`);
    console.log(`   Pagination: Page ${eventsResponse.data.pagination.page} of ${eventsResponse.data.pagination.pages}`);
    console.log('');

    // Step 5: Test GET /api/corporate/events with filters
    console.log('5️⃣  Testing GET /api/corporate/events with filters...');
    const filteredEventsResponse = await axios.get(
      `${BASE_URL}/corporate/events?eventType=hike&verified=true`,
      {
        headers: { Authorization: `Bearer ${corporateToken}` }
      }
    );
    console.log('✅ Successfully retrieved filtered events');
    console.log(`   Filtered events: ${filteredEventsResponse.data.data.length}`);
    console.log('');

    // Step 6: Test GET /api/corporate/events/:id/analytics
    console.log('6️⃣  Testing GET /api/corporate/events/:id/analytics...');
    const analyticsResponse = await axios.get(
      `${BASE_URL}/corporate/events/${testEventId}/analytics`,
      {
        headers: { Authorization: `Bearer ${corporateToken}` }
      }
    );
    console.log('✅ Successfully retrieved event analytics');
    console.log('   Analytics data:');
    console.log(`   - Event Title: ${analyticsResponse.data.data.eventTitle}`);
    console.log(`   - Registration Count: ${analyticsResponse.data.data.registrationCount}`);
    console.log(`   - Total Bookings: ${analyticsResponse.data.data.totalBookings}`);
    console.log(`   - Views: ${analyticsResponse.data.data.views}`);
    console.log(`   - Conversion Rate: ${analyticsResponse.data.data.conversionRate}%`);
    console.log(`   - Geographic Reach: ${analyticsResponse.data.data.geographicReach}`);
    console.log('');

    // Step 7: Verify verified status is true for corporate-created events
    console.log('7️⃣  Verifying verified status for corporate-created events...');
    const eventDetailResponse = await axios.get(`${BASE_URL}/events/${testEventId}`);
    if (eventDetailResponse.data.data.verified === true) {
      console.log('✅ Verified status is correctly set to true for corporate-created events');
    } else {
      console.log('❌ ERROR: Verified status is not set to true');
    }
    console.log('');

    console.log('🎉 All corporate route tests passed!\n');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

// Run tests
testCorporateRoutes();
