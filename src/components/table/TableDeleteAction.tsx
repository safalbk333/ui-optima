'use client';

import { CircularProgress, IconButton, Tooltip } from '@mui/material';
import React, { useState } from 'react';

import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { toast } from 'src/components/snackbar';

type Props = {
  onDelete: () => Promise<unknown>;
  label?: string;
  disabled?: boolean;
};

export default function TableDeleteAction({
  onDelete,
  label = 'Delete',
  disabled = false,
}: Props) {
  const [loading, setLoading] = useState(false);

  const handleClick = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (loading || disabled) return;

    const confirmed = window.confirm(`Are you sure you want to ${label.toLowerCase()} this item?`);
    if (!confirmed) return;

    try {
      setLoading(true);
      await onDelete();
      toast.success('Deleted successfully');
    } catch (error: any) {
      toast.error(error?.message || error || 'Failed to delete');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          size="small"
          color="error"
          disabled={disabled || loading}
          onClick={handleClick}
        >
          {loading ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            <DeleteOutlineIcon fontSize="small" />
          )}
        </IconButton>
      </span>
    </Tooltip>
  );
}
