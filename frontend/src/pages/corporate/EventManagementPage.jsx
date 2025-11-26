import { Container } from '../../components/ui'

function EventManagementPage() {
  return (
    <Container>
      <div className="min-h-screen py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Event Management
          </h1>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Create Event
          </button>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600">
            Your created events will be displayed here
          </p>
        </div>
      </div>
    </Container>
  )
}

export default EventManagementPage
