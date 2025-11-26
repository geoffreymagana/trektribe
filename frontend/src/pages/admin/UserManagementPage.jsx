import { Container } from '../../components/ui'

function UserManagementPage() {
  return (
    <Container>
      <div className="min-h-screen py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          User Management
        </h1>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600">
            User management interface will be displayed here
          </p>
        </div>
      </div>
    </Container>
  )
}

export default UserManagementPage
