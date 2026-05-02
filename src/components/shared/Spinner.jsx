/**
 * Spinner — animated loading indicator.
 *
 * Props:
 *   size      {'sm'|'md'|'lg'}  Optional. Defaults to 'md'.
 *   className {string}          Optional. Extra classes applied to the spinner element.
 */

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
};

export default function Spinner({ size = 'md', className = '' }) {
  const sizeClasses = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;

  return (
    <span
      role="status"
      className={['inline-block animate-spin rounded-full border-2 border-current border-t-transparent', sizeClasses, className]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="sr-only">Loading…</span>
    </span>
  );
}
