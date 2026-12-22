
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProperties, getFavorites } from '../propertyService'
import FeaturedProperties from '../components/FeaturedProperties'
import { useAuth } from '../../../context/AuthContext'
import './RoommateDiscovery.css'

function Home() {
  const { user, isAuthenticated } = useAuth()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [location, setLocation] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('newest')
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [favoriteIds, setFavoriteIds] = useState([])

  const propertiesRef = useRef(null)
  const shouldScrollToResults = useRef(false)

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true)
      setError('')

      try {
        const params = {
          limit: 6,
          page,
          sort,
        }

        if (location) params.location = location
        if (propertyType) params.propertyType = propertyType
        if (minPrice !== '') params.minPrice = minPrice
        if (maxPrice !== '') params.maxPrice = maxPrice

        const data = await getProperties(params)

        setProperties(data.properties)
        setPagination(data.pagination)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load properties.'
        )
      } finally {
        setLoading(false)
      }

      if (isAuthenticated && user?.role === 'renter') {
        try {
          const favoriteData = await getFavorites()

          setFavoriteIds(
            favoriteData.data.favorites
              .map((favorite) => favorite.property?._id)
              .filter(Boolean)
          )
        } catch (err) {
          console.error('Failed to load favorites:', err)
        }
      } else {
        setFavoriteIds([])
      }
    }

    fetchProperties()
  }, [
    location,
    propertyType,
    minPrice,
    maxPrice,
    sort,
    page,
    isAuthenticated,
    user,
  ])

  useEffect(() => {
    setPage(1)
  }, [location, propertyType, minPrice, maxPrice, sort])

  // Scroll to property results after a hero search finishes loading.
  useEffect(() => {
    if (!loading && shouldScrollToResults.current) {
      propertiesRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })

      shouldScrollToResults.current = false
    }
  }, [loading, properties])

  const handleSearch = (e) => {
    e.preventDefault()

    const searchedLocation = searchInput.trim()

    if (searchedLocation === location) {
      propertiesRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
      return
    }

    shouldScrollToResults.current = true
    setLocation(searchedLocation)
  }

  const handleClearFilters = () => {
    setSearchInput('')
    setLocation('')
    setPropertyType('')
    setMinPrice('')
    setMaxPrice('')
    setSort('newest')
  }

  const handleFavoriteChange = (propertyId, isFavorite) => {
    setFavoriteIds((current) =>
      isFavorite
        ? current.includes(propertyId)
          ? current
          : [...current, propertyId]
        : current.filter((id) => id !== propertyId)
    )
  }

  const roommateLink =
    isAuthenticated && user?.role === 'renter'
      ? '/discover-roommates'
      : '/login'

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-inner">
          <div className="hero-content">
            <span className="hero-eyebrow">
              FIND YOUR PLACE. FIND YOUR PEOPLE.
            </span>

            <h1>
              A place to
              <span> call yours.</span>
            </h1>

            <p>
              More than just four walls. Discover spaces to live,
              people to connect with, and a place to belong.
            </p>

            <form className="hero-search" onSubmit={handleSearch}>
              <div className="hero-search-input">
                <span aria-hidden="true">⌖</span>
                <input
                  type="text"
                  placeholder="Where do you want to live?"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>

              <button type="submit">
                Explore homes <span>↗</span>
              </button>
            </form>

            <div className="hero-note">
              <span>⌂</span>
              <span>Find a home that feels like you.</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1400&auto=format&fit=crop&q=85"
              alt="Warm, sunlit contemporary living room"
            />

            <div className="hero-image-caption">
              <span>YOUR NEXT CHAPTER</span>
              <span>Starts somewhere beautiful.</span>
            </div>

            <div className="hero-floating-note">
              <span className="hero-floating-icon">✳</span>
              <div>
                <strong>Find your space</strong>
                <span>Make it feel like home.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom-note">
          <span>01 — DISCOVER</span>
          <span>Spaces made for living.</span>
        </div>
      </section>

      <section className="property-filters">
        <div className="filter-intro">
          <div>
            <span className="filter-eyebrow">FIND YOUR SPACE</span>
            <h2>Make yourself at home.</h2>
            <p>Refine your search to find a place that feels right.</p>
          </div>

          <button
            type="button"
            className="clear-filters"
            onClick={handleClearFilters}
          >
            <span aria-hidden="true">↺</span>
            Clear all
          </button>
        </div>

        <div className="filter-controls">
          <div className="filter-group filter-type">
            <label htmlFor="propertyType">PROPERTY TYPE</label>
            <select
              id="propertyType"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              <option value="">All types</option>
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="room">Room</option>
              <option value="studio">Studio</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="minPrice">MINIMUM PRICE</label>
            <div className="filter-input-wrap">
              <span>Rs.</span>
              <input
                id="minPrice"
                type="number"
                min="0"
                placeholder="No minimum"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <label htmlFor="maxPrice">MAXIMUM PRICE</label>
            <div className="filter-input-wrap">
              <span>Rs.</span>
              <input
                id="maxPrice"
                type="number"
                min="0"
                placeholder="No maximum"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group filter-sort">
            <label htmlFor="sort">SORT BY</label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
            </select>
          </div>
        </div>
      </section>

      <div ref={propertiesRef} id="properties">
        <FeaturedProperties
          properties={properties}
          loading={loading}
          error={error}
          favoriteIds={favoriteIds}
          onFavoriteChange={handleFavoriteChange}
        />
      </div>

      {!loading && pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      )}

      <section className="roommate-discovery">
        <div className="roommate-discovery-image">
          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85"
            alt="Friends enjoying time together"
            loading="lazy"
          />
        </div>

        <div className="roommate-discovery-content">
          <span className="roommate-eyebrow">More than shared rent</span>

          <h2>Good spaces are better with good people.</h2>

          <p>
            Looking for someone to share your next chapter with?
            Discover people with compatible lifestyles, connect,
            and find a roommate who feels right.
          </p>

          <Link to={roommateLink} className="roommate-discovery-button">
            Find your roommate <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="join-nestly">
        <div className="join-nestly-content">
          <span className="join-nestly-eyebrow">
            A little place to begin
          </span>

          <h2>
            Your next chapter
            <em> starts here.</em>
          </h2>

          <p>
            Whether you're searching for a space of your own or
            someone to share it with, there's a place for you here.
          </p>

          <div className="join-nestly-actions">
            <a href="#properties" className="join-primary-button">
              Explore homes <span>↗</span>
            </a>

            <Link to={roommateLink} className="join-secondary-button">
              Find a roommate
            </Link>
          </div>
        </div>

        <div className="join-nestly-decoration" aria-hidden="true">
          <span>Find your place.</span>
          <span>Feel at home.</span>
        </div>
      </section>
    </main>
  )
}

export default Home
