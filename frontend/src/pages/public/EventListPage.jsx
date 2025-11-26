import { Container } from '../../components/ui'

function EventListPage() {
  return (
    <Container>
      <div className="min-h-screen py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Browse Events
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4">Filters</h2>
              <p className="text-gray-600 text-sm">
                Event filters will be implemented here
              </p>
            </div>
          </aside>
          <main className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-6">
              <p className="text-gray-600">
                Event list will be displayed here
              </p>
            </div>
          </main>
        </div>
      </div>
    </Container>
  )
}

export default EventListPage
