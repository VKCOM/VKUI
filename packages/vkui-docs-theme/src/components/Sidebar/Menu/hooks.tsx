import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { Item, PageItem } from 'nextra/normalize-pages';

interface UseMenuNavigationProps {
  navigableItems: Array<PageItem | Item>;
  search: string;
}

interface UseMenuNavigationReturn {
  selectedName: string | null;
  handleKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  resetSelection: () => void;
}

export function useMenuNavigation({
  navigableItems,
  search,
}: UseMenuNavigationProps): UseMenuNavigationReturn {
  const router = useRouter();
  const [selectedName, setSelectedName] = React.useState<string | null>(null);

  const itemsCount = navigableItems.length;
  const isEmpty = itemsCount === 0;

  const selectedIndex = navigableItems.findIndex((item) => item.name === selectedName);

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (isEmpty) {
        return;
      }

      switch (event.key) {
        case 'ArrowDown': {
          event.preventDefault();
          setSelectedName(navigableItems[(selectedIndex + 1) % itemsCount].name);
          break;
        }
        case 'ArrowUp': {
          event.preventDefault();
          setSelectedName(
            navigableItems[selectedIndex <= 0 ? itemsCount - 1 : selectedIndex - 1].name,
          );
          break;
        }
        case 'Enter': {
          if (selectedIndex >= 0) {
            event.preventDefault();
            const item = navigableItems[selectedIndex];
            if (!item) {
              break;
            }
            const href = (item as PageItem).href || item.route;
            href && router.push(href);
          }
          break;
        }
      }
    },
    [isEmpty, itemsCount, navigableItems, selectedIndex],
  );

  const resetSelection = React.useCallback(() => setSelectedName(null), []);

  const firstName = navigableItems[0]?.name;
  React.useEffect(() => {
    if (selectedIndex < 0) {
      setSelectedName(search && firstName ? firstName : null);
    }
  }, [search, firstName, selectedIndex]);

  return {
    selectedName,
    handleKeyDown,
    resetSelection,
  };
}
