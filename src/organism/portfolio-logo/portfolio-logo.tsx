import clsx from 'clsx';
import type { ComponentProps } from 'react';
import portfolioLogo from '../../assets/portfolio-logo.webp';
import portfolioLogo2x from '../../assets/portfolio-logo@2x.webp';

interface PortfolioLogoProps extends ComponentProps<'img'> {
  alt: string;
}

// sizes follows the boot logo and the preload in index.html so the logon logo reuses that download
export function PortfolioLogo({ alt, className, ...img }: Readonly<PortfolioLogoProps>) {
  return (
    <img
      src={portfolioLogo}
      srcSet={`${portfolioLogo} 452w, ${portfolioLogo2x} 904w`}
      sizes="(width < 48rem) 240px, 420px"
      alt={alt}
      className={clsx('aspect-logo', className)}
      {...img}
    />
  );
}
