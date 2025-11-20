import { BrowserRouter as Router } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-bold text-primary-600">
              Welcome to TrekTribe
            </h1>
            <p className="mt-4 text-gray-600">
              Your platform for discovering outdoor events is being built...
            </p>
          </div>
        </div>
      </Router>
    </QueryClientProvider>
  )
}

export default App
