
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getSentEnquiries } from '../enquiryService'
import './SentEnquiries.css'

function SentEnquiries() {
  const [searchParams] = useSearchParams()
  const enquiryId = searchParams.get('enquiryId')

  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchEnquiries = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await getSentEnquiries()
        setEnquiries(response.data.enquiries)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load your enquiries.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchEnquiries()
  }, [])

  useEffect(() => {
    if (!enquiryId || enquiries.length === 0) return

    const enquiryElement = document.getElementById(`enquiry-${enquiryId}`)

    enquiryElement?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
  }, [enquiryId, enquiries])

  if (loading) return <p>Loading your enquiries...</p>

  return (
    <main className="sent-enquiries-page">
      <header>
        <h1>My Enquiries</h1>
        <p>Track the enquiries you have sent to property owners.</p>
      </header>

      {error && <p className="error-message">{error}</p>}

      {enquiries.length === 0 ? (
        <div className="empty-enquiries">
          <h2>No enquiries yet</h2>
          <p>
            When you enquire about a property, it will appear here.
          </p>
        </div>
      ) : (
        <div className="sent-enquiries-list">
          {enquiries.map((enquiry) => (
            <article
              id={`enquiry-${enquiry._id}`}
              className={`enquiry-card ${
                enquiry._id === enquiryId ? 'highlighted' : ''
              }`}
              key={enquiry._id}
            >
              <div className="enquiry-card-header">
                <h2>
                  {enquiry.property?.title || 'Property unavailable'}
                </h2>

                <span className={`enquiry-status ${enquiry.status}`}>
                  {enquiry.status}
                </span>
              </div>

              <div className="enquiry-owner">
                <p>
                  <strong>Owner:</strong>{' '}
                  {enquiry.owner?.name || 'Unavailable'}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {enquiry.owner?.email || 'Unavailable'}
                </p>
              </div>

              <div className="enquiry-message">
                <strong>Your message</strong>
                <p>{enquiry.message}</p>
              </div>

              <p className="enquiry-date">
                Sent on: {new Date(enquiry.createdAt).toLocaleDateString()}
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default SentEnquiries
