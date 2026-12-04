import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAccountProfile from "../hooks/useAccountProfile";

export default function ProtectedAccountRoute() {
  const location = useLocation();
  const account = useAccountProfile();

  if (account.loading) {
    return <p className="account-state" role="status">Checking your account...</p>;
  }

  if (account.errorStatus === 401) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet context={account} />;
}
