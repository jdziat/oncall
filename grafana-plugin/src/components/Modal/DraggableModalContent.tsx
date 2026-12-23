import React, { PropsWithChildren, useCallback, useRef } from 'react';

import Draggable, { DraggableProps } from 'react-draggable';

type DraggableModalContentProps = PropsWithChildren<{
  /** Props react-modal passes to `contentElement`, including its own `ref` used for focus management */
  contentProps: React.ComponentPropsWithRef<'div'>;
  draggableProps: Partial<DraggableProps>;
}>;

/**
 * `react-draggable` relies on `ReactDOM.findDOMNode` unless it is given a `nodeRef`, and React 19 removed it.
 * The same node must also receive react-modal's own ref, so both refs are assigned here.
 */
export const DraggableModalContent = ({ contentProps, draggableProps, children }: DraggableModalContentProps) => {
  const nodeRef = useRef<HTMLDivElement>(null);
  const { ref: modalRef, ...restContentProps } = contentProps;

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      nodeRef.current = node;

      if (typeof modalRef === 'function') {
        modalRef(node);
      } else if (modalRef) {
        (modalRef as React.RefObject<HTMLDivElement | null>).current = node;
      }
    },
    [modalRef]
  );

  return (
    <Draggable {...draggableProps} nodeRef={nodeRef}>
      <div {...restContentProps} ref={setRefs}>
        {children}
      </div>
    </Draggable>
  );
};
