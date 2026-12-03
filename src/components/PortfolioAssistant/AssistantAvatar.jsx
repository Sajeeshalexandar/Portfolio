export default function AssistantAvatar({ mood = 'idle', className = '' }) {
  return (
    <span className={`zee-avatar zee-avatar--${mood} ${className}`} aria-hidden="true">
      <span className="zee-avatar__glow" />
      <span className="zee-avatar__antenna">
        <span />
      </span>
      <span className="zee-avatar__body">
        <span className="zee-avatar__arm zee-avatar__arm--left" />
        <span className="zee-avatar__arm zee-avatar__arm--right" />
        <span className="zee-avatar__face">
          <span className="zee-avatar__eyes">
            <span />
            <span />
          </span>
          <span className="zee-avatar__mouth" />
        </span>
        <span className="zee-avatar__base" />
      </span>
    </span>
  );
}
