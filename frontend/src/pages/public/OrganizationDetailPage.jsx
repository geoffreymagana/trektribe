import { useParams } from 'react-router-dom'
import { Container } from '../../components/ui'

function OrganizationDetailPage() {
  const { id } = useParams()

  return (
    <Container>
      <div className="min-h-screen py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Organization Profile
          </h1>
          <p className="text-gray-600 mb-4">
            Organization ID: {id}
          </p>
          <p className="text-gray-600">
            Full organization details will be displayed here
          </p>
        </div>
      </div>
    </Container>
  )
}

export default OrganizationDetailPage
