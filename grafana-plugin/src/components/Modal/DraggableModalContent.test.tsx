import React from 'react';

import { render, screen } from '@testing-library/react';

import { DraggableModalContent } from './DraggableModalContent';

describe('DraggableModalContent', () => {
  test('renders under React 19 without react-dom findDOMNode and forwards the modal ref', () => {
    const modalRef = jest.fn();

    render(
      <DraggableModalContent contentProps={{ ref: modalRef, className: 'modal-content' }} draggableProps={{}}>
        <span>content</span>
      </DraggableModalContent>
    );

    const content = screen.getByText('content').parentElement;
    expect(content).toHaveClass('modal-content');
    expect(modalRef).toHaveBeenCalledWith(content);
  });

  test('supports an object ref from the modal', () => {
    const modalRef = React.createRef<HTMLDivElement>();

    render(
      <DraggableModalContent contentProps={{ ref: modalRef }} draggableProps={{}}>
        <span>content</span>
      </DraggableModalContent>
    );

    expect(modalRef.current).toBe(screen.getByText('content').parentElement);
  });
});
