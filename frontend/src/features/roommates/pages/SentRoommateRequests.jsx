
import { useEffect, useState } from 'react'
import { getSentRoommateRequests } from '../roommateRequestService'

function SentRoommateRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getSentRoommateRequests()
        setRequests(data.data?.requests || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load sent roommate requests.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRequests()
  }, [])

  if (loading) {
    return <p>Loading sent roommate requests...</p>
  }

  return (
    <main className="sent-roommate-requests">
      <header>
        <h1>Sent Roommate Requests</h1>
        <p>
          Keep track of the people you've contacted about becoming roommates.
        </p>
      </header>

      {error && <p role="alert">{error}</p>}

      {requests.length === 0 ? (
        <div>
          <h2>No sent requests yet</h2>
          <p>You haven't sent any roommate requests.</p>
        </div>
      ) : (
        <div className="sent-requests-list">
          {requests.map((request) => (
            <article
              key={request._id}
              className="sent-request-card"
            >
              <div>
                <h2>
                  {request.recipient?.name || 'Nestly Member'}
                </h2>

                <p>
                  {request.message || 'No message included.'}
                </p>

                <span>
                  Sent:{' '}
                  {new Date(request.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div>
                <p>
                  Status: <strong>{request.status}</strong>
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default SentRoommateRequests
