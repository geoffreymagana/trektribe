import { Container } from '../../components/ui'

function OrganizationManagementPage() {
  return (
    <Container>
      <div className="min-h-screen py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Organization Management
        </h1>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600">
            Organization settings and member management will be displayed here
          </p>
        </div>
      </div>
    </Container>
  )
}

export default OrganizationManagementPage
