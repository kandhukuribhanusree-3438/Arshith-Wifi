// Reusable statistic card for dashboard and module summaries.
function StatCard({ label, value, subtitle, icon: Icon, variant = 'default' }) {
  const iconClass =
    variant === 'default' ? 'stat-card-icon' : `stat-card-icon ${variant}`;

  return (
    <article className="stat-card">
      <div className="stat-card-content">
        <p className="stat-card-label">{label}</p>
        <p className="stat-card-value">{value}</p>
        {subtitle && <p className="stat-card-sub">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={iconClass} aria-hidden="true">
          <Icon size={20} />
        </div>
      )}
    </article>
  );
}

export default StatCard;
