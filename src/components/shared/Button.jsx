/**
 * Button — reusable button component with variant, size, loading, and leftIcon support.
 *
 * Props:
 *   variant   {'primary'|'secondary'|'danger'|'ghost'}  Optional. Defaults to 'primary'.
 *   size      {'sm'|'md'|'lg'}                          Optional. Defaults to 'md'.
 *   loading   {boolean}                                 Optional. Shows spinner and disables button.
 *   leftIcon  {React.ReactNode}                         Optional. Rendered before children.
 *   ...rest   All standard HTML button attributes.
 */

const VARIANT_CLASSES = {
  primary:
    'bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white border border-transparent focus-visible:ring-primary-500',
  secondary:
    'bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 border border-gray-300 focus-visible:ring-gray-400',
  danger:
    'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white border border-transparent focus-visible:ring-red-500',
  ghost:
    'bg-transparent hover:bg-primary-50 active:bg-primary-100 text-primary-700 border border-transparent focus-visible:ring-primary-400',
  accent:
    'bg-accent-500 hover:bg-accent-600 active:bg-accent-700 text-white border border-transparent focus-visible:ring-accent-400',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2',
};

/** Inline spinner — a small animated border circle */
function InlineSpinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  );
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  disabled,
  children,
  className = '',
  ...rest
}) {
  const variantClasses = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary;
  const sizeClasses = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;
  const isDisabled = disabled || loading;

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        // Layout
        'inline-flex items-center justify-center rounded-md font-medium',
        // Minimum touch target on mobile
        'min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0',
        // Transitions
        'transition-colors duration-150',
        // Focus ring
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        // Disabled state
        'disabled:opacity-50 disabled:cursor-not-allowed',
        // Variant + size
        variantClasses,
        sizeClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? (
        <>
          <InlineSpinner />
          <span className="sr-only">Loading…</span>
        </>
      ) : (
        <>
          {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
          {children}
        </>
      )}
    </button>
  );
}
