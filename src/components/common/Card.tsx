import React from 'react';

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}> = ({ children, className = '', padding = 'md' }) => {
  const padMap = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };
  return (
    <div
      className={`rounded-xl border border-[#E2E7EE] bg-white shadow-card ${padMap[padding]} ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className = '' }) => (
  <div className={`flex flex-wrap items-start justify-between gap-3 ${className}`}>
    <div>
      <h2 className="text-[16px] sm:text-[17px] font-semibold text-[#14264B] leading-snug">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[13px] text-[#667085]">{subtitle}</p>}
    </div>
    {action && <div className="flex items-center gap-2">{action}</div>}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  tone?: 'brand' | 'navy' | 'success' | 'warning' | 'danger';
  onClick?: () => void;
}> = ({ label, value, sublabel, icon, tone = 'brand', onClick }) => {
  const iconTone = {
    brand: 'bg-[#EFF6FC] text-[#075A96]',
    navy: 'bg-[#14264B]/10 text-[#14264B]',
    success: 'bg-[#E8F5EF] text-[#16865B]',
    warning: 'bg-[#FEF6E6] text-[#B7791F]',
    danger: 'bg-[#FDECEC] text-[#D64545]',
  }[tone];

  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex items-start justify-between gap-3 rounded-xl border border-[#E2E7EE] bg-white p-4 text-left shadow-card transition ${
        onClick ? 'hover:border-[#075A96]/40 hover:shadow-panel cursor-pointer' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#667085]">{label}</p>
        <p className="mt-1.5 text-2xl font-bold text-[#14264B] tabular-nums">{value}</p>
        {sublabel && <p className="mt-1 text-[12px] text-[#667085] truncate">{sublabel}</p>}
      </div>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconTone}`}>
        {icon}
      </div>
    </Tag>
  );
};
