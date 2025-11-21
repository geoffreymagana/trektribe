/**
 * Manual test script to verify booking routes are properly configured
 * This script checks that all routes are defined and accessible
 */

import express from 'express';
import bookingRoutes from './src/routes/bookingRoutes.js';

const app = express();
app.use(express.json());
app.use('/api/bookings', bookingRoutes);

// Get all routes from the router
const routes = [];
function extractRoutes(stack, basePath = '') {
  stack.forEach((middleware) => {
    if (middleware.route) {
      // Route middleware
      const methods = Object.keys(middleware.route.methods).map(m => m.toUpperCase());
      routes.push({
        path: basePath + middleware.route.path,
        methods: methods
      });
    } else if (middleware.name === 'router' && middleware.handle.stack) {
      // Router middleware
      const path = middleware.regexp.source
        .replace('\\/?', '')
        .replace('(?=\\/|$)', '')
        .replace(/\\\//g, '/')
        .replace(/\^/g, '')
        .replace(/\$/g, '');
      extractRoutes(middleware.handle.stack, basePath + path);
    }
  });
}

extractRoutes(app._router.stack);

console.log('\n=== Booking Routes Configuration ===\n');
console.log('Total routes found:', routes.length);
console.log('\nRoute Details:\n');

routes.forEach((route, index) => {
  console.log(`${index + 1}. ${route.methods.join(', ')} ${route.path}`);
});

// Expected routes based on task requirements
const expectedRoutes = [
  { method: 'POST', path: '/api/bookings/' },
  { method: 'GET', path: '/api/bookings/' },
  { method: 'GET', path: '/api/bookings/:id' },
  { method: 'PATCH', path: '/api/bookings/:id/payment' },
  { method: 'DELETE', path: '/api/bookings/:id' },
  { method: 'GET', path: '/api/bookings/event/:eventId' }
];

console.log('\n=== Verification ===\n');
console.log('Expected routes:', expectedRoutes.length);
console.log('Actual routes:', routes.length);

let allFound = true;
expectedRoutes.forEach(expected => {
  const found = routes.some(route => 
    route.path === expected.path && route.methods.includes(expected.method)
  );
  const status = found ? '✓' : '✗';
  console.log(`${status} ${expected.method} ${expected.path}`);
  if (!found) allFound = false;
});

console.log('\n' + (allFound ? '✓ All required routes are configured!' : '✗ Some routes are missing!'));
console.log('\n');

process.exit(allFound ? 0 : 1);
