
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  getSentRoommateRequests,
  cancelRoommateRequest
} from '../roommateRequestService'
import './RoommateRequests.css'

function SentRoommateRequests() {
  const [searchParams] = useSearchParams()
  const requestId = searchParams.get('requestId')

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [withdrawingId, setWithdrawingId] = useState(null)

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

  const handleWithdraw = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to withdraw this roommate request?'
    )

    if (!confirmed) return

    try {
      setWithdrawingId(id)
      setError('')

      await cancelRoommateRequest(id)

      setRequests((currentRequests) =>
        currentRequests.map((request) =>
          request._id === id
            ? { ...request, status: 'cancelled' }
            : request
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to withdraw roommate request.'
      )
    } finally {
      setWithdrawingId(null)
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending'
      case 'accepted':
        return 'Accepted'
      case 'rejected':
        return 'Rejected'
      case 'cancelled':
        return 'Withdrawn'
      default:
        return status
    }
  }

  if (loading) {
    return <p>Loading sent roommate requests...</p>
  }

  return (
    <main className="sent-roommate-requests">
      <header className="requests-hero">
        <div>
          <span className="requests-eyebrow">YOUR NESTLY PEOPLE</span>
          <h1>Your hellos, <em>on their way.</em></h1>
          <p>Keep track of the people you've contacted about becoming roommates.</p>
          <Link to="/discover-roommates" className="hero-button">Find roommates ↗</Link>
        </div>
        <div className="hero-circle" aria-hidden="true">✦</div>
      </header>

      <div className="requests-heading">
        <span className="requests-eyebrow">01 — SENT</span>
        <h2>Every hello is a start.</h2>
      </div>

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
              id={`request-${request._id}`}
              className={`sent-request-card ${request._id === requestId ? 'request-highlight' : ''}`}
              data-status={request.status}
              data-initial={(request.recipient?.name || 'N').charAt(0).toUpperCase()}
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
                  Status:{' '}
                  <strong>{getStatusLabel(request.status)}</strong>
                </p>

                {request.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleWithdraw(request._id)}
                    disabled={withdrawingId === request._id}
                  >
                    {withdrawingId === request._id
                      ? 'Withdrawing...'
                      : 'Withdraw Request'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default SentRoommateRequests
