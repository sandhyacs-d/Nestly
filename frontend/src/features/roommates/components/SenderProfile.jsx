import { useState } from 'react'
import { getSenderProfile } from '../roommateRequestService'

function SenderProfile({ requestId }) {
  const [profile, setProfile] = useState(null)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')

  const toggle = async () => {
    setOpen(!open)
    if (open || profile) return
    setMessage('Loading profile...')

    try {
      const data = await getSenderProfile(requestId)
      setProfile(data.data.profile)
      setMessage('')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not load this profile.')
    }
  }

  return (
    <div className="sender-profile">
      <button type="button" className="sender-toggle" onClick={toggle} aria-expanded={open}>
        {open ? 'Hide profile' : 'View profile'}
      </button>
      {open && message && <small role="status">{message}</small>}
      {open && profile && (
        <dl>
          <dt>Occupation</dt><dd>{profile.occupation || 'Not specified'}</dd>
          <dt>Location</dt><dd>{profile.preferredLocation}</dd>
          <dt>Budget</dt>
          <dd>Rs. {profile.budgetMin.toLocaleString('en-IN')} – {profile.budgetMax.toLocaleString('en-IN')}</dd>
          <dt>Lifestyle</dt><dd>{profile.lifestyle.join(', ') || 'Not specified'}</dd>
          <dt>About</dt><dd>{profile.bio || 'No bio yet'}</dd>
        </dl>
      )}
    </div>
  )
}

export default SenderProfile