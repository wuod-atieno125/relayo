import { useCallback, useEffect, useState } from "react";
import { accountApi } from "../api/accountApi";

export default function useAccountProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(0);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    setErrorStatus(0);

    try {
      const currentProfile = await accountApi.getProfile();
      setProfile(currentProfile);
      return currentProfile;
    } catch (requestError) {
      setError(requestError.message);
      setErrorStatus(requestError.status || 0);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const currentProfile = await accountApi.getProfile();
        if (active) setProfile(currentProfile);
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          setErrorStatus(requestError.status || 0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return {
    profile,
    setProfile,
    loading,
    error,
    errorStatus,
    reload,
  };
}
