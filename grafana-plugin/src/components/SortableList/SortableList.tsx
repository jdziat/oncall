import React from 'react';

import { Sortable, SortEndEvent } from 'components/Sortable/Sortable';
import { Timeline } from 'components/Timeline/Timeline';

interface SortableListProps {
  className?: string;
  children: React.ReactNode;
  /** Number of sortable children, each one must be given an `index` */
  itemCount: number;
  onSortEnd: (event: SortEndEvent) => void;
  draggingClassName?: string;
}

export const SortableList = ({ className, children, itemCount, onSortEnd, draggingClassName }: SortableListProps) => (
  <Sortable itemCount={itemCount} onSortEnd={onSortEnd} draggingClassName={draggingClassName}>
    <Timeline className={className}>{children}</Timeline>
  </Sortable>
);
