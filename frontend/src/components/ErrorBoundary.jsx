import { clearSession } from '../apiFetch';
import React from 'react';
import { LanguageContext } from '../useLanguage.js';

class ErrorBoundary extends React.Component {
  static contextType = LanguageContext;
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("VitaLab UI Uncaught Error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    try {
      clearSession();
    } catch {
      // Storage may be unavailable. Still let the user reload.
    }
    this.reloadPage();
  };

  reloadPage = () => {
    window.location.reload();
  };

  render() {
    const { t } = this.context;
    if (this.state.hasError) {
      const loadFailed = /dynamically imported module|importing a module script failed|loading chunk|unable to preload css/i.test(
        this.state.error?.message || ''
      );
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#f8fafc',
          color: '#0f172a',
          fontFamily: 'Inter, system-ui, sans-serif'
        }}>
          <div style={{
            maxWidth: '480px',
            width: '100%',
            background: '#ffffff',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
            textAlign: 'center',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px', color: '#0f172a' }}>
              VitaLab
            </h2>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px', lineHeight: '1.5' }}>
              {loadFailed
                ? t("Không tải được một phần ứng dụng. Kiểm tra kết nối rồi tải lại trang để nhận phiên bản mới nhất.", "Part of the app could not load. Check your connection and reload the page to get the latest version.")
                : t("Hệ thống phát hiện phiên làm việc cũ không tương thích hoặc có lỗi hiển thị giao diện.", "An incompatible session or a display error was detected.")}
            </p>
            <button
              onClick={loadFailed ? this.reloadPage : this.handleReset}
              style={{
                width: '100%',
                padding: '12px 20px',
                background: '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {loadFailed ? t("Tải lại trang", "Reload page") : t("Làm mới phiên làm việc", "Reset session")}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
