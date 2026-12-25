import React from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive' | 'ghost'
  isLoading?: boolean
  loadingText?: string
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', isLoading = false, loadingText, children, disabled, ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary: 'bg-[#16845B] text-white hover:bg-[#126B49] border border-transparent shadow-sm',
      secondary: 'bg-[#142B45] text-white hover:bg-[#0F2136] border border-transparent',
      outline: 'bg-white text-[#142B45] border border-[#D0D5DD] hover:bg-[#F4F7FA]',
      destructive: 'bg-[#D94B4B] text-white hover:bg-[#B93838] border border-transparent',
      ghost: 'bg-transparent text-[#344054] hover:bg-[#F4F7FA] border border-transparent',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-semibold min-h-[44px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
          variants[variant],
          className,
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {isLoading && loadingText ? loadingText : children}
      </button>
    )
  },
)
Button.displayName = 'Button'
