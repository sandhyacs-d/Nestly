
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  getReceivedRoommateRequests,
  updateRoommateRequestStatus,
} from '../roommateRequestService'
import { createConversation } from '../../messaging/messagingService'
import './RoommateRequests.css'
import SenderProfile from '../components/SenderProfile'

function ReceivedRoommateRequests() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const requestId = searchParams.get('requestId')

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [chatErrorId, setChatErrorId] = useState(null)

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

  useEffect(() => {
    if (loading || !requestId || requests.length === 0) return

    const element = document.getElementById(`request-${requestId}`)

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
    }
  }, [loading, requestId, requests])

  const openConversation = async (id) => {
    const data = await createConversation(id)
    const conversationId = data.data?.conversation?._id

    if (!conversationId) {
      throw new Error('Conversation ID was not returned.')
    }

    navigate(`/messages/${conversationId}`)
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      setUpdatingId(id)
      setError('')
      setChatErrorId(null)

      await updateRoommateRequestStatus(id, status)

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === id
            ? { ...request, status }
            : request
        )
      )

      if (status === 'accepted') {
        try {
          await openConversation(id)
        } catch (err) {
          setChatErrorId(id)
          setError(
            err.response?.data?.message ||
            err.message ||
            'Request accepted, but unable to open conversation.'
          )
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update roommate request.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const handleOpenChat = async (id) => {
    try {
      setUpdatingId(id)
      setError('')
      setChatErrorId(null)

      await openConversation(id)
    } catch (err) {
      setChatErrorId(id)
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to open conversation.'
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
      <header className="requests-hero">
        <div>
          <span className="requests-eyebrow">YOUR NESTLY PEOPLE</span>
          <h1>Good spaces, <em>good people.</em></h1>
          <p>Meet the people interested in sharing their next chapter with you.</p>
          <Link to="/roommate-requests/sent" className="hero-button">View sent requests ↗</Link>
        </div>
        <div className="hero-circle" aria-hidden="true">♡</div>
      </header>

      <div className="requests-heading">
        <span className="requests-eyebrow">01 — RECEIVED</span>
        <h2>Someone said hello.</h2>
      </div>

      {error && <p role="alert">{error}</p>}

      {requests.length === 0 ? (
        <div>
          <h2>No requests yet</h2>
          <p>You haven't received any roommate requests.</p>
        </div>
      ) : (
        <div className="received-requests-list">
          {requests.map((request) => (
            <article
              key={request._id}
              id={`request-${request._id}`}
              className={`received-request-card ${request._id === requestId ? 'request-highlight' : ''}`}
              data-status={request.status}
              data-initial={(request.sender?.name || 'N').charAt(0).toUpperCase()}
            >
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

              {(request.status === 'pending' || request.status === 'accepted') && (
                <SenderProfile requestId={request._id} />
              )}

              <div>
                <p>
                  Status: <strong>{request.status}</strong>
                </p>

                {request.status === 'pending' && (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusUpdate(request._id, 'accepted')
                      }
                      disabled={updatingId === request._id}
                    >
                      {updatingId === request._id ? 'Updating...' : 'Accept'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleStatusUpdate(request._id, 'rejected')
                      }
                      disabled={updatingId === request._id}
                    >
                      {updatingId === request._id ? 'Updating...' : 'Reject'}
                    </button>
                  </div>
                )}

                {request.status === 'accepted' && (
                  <button
                    type="button"
                    onClick={() => handleOpenChat(request._id)}
                    disabled={updatingId === request._id}
                  >
                    {updatingId === request._id
                      ? 'Opening chat...'
                      : 'Open Chat'}
                  </button>
                )}

                {chatErrorId === request._id && (
                  <p>You can try opening the conversation again.</p>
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
