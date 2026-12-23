import React from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { Sortable, SortableHandle, SortableItem, useSortableItemContext } from './Sortable';

const ROW_HEIGHT = 40;

const tick = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 20)));

// dnd-kit listens for the remaining keys on the document once the drag has been started from the handle
const pressOnDocument = (code: string) => fireEvent.keyDown(document, { code, key: code });

const Row = ({ index, label }: { index: number; label: string }) => {
  const sortable = useSortableItemContext();

  return (
    <li ref={sortable?.setNodeRef} style={sortable?.style} data-testid={`row-${index}`} data-index={index}>
      <SortableHandle>{(handleProps) => <button {...handleProps}>{`drag ${label}`}</button>}</SortableHandle>
      {label}
    </li>
  );
};

const List = ({ onSortEnd }: { onSortEnd: jest.Mock }) => (
  <Sortable itemCount={3} onSortEnd={onSortEnd}>
    <ul>
      {['a', 'b', 'c'].map((label, index) => (
        <SortableItem key={label} index={index}>
          <Row index={index} label={label} />
        </SortableItem>
      ))}
    </ul>
  </Sortable>
);

describe('Sortable', () => {
  let rectSpy: jest.SpyInstance;

  beforeEach(() => {
    // jsdom has no layout: stack the rows vertically so that dnd-kit can compute collisions
    rectSpy = jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const index = Number(this.getAttribute('data-index') ?? 0);
      return {
        x: 0,
        y: index * ROW_HEIGHT,
        top: index * ROW_HEIGHT,
        bottom: (index + 1) * ROW_HEIGHT,
        left: 0,
        right: 200,
        width: 200,
        height: ROW_HEIGHT,
        toJSON: () => ({}),
      } as DOMRect;
    });
  });

  afterEach(() => rectSpy.mockRestore());

  test('renders items without wrapper elements and with an accessible handle', () => {
    render(<List onSortEnd={jest.fn()} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'drag a' })).toHaveAttribute('aria-roledescription', 'sortable');
  });

  test('reorders with the keyboard and reports oldIndex/newIndex', async () => {
    const onSortEnd = jest.fn();
    render(<List onSortEnd={onSortEnd} />);

    const handle = screen.getByRole('button', { name: 'drag a' });
    handle.focus();
    fireEvent.keyDown(handle, { code: 'Space', key: ' ' });
    await tick();
    pressOnDocument('ArrowDown');
    await tick();
    pressOnDocument('Space');
    await tick();

    expect(onSortEnd).toHaveBeenCalledWith({ oldIndex: 0, newIndex: 1 });
  });

  test('does not report a sort when the item is dropped where it started', async () => {
    const onSortEnd = jest.fn();
    render(<List onSortEnd={onSortEnd} />);

    const handle = screen.getByRole('button', { name: 'drag b' });
    handle.focus();
    fireEvent.keyDown(handle, { code: 'Space', key: ' ' });
    await tick();
    pressOnDocument('Space');
    await tick();

    expect(onSortEnd).not.toHaveBeenCalled();
  });
});
