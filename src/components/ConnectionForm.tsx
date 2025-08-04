import React, { useState } from "react";
import {
  lineageService,
  SnowflakeConnection,
} from "../services/LineageService";
import { GraphData } from "../types/types";
import "./ConnectionForm.css";

interface ConnectionFormProps {
  onConnectionSuccess: (connection: SnowflakeConnection) => void;
}

const ConnectionForm: React.FC<ConnectionFormProps> = ({
  onConnectionSuccess,
}) => {
  const [connection, setConnection] = useState<SnowflakeConnection>({
    account: "",
    user: "",
    password: "",
    warehouse: "",
    database: "",
    schema: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (
    field: keyof SnowflakeConnection,
    value: string
  ) => {
    setConnection((prev) => ({ ...prev, [field]: value }));
    if (message) setMessage(null);
  };

  const handleTestConnection = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      // Make HTTP API call to backend
      const result = await lineageService.testConnection(connection);

      if (result.success) {
        setMessage({ type: "success", text: result.message });
        onConnectionSuccess(connection);
      } else {
        setMessage({ type: "error", text: result.message });
      }
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Connection test failed",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = () => {
    return Object.values(connection).every((value) => value.trim() !== "");
  };

  return (
    <div className="connection-form">
      <div className="connection-header">
        <h2>Connect to Snowflake</h2>
        <p>Enter your Snowflake credentials to extract column lineage</p>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="account">Account Identifier *</label>
          <input
            id="account"
            type="text"
            value={connection.account}
            onChange={(e) => handleInputChange("account", e.target.value)}
            placeholder="your-account.snowflakecomputing.com"
            disabled={isLoading}
          />
          <small>
            Format: account.region.cloud (e.g., xy12345.us-east-1.aws)
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="user">Username *</label>
          <input
            id="user"
            type="text"
            value={connection.user}
            onChange={(e) => handleInputChange("user", e.target.value)}
            placeholder="username"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password *</label>
          <div className="password-input-container">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={connection.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              placeholder="password"
              disabled={isLoading}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              {showPassword ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="warehouse">Warehouse *</label>
          <input
            id="warehouse"
            type="text"
            value={connection.warehouse}
            onChange={(e) => handleInputChange("warehouse", e.target.value)}
            placeholder="COMPUTE_WH"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="database">Database *</label>
          <input
            id="database"
            type="text"
            value={connection.database}
            onChange={(e) => handleInputChange("database", e.target.value)}
            placeholder="DATABASE_NAME"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="schema">Schema *</label>
          <input
            id="schema"
            type="text"
            value={connection.schema}
            onChange={(e) => handleInputChange("schema", e.target.value)}
            placeholder="PUBLIC"
            disabled={isLoading}
          />
        </div>
      </div>

      {message && (
        <div className={`message ${message.type}`}>{message.text}</div>
      )}

      <button
        className="test-connection-btn"
        onClick={handleTestConnection}
        disabled={isLoading || !isFormValid()}
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Testing Connection...
          </>
        ) : (
          "Test Connection"
        )}
      </button>

      <div className="connection-info">
        <h4>Connection Requirements:</h4>
        <ul>
          <li>Valid Snowflake account with appropriate permissions</li>
          <li>User must have SELECT access to INFORMATION_SCHEMA</li>
          <li>Access to ACCOUNT_USAGE views (for lineage analysis)</li>
          <li>Network access to Snowflake from this application</li>
        </ul>
      </div>
    </div>
  );
};

export default ConnectionForm;
