import { cn } from 'cn';
import type { HTMLAttributes } from 'react';

export type RailSectionProps = HTMLAttributes<HTMLElement> & {
  className?: string;
};

function RailSection({ children, className, ...rest }: RailSectionProps) {
  return (
    <section
      className={cn(
        '[counter-increment:rail]',
        'md:not-[.rail-section--inline]:grid',
        'md:not-[.rail-section--inline]:grid-cols-[var(--rail-width)_minmax(0,1fr)]',
        'md:not-[.rail-section--inline]:gap-x-(--rail-gap)',
        className,
      )}
      {...rest}
    >
      {children}
    </section>
  );
}

function RailLabelContainer({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'flex gap-2 md:block sticky top-0.5 self-start items-baseline mb-3 font-heading text-sm uppercase',
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

function RailLabel({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'flex gap-2 md:block sticky top-0.5 self-start items-baseline bg-neutral-50 mb-3 font-heading text-sm uppercase',
        'before:block before:content-[counter(rail,decimal-leading-zero)]',
        className,
      )}
      {...rest}
    >
      <span className="hidden md:block w-7 my-2.5 border-y" />
      <span className="md:t-orient-mixed md:writing-mode-vertical-lr">
        {children}
      </span>
    </span>
  );
}

function RailLabelSubtitle({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn('hidden md:block text-xs text-muted-foreground', className)}
      {...rest}
    >
      {children}
    </span>
  );
}

function RailBody({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('max-w-xl', className)} {...rest}>
      {children}
    </div>
  );
}

function RailTitle({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={cn(
        'text-2xl font-medium font-heading tracking-tight',
        className,
      )}
      {...rest}
    >
      {children}
    </h2>
  );
}

function RailDescription({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-sm text-muted-foreground mt-4', className)}
      {...rest}
    >
      {children}
    </p>
  );
}

function RailContent({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mt-7', className)} {...rest}>
      {children}
    </div>
  );
}

export {
  RailSection,
  RailLabelContainer,
  RailLabel,
  RailLabelSubtitle,
  RailBody,
  RailTitle,
  RailDescription,
  RailContent,
};
