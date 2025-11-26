import { useAuth } from '../../context/AuthContext'
import { Container } from '../../components/ui'

const Dashboard = () => {
  const { user } = useAuth()

  return (
    <Container>
      <div className="py-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Dashboard
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Name:</p>
              <p className="text-lg font-medium text-gray-900">{user?.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email:</p>
              <p className="text-lg font-medium text-gray-900">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Role:</p>
              <p className="text-lg font-medium text-gray-900 capitalize">
                {user?.role}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-800">
            🎉 You're successfully authenticated! This is your protected dashboard.
          </p>
        </div>
      </div>
    </Container>
  )
}

export default Dashboard
