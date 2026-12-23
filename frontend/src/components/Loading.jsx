// Consistent loading indicator for page and inline states.
function Loading({ message = 'Loading...', fullScreen = false, inline = false }) {
  if (inline) {
    return (
      <span className="spinner spinner-sm" aria-label={message} role="status" />
    );
  }

  return (
    <div
      className={`loading-container ${fullScreen ? 'loading-fullscreen' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
}

export default Loading;
