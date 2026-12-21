import PropertyCard from './PropertyCard'

function FeaturedProperties({
  properties,
  loading,
  error,
  favoriteIds = [],
  onFavoriteChange,
}) {
  if (loading) {
    return <p className="loading-message">Finding places for you...</p>
  }

  if (error) {
    return <p className="error-message">{error}</p>
  }

  if (!properties || properties.length === 0) {
    return (
      <section id="properties" className="featured-properties">
        <div className="properties-heading">
          <span className="properties-eyebrow">A PLACE TO CALL YOURS</span>
          <h2>Explore available spaces.</h2>
          <p>We couldn't find any properties matching your search.</p>
        </div>
      </section>
    )
  }

  return (
    <section id="properties" className="featured-properties">
      <div className="properties-heading">
        <div>
          <span className="properties-eyebrow">
            A PLACE TO CALL YOURS
          </span>
          <h2>Spaces worth coming home to.</h2>
          <p>
            Explore places that fit your lifestyle, your needs,
            and your next chapter.
          </p>
        </div>

        <span className="properties-count">
          {properties.length} {properties.length === 1 ? 'place' : 'places'}
        </span>
      </div>

      <div className="property-grid">
        {properties.map((property) => (
          <PropertyCard
            key={property._id}
            property={property}
            isFavorite={favoriteIds.includes(property._id)}
            onFavoriteChange={onFavoriteChange}
          />
        ))}
      </div>
    </section>
  )
}

export default FeaturedProperties