import React from 'react';
import ErrorMessage from './ErrorMessage';

const AdminSidebarLayout = ({
  layoutClass,
  sidebarClass,
  contentClass,
  sidebar,
  error,
  onRetry,
  isEmpty,
  emptyContent,
  children,
}) => (
  <div className={layoutClass}>
    <aside className={sidebarClass}>{sidebar}</aside>
    <main className={contentClass}>
      {error && <ErrorMessage message={error} onRetry={onRetry} />}
      {!error && isEmpty && emptyContent}
      {children}
    </main>
  </div>
);

export default AdminSidebarLayout;
