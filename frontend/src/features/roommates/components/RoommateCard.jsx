
import './RoommateCard.css'

function RoommateCard({ profile }) {
  const {
    user,
    bio,
    preferredLocation,
    budgetMin,
    budgetMax,
    occupation,
    lifestyle,
    moveInDate,
  } = profile

  return (
    <article className="roommate-card">
      <div className="roommate-card-header">
        <div className="roommate-avatar">
          {user?.name?.charAt(0).toUpperCase() || '?'}
        </div>

        <div>
          <h2>{user?.name || 'Nestly Member'}</h2>
          <p>{occupation || 'Occupation not specified'}</p>
        </div>
      </div>

      <div className="roommate-card-details">
        <div>
          <span>Preferred location</span>
          <p>{preferredLocation}</p>
        </div>

        <div>
          <span>Budget range</span>
          <p>
            Rs. {Number(budgetMin).toLocaleString()} – Rs.{' '}
            {Number(budgetMax).toLocaleString()}
          </p>
        </div>

        <div>
          <span>Move-in date</span>
          <p>
            {moveInDate
              ? new Date(moveInDate).toLocaleDateString()
              : 'Flexible'}
          </p>
        </div>
      </div>

      {bio && (
        <div className="roommate-card-bio">
          <h3>About</h3>
          <p>{bio}</p>
        </div>
      )}

      {lifestyle?.length > 0 && (
        <div className="roommate-card-lifestyle">
          <h3>Lifestyle</h3>

          <div className="lifestyle-tags">
            {lifestyle.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}

export default RoommateCard
