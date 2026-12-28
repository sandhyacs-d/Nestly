
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getMyProperties,
  updateProperty,
  deleteProperty,
} from '../propertyService'
import './OwnerDashboard.css'

const PAGE_SIZE = 5

function OwnerDashboard() {
  const [properties, setProperties] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchMyProperties = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getMyProperties({
          page,
          limit: PAGE_SIZE,
        })

        setProperties(data.properties)
        setPagination(data.pagination)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load your properties.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchMyProperties()
  }, [page, refreshKey])

  const handleStatusChange = async (propertyId, newStatus) => {
    try {
      setUpdatingStatusId(propertyId)
      setError('')
      setSuccess('')

      await updateProperty(propertyId, { status: newStatus })

      setProperties((previousProperties) =>
        previousProperties.map((property) =>
          property._id === propertyId
            ? { ...property, status: newStatus }
            : property
        )
      )

      setSuccess('Property status updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update property status.'
      )
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const handleDelete = async (propertyId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this property? This action cannot be undone.'
    )

    if (!confirmed) return

    try {
      setDeletingId(propertyId)
      setError('')
      setSuccess('')

      await deleteProperty(propertyId)

      setSuccess('Property deleted successfully.')

      if (properties.length === 1 && page > 1) {
        setPage((previousPage) => previousPage - 1)
      } else {
        setRefreshKey((previousKey) => previousKey + 1)
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to delete property.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const totalProperties =
    pagination?.totalProperties ?? properties.length

  const activeProperties = properties.filter(
    (property) => property.status === 'active'
  ).length

  const rentedProperties = properties.filter(
    (property) => property.status === 'rented'
  ).length

  return (
    <main className="owner-dashboard">

      {/* WELCOME SECTION */}
      <section className="dashboard-welcome">
        <div className="welcome-content">
          <span className="dashboard-eyebrow">
            YOUR NESTLY SPACE
          </span>

          <h1>
            Your properties,
            <span> your space.</span>
          </h1>

          <p>
            A little place to manage everything.
            Keep your listings up to date and find the right people
            for your spaces.
          </p>

          <div className="welcome-actions">
            <Link to="/properties/new" className="add-property-link">
              <span>+</span> Add a Property
            </Link>

            <Link to="/enquiries/received" className="view-enquiries-link">
              View Enquiries <span>↗</span>
            </Link>
          </div>
        </div>

        <div className="welcome-decoration" aria-hidden="true">
          <div className="welcome-orbit orbit-one"></div>
          <div className="welcome-orbit orbit-two"></div>
          <div className="welcome-circle">
            <span>⌂</span>
          </div>
          <span className="welcome-sparkle sparkle-top">✦</span>
          <span className="welcome-sparkle sparkle-bottom">✧</span>
          <span className="welcome-note">A space of your own.</span>
        </div>

        <span className="welcome-bottom-label">
          MADE FOR LIVING. MADE FOR YOU.
        </span>
      </section>

      {/* FEEDBACK MESSAGES */}
      {error && (
        <p className="dashboard-message error-message" role="alert">
          <span>!</span> {error}
        </p>
      )}

      {success && (
        <p className="dashboard-message success-message" role="status">
          <span>✓</span> {success}
        </p>
      )}

      {/* OVERVIEW */}
      <section className="dashboard-overview">
        <div className="overview-heading">
          <div>
            <span className="section-eyebrow">01 — OVERVIEW</span>
            <h2>Your listings at a glance.</h2>
            <p>A quick look at your rental spaces.</p>
          </div>

          <span className="overview-count">
            {totalProperties} {totalProperties === 1 ? 'listing' : 'listings'}
          </span>
        </div>

        <div className="overview-grid">
          <article className="overview-card overview-total">
            <div className="overview-card-top">
              <span className="overview-card-label">TOTAL LISTINGS</span>
              <span className="overview-card-icon">⌂</span>
            </div>
            <h3>{totalProperties}</h3>
            <p>Spaces you've shared on Nestly</p>
            <span className="overview-card-decoration">01</span>
          </article>

          <article className="overview-card overview-active">
            <div className="overview-card-top">
              <span className="overview-card-label">ACTIVE ON THIS PAGE</span>
              <span className="overview-card-icon">✦</span>
            </div>
            <h3>{activeProperties}</h3>
            <p>Currently available listings</p>
            <span className="overview-card-decoration">02</span>
          </article>

          <article className="overview-card overview-rented">
            <div className="overview-card-top">
              <span className="overview-card-label">RENTED ON THIS PAGE</span>
              <span className="overview-card-icon">♡</span>
            </div>
            <h3>{rentedProperties}</h3>
            <p>Spaces marked as rented</p>
            <span className="overview-card-decoration">03</span>
          </article>
        </div>

        <p className="overview-footnote">
          * Availability figures reflect the currently displayed page.
        </p>
      </section>

      {/* PROPERTY MANAGEMENT */}
      <section className="dashboard-listings">
        <div className="listings-heading">
          <div>
            <span className="section-eyebrow">02 — YOUR SPACES</span>
            <h2>Every space has a story.</h2>
            <p>
              Manage your listings, update availability,
              and keep your properties looking their best.
            </p>
          </div>

          <Link to="/properties/new" className="listings-add-link">
            + New Listing
          </Link>
        </div>

        {loading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner"></div>
            <p>Getting your spaces ready...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="empty-properties">
            <div className="empty-decoration" aria-hidden="true">
              <span>⌂</span>
              <i></i>
            </div>
            <span className="section-eyebrow">A LITTLE PLACE TO BEGIN</span>
            <h3>Your first listing starts here.</h3>
            <p>
              Your rental journey starts with one space.
              Add your property and let potential renters discover it.
            </p>
            <Link to="/properties/new" className="add-property-link">
              + Add Your First Property
            </Link>
          </div>
        ) : (
          <>
            <div className="owner-properties-list">
              {properties.map((property, index) => (
                <article
                  className="owner-property-card"
                  key={property._id}
                >
                  <div className="property-visual">
                    <div className="property-visual-pattern"></div>
                    <span className="property-number">
                      SPACE 0{(page - 1) * PAGE_SIZE + index + 1}
                    </span>

                    <span className="property-illustration" aria-hidden="true">
                      ⌂
                    </span>

                    <span className="property-visual-caption">
                      YOUR NESTLY LISTING
                    </span>

                    <span className={`property-status ${property.status}`}>
                      <span className="status-dot"></span>
                      {property.status}
                    </span>
                  </div>

                  <div className="property-card-content">
                    <div className="property-title-row">
                      <h3>{property.title}</h3>
                      <span className="property-card-arrow">↗</span>
                    </div>

                    <p className="property-location">
                      <span>⌖</span> {property.location}
                    </p>

                    <div className="property-rent">
                      <div>
                        <span>MONTHLY RENT</span>
                        <strong>
                          Rs. {Number(property.price).toLocaleString('en-IN')}
                        </strong>
                      </div>
                      <span className="rent-period">/ month</span>
                    </div>

                    <div className="property-status-control">
                      <label htmlFor={`status-${property._id}`}>
                        Listing availability
                      </label>

                      <select
                        id={`status-${property._id}`}
                        value={property.status}
                        onChange={(e) =>
                          handleStatusChange(property._id, e.target.value)
                        }
                        disabled={updatingStatusId === property._id}
                      >
                        <option value="active">Active — Available</option>
                        <option value="rented">Rented</option>
                        <option value="inactive">Inactive</option>
                      </select>

                      {updatingStatusId === property._id && (
                        <span className="status-loading">Updating...</span>
                      )}
                    </div>

                    <div className="property-card-actions">
                      <Link to={`/properties/${property._id}/edit`}>
                        Edit Listing <span>↗</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(property._id)}
                        disabled={deletingId === property._id}
                      >
                        {deletingId === property._id
                          ? 'Deleting...'
                          : 'Delete'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="dashboard-pagination">
                <button
                  type="button"
                  onClick={() => setPage((previousPage) => previousPage - 1)}
                  disabled={!pagination.hasPreviousPage}
                >
                  ← Previous
                </button>

                <span>
                  <strong>{pagination.page}</strong>
                  <i> / </i>
                  {pagination.totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setPage((previousPage) => previousPage + 1)}
                  disabled={!pagination.hasNextPage}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}

        {pagination && !loading && properties.length > 0 && (
          <p className="dashboard-total">
            Showing {properties.length} of {pagination.totalProperties} properties
          </p>
        )}
      </section>

      {/* CLOSING DETAIL */}
      <div className="dashboard-closing">
        <span>Find your place. Find your people.</span>
        <span>Made with care, by Nestly. ♡</span>
      </div>
    </main>
  )
}

export default OwnerDashboard
