
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  getReceivedEnquiries,
  updateEnquiryStatus,
} from '../enquiryService'
import './ReceivedEnquiries.css'

function ReceivedEnquiries() {
  const [searchParams] = useSearchParams()
  const enquiryId = searchParams.get('enquiryId')

  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    const fetchEnquiries = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await getReceivedEnquiries()
        setEnquiries(response.data.enquiries)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load received enquiries.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEnquiries()
  }, [])

  // Scroll to the enquiry opened from a notification
  useEffect(() => {
    if (!enquiryId || enquiries.length === 0) return

    const enquiryElement = document.getElementById(
      `enquiry-${enquiryId}`
    )

    enquiryElement?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [enquiryId, enquiries])

  const handleStatusUpdate = async (enquiryId, status) => {
    try {
      setUpdatingId(enquiryId)
      setError('')

      const response = await updateEnquiryStatus(enquiryId, status)

      setEnquiries((previousEnquiries) =>
        previousEnquiries.map((enquiry) =>
          enquiry._id === enquiryId
            ? response.data.enquiry
            : enquiry
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update enquiry status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return <p>Loading received enquiries...</p>
  }

  return (
    <main className="received-enquiries-page">
      <header>
        <h1>Received Enquiries</h1>
        <p>View and manage enquiries from potential renters.</p>
      </header>

      {error && <p className="error-message">{error}</p>}

      {enquiries.length === 0 ? (
        <div className="empty-enquiries">
          <h2>No enquiries yet</h2>
          <p>Enquiries about your properties will appear here.</p>
        </div>
      ) : (
        <div className="received-enquiries-list">
          {enquiries.map((enquiry) => (
            <article
              id={`enquiry-${enquiry._id}`}
              className={`enquiry-card ${
                enquiry._id === enquiryId ? 'highlighted' : ''
              }`}
              key={enquiry._id}
            >
              <div className="enquiry-card-header">
                <h2>{enquiry.property?.title || 'Property'}</h2>

                <span className={`enquiry-status ${enquiry.status}`}>
                  {enquiry.status}
                </span>
              </div>

              <div className="enquiry-renter-details">
                <p>
                  <strong>From:</strong>{' '}
                  {enquiry.renter?.name || 'Unknown renter'}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {enquiry.renter?.email || 'Not available'}
                </p>
              </div>

              <div className="enquiry-message">
                <h3>Message</h3>
                <p>{enquiry.message}</p>
              </div>

              {enquiry.status === 'pending' && (
                <div className="enquiry-actions">
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusUpdate(enquiry._id, 'accepted')
                    }
                    disabled={updatingId === enquiry._id}
                  >
                    {updatingId === enquiry._id
                      ? 'Updating...'
                      : 'Accept'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleStatusUpdate(enquiry._id, 'rejected')
                    }
                    disabled={updatingId === enquiry._id}
                  >
                    {updatingId === enquiry._id
                      ? 'Updating...'
                      : 'Reject'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default ReceivedEnquiries
