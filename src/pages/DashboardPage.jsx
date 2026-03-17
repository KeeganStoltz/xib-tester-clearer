import { useState } from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Message } from 'primereact/message';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toolbar } from 'primereact/toolbar';
import { useAuth } from '../context/AuthContext';
import { clearLead } from '../services/apiService';
import { PHONE_NUMBERS } from '../config/cognitoPools';

export default function DashboardPage() {
  const { user, poolConfig, idToken, apiBaseUrl, logout } = useAuth();

  const [selectedNumber, setSelectedNumber] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [resultType, setResultType] = useState('info');

  const handleClearLead = async () => {
    if (!selectedNumber) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await clearLead(apiBaseUrl, idToken, selectedNumber.value);
      const message =
        response?.message ??
        `Lead for ${selectedNumber.label} was successfully cleared.`;
      setResult(message);
      setResultType('success');
    } catch (err) {
      setResult(err.message ?? 'An unexpected error occurred.');
      setResultType('error');
    } finally {
      setLoading(false);
    }
  };

  const statusBodyTemplate = (rowData) => {
    const isSelected = selectedNumber?.value === rowData.value;
    return isSelected ? (
      <Tag value="Selected" severity="info" icon="pi pi-check" />
    ) : null;
  };

  const leftContents = (
    <div className="toolbar-left">
      <span className="toolbar-title">
        <i className="pi pi-phone" style={{ marginRight: '0.5rem' }} />
        Lead Clearer
      </span>
      <Tag
        value={`${user?.pool ?? ''} environment`}
        severity="warning"
        className="env-tag"
      />
    </div>
  );

  const rightContents = (
    <div className="toolbar-right">
      <span className="toolbar-user">
        <i className="pi pi-user" style={{ marginRight: '0.4rem' }} />
        {user?.username}
      </span>
      <Button
        label="Sign Out"
        icon="pi pi-sign-out"
        severity="secondary"
        size="small"
        onClick={logout}
      />
    </div>
  );

  return (
    <div className="dashboard-page">
      <Toolbar
        start={leftContents}
        end={rightContents}
        className="dashboard-toolbar"
      />

      <div className="dashboard-content">
        <Card className="numbers-card">
          <h2 className="section-title">Select a Phone Number</h2>
          <p className="section-subtitle">
            Choose a number below then click <strong>Clear Lead</strong> to remove
            the associated lead record.
          </p>

          <DataTable
            value={PHONE_NUMBERS}
            selectionMode="single"
            selection={selectedNumber}
            onSelectionChange={(e) => {
              setSelectedNumber(e.value);
              setResult(null);
            }}
            dataKey="value"
            stripedRows
            className="numbers-table"
            emptyMessage="No numbers available."
          >
            <Column field="label" header="Phone Number" />
            <Column field="value" header="Number (Raw)" />
            <Column body={statusBodyTemplate} header="Status" style={{ width: '8rem' }} />
          </DataTable>

          <div className="action-area">
            <Button
              label="Clear Lead"
              icon="pi pi-trash"
              severity="danger"
              onClick={handleClearLead}
              disabled={!selectedNumber || loading}
              loading={loading}
            />
          </div>

          {loading && (
            <div className="spinner-area">
              <ProgressSpinner style={{ width: '40px', height: '40px' }} />
              <span>Clearing lead…</span>
            </div>
          )}

          {result && !loading && (
            <div className="result-area">
              <Message
                severity={resultType}
                text={result}
                className="w-full result-message"
              />
            </div>
          )}
        </Card>

        <Card className="info-card">
          <h3>API Configuration</h3>
          <div className="info-grid">
            <span className="info-label">Environment</span>
            <span className="info-value">{poolConfig?.label}</span>
            <span className="info-label">API Base URL</span>
            <span className="info-value api-url">{apiBaseUrl}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
