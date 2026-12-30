import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import { updateProfile, changePassword, deactivateAccount } from '../accountService'
import './AccountSettings.css'

const emptyPasswords = { currentPassword: '', newPassword: '', confirm: '' }

function AccountSettings() {
    const { user, updateUser, logout } = useAuth()
    const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' })
    const [passwords, setPasswords] = useState(emptyPasswords)
    const [profileStatus, setProfileStatus] = useState({ type: '', text: '' })
    const [passwordStatus, setPasswordStatus] = useState({ type: '', text: '' })
    const [saving, setSaving] = useState('')
    const [dangerStatus, setDangerStatus] = useState({ type: '', text: '' })

    const change = (setter) => (e) => {
        const { name, value } = e.target
        setter((current) => ({ ...current, [name]: value }))
    }

    const saveProfile = async (e) => {
        e.preventDefault()
        setSaving('profile')
        setProfileStatus({ type: '', text: '' })

        try {
            const data = await updateProfile(profile)
            updateUser(data.user)
            setProfile({ name: data.user.name, email: data.user.email })
            setProfileStatus({ type: 'success', text: 'Your profile has been updated.' })
        } catch (err) {
            setProfileStatus({ type: 'error', text: err.response?.data?.message || 'Could not update your profile.' })
        } finally {
            setSaving('')
        }
    }

    const savePassword = async (e) => {
        e.preventDefault()
        const { currentPassword, newPassword, confirm } = passwords

        if (!/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/.test(newPassword)) {
            setPasswordStatus({ type: 'error', text: 'Use 8–72 characters with at least one letter and one number.' })
            return
        }
        if (newPassword !== confirm) {
            setPasswordStatus({ type: 'error', text: 'The new passwords do not match.' })
            return
        }

        setSaving('password')
        setPasswordStatus({ type: '', text: '' })

        try {
            await changePassword({ currentPassword, newPassword })
            // The old token is no longer valid, so sign in again
            sessionStorage.setItem('nestly_login_notice', 'Password changed. Please sign in again.')
            logout()
        } catch (err) {
            setPasswordStatus({ type: 'error', text: err.response?.data?.message || 'Could not change your password.' })
            setSaving('')
        }
    }

    const handleDeactivate = async () => {
        if (!window.confirm('Deactivate your account? You will be signed out.')) return

        setSaving('deactivate')
        setDangerStatus({ type: '', text: '' })

        try {
            await deactivateAccount()
            sessionStorage.setItem('nestly_login_notice', 'Account deactivated. Sign in to reactivate it.')
            logout()
        } catch (err) {
            setDangerStatus({ type: 'error', text: err.response?.data?.message || 'Could not deactivate your account.' })
            setSaving('')
        }
    }
    const message = (status) =>
        status.text && (
            <p className={`account-message ${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
                {status.text}
            </p>
        )

    return (
        <main className="account-page">
            <header className="account-hero">
                <span className="account-eyebrow">✦ YOUR NESTLY ACCOUNT</span>
                <h1>Make yourself <em>at home.</em></h1>
                <p>Keep your details current and your account secure.</p>
            </header>

            <form className="account-card" onSubmit={saveProfile}>
                <span className="account-eyebrow">01 — PROFILE</span>
                <h2>Your details</h2>
                <p>You're signed in as a Nestly {user?.role}.</p>

                <label htmlFor="name">Full name</label>
                <input id="name" name="name" value={profile.name} onChange={change(setProfile)}
                    autoComplete="name" minLength={2} maxLength={50} required />

                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" value={profile.email}
                    onChange={change(setProfile)} autoComplete="email" required />

                {message(profileStatus)}
                <button type="submit" disabled={saving !== ''}>
                    {saving === 'profile' ? 'Saving...' : 'Save changes'}
                </button>
            </form>

            <form className="account-card" onSubmit={savePassword}>
                <span className="account-eyebrow">02 — SECURITY</span>
                <h2>Change password</h2>
                <p>You'll be asked to sign in again afterwards.</p>

                <label htmlFor="currentPassword">Current password</label>
                <input id="currentPassword" name="currentPassword" type="password" value={passwords.currentPassword}
                    onChange={change(setPasswords)} autoComplete="current-password" required />

                <label htmlFor="newPassword">New password</label>
                <input id="newPassword" name="newPassword" type="password" value={passwords.newPassword}
                    onChange={change(setPasswords)} autoComplete="new-password" required />

                <label htmlFor="confirm">Confirm new password</label>
                <input id="confirm" name="confirm" type="password" value={passwords.confirm}
                    onChange={change(setPasswords)} autoComplete="new-password" required />

                {message(passwordStatus)}
                <button type="submit" disabled={saving !== ''}>
                    {saving === 'password' ? 'Updating...' : 'Update password'}
                </button>
            </form>

            {user?.role !== 'admin' && (
                <section className="account-card">
                    <span className="account-eyebrow">03 — ACCOUNT</span>
                    <h2>Take a break</h2>
                    <p>Deactivating signs you out. You can reactivate from the sign-in page.</p>
                    {message(dangerStatus)}
                    <button type="button" onClick={handleDeactivate} disabled={saving !== ''}>
                        {saving === 'deactivate' ? 'Deactivating...' : 'Deactivate account'}
                    </button>
                </section>
            )}
        </main>
    )
}

export default AccountSettings