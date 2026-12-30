import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { DataGrid, type DataGridProps, type GridColDef, type GridRowSelectionModel, useGridApiContext } from '@mui/x-data-grid';
import { useMemo, useCallback, useEffect, useState, useRef } from 'react';

interface CommentEntry {
  No: number;
  Page: number;
  Type: string;
  Author: string;
  Comment: string;
  MarkedText: string;
  Modified: string;
}

interface CommentsTableProps {
  apiRef: NonNullable<DataGridProps['apiRef']>;
  comments: CommentEntry[];
  loading?: boolean;
  selectedRows: number[];
  onSelectionChange?: (selectionModel: GridRowSelectionModel) => void;
  onCommentEdit?: (index: number, newComment: string) => void;
  onRowClick?: (comment: CommentEntry) => void;
  columnVisibility: { [key: string]: boolean };
  setColumnVisibility: (vis: { [key: string]: boolean }) => void;
}

function MultilineEditCell(props: any) {
  const { id, field, value } = props;
  const apiRef = useGridApiContext();
  const [editValue, setEditValue] = useState(value || '');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Focus and place cursor at end
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.selectionStart = inputRef.current.value.length;
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      apiRef.current.stopCellEditMode({ id, field });
    } else if (e.key === 'Enter' && e.shiftKey) {
      e.stopPropagation();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setEditValue(newValue);
    apiRef.current.setEditCellValue({ id, field, value: newValue });
  };

  return (
    <TextField
      inputRef={inputRef}
      multiline
      fullWidth
      variant="standard"
      value={editValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      sx={{
        '& .MuiInputBase-root': {
          padding: '12px',
          alignItems: 'flex-start',
        },
        '& .MuiInput-underline:before': { borderBottom: 'none' },
        '& .MuiInput-underline:after': { borderBottom: 'none' },
      }}
    />
  );
}

const columns: GridColDef<CommentEntry>[] = [
  {
    field: 'No',
    headerName: 'No.',
    width: 80,
    type: 'number',
    disableColumnMenu: true
  },
  { 
    field: 'Page', 
    width: 80,
    type: 'number',
    disableColumnMenu: true
  },
  {
    field: 'Type',
    headerName: 'Type',
    width: 130,
    disableColumnMenu: true
  },
  {
    field: 'MarkedText',
    headerName: 'Marked Text',
    width: 250,
    renderCell: (params) => (
      <Box sx={{ 
        whiteSpace: 'normal', 
        wordWrap: 'break-word', 
        lineHeight: 1.4,
        fontStyle: 'italic',
      }}>
        {params.value}
      </Box>
    ),
    disableColumnMenu: true
  },
  {
    field: 'Comment',
    flex: 1,
    minWidth: 300,
    hideable: false,
    editable: true,
    disableColumnMenu: true,
    renderEditCell: (params) => <MultilineEditCell {...params} />,
    renderHeader: () => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <span>Comment</span>
        <Tooltip title="Double-click to edit. Shift+Enter for new line. Enter to save, Escape to cancel." placement="top">
          <InfoOutlinedIcon sx={{ fontSize: 18, opacity: 0.5 }} />
        </Tooltip>
      </Box>
    ),
    renderCell: (params) => (
      <Box sx={{ 
        whiteSpace: 'pre-wrap', 
        wordWrap: 'break-word', 
        lineHeight: 1.4,
      }}>
        {params.value}
      </Box>
    ),
  },
  {
    field: 'Author',
    width: 150,
    disableColumnMenu: true
  },
  {
    field: 'Modified',
    width: 180,
    disableColumnMenu: true
  },
];

export default function CommentsTable({ apiRef, comments, loading = false, selectedRows, onSelectionChange, onCommentEdit, onRowClick, columnVisibility, setColumnVisibility }: CommentsTableProps) {
  // Inject global CSS to hide checkbox selection in column management
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .MuiDataGrid-columnsManagement .MuiDataGrid-columnsManagementRow:first-child,
      .MuiDataGrid-columnsManagement > :first-child {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Memoize row data to prevent unnecessary re-computation
  const rowsWithId = useMemo(() => 
    comments.map((comment) => ({
      id: comment.No,
      ...comment,
    })), [comments]
  );

  const handleSelectionChange = useCallback((selectionModel: GridRowSelectionModel) => {
    onSelectionChange?.(selectionModel);
  }, [onSelectionChange]);

  // Handle column visibility changes from DataGrid's native controls
  const handleColumnVisibilityChange = useCallback((model: any) => {
    // Ensure Comment column and checkbox column are always visible
    const updatedModel = { 
      ...model, 
      Comment: true,
      __check__: true
    };
    setColumnVisibility(updatedModel);
  }, [setColumnVisibility]);

  const processRowUpdate = useCallback((newRow: any, oldRow: any) => {
    if (newRow.Comment !== oldRow.Comment && onCommentEdit) {
      onCommentEdit(newRow.id, newRow.Comment);
    }
    return newRow;
  }, [onCommentEdit]);

  return (
    <Box sx={{ width: '100%', flex: 1, overflow: 'hidden' }}>
      <DataGrid
        apiRef={apiRef}
        rows={rowsWithId}
        columns={columns}
        loading={loading}
        getRowHeight={() => 'auto'}
        checkboxSelection
        rowSelectionModel={{ type: 'include', ids: new Set(selectedRows) }}
        onRowSelectionModelChange={handleSelectionChange}
        onColumnVisibilityModelChange={handleColumnVisibilityChange}
        processRowUpdate={processRowUpdate}
        disableRowSelectionOnClick
        onRowClick={(params) => onRowClick?.(params.row as CommentEntry)}
        hideFooter
        disableVirtualization={false}
        columnVisibilityModel={columnVisibility}
        sx={{
          '& .MuiDataGrid-cell': {
            whiteSpace: 'normal',
            wordWrap: 'break-word',
            display: 'flex',
            alignItems: 'flex-start',
            paddingTop: '12px',
            paddingBottom: '12px',
          },
          '& .MuiDataGrid-row': {
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          },
          // Disable checkbox animations for faster response
          '& .MuiCheckbox-root': {
            transition: 'none !important',
            padding: '0 !important', // Remove padding that creates the circular background space
            '& .MuiSvgIcon-root': {
              transition: 'none !important',
            },
            // Remove the circular background entirely
            '&:before': {
              display: 'none',
            },
            '&:after': {
              display: 'none', 
            },
            // Add instant visual feedback on mousedown
            '&:active .MuiSvgIcon-root': {
            //   transform: 'scale(0.9)',
              opacity: '0.7',
            },
          },
          // Also disable any checkbox ripple effects
          '& .MuiCheckbox-root .MuiTouchRipple-root': {
            display: 'none',
          },
          // Remove the circular hover background
          '& .MuiCheckbox-root:hover': {
            backgroundColor: 'transparent !important',
          },
          // Optimize row rendering performance
          '& .MuiDataGrid-virtualScroller': {
            // Enable hardware acceleration
            transform: 'translateZ(0)',
          },
          // Reduce reflow on selection changes
          '& .MuiDataGrid-row.Mui-selected': {
            backgroundColor: 'rgba(25, 118, 210, 0.08) !important',
            transition: 'none !important',
          },
        }}
      />
    </Box>
  );
}
