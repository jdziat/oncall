import React, { createContext, CSSProperties, PropsWithChildren, useContext, useMemo } from 'react';

import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

/**
 * Vertical drag-and-drop reordering on top of `@dnd-kit/sortable`. Replaces `react-sortable-hoc`, which relies on
 * `ReactDOM.findDOMNode` (removed in React 19). Items are identified by their index, as before.
 */

export interface SortEndEvent {
  oldIndex: number;
  newIndex: number;
}

interface SortableListContextValue {
  draggingClassName?: string;
}

const SortableListContext = createContext<SortableListContextValue>({});

export interface SortableItemContextValue {
  setNodeRef: (node: HTMLElement | null) => void;
  style: CSSProperties;
  isDragging: boolean;
  draggingClassName?: string;
  handleProps: Record<string, unknown>;
}

const SortableItemContext = createContext<SortableItemContextValue | null>(null);

export const useSortableItemContext = () => useContext(SortableItemContext);

interface SortableProps {
  /** Number of sortable items, they must be passed an `index` in `0..itemCount-1` */
  itemCount: number;
  onSortEnd: (event: SortEndEvent) => void;
  /** Applied to the item while it is dragged (replaces `helperClass`) */
  draggingClassName?: string;
}

export const Sortable = ({ itemCount, onSortEnd, draggingClassName, children }: PropsWithChildren<SortableProps>) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const ids = useMemo(() => Array.from({ length: itemCount }, (_, index) => index), [itemCount]);
  const contextValue = useMemo(() => ({ draggingClassName }), [draggingClassName]);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      onSortEnd({ oldIndex: Number(active.id), newIndex: Number(over.id) });
    }
  };

  return (
    <DndContext sensors={sensors} modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <SortableListContext.Provider value={contextValue}>{children}</SortableListContext.Provider>
      </SortableContext>
    </DndContext>
  );
};

export interface SortableItemProps {
  index: number;
  disabled?: boolean;
}

/**
 * Provides drag state to the item's DOM node (see `Timeline.Item`, `SortableNode`) and its handle (`SortableHandle`).
 * It renders no element of its own, so the markup of the item is unchanged.
 */
export const SortableItem = ({ index, disabled, children }: PropsWithChildren<SortableItemProps>) => {
  const { draggingClassName } = useContext(SortableListContext);
  const { setNodeRef, transform, transition, isDragging, attributes, listeners } = useSortable({
    id: index,
    disabled,
  });

  const value = useMemo<SortableItemContextValue>(
    () => ({
      setNodeRef,
      style: {
        transform: CSS.Transform.toString(transform),
        transition,
        ...(isDragging ? { position: 'relative', zIndex: 1062 } : {}),
      },
      isDragging,
      draggingClassName,
      handleProps: { ...attributes, ...listeners },
    }),
    [setNodeRef, transform, transition, isDragging, draggingClassName, attributes, listeners]
  );

  return <SortableItemContext.Provider value={value}>{children}</SortableItemContext.Provider>;
};

/** Marks a handle element as the drag handle of the enclosing `SortableItem` */
export const SortableHandle = ({
  children,
}: {
  children: (handleProps: Record<string, unknown>) => React.ReactElement;
}) => {
  const item = useSortableItemContext();

  return children(item?.handleProps ?? {});
};

/**
 * HOC replacement for `SortableElement`: the wrapped component receives all props except `index` and `disabled`.
 */
export function withSortableItem<P extends object>(Component: React.ComponentType<P>) {
  const Wrapped = ({ index, disabled, ...props }: P & SortableItemProps) => (
    <SortableItem index={index} disabled={disabled}>
      <Component {...(props as unknown as P)} />
    </SortableItem>
  );
  Wrapped.displayName = `withSortableItem(${Component.displayName || Component.name || 'Component'})`;

  return Wrapped;
}
