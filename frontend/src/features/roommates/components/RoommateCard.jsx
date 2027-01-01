
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sendRoommateRequest } from '../roommateRequestService'
import './RoommateCard.css'

function RoommateCard({ profile, sentRequest, onRequestSent, receivedRequest }) {
  const {
    user,
    bio,
    preferredLocation,
    budgetMin,
    budgetMax,
    occupation,
    lifestyle,
    moveInDate,
  } = profile

  const [showMessage, setShowMessage] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState('')
  // Derived, so it updates when the requests finish loading
  const [sentNow, setSentNow] = useState(null)
  const previousStatus = sentRequest?.status === 'cancelled' ? undefined : sentRequest?.status
  const requestStatus = sentNow || previousStatus

  const recipientId = user?._id

  const sendRequest = async () => {
    setLoading(true)
    setFeedback('')

    try {
      const response = await sendRoommateRequest(
        recipientId,
        message.trim()
      )

      const newRequest =
        response.data?.roommateRequest || response.roommateRequest

      const status = newRequest?.status || 'pending'

      setSentNow(status)

      if (newRequest && onRequestSent) {
        onRequestSent(newRequest)
      }

      setFeedback('Roommate request sent successfully!')
      setShowMessage(false)
      setMessage('')
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
        'Unable to send roommate request. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending':
        return 'Request Pending'
      case 'accepted':
        return 'Request Accepted'
      case 'rejected':
        return 'Request Rejected'
      case 'cancelled':
        return 'Request Withdrawn'
      default:
        return ''
    }
  }

  return (
    <article className="roommate-card">
      <div className="roommate-card-header">
        <div className="roommate-avatar">
          {user?.name?.charAt(0).toUpperCase() || '?'}
        </div>

        <div>
          <h2>{user?.name || 'Nestly Member'}</h2>
          <p>{occupation || 'Occupation not specified'}</p>
        </div>
      </div>

      <div className="roommate-card-details">
        <div>
          <span>Preferred location</span>
          <p>{preferredLocation}</p>
        </div>

        <div>
          <span>Budget range</span>
          <p>
            Rs. {Number(budgetMin).toLocaleString()} – Rs.{' '}
            {Number(budgetMax).toLocaleString()}
          </p>
        </div>

        <div>
          <span>Move-in date</span>
          <p>
            {moveInDate
              ? new Date(moveInDate).toLocaleDateString()
              : 'Flexible'}
          </p>
        </div>
      </div>

      {bio && (
        <div className="roommate-card-bio">
          <h3>About</h3>
          <p>{bio}</p>
        </div>
      )}

      {lifestyle?.length > 0 && (
        <div className="roommate-card-lifestyle">
          <h3>Lifestyle</h3>
          <div className="lifestyle-tags">
            {lifestyle.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      )}

      <div className="roommate-request-section">
        {!requestStatus && receivedRequest ? (
          <Link className="roommate-request-status" to={`/roommate-requests?requestId=${receivedRequest._id}`}>
            They've sent you a request ↗
          </Link>
        ) : requestStatus ? (
          <p className="roommate-request-status" role="status">
            {getStatusLabel(requestStatus)}
          </p>
        ) : (
          <>
            {!showMessage && (
              <button
                className="send-roommate-request-btn"
                type="button"
                onClick={() => setShowMessage(true)}
              >
                Send Request
              </button>
            )}

            {showMessage && (
              <div className="roommate-request-form">
                <label htmlFor={`request-message-${recipientId}`}>
                  Add a message (optional)
                </label>

                <textarea
                  id={`request-message-${recipientId}`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  placeholder="Introduce yourself..."
                  rows={3}
                />

                <div className="roommate-request-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMessage(false)
                      setMessage('')
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={sendRequest}
                    disabled={loading || !recipientId}
                  >
                    {loading ? 'Sending...' : 'Send Request'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {feedback && (
          <p className="roommate-request-feedback" role="status">
            {feedback}
          </p>
        )}
      </div>
    </article>
  )
}

export default RoommateCard
