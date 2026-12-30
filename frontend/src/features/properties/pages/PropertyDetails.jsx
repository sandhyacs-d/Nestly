
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import {
  getPropertyById,
  getFavorites,
  addFavorite,
  removeFavorite,
} from '../propertyService'
import { createEnquiry, getSentEnquiries } from '../../enquiries/enquiryService'
import './PropertyDetails.css'

function PropertyDetails() {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()

  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isFavorite, setIsFavorite] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const [favoriteError, setFavoriteError] = useState('')

  const [enquiryMessage, setEnquiryMessage] = useState('')
  const [enquiryLoading, setEnquiryLoading] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')
  const [enquirySuccess, setEnquirySuccess] = useState('')
  // undefined = still checking, null = not enquired yet
  const [myEnquiry, setMyEnquiry] = useState(undefined)

  const canFavorite = isAuthenticated && user?.role === 'renter'
  const canEnquire =
    isAuthenticated &&
    user?.role === 'renter' &&
    property?.status === 'active'

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await getPropertyById(id)
        setProperty(data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load property.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProperty()
  }, [id])

  useEffect(() => {
    if (!canFavorite) {
      setIsFavorite(false)
      return
    }

    const fetchFavoriteStatus = async () => {
      setFavoriteError('')

      try {
        const data = await getFavorites()

        const isSaved = data.data.favorites.some(
          (favorite) => favorite.property?._id === id
        )

        setIsFavorite(isSaved)
      } catch (err) {
        console.error('Failed to load favorite status:', err)
        setFavoriteError('Could not load favorite status.')
      }
    }

    fetchFavoriteStatus()
  }, [id, canFavorite])

  const handleFavorite = async () => {
    if (!canFavorite || favoriteLoading) return

    setFavoriteLoading(true)
    setFavoriteError('')

    try {
      if (isFavorite) {
        await removeFavorite(id)
        setIsFavorite(false)
      } else {
        await addFavorite(id)
        setIsFavorite(true)
      }
    } catch (err) {
      setFavoriteError(
        err.response?.data?.message || 'Could not update favorite.'
      )
    } finally {
      setFavoriteLoading(false)
    }
  }

  const handleEnquirySubmit = async (event) => {
    event.preventDefault()

    if (!enquiryMessage.trim() || enquiryLoading) return

    setEnquiryLoading(true)
    setEnquiryError('')
    setEnquirySuccess('')

    try {
      const data = await createEnquiry(id, enquiryMessage)

      setEnquirySuccess(
        data.message || 'Enquiry submitted successfully!'
      )
      setEnquiryMessage('')
      setMyEnquiry({ status: 'pending' })
    } catch (err) {
      setEnquiryError(
        err.response?.data?.message || 'Failed to submit enquiry.'
      )
    } finally {
      setEnquiryLoading(false)
    }
  }

  useEffect(() => {
    if (!canEnquire) return
    let ignore = false
    setMyEnquiry(undefined)

    getSentEnquiries()
      .then((response) => {
        const found = response.data.enquiries.find((item) => item.property?._id === id)
        if (!ignore) setMyEnquiry(found || null)
      })
      // If the check fails, show the form. The server still blocks duplicates.
      .catch(() => {
        if (!ignore) setMyEnquiry(null)
      })

    return () => { ignore = true }
  }, [id, canEnquire])

  if (loading) {
    return (
      <main className="property-details-page">
        <p className="property-details-state">Finding your space...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="property-details-page">
        <p className="error-message">{error}</p>
      </main>
    )
  }

  if (!property) {
    return (
      <main className="property-details-page">
        <p className="property-details-state">Property not found.</p>
      </main>
    )
  }

  const images = property.images || []

  return (
    <main className="property-details-page">

      {/* PROPERTY HERO */}
      <section className="property-details-hero">
        <div className="property-details-hero-copy">
          <span className="property-details-eyebrow">
            A PLACE TO CALL YOUR OWN
          </span>

          <p className="property-details-location">
            {property.location}
          </p>

          <h1>{property.title}</h1>

          <div className="property-details-hero-bottom">
            <div>
              <span className="property-details-price-label">
                MONTHLY RENT
              </span>

              <p className="property-details-price">
                Rs. {Number(property.price).toLocaleString('en-IN')}
                <span> / month</span>
              </p>
            </div>

            {canFavorite && (
              <button
                className={`property-details-favorite ${isFavorite ? 'is-favorite' : ''
                  }`}
                type="button"
                onClick={handleFavorite}
                disabled={favoriteLoading}
              >
                {favoriteLoading
                  ? 'Saving...'
                  : isFavorite
                    ? '♥ Saved'
                    : '♡ Save property'}
              </button>
            )}
          </div>

          {favoriteError && (
            <p className="error-message">{favoriteError}</p>
          )}
        </div>

        <div className="property-details-hero-art" aria-hidden="true">
          <div className="hero-art-ring hero-art-ring-one" />
          <div className="hero-art-ring hero-art-ring-two" />
          <div className="hero-art-center">⌂</div>
          <span className="hero-art-sparkle">✳</span>
          <span className="hero-art-caption">FIND YOUR SPACE</span>
        </div>
      </section>

      {/* PHOTO GALLERY */}
      <section className="property-details-gallery-section">
        <div className="property-details-section-heading">
          <div>
            <span className="property-details-eyebrow">
              TAKE A LOOK AROUND
            </span>
            <h2>A glimpse of your next home<span>.</span></h2>
          </div>

          <span className="property-details-photo-count">
            {images.length} {images.length === 1 ? 'PHOTO' : 'PHOTOS'}
          </span>
        </div>

        <div className={`property-details-gallery ${images.length === 0 ? 'no-images' : ''
          }`}>
          {images.length > 0 ? (
            images.slice(0, 3).map((image, index) => (
              <div
                className={`property-gallery-image image-${index + 1}`}
                key={index}
              >
                <img
                  src={image}
                  alt={`${property.title} - Photo ${index + 1}`}
                />
              </div>
            ))
          ) : (
            <div className="property-details-placeholder">
              <span>⌂</span>
              <p>Photos coming soon</p>
            </div>
          )}
        </div>
      </section>

      {/* PROPERTY INFORMATION */}
      <section className="property-details-content">

        <div className="property-details-main">

          {/* DESCRIPTION */}
          <section className="property-info-section property-description">
            <span className="property-details-eyebrow">
              GET TO KNOW THE SPACE
            </span>
            <h2>About this property<span>.</span></h2>
            <p>{property.description}</p>
          </section>

          {/* PROPERTY FACTS */}
          <section className="property-facts">
            <div className="property-fact">
              <span className="property-fact-number">
                {property.bedrooms}
              </span>
              <span className="property-fact-label">Bedrooms</span>
            </div>

            <div className="property-fact">
              <span className="property-fact-number">
                {property.bathrooms}
              </span>
              <span className="property-fact-label">Bathrooms</span>
            </div>

            <div className="property-fact">
              <span className="property-fact-number property-type-value">
                {property.propertyType}
              </span>
              <span className="property-fact-label">Property type</span>
            </div>
          </section>

          {/* FEATURES */}
          <section className="property-info-section">
            <span className="property-details-eyebrow">
              THE LITTLE DETAILS
            </span>
            <h2>Features<span>.</span></h2>

            <div className="property-feature-list">
              <div className="property-feature">
                <span className="property-feature-icon">✳</span>
                <span>
                  {property.furnished ? 'Furnished' : 'Unfurnished'}
                </span>
              </div>

              <div className="property-feature">
                <span className="property-feature-icon">⌂</span>
                <span>
                  {property.kitchen
                    ? 'Kitchen available'
                    : 'No kitchen'}
                </span>
              </div>
            </div>
          </section>

          {/* AMENITIES */}
          {property.amenities?.length > 0 && (
            <section className="property-info-section property-amenities-section">
              <span className="property-details-eyebrow">
                MORE TO LOVE
              </span>
              <h2>Amenities<span>.</span></h2>

              <ul className="property-amenities">
                {property.amenities.map((amenity, index) => (
                  <li key={index}>{amenity}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* ENQUIRY PANEL */}
        {canEnquire && (
          <aside className="property-enquiry-section">
            <div className="enquiry-decoration" aria-hidden="true">
              ✳
            </div>

            <span className="property-details-eyebrow">
              PICTURE YOURSELF HERE?
            </span>

            <h2>Let's make it happen<span>.</span></h2>

            <p>
              Have questions or want to see the place?
              Send the owner a message and take the first step.
            </p>

            {myEnquiry === undefined ? (
              <p>Checking your enquiries...</p>
            ) : myEnquiry ? (
              <div className="enquiry-sent">
                <strong>
                  {{
                    pending: 'Your enquiry is waiting for a reply.',
                    accepted: 'Good news! Your enquiry was accepted.',
                    rejected: 'The owner declined this enquiry.',
                  }[myEnquiry.status]}
                </strong>
                <Link to="/enquiries/sent">View my enquiries ↗</Link>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit}>
                <label htmlFor="enquiry-message">
                  YOUR MESSAGE
                </label>

                <textarea
                  id="enquiry-message"
                  value={enquiryMessage}
                  onChange={(event) =>
                    setEnquiryMessage(event.target.value)
                  }
                  placeholder="Hi! I'm interested in this property..."
                  maxLength={1000}
                  rows={5}
                  required
                />

                <span className="enquiry-character-count">
                  {enquiryMessage.length}/1000
                </span>

                <button
                  type="submit"
                  disabled={enquiryLoading || !enquiryMessage.trim()}
                >
                  {enquiryLoading ? 'Sending...' : 'Send enquiry ↗'}
                </button>
              </form>
            )}

            {enquiryError && (
              <p className="error-message" role="alert">
                {enquiryError}
              </p>
            )}

            {enquirySuccess && (
              <p className="enquiry-success" role="status">
                {enquirySuccess}
              </p>
            )}

            <div className="enquiry-footer">
              A little message could lead you home.
            </div>
          </aside>
        )}
      </section>
    </main>
  )
}

export default PropertyDetails
