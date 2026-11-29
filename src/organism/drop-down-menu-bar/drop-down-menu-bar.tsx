import clsx from 'clsx';
import { Menubar } from 'radix-ui';
import type { ReactNode } from 'react';
import { pixelArt } from '../../utils/pixels';
import { PixelIcon } from '../pixel-icon/pixel-icon';

interface DropDownMenuProps {
  title: string;
  children?: ReactNode;
}

interface DropDownItemProps {
  children: ReactNode;
  isDisabled?: boolean;
  isChecked?: boolean;
  onSelect?: () => void;
}

type DropDownSubMenuProps = Required<DropDownMenuProps>;

// xp's menu tick and submenu arrow drawn pixel for pixel
const TICK = pixelArt([
  '......1',
  '.....11',
  '1...111',
  '11.111.',
  '11111..',
  '.111...',
  '..1....',
]);
const ARROW = pixelArt(['1', '11', '111', '1111', '111', '11', '1']);

const CONTENT_CLASS =
  'border-menu-border shadow-menu font-xp text-xp z-50 min-w-36 border bg-white p-0.5';
const ITEM_CLASS =
  'data-highlighted:bg-highlight relative flex h-4.5 items-center px-5 outline-none data-disabled:text-black/40 data-highlighted:text-white';

// kept apart from MenuBar so bars that are only for show never load radix
export function DropDownMenuBar({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex h-6 shrink-0 border-b border-white/70">
      <Menubar.Root className="flex flex-1 items-center overflow-hidden border-b border-black/10 px-0.5">
        {children}
      </Menubar.Root>
    </div>
  );
}

export function DropDownMenu({ title, children }: Readonly<DropDownMenuProps>) {
  if (!children) {
    return (
      <span aria-hidden className="px-1.5">
        {title}
      </span>
    );
  }

  return (
    <Menubar.Menu>
      <Menubar.Trigger className="button-reset aria-expanded:bg-highlight hover:bg-highlight px-1.5 hover:text-white aria-expanded:text-white">
        {title}
      </Menubar.Trigger>
      <Menubar.Portal>
        <Menubar.Content align="start" className={CONTENT_CLASS}>
          {children}
        </Menubar.Content>
      </Menubar.Portal>
    </Menubar.Menu>
  );
}

export function DropDownItem({
  children,
  isDisabled,
  isChecked,
  onSelect,
}: Readonly<DropDownItemProps>) {
  const props = { disabled: isDisabled, className: ITEM_CLASS, onSelect };
  return isChecked === undefined ? (
    <Menubar.Item {...props}>{children}</Menubar.Item>
  ) : (
    <Menubar.CheckboxItem {...props} checked={isChecked}>
      <Menubar.ItemIndicator className="absolute left-1.5">
        <PixelIcon spans={TICK} />
      </Menubar.ItemIndicator>
      {children}
    </Menubar.CheckboxItem>
  );
}

export function DropDownSubMenu({ title, children }: Readonly<DropDownSubMenuProps>) {
  return (
    <Menubar.Sub>
      <Menubar.SubTrigger
        className={clsx(ITEM_CLASS, 'aria-expanded:bg-highlight aria-expanded:text-white')}
      >
        {title}
        <span className="absolute right-1.5">
          <PixelIcon spans={ARROW} />
        </span>
      </Menubar.SubTrigger>
      <Menubar.Portal>
        <Menubar.SubContent className={CONTENT_CLASS}>{children}</Menubar.SubContent>
      </Menubar.Portal>
    </Menubar.Sub>
  );
}

export function DropDownSeparator() {
  return <Menubar.Separator className="bg-menu-border mx-0.5 my-1 h-px" />;
}
