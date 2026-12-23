import React from 'react';

import { render, screen } from '@testing-library/react';
import { TransitionGroup } from 'react-transition-group';

import { NodeRefCSSTransition } from './NodeRefCSSTransition';

const Items = ({ keys }: { keys: string[] }) => (
  <TransitionGroup>
    {keys.map((key) => (
      <NodeRefCSSTransition key={key} timeout={10} classNames="fade">
        {(nodeRef) => <div ref={nodeRef as React.RefObject<HTMLDivElement>}>{key}</div>}
      </NodeRefCSSTransition>
    ))}
  </TransitionGroup>
);

describe('NodeRefCSSTransition', () => {
  test('children can enter and exit under React 19 (no ReactDOM.findDOMNode)', () => {
    const { rerender } = render(<Items keys={['a']} />);

    expect(() => rerender(<Items keys={['a', 'b']} />)).not.toThrow();
    expect(screen.getByText('b')).toBeInTheDocument();

    expect(() => rerender(<Items keys={['b']} />)).not.toThrow();
  });
});
