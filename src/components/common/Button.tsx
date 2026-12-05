import React from 'react';

type ButtonVariant = 'primary' | 'navy' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#075A96] text-white hover:bg-[#064A7D] shadow-sm border border-transparent',
  navy: 'bg-[#14264B] text-white hover:bg-[#1B3363] shadow-sm border border-transparent',
  secondary: 'bg-[#EFF6FC] text-[#075A96] hover:bg-[#DCEBF8] border border-[#DCEBF8]',
  outline: 'bg-white text-[#202B3C] hover:bg-[#F4F6F9] border border-[#E2E7EE] shadow-sm',
  ghost: 'bg-transparent text-[#667085] hover:bg-slate-100 hover:text-[#202B3C] border border-transparent',
  danger: 'bg-[#D64545] text-white hover:bg-[#B83737] shadow-sm border border-transparent',
  success: 'bg-[#16865B] text-white hover:bg-[#126D4A] shadow-sm border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1 text-xs rounded-md',
  sm: 'px-3 py-1.5 text-[13px] rounded-lg',
  md: 'px-4 py-2 text-sm rounded-lg',
  lg: 'px-5 py-2.5 text-sm sm:text-[15px] rounded-lg',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#075A96]/25 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
