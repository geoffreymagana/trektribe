import { Container } from '../../components/ui'

function HomePage() {
  return (
    <Container>
      <div className="min-h-screen py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to TrekTribe
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Discover outdoor adventures and connect with nature
          </p>
        </div>
        
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">Find Your Next Adventure</h2>
            <p className="text-gray-600 mb-6">
              Browse hiking trails, marathons, bike rides, and mountain climbs. 
              Join a community of outdoor enthusiasts.
            </p>
            <div className="flex gap-4">
              <a
                href="/events"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Explore Events
              </a>
              <a
                href="/register"
                className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Sign Up
              </a>
            </div>
          </div>
        </div>
      </div>
    </Container>
  )
}

export default HomePage
