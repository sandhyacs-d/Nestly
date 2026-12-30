
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  getReceivedEnquiries,
  updateEnquiryStatus,
} from '../enquiryService'
import EnquiryCard from '../components/EnquiryCard'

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
            ? { ...enquiry, status: response.data.enquiry.status }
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
  <main className="enq-page">
    <header className="enq-hero">
      <span className="enq-eyebrow">✦ YOUR NESTLY SPACES</span>
      <h1>Someone's knocking <em>at your door.</em></h1>
      <p>Review enquiries from people interested in your properties.</p>
    </header>

    {error && <p className="enq-error" role="alert">{error}</p>}

    {enquiries.length === 0 ? (
      <p className="enq-empty">No enquiries yet. They'll appear here.</p>
    ) : (
      <div className="enq-grid">
        {enquiries.map((enquiry) => (
          <EnquiryCard key={enquiry._id} enquiry={enquiry} person={enquiry.renter}
            personLabel="From" highlighted={enquiry._id === enquiryId}>
            {enquiry.status === 'pending' && (
              <div className="enq-actions">
                <button type="button" className="enq-button" disabled={updatingId === enquiry._id}
                  onClick={() => handleStatusUpdate(enquiry._id, 'accepted')}>
                  {updatingId === enquiry._id ? 'Updating...' : 'Accept'}
                </button>
                <button type="button" className="enq-button outline" disabled={updatingId === enquiry._id}
                  onClick={() => handleStatusUpdate(enquiry._id, 'rejected')}>
                  Reject
                </button>
              </div>
            )}
          </EnquiryCard>
        ))}
      </div>
    )}
  </main>
)
}

export default ReceivedEnquiries
