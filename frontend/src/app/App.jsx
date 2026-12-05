
import AppRouter from './router'
import Navbar from '../components/common/navbar.jsx'
import { NotificationProvider } from '../context/NotificationContext'

function App() {
  return (
    <NotificationProvider>
      <Navbar />
      <AppRouter />
    </NotificationProvider>
  )
}

export default App
