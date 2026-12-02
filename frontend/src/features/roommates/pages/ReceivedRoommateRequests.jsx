
import { useEffect, useState } from 'react'
import {
  getReceivedRoommateRequests,
  updateRoommateRequestStatus,
} from '../roommateRequestService'

function ReceivedRoommateRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const fetchRequests = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getReceivedRoommateRequests()
      setRequests(data.data?.requests || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load roommate requests.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const handleStatusUpdate = async (requestId, status) => {
    try {
      setUpdatingId(requestId)
      setError('')

      await updateRoommateRequestStatus(requestId, status)

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === requestId
            ? { ...request, status }
            : request
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update roommate request.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return <p>Loading roommate requests...</p>
  }

  return (
    <main className="received-roommate-requests">
      <header>
        <h1>Roommate Requests</h1>
        <p>Manage requests from people interested in being your roommate.</p>
      </header>

      {error && <p role="alert">{error}</p>}

      {requests.length === 0 ? (
        <div>
          <h2>No requests yet</h2>
          <p>You haven't received any roommate requests.</p>
        </div>
      ) : (
        <div className="received-requests-list">
          {requests.map((request) => (
            <article key={request._id} className="received-request-card">
              <div>
                <h2>{request.sender?.name || 'Nestly Member'}</h2>

                <p>
                  {request.message || 'No message included.'}
                </p>

                <span>
                  Received:{' '}
                  {new Date(request.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div>
                <p>
                  Status: <strong>{request.status}</strong>
                </p>

                {request.status === 'pending' && (
                  <div>
                    <button
                      onClick={() =>
                        handleStatusUpdate(request._id, 'accepted')
                      }
                      disabled={updatingId === request._id}
                    >
                      {updatingId === request._id
                        ? 'Updating...'
                        : 'Accept'}
                    </button>

                    <button
                      onClick={() =>
                        handleStatusUpdate(request._id, 'rejected')
                      }
                      disabled={updatingId === request._id}
                    >
                      {updatingId === request._id
                        ? 'Updating...'
                        : 'Reject'}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default ReceivedRoommateRequests
