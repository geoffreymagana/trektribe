import { Container } from '../../components/ui'

function OrganizationListPage() {
  return (
    <Container>
      <div className="min-h-screen py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Organizations
        </h1>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600">
            Organization list will be displayed here
          </p>
        </div>
      </div>
    </Container>
  )
}

export default OrganizationListPage
