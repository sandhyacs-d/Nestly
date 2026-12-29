
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  getMyPropertyById,
  updateProperty,
} from '../propertyService'

const initialFormData = {
  title: '',
  description: '',
  propertyType: '',
  price: '',
  location: '',
  bedrooms: '',
  bathrooms: '',
  kitchen: false,
  furnished: false,
  amenities: '',
  images: '',
}

function EditProperty() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState(initialFormData)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true)
        setError('')

        // Preserve the original property response structure.
        const property = await getMyPropertyById(id)

        setFormData({
          title: property.title || '',
          description: property.description || '',
          propertyType: property.propertyType || '',
          price: property.price ?? '',
          location: property.location || '',
          bedrooms: property.bedrooms ?? '',
          bathrooms: property.bathrooms ?? '',
          kitchen: property.kitchen ?? false,
          furnished: property.furnished ?? false,
          amenities: property.amenities?.join(', ') || '',
          images: property.images?.join(', ') || '',
        })
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load property details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProperty()
  }, [id])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    setError('')

    const price = Number(formData.price)
    const bedrooms = Number(formData.bedrooms)
    const bathrooms = Number(formData.bathrooms)

    if (!Number.isFinite(price) || price <= 0 || price > 10000000) {
      setError('Enter a valid monthly rent.')
      return
    }

    if (
      !Number.isInteger(bedrooms) || bedrooms < 1 ||
      !Number.isInteger(bathrooms) || bathrooms < 1
    ) {
      setError('Bedrooms and bathrooms must be whole numbers of at least 1.')
      return
    }

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.location.trim()
    ) {
      setError('Please complete all required text fields.')
      return
    }

    const images = formData.images
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    const validImages = images.every((image) => {
      try {
        const url = new URL(image)
        return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        return false
      }
    })

    if (!validImages) {
      setError('Please enter valid HTTP or HTTPS image URLs.')
      return
    }

    const propertyData = {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      price,
      bedrooms,
      bathrooms,
      amenities: formData.amenities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      images,
    }

    try {
      setSaving(true)
      const data = await updateProperty(id, propertyData)
      navigate(data.property.status === 'active' ? `/properties/${id}` : '/dashboard')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update property.'
      )
    } finally {
      setSaving(false)
    }
  }

  const previewImage = formData.images
    .split(',')
    .map((item) => item.trim())
    .find((url) => {
      try {
        return ['http:', 'https:'].includes(new URL(url).protocol)
      } catch {
        return false
      }
    })

  if (loading) {
    return (
      <main className="create-property-page">
        <p className="property-loading">Loading property details...</p>
      </main>
    )
  }

  if (error && !formData.title) {
    return (
      <main className="create-property-page">
        <p className="error-message" role="alert">{error}</p>
        <button type="button" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </button>
      </main>
    )
  }

  return (
    <main className="create-property-page">
      <div className="listing-page-layout">

        {/* LEFT HERO PANEL */}
        <aside className="listing-hero">
          <div className="listing-hero-top">
            <span className="listing-brand">NESTLY<span>.</span></span>

            <span className="listing-eyebrow">
              <span>✦</span> A LITTLE UPDATE
            </span>

            <div className="listing-hero-content">
              <h1>
                Every home
                <br />
                deserves a little <em>love.</em>
              </h1>

              <p>
                Your space, your story. Make a few changes
                and keep your listing looking its best.
              </p>
            </div>
          </div>

          <div className="listing-hero-art">
            <div className="hero-art-sun" />

            <div className="hero-art-house">
              <div className="hero-art-roof" />
              <div className="hero-art-building">
                <div className="hero-art-window" />
                <div className="hero-art-door" />
              </div>
            </div>

            <span className="hero-art-sparkle sparkle-one">✳</span>
            <span className="hero-art-sparkle sparkle-two">✦</span>
            <span className="hero-art-heart">♡</span>
            <span className="hero-art-caption">A place to belong.</span>
          </div>

          <div className="listing-hero-note">
            <span>♡</span>
            A few thoughtful updates can make all the difference.
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT */}
        <div className="listing-main-content">

          <div className="listing-intro">
            <div>
              <span className="listing-section-label">
                YOUR PROPERTY
              </span>
              <h2>Let's refresh your listing</h2>
              <p>
                Update your property details and see your changes take shape.
              </p>
            </div>

            <div className="listing-step-indicator">
              <span className="step-dot active">1</span>
              <span className="step-line" />
              <span className="step-dot active">2</span>
              <span className="step-line" />
              <span className="step-dot active">3</span>
            </div>
          </div>

          <div className="listing-workspace">

            <form className="property-form" onSubmit={handleSubmit}>

              {/* SECTION 1 */}
              <section className="listing-form-section">
                <div className="form-section-heading">
                  <span className="form-section-icon">✿</span>
                  <div>
                    <span className="listing-section-label">
                      01 — THE INTRODUCTION
                    </span>
                    <h2>Tell their story</h2>
                    <p>Update your property's title and description.</p>
                  </div>
                </div>

                <label htmlFor="title">Property title</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={100}
                  required
                />

                <label htmlFor="description">A little about your place</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  minLength={10}
                  maxLength={1000}
                  required
                />

                <small className="form-hint">
                  Help potential tenants imagine themselves living here.
                </small>
              </section>

              {/* SECTION 2 */}
              <section className="listing-form-section">
                <div className="form-section-heading">
                  <span className="form-section-icon">⌂</span>
                  <div>
                    <span className="listing-section-label">
                      02 — THE DETAILS
                    </span>
                    <h2>Update the practicalities</h2>
                    <p>Keep your property's essential details up to date.</p>
                  </div>
                </div>

                <label htmlFor="propertyType">Property type</label>
                <select
                  id="propertyType"
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a property type</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="room">Room</option>
                  <option value="studio">Studio</option>
                </select>

                <label htmlFor="price">Monthly rent (Rs.)</label>
                <div className="price-input-wrapper">
                  <span>Rs.</span>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleChange}
                    min="0.01"
                    max="10000000"
                    step="any"
                    required
                  />
                </div>

                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={200}
                  required
                />

                <div className="listing-number-grid">
                  <div>
                    <label htmlFor="bedrooms">Bedrooms</label>
                    <input
                      id="bedrooms"
                      name="bedrooms"
                      type="number"
                      value={formData.bedrooms}
                      onChange={handleChange}
                      min="1"
                      step="1"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="bathrooms">Bathrooms</label>
                    <input
                      id="bathrooms"
                      name="bathrooms"
                      type="number"
                      value={formData.bathrooms}
                      onChange={handleChange}
                      min="1"
                      step="1"
                      required
                    />
                  </div>
                </div>
              </section>

              {/* SECTION 3 */}
              <section className="listing-form-section">
                <div className="form-section-heading">
                  <span className="form-section-icon">♡</span>
                  <div>
                    <span className="listing-section-label">
                      03 — THE LITTLE EXTRAS
                    </span>
                    <h2>Refresh the little details</h2>
                    <p>Update the features and comforts your place offers.</p>
                  </div>
                </div>

                <div className="listing-feature-options">
                  <label className="listing-feature-option">
                    <input
                      type="checkbox"
                      name="kitchen"
                      checked={formData.kitchen}
                      onChange={handleChange}
                    />
                    <span className="feature-option-icon">♨</span>
                    <span>
                      <strong>Kitchen</strong>
                      <small>Kitchen available</small>
                    </span>
                  </label>

                  <label className="listing-feature-option">
                    <input
                      type="checkbox"
                      name="furnished"
                      checked={formData.furnished}
                      onChange={handleChange}
                    />
                    <span className="feature-option-icon">▤</span>
                    <span>
                      <strong>Furnished</strong>
                      <small>Ready to move in</small>
                    </span>
                  </label>
                </div>

                <label htmlFor="amenities">Amenities</label>
                <input
                  id="amenities"
                  name="amenities"
                  type="text"
                  value={formData.amenities}
                  onChange={handleChange}
                  placeholder="WiFi, Parking, Water..."
                />

                <small className="form-hint">
                  Separate amenities with commas.
                </small>

                <label htmlFor="images">Property photos</label>
                <textarea
                  id="images"
                  name="images"
                  value={formData.images}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />

                <small className="form-hint">
                  Add image URLs separated by commas. Use HTTP or HTTPS links.
                </small>
              </section>

              {error && (
                <p className="error-message" role="alert">
                  {error}
                </p>
              )}

              <div className="property-form-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => navigate('/dashboard')}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving ? 'Saving changes...' : 'Save changes →'}
                </button>
              </div>
            </form>

            {/* LIVE PREVIEW */}
            <aside className="listing-preview">
              <div className="preview-sticky">
                <div className="preview-heading">
                  <span className="listing-section-label">
                    YOUR LISTING
                  </span>
                  <h3>Live preview</h3>
                  <p>Your listing as it takes shape.</p>
                </div>

                <div className="preview-card">
                  <div className="preview-image">
                    {previewImage ? (
                      <img src={previewImage} alt="Property preview" />
                    ) : (
                      <div className="preview-image-placeholder">
                        <span>⌂</span>
                        <p>Your property photo goes here</p>
                      </div>
                    )}
                    <span className="preview-tag">YOUR PROPERTY</span>
                  </div>

                  <div className="preview-card-content">
                    <span className="preview-type">
                      {formData.propertyType || 'PROPERTY TYPE'}
                    </span>

                    <h4>
                      {formData.title.trim() || 'Your property title'}
                    </h4>

                    <p className="preview-location">
                      <span>⌖</span>
                      {formData.location.trim() || 'Your property location'}
                    </p>

                    <div className="preview-divider" />

                    <div className="preview-specs">
                      <span>▣ {formData.bedrooms || '–'} Bedrooms</span>
                      <span>♧ {formData.bathrooms || '–'} Bathrooms</span>
                    </div>

                    <div className="preview-price">
                      <strong>
                        {formData.price
                          ? `Rs. ${Number(formData.price).toLocaleString('en-IN')}`
                          : 'Rs. —'}
                      </strong>
                      <span>/ month</span>
                    </div>
                  </div>
                </div>

                <div className="preview-note">
                  <span>✦</span>
                  <p>
                    <strong>A little reminder!</strong>
                    <br />
                    Accurate details and clear photos help potential tenants
                    make confident decisions.
                  </p>
                </div>

                <div className="preview-checklist">
                  <span className="listing-section-label">
                    YOUR UPDATE CHECKLIST
                  </span>

                  <p className={formData.title.trim() ? 'completed' : ''}>
                    <span>{formData.title.trim() ? '✓' : '○'}</span>
                    Property title
                  </p>

                  <p className={formData.description.trim() ? 'completed' : ''}>
                    <span>{formData.description.trim() ? '✓' : '○'}</span>
                    Description
                  </p>

                  <p className={formData.location.trim() ? 'completed' : ''}>
                    <span>{formData.location.trim() ? '✓' : '○'}</span>
                    Location
                  </p>

                  <p className={formData.images.trim() ? 'completed' : ''}>
                    <span>{formData.images.trim() ? '✓' : '○'}</span>
                    Property photos
                  </p>
                </div>
              </div>
            </aside>

          </div>
        </div>
      </div>
    </main>
  )
}

export default EditProperty
