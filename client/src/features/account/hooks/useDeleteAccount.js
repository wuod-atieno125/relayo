import { useState } from "react";
import { accountApi } from "../api/accountApi";

export default function useDeleteAccount() {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const deleteAccount = async () => {
    setDeleting(true);
    setError("");

    try {
      await accountApi.deleteAccount();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setDeleting(false);
    }
  };

  return { deleting, error, deleteAccount };
}
