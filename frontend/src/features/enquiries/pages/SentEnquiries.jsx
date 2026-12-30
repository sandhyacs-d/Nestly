
import { Link, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getSentEnquiries } from '../enquiryService'
import EnquiryCard from '../components/EnquiryCard'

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
  <main className="enq-page">
    <header className="enq-hero">
      <span className="enq-eyebrow">✦ YOUR HOME SEARCH</span>
      <h1>Your next home, <em>one hello away.</em></h1>
      <p>Track the enquiries you've sent to property owners.</p>
    </header>

    {error && <p className="enq-error" role="alert">{error}</p>}

    {enquiries.length === 0 ? (
      <p className="enq-empty">No enquiries yet. <Link to="/">Explore homes ↗</Link></p>
    ) : (
      <div className="enq-grid">
        {enquiries.map((enquiry) => (
          <EnquiryCard key={enquiry._id} enquiry={enquiry} person={enquiry.owner}
            personLabel="Owner" highlighted={enquiry._id === enquiryId} />
        ))}
      </div>
    )}
  </main>
)
}

export default SentEnquiries
