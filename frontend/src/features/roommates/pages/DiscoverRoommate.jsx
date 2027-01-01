
import { useEffect, useState } from 'react'
import { discoverRoommates } from '../RoommateService.js'
import { getSentRoommateRequests, getReceivedRoommateRequests } from '../roommateRequestService'
import { lifestyleOptions } from '../lifestyleOptions'
import RoommateCard from '../components/RoommateCard.jsx'
import './DiscoverRoommates.css'

function DiscoverRoommate() {
  const [profiles, setProfiles] = useState([])
  const [sentRequests, setSentRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  })

  const [receivedRequests, setReceivedRequests] = useState([])

  useEffect(() => {
    getReceivedRoommateRequests()
      .then((data) => setReceivedRequests(data.data?.requests || []))
      .catch((err) => console.error('Failed to load received requests:', err))
  }, [])

  const [filters, setFilters] = useState({
    location: '',
    budgetMin: '',
    budgetMax: '',
    lifestyle: '',
  })

  const [appliedFilters, setAppliedFilters] = useState(filters)

  useEffect(() => {
    const fetchRoommates = async () => {
      try {
        setLoading(true)
        setError('')

        const params = {
          page: pagination.page,
          limit: 10,
        }

        Object.entries(appliedFilters).forEach(([key, value]) => {
          if (value !== '') {
            params[key] = value
          }
        })

        const data = await discoverRoommates(params)

        setProfiles(data.data?.profiles || data.results || [])
        setPagination((previous) => ({
          ...previous,
          total: data.total || 0,
          totalPages: data.pagination?.totalPages || 1,
        }))
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to discover roommate profiles.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRoommates()
  }, [pagination.page, appliedFilters])

  useEffect(() => {
    const fetchSentRequests = async () => {
      try {
        const data = await getSentRoommateRequests()
        setSentRequests(data.data?.requests || [])
      } catch (err) {
        console.error('Failed to load sent roommate requests:', err)
      }
    }

    fetchSentRequests()
  }, [])

  const handleRequestSent = (newRequest) => {
    setSentRequests((previous) => {
      const alreadyExists = previous.some(
        (request) => request._id === newRequest._id
      )

      if (alreadyExists) {
        return previous
      }

      return [...previous, newRequest]
    })
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSearch = (e) => {
    e.preventDefault()

    const min = filters.budgetMin
    const max = filters.budgetMax

    if (
      (min !== '' && Number(min) < 0) ||
      (max !== '' && Number(max) < 0) ||
      (min !== '' && max !== '' && Number(max) < Number(min))
    ) {
      setError('Please enter a valid budget range.')
      return
    }

    setError('')
    setPagination((previous) => ({ ...previous, page: 1 }))
    setAppliedFilters({ ...filters })
  }

  const handleClearFilters = () => {
    const emptyFilters = {
      location: '',
      budgetMin: '',
      budgetMax: '',
      lifestyle: '',
    }

    setFilters(emptyFilters)
    setAppliedFilters(emptyFilters)
    setPagination((previous) => ({ ...previous, page: 1 }))
    setError('')
  }

  const changePage = (newPage) => {
    setPagination((previous) => ({
      ...previous,
      page: newPage,
    }))
  }


  return (
    <main className="discover-roommates-page">
      <header className="discover-roommates-header">
        <span>✦ FIND YOUR PEOPLE</span>
        <h1>Good homes start with <em>good company.</em></h1>
        <p>Find people who match your location, budget and lifestyle.</p>
      </header>

      <form className="roommate-filters" onSubmit={handleSearch}>
        <div className="filter-field">
          <label htmlFor="location">Preferred location</label>
          <input
            id="location"
            name="location"
            type="text"
            value={filters.location}
            onChange={handleFilterChange}
            placeholder="e.g. Biratnagar"
          />
        </div>

        <div className="filter-field">
          <label htmlFor="budgetMin">Minimum budget (Rs.)</label>
          <input
            id="budgetMin"
            name="budgetMin"
            type="number"
            min="0"
            value={filters.budgetMin}
            onChange={handleFilterChange}
            placeholder="Minimum"
          />
        </div>

        <div className="filter-field">
          <label htmlFor="budgetMax">Maximum budget (Rs.)</label>
          <input
            id="budgetMax"
            name="budgetMax"
            type="number"
            min="0"
            value={filters.budgetMax}
            onChange={handleFilterChange}
            placeholder="Maximum"
          />
        </div>

        <div className="filter-field">
          <label htmlFor="lifestyle">Lifestyle preference</label>
          <select id="lifestyle" name="lifestyle" value={filters.lifestyle} onChange={handleFilterChange}>
            <option value="">Any lifestyle</option>
            {lifestyleOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>

        <div className="filter-actions">
          <button type="submit">Search</button>
          <button type="button" onClick={handleClearFilters}>
            Clear
          </button>
        </div>
      </form>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Finding roommates...</p>
      ) : profiles.length === 0 ? (
        <section className="roommate-empty-state">
          <h2>No roommate profiles found</h2>
          <p>Try changing your filters or check back later.</p>
        </section>
      ) : (
        <>
          <p className="roommate-results-count">
            {pagination.total} roommate profile(s) found
          </p>

          <section className="roommate-results">
            {profiles.map((profile) => {
              const sentRequest = sentRequests.find(
                (request) =>
                  request.recipient?._id === profile.user?._id ||
                  request.recipient === profile.user?._id
              )

              return (
                <RoommateCard
                  key={profile._id}
                  profile={profile}
                  sentRequest={sentRequest}
                  onRequestSent={handleRequestSent}
                  receivedRequest={receivedRequests.find((request) =>
                    request.sender?._id === profile.user?._id &&
                    ['pending', 'accepted'].includes(request.status))}
                />
              )
            })}
          </section>

          {pagination.totalPages > 1 && (
            <nav
              className="roommate-pagination"
              aria-label="Roommate results pages"
            >
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => changePage(pagination.page - 1)}
              >
                Previous
              </button>

              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => changePage(pagination.page + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </main>
  )
}

export default DiscoverRoommate
