import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFavorites, removeFavorite } from '../propertyService'
import PropertyCard from '../components/PropertyCard'
import './Favorites.css'

function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState(null)

  useEffect(() => {
    getFavorites()
      .then((data) => setFavorites(data.data.favorites))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load your saved homes.'))
      .finally(() => setLoading(false))
  }, [])

  const dropFromList = (propertyId) =>
    setFavorites((current) => current.filter((item) => item.property?._id !== propertyId))

  const handleRemove = async (propertyId) => {
    setRemovingId(propertyId)
    setError('')

    try {
      await removeFavorite(propertyId)
      dropFromList(propertyId)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove this home.')
    } finally {
      setRemovingId(null)
    }
  }

  // Deleted listings have no property, so leave them out
  const saved = favorites.map((item) => item.property).filter(Boolean)
  const available = saved.filter((property) => property.status === 'active')
  const unavailable = saved.filter((property) => property.status !== 'active')

  return (
    <main className="fav-page">
      <header className="fav-hero">
        <span className="fav-eyebrow">✦ YOUR SHORTLIST</span>
        <h1>Homes you <em>keep close.</em></h1>
        <p>Your saved places, all together. Tap a heart to remove one.</p>
      </header>

      {error && <p className="fav-error" role="alert">{error}</p>}

      {loading ? (
        <p className="fav-empty" role="status">Loading your saved homes...</p>
      ) : saved.length === 0 ? (
        !error && <p className="fav-empty">Nothing saved yet. <Link to="/">Explore homes ↗</Link></p>
      ) : (
        <>
          <div className="fav-grid">
            {available.map((property) => (
              <PropertyCard key={property._id} property={property} isFavorite
                onFavoriteChange={dropFromList} />
            ))}
          </div>

          {unavailable.length > 0 && (
            <section>
              <h2>No longer available</h2>
              <ul className="fav-unavailable">
                {unavailable.map((property) => (
                  <li key={property._id}>
                    <div>
                      <strong>{property.title}</strong>
                      <span>{property.location} · {property.status}</span>
                    </div>
                    <button type="button" onClick={() => handleRemove(property._id)}
                      disabled={removingId === property._id}>
                      {removingId === property._id ? 'Removing...' : 'Remove'}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  )
}

export default Favorites