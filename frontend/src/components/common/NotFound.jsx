import { Link } from 'react-router-dom'
import './NotFound.css'

function NotFound() {
  return (
    <main className="not-found">
      <span>✦ 404</span>
      <h1>This room <em>doesn't exist.</em></h1>
      <p>The page may have moved, or the address may be mistyped.</p>
      <Link to="/">Back home ↗</Link>
    </main>
  )
}

export default NotFound