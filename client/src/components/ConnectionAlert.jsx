import { AlertCircle } from "lucide-react";

export default function ConnectionAlert({ message }) {
  if (!message) return null;
  return (
    <div className="connection-alert" role="alert">
      <AlertCircle size={15} />
      <span>{message}</span>
      <span className="connection-hint">
        MongoDB must be configured in the server's .env file.
      </span>
    </div>
  );
}
