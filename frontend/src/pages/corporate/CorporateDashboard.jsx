import { Container } from '../../components/ui'

function CorporateDashboard() {
  return (
    <Container>
      <div className="min-h-screen py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Corporate Dashboard
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-2">My Events</h2>
            <p className="text-gray-600 text-sm">
              Manage your created events
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-2">Analytics</h2>
            <p className="text-gray-600 text-sm">
              View event performance
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-2">Organization</h2>
            <p className="text-gray-600 text-sm">
              Manage organization profile
            </p>
          </div>
        </div>
      </div>
    </Container>
  )
}

export default CorporateDashboard
