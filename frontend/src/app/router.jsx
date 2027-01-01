import { Routes, Route } from 'react-router-dom'
import Login from '../features/auth/login.jsx'
import Register from '../features/auth/Register.jsx'
import ProtectedRoute from '../components/common/ProtectedRoute.jsx'
import PublicRoute from '../components/common/PublicRoute.jsx'
import Home from '../features/properties/pages/home.jsx'
import PropertyDetails from '../features/properties/pages/PropertyDetails'
import CreateProperty from '../features/properties/pages/CreateProperty'
import OwnerDashboard from '../features/properties/pages/ownerDashboard.jsx'
import EditProperty from '../features/properties/pages/EditProperty'
import Favorites from '../features/properties/pages/Favorites'
import MyRoommateProfile from '../features/roommates/pages/MyRoommateProfile'
import DiscoverRoommate from '../features/roommates/pages/DiscoverRoommate'
import ReceivedRoommateRequests from '../features/roommates/pages/ReceivedRoommateRequests'
import Inbox from '../features/messaging/pages/Inbox'
import Conversation from '../features/messaging/pages/Conversation'
import Notifications from '../features/notifications/pages/Notifications'
import AdminUsers from '../features/admin/pages/AdminUsers'
import AdminUserDetails from '../features/admin/pages/AdminUserDetails'
import AdminDashboard from '../features/admin/pages/AdminDashboard'
import ReceivedEnquiries from '../features/enquiries/pages/ReceivedEnquiries'
import SentEnquiries from '../features/enquiries/pages/SentEnquiries'
import SentRoommateRequests from '../features/roommates/pages/SentRoommateRequests'
import AccountSettings from '../features/account/pages/AccountSettings'
import NotFound from '../components/common/NotFound'

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/properties/:id/edit"
        element={
          <ProtectedRoute allowedRoles={['owner']}>
            <EditProperty />
          </ProtectedRoute>
        }
      />
      <Route path="/properties/:id" element={<PropertyDetails />} />

      <Route
        path="/properties/new"
        element={
          <ProtectedRoute allowedRoles={['owner']}>
            <CreateProperty />
          </ProtectedRoute>
        }
      />



      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['owner']}>
            <OwnerDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/favorites"
        element={
          <ProtectedRoute allowedRoles={['renter']}>
            <Favorites />
          </ProtectedRoute>
        }
      />

      <Route
        path="/roommate-profile"
        element={
          <ProtectedRoute allowedRoles={['renter']}>
            <MyRoommateProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/discover-roommates"
        element={
          <ProtectedRoute allowedRoles={['renter']}>
            <DiscoverRoommate />
          </ProtectedRoute>
        }
      />

      <Route
        path="/roommate-requests"
        element={
          <ProtectedRoute allowedRoles={['renter']}>
            <ReceivedRoommateRequests />
          </ProtectedRoute>
        }
      />

      <Route
        path="/roommate-requests/sent"
        element={
          <ProtectedRoute allowedRoles={['renter']}>
            <SentRoommateRequests />
          </ProtectedRoute>
        }
      />

      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <Inbox />
          </ProtectedRoute>
        }
      />

      <Route
        path="/messages/:conversationId"
        element={
          <ProtectedRoute>
            <Conversation />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUserDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/enquiries/received"
        element={
          <ProtectedRoute allowedRoles={['owner']}>
            <ReceivedEnquiries />
          </ProtectedRoute>
        }
      />

      <Route
        path="/enquiries/sent"
        element={
          <ProtectedRoute allowedRoles={['renter']}>
            <SentEnquiries />
          </ProtectedRoute>
        }
      />

      <Route path="/account"
        element={
          <ProtectedRoute><AccountSettings />
          </ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
      
    </Routes>

  )
}

export default AppRouter