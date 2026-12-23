import React from 'react';

import { cx } from '@emotion/css';
import { Icon, useStyles2 } from '@grafana/ui';
import { bem } from 'styles/utils.styles';

import { SortableHandle } from 'components/Sortable/Sortable';

import { getPolicyStyles } from './Policy.styles';

const _DragHandle = ({ disabled }: { disabled?: boolean }) => {
  const styles = useStyles2(getPolicyStyles);

  return (
    <SortableHandle>
      {(handleProps) => (
        <div
          {...handleProps}
          className={cx(styles.control, styles.handle, { [bem(styles.handle, 'disabled')]: disabled })}
        >
          <Icon name="draggabledots" />
        </div>
      )}
    </SortableHandle>
  );
};

export const DragHandle = _DragHandle;
