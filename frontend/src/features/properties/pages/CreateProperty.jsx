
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

  return (
    <main className="create-property-page">
      <h1>List your property</h1>
      <p>Share your space with people looking for a place to call home.</p>

      <form className="property-form" onSubmit={handleSubmit}>
        <section>
          <h2>Basic information</h2>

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

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            minLength={10}
            maxLength={1000}
            required
          />
        </section>

        <section>
          <h2>Property details</h2>

          <label htmlFor="propertyType">Property type</label>
          <select
            id="propertyType"
            name="propertyType"
            value={formData.propertyType}
            onChange={handleChange}
            required
          >
            <option value="">Select property type</option>
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="room">Room</option>
            <option value="studio">Studio</option>
          </select>

          <label htmlFor="price">Monthly rent (Rs.)</label>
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
        </section>

        <section>
          <h2>Features</h2>

          <label className="checkbox-label">
            <input
              type="checkbox"
              name="kitchen"
              checked={formData.kitchen}
              onChange={handleChange}
            />
            Kitchen available
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              name="furnished"
              checked={formData.furnished}
              onChange={handleChange}
            />
            Furnished
          </label>

          <label htmlFor="amenities">Amenities</label>
          <input
            id="amenities"
            name="amenities"
            type="text"
            value={formData.amenities}
            onChange={handleChange}
            placeholder="WiFi, Parking, Water"
          />
          <small>Separate amenities with commas.</small>

          <label htmlFor="images">Image URLs</label>
          <textarea
            id="images"
            name="images"
            value={formData.images}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
          <small>Separate image URLs with commas. Use HTTP or HTTPS links.</small>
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
            Cancel
          </button>

          <button type="submit" disabled={loading}>
            {loading ? 'Creating listing...' : 'Create listing'}
          </button>
        </div>
      </form>
    </main>
  )
}

export default CreateProperty
