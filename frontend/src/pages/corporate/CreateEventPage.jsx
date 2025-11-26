import { Container } from '../../components/ui'

function CreateEventPage() {
  return (
    <Container>
      <div className="min-h-screen py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Create New Event
        </h1>
        <div className="bg-white rounded-lg shadow-md p-8">
          <p className="text-gray-600">
            Event creation form will be displayed here
          </p>
        </div>
      </div>
    </Container>
  )
}

export default CreateEventPage
