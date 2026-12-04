export default function AccountNotice({ message, type = "error" }) {
  return (
    <div
      className={`account-notice account-notice-${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}
