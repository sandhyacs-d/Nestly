
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createProperty } from '../propertyService'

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

function CreateProperty() {
  const [formData, setFormData] = useState(initialFormData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return

    setError('')

    const price = Number(formData.price)
    const bedrooms = Number(formData.bedrooms)
    const bathrooms = Number(formData.bathrooms)

    if (!Number.isFinite(price) || price <= 0) {
      setError('Please enter a valid monthly rent.')
      return
    }

    if (
      !Number.isInteger(bedrooms) ||
      bedrooms < 1 ||
      !Number.isInteger(bathrooms) ||
      bathrooms < 1
    ) {
      setError('Bedrooms and bathrooms must be whole numbers of at least 1.')
      return
    }

    const amenities = formData.amenities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    const images = formData.images
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    const invalidImageUrl = images.some((url) => {
      try {
        const parsedUrl = new URL(url)
        return !['http:', 'https:'].includes(parsedUrl.protocol)
      } catch {
        return true
      }
    })

    if (invalidImageUrl) {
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
      amenities,
      images,
    }

    try {
      setLoading(true)

      const data = await createProperty(propertyData)

      navigate(`/properties/${data.property._id}`)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to create property.'
      )
    } finally {
      setLoading(false)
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

  return (
    <main className="create-property-page">
      <div className="listing-page-layout">

        {/* LEFT HERO PANEL */}
        <aside className="listing-hero">
          <div className="listing-hero-top">
            <span className="listing-brand">NESTLY<span>.</span></span>

            <span className="listing-eyebrow">
              <span>✦</span> YOUR SPACE, YOUR STORY
            </span>

            <div className="listing-hero-content">
              <h1>
                Every home has
                <br />
                a story to <em>share.</em>
              </h1>

              <p>
                Have a space waiting for someone to call it home?
                Let's help you find the right person.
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
            A few details are all it takes to get started.
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT */}
        <div className="listing-main-content">

          {/* PAGE INTRO */}
          <div className="listing-intro">
            <div>
              <span className="listing-section-label">
                LET'S GET STARTED
              </span>
              <h2>Tell us about your place</h2>
              <p>
                Fill in the details below to create your property listing.
              </p>
            </div>

            <div className="listing-step-indicator">
              <span className="step-dot active">1</span>
              <span className="step-line" />
              <span className="step-dot">2</span>
              <span className="step-line" />
              <span className="step-dot">3</span>
            </div>
          </div>

          {/* FORM + LIVE PREVIEW */}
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
                    <h2>Give your place a name</h2>
                    <p>
                      Start with the things people should know about your space.
                    </p>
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
                  placeholder="e.g. Sunny apartment near the city"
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
                  placeholder="Describe the space, its atmosphere, nearby places and what makes it special..."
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
                    <h2>Let's talk practicalities</h2>
                    <p>
                      The important details people look for when choosing a home.
                    </p>
                  </div>
                </div>

                <label htmlFor="propertyType">
                  What kind of place is it?
                </label>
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
                    placeholder="e.g. 15000"
                    required
                  />
                </div>

                <label htmlFor="location">Where is it located?</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={200}
                  placeholder="e.g. Main Road, Biratnagar"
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
                      placeholder="0"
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
                      placeholder="0"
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
                    <h2>What makes it feel like home?</h2>
                    <p>
                      Share the features and comforts your place offers.
                    </p>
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

                <label htmlFor="amenities">What else does it offer?</label>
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

                <label htmlFor="images">
                  Show them what it looks like
                </label>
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
                  disabled={loading}
                >
                  Go back
                </button>

                <button type="submit" disabled={loading}>
                  {loading ? 'Creating your listing...' : 'Create my listing →'}
                </button>
              </div>
            </form>

            {/* LIVE PREVIEW */}
            <aside className="listing-preview">
              <div className="preview-sticky">
                <div className="preview-heading">
                  <span className="listing-section-label">
                    A LITTLE SNEAK PEEK
                  </span>
                  <h3>Your listing preview</h3>
                  <p>This is how your property starts taking shape.</p>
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
                    <span className="preview-tag">NEW LISTING</span>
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
                    <strong>Little tip!</strong>
                    <br />
                    Clear photos and a thoughtful description can help your listing
                    stand out.
                  </p>
                </div>

                <div className="preview-checklist">
                  <span className="listing-section-label">
                    YOUR LISTING CHECKLIST
                  </span>

                  <p className={formData.title.trim() ? 'completed' : ''}>
                    <span>{formData.title.trim() ? '✓' : '○'}</span>
                    Give your property a title
                  </p>

                  <p className={formData.description.trim() ? 'completed' : ''}>
                    <span>{formData.description.trim() ? '✓' : '○'}</span>
                    Add a description
                  </p>

                  <p className={formData.location.trim() ? 'completed' : ''}>
                    <span>{formData.location.trim() ? '✓' : '○'}</span>
                    Add its location
                  </p>

                  <p className={formData.images.trim() ? 'completed' : ''}>
                    <span>{formData.images.trim() ? '✓' : '○'}</span>
                    Add property photos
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

export default CreateProperty
