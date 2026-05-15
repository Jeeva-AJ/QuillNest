export default function Skeleton({ className = '', height, width, circle }) {
  return (
    <div
      className={`animate-shimmer rounded-md ${className}`}
      style={{
        height: height || '1rem',
        width: width || '100%',
        borderRadius: circle ? '50%' : '8px',
      }}
    />
  );
}
