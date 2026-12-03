import { memo } from 'react';

const CardWrapper = ({ children, icon, header, credits, primary }: any) => {
  const styles = primary
    ? {
        wrapper: 'bg-gradient-primary text-primary-foreground/80 shadow-soft',
        header: 'text-primary-foreground/85',
        credits: 'text-primary-foreground',
        footer: 'border-primary-foreground/20 text-primary-foreground/85',
      }
    : {
        wrapper: 'bg-card text-secondary-foreground/80 border border-border shadow-sm',
        header: 'text-secondary-foreground/85',
        credits: 'text-secondary-foreground',
        footer: 'border-secondary-foreground/20 text-secondary-foreground/85',
      };

  return (
    <div className={`${styles.wrapper} p-5 rounded-2xl flex flex-col flex-1 min-w-80 relative`}>
      {icon}
      <p className={`font-medium ${styles.header}`}>{header}</p>
      <div className="flex gap-1 mt-3 items-end">
        <h2 className={`text-4xl ${styles.credits} tabular-nums px-1 font-display`}>
          {credits}
        </h2>
        <p>credits</p>
      </div>
      <div className={`mt-5 flex items-center gap-2 border-t ${styles.footer} py-2 text-xs`}>
        {children}
      </div>
    </div>
  );
};

export default memo(CardWrapper);
