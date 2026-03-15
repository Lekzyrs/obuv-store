import React from "react";
import "./ErrorMessage.css";

const ErrorMessage = ({ message, onRetry }) => {
  return (
    <div className="error-message">
      <p className="error-text">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-retry">
          Попробовать снова
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
