
import { Routes, Route, Navigate } from 'react-router-dom';

import LandingPage from '../features/landing/pages/LandingPage.jsx';
import AccountLayout from '../features/account/components/AccountLayout.jsx';
import ProtectedAccountRoute from '../features/account/components/ProtectedAccountRoute.jsx';
import ProfilePage from '../features/account/pages/ProfilePage.jsx';
import EditProfilePage from '../features/account/pages/EditProfilePage.jsx';
import ChangePasswordPage from '../features/account/pages/ChangePasswordPage.jsx';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '../features/auth'
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />

      {/* Authentication pages */}

      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />

      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedAccountRoute />}>
        <Route path="/account" element={<AccountLayout />}>
          <Route index element={<ProfilePage />} />
          <Route path="profile/edit" element={<EditProfilePage />} />
          <Route path="security/password" element={<ChangePasswordPage />} />
        </Route>
      </Route>

    </Routes>
  );
}

export default AppRoutes;
