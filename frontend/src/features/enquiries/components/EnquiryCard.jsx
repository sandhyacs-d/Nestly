import { Link } from 'react-router-dom'
import '../pages/Enquiries.css'

function EnquiryCard({ enquiry, person, personLabel, highlighted, children }) {
  const { property, status } = enquiry
  const title = property?.title || 'Property unavailable'

  return (
    <article id={`enquiry-${enquiry._id}`} className={`enq-card ${highlighted ? 'enq-highlight' : ''}`}>
      <div className="enq-top">
        <span className="enq-date">{new Date(enquiry.createdAt).toLocaleDateString()}</span>
        <span className={`enq-pill ${status}`}>● {status}</span>
      </div>

      <h2>
        {property?.status === 'active'
          ? <Link to={`/properties/${property._id}`}>{title} ↗</Link>
          : title}
      </h2>
      {property && property.status !== 'active' && (
        <p className="enq-note">This listing is currently {property.status}.</p>
      )}

      <p className="enq-person">
        <span>{personLabel}</span>
        {person?.name || 'Unavailable'}
      </p>
      <blockquote>{enquiry.message}</blockquote>

      {status === 'accepted' && person?.email && (
        <>
          <a className="enq-button"
            href={`mailto:${person.email}?subject=${encodeURIComponent(`Nestly enquiry: ${title}`)}`}>
            Reply by email
          </a>
          <p className="enq-email">Or write to <strong>{person.email}</strong></p>
        </>
      )}
      {children}
    </article>
  )
}

export default EnquiryCard