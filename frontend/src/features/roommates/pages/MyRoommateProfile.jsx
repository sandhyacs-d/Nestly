
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createRoommateProfile,
  getMyRoommateProfile,
  updateRoommateProfile,
} from '../RoommateService'
import './MyRoommateProfile.css'

const initialFormData = {
  bio: '',
  preferredLocation: '',
  budgetMin: '',
  budgetMax: '',
  occupation: '',
  lifestyle: [],
  moveInDate: '',
}

const lifestyleOptions = [
  'Clean',
  'Quiet',
  'Non-smoker',
  'Social',
  'Pet-friendly',
  'Early riser',
  'Night owl',
]

function MyRoommateProfile() {
  const [profile, setProfile] = useState(null)
  const [formData, setFormData] = useState(initialFormData)
  const [isEditing, setIsEditing] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const navigate = useNavigate()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true)

        const data = await getMyRoommateProfile()
        const currentProfile = data.data.profile

        setProfile(currentProfile)
        setFormData({
          bio: currentProfile.bio || '',
          preferredLocation: currentProfile.preferredLocation || '',
          budgetMin: currentProfile.budgetMin ?? '',
          budgetMax: currentProfile.budgetMax ?? '',
          occupation: currentProfile.occupation || '',
          lifestyle: currentProfile.lifestyle || [],
          moveInDate: currentProfile.moveInDate
            ? currentProfile.moveInDate.split('T')[0]
            : '',
        })
      } catch (err) {
        if (err.response?.status === 404) {
          setProfile(null)
          setIsCreating(true)
        } else {
          setError(
            err.response?.data?.message ||
            'Failed to load roommate profile.'
          )
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  const handleLifestyleChange = (option) => {
    setFormData((previousData) => ({
      ...previousData,
      lifestyle: previousData.lifestyle.includes(option)
        ? previousData.lifestyle.filter((item) => item !== option)
        : [...previousData.lifestyle, option],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    const budgetMin = Number(formData.budgetMin)
    const budgetMax = Number(formData.budgetMax)

    if (
      formData.budgetMin === '' ||
      formData.budgetMax === '' ||
      !Number.isFinite(budgetMin) ||
      !Number.isFinite(budgetMax) ||
      budgetMin < 0 ||
      budgetMax < budgetMin
    ) {
      setError('Please enter a valid budget range.')
      return
    }

    const profileData = {
      bio: formData.bio.trim(),
      preferredLocation: formData.preferredLocation.trim(),
      budgetMin,
      budgetMax,
      occupation: formData.occupation.trim(),
      lifestyle: formData.lifestyle,
      ...(formData.moveInDate && {
        moveInDate: formData.moveInDate,
      }),
    }

    if (!profileData.preferredLocation) {
      setError('Preferred location is required.')
      return
    }

    try {
      setSaving(true)

      const data = isCreating
        ? await createRoommateProfile(profileData)
        : await updateRoommateProfile(profileData)

      const savedProfile = data.data.profile

      setProfile(savedProfile)
      setIsCreating(false)
      setIsEditing(false)
      setSuccess(
        isCreating
          ? 'Roommate profile created successfully.'
          : 'Roommate profile updated successfully.'
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to save roommate profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleStatusToggle = async () => {
    if (!profile || saving) return

    setError('')
    setSuccess('')

    try {
      setSaving(true)

      const data = await updateRoommateProfile({
        isActive: !profile.isActive,
      })

      setProfile(data.data.profile)
      setSuccess(
        data.data.profile.isActive
          ? 'Your profile is now visible in discovery.'
          : 'Your profile is now hidden from discovery.'
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update profile status.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    if (isCreating) {
      navigate('/')
      return
    }

    setFormData({
      bio: profile.bio || '',
      preferredLocation: profile.preferredLocation || '',
      budgetMin: profile.budgetMin,
      budgetMax: profile.budgetMax,
      occupation: profile.occupation || '',
      lifestyle: profile.lifestyle || [],
      moveInDate: profile.moveInDate
        ? profile.moveInDate.split('T')[0]
        : '',
    })

    setIsEditing(false)
    setError('')
  }

  if (loading) {
    return <main className="roommate-profile-page">Loading profile...</main>
  }

  if (error && !profile && !isCreating) {
    return (
      <main className="roommate-profile-page">
        <p className="error-message" role="alert">{error}</p>
        <button onClick={() => window.location.reload()}>
          Try again
        </button>
      </main>
    )
  }

  const showForm = isCreating || isEditing

  return (
    <main className="roommate-profile-page">
      <header className="roommate-profile-header">
        <div>
          <span className="profile-eyebrow">YOUR NESTLY STORY</span>
          <h1>
            {isCreating
              ? <>Tell people <em>about you.</em></>
              : <>Your space, <em>your story.</em></>}
          </h1>
          <p>
            {isCreating
              ? 'Tell others about yourself and the kind of roommate you are looking for.'
              : 'Manage your roommate preferences and profile visibility.'}
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={() => {
              setIsEditing(true)
              setError('')
              setSuccess('')
            }}
          >
            Edit Profile
          </button>
        )}
      </header>

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}

      {success && (
        <p className="success-message" role="status">{success}</p>
      )}

      {showForm ? (
        <div className="profile-layout">
          <form className="roommate-profile-form" onSubmit={handleSubmit}>
            <section>
              <h2>About you</h2>

              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                maxLength={500}
                placeholder="Tell potential roommates a little about yourself..."
              />

              <small>Maximum 500 characters.</small>

              <label htmlFor="occupation">Occupation</label>
              <input
                id="occupation"
                name="occupation"
                type="text"
                value={formData.occupation}
                onChange={handleChange}
                placeholder="e.g. Student"
              />
            </section>

            <section>
              <h2>Roommate preferences</h2>

              <label htmlFor="preferredLocation">Preferred location</label>
              <input
                id="preferredLocation"
                name="preferredLocation"
                type="text"
                value={formData.preferredLocation}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. Biratnagar"
                required
              />

              <label htmlFor="budgetMin">Minimum budget (Rs.)</label>
              <input
                id="budgetMin"
                name="budgetMin"
                type="number"
                min="0"
                step="any"
                value={formData.budgetMin}
                onChange={handleChange}
                required
              />

              <label htmlFor="budgetMax">Maximum budget (Rs.)</label>
              <input
                id="budgetMax"
                name="budgetMax"
                type="number"
                min="0"
                step="any"
                value={formData.budgetMax}
                onChange={handleChange}
                required
              />

              <label htmlFor="moveInDate">Expected move-in date</label>
              <input
                id="moveInDate"
                name="moveInDate"
                type="date"
                value={formData.moveInDate}
                onChange={handleChange}
              />
            </section>

            <section>
              <h2>Lifestyle preferences</h2>
              <p>Select the preferences that describe your lifestyle.</p>

              <div className="lifestyle-options">
                {lifestyleOptions.map((option) => (
                  <label key={option} className="lifestyle-option">
                    <input
                      type="checkbox"
                      checked={formData.lifestyle.includes(option)}
                      onChange={() => handleLifestyleChange(option)}
                    />
                    {option}
                  </label>
                ))}
              </div>
            </section>

            <div className="roommate-form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : isCreating
                    ? 'Create Profile'
                    : 'Save Changes'}
              </button>
            </div>
          </form>
          <aside className="listing-preview">
            <div className="preview-sticky">
              <div className="preview-heading">
                <span className="listing-section-label">A LITTLE SNEAK PEEK</span>
                <h3>Your profile preview</h3>
                <p>This is how your profile starts taking shape.</p>
              </div>

              <div className="preview-card">
                <div className="preview-image">
                  <div className="preview-image-placeholder">
                    <span>♡</span>
                    <p>Your next roommate starts here</p>
                  </div>
                  <span className="preview-tag">ROOMMATE PROFILE</span>
                </div>

                <div className="preview-card-content">
                  <span className="preview-type">{formData.occupation.trim() || 'Occupation'}</span>
                  <h4>Looking in {formData.preferredLocation.trim() || 'your area'}</h4>
                  <p className="preview-location">{formData.bio.trim() || 'Your bio will appear here.'}</p>
                  <div className="preview-divider" />
                  <div className="preview-specs">
                    {formData.lifestyle.length
                      ? formData.lifestyle.map((item) => <span key={item}>✦ {item}</span>)
                      : <span>Your lifestyle choices</span>}
                  </div>
                  <div className="preview-price">
                    <strong>
                      {formData.budgetMin !== '' && formData.budgetMax !== ''
                        ? `Rs. ${Number(formData.budgetMin).toLocaleString('en-IN')} – ${Number(formData.budgetMax).toLocaleString('en-IN')}`
                        : 'Rs. —'}
                    </strong>
                    <span>/ month budget</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : (
          profile && (
      <section className="roommate-profile-card">
        <div className="roommate-profile-card-header">
          <h2>Profile Information</h2>
          <span className={`roommate-profile-status ${profile.isActive ? 'active' : 'inactive'}`}>
            {profile.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        <div className="roommate-profile-details">
          <div>
            <span>About me</span>
            <p>{profile.bio || 'No bio added yet.'}</p>
          </div>

          <div>
            <span>Preferred location</span>
            <p>{profile.preferredLocation}</p>
          </div>

          <div>
            <span>Budget range</span>
            <p>
              Rs. {profile.budgetMin.toLocaleString()} – Rs.{' '}
              {profile.budgetMax.toLocaleString()}
            </p>
          </div>

          <div>
            <span>Occupation</span>
            <p>{profile.occupation || 'Not specified'}</p>
          </div>

          <div>
            <span>Lifestyle</span>
            <p>
              {profile.lifestyle?.length
                ? profile.lifestyle.join(', ')
                : 'No preferences added.'}
            </p>
          </div>

          <div>
            <span>Move-in date</span>
            <p>
              {profile.moveInDate
                ? new Date(profile.moveInDate).toLocaleDateString()
                : 'Flexible'}
            </p>
          </div>
        </div>

        <div className="roommate-profile-status-control">
          <div>
            <h3>Profile visibility</h3>
            <p>
              {profile.isActive
                ? 'Your profile is visible to other renters.'
                : 'Your profile is hidden from roommate discovery.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleStatusToggle}
            disabled={saving}
          >
            {saving
              ? 'Updating...'
              : profile.isActive
                ? 'Deactivate Profile'
                : 'Activate Profile'}
          </button>
        </div>
      </section>
      )
      )}
    </main>
  )
}

export default MyRoommateProfile
