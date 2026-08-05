import clsx from 'clsx';

// The signature element: a small equalizer of bars that animates when playing,
// freezes when paused. Used in the hero, track cards, and the player bar.
const ANIM_CLASSES = ['animate-eq1', 'animate-eq2', 'animate-eq3', 'animate-eq4', 'animate-eq2'];

export default function Equalizer({ active = false, className, barClassName }) {
  return (
    <div className={clsx('flex h-4 items-end gap-[3px]', className)}>
      {ANIM_CLASSES.map((animClass, i) => (
        <span
          key={i}
          className={clsx('w-[3px] rounded-full bg-amber-500 h-full', active ? animClass : 'h-1', barClassName)}
        />
      ))}
    </div>
  );
}
