import clsx from 'clsx';

export function Button({ as: As = 'button', variant = 'primary', size = 'md', className, children, ...rest }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
  const sizes = {
    sm: 'px-3.5 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };
  const variants = {
    primary: 'bg-amber-500 text-ink-950 hover:bg-amber-400 shadow-glow',
    secondary: 'bg-ink-700 text-bone-100 hover:bg-ink-600 border border-ink-500/60',
    ghost: 'bg-transparent text-bone-200 hover:bg-ink-700/60',
    danger: 'bg-flag-500/15 text-flag-500 hover:bg-flag-500/25 border border-flag-500/30',
    success: 'bg-tuner-500/15 text-tuner-500 hover:bg-tuner-500/25 border border-tuner-500/30',
  };
  return (
    <As className={clsx(base, sizes[size], variants[variant], className)} {...rest}>
      {children}
    </As>
  );
}

export function Badge({ tone = 'default', children, className }) {
  const tones = {
    default: 'bg-ink-700 text-bone-300',
    amber: 'bg-amber-500/15 text-amber-400',
    violet: 'bg-violet-500/15 text-violet-400',
    success: 'bg-tuner-500/15 text-tuner-500',
    danger: 'bg-flag-500/15 text-flag-500',
  };
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', tones[tone], className)}>
      {children}
    </span>
  );
}

export function Card({ className, children, ...rest }) {
  return (
    <div className={clsx('rounded-2xl border border-ink-600/60 bg-ink-800/60 shadow-panel', className)} {...rest}>
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink-600 py-16 text-center">
      {Icon && <Icon className="h-8 w-8 text-ink-500" strokeWidth={1.5} />}
      <p className="font-display text-lg text-bone-100">{title}</p>
      {text && <p className="max-w-sm text-sm text-bone-300">{text}</p>}
      {action}
    </div>
  );
}

export function StatPill({ label, value, icon: Icon, tone = 'default' }) {
  const tones = {
    default: 'text-bone-100',
    amber: 'text-amber-400',
    violet: 'text-violet-400',
    success: 'text-tuner-500',
    danger: 'text-flag-500',
  };
  return (
    <Card className="flex items-center gap-4 p-5">
      {Icon && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-700">
          <Icon className={clsx('h-5 w-5', tones[tone])} strokeWidth={1.75} />
        </div>
      )}
      <div>
        <p className={clsx('font-display text-2xl leading-none', tones[tone])}>{value}</p>
        <p className="mt-1 text-xs uppercase tracking-wide text-bone-300">{label}</p>
      </div>
    </Card>
  );
}

export function Avatar({ name, color, size = 'md' }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' };
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div
      className={clsx('flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-ink-950', sizes[size])}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
}
