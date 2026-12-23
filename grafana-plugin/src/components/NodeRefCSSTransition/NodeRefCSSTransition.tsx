import React, { ReactElement, useRef } from 'react';

import { CSSTransition } from 'react-transition-group';
import { CSSTransitionClassNames } from 'react-transition-group/CSSTransition';

type NodeRefCSSTransitionProps = {
  timeout: number | { appear?: number; enter?: number; exit?: number };
  classNames?: string | CSSTransitionClassNames;
  /** Must attach the received ref to the DOM node that should be animated */
  children: (nodeRef: React.RefObject<HTMLElement>) => ReactElement;
  /** `TransitionGroup` injects `in`, `onExited`, `appear`, ... into its direct children, so they are passed through */
  [prop: string]: any;
};

/**
 * `react-transition-group` falls back to `ReactDOM.findDOMNode` unless it is given a `nodeRef`, and React 19 removed it.
 */
export const NodeRefCSSTransition = ({ children, timeout, classNames, ...rest }: NodeRefCSSTransitionProps) => {
  const nodeRef = useRef<HTMLElement>(null);

  return (
    <CSSTransition {...rest} timeout={timeout} classNames={classNames} nodeRef={nodeRef}>
      {children(nodeRef)}
    </CSSTransition>
  );
};
