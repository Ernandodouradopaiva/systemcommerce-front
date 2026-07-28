import { TablePagination } from '@mui/material';

type ServerPaginationProps = {
  page: number;
  rowsPerPage: number;
  totalElements: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
  rowsPerPageOptions?: number[];
};

export function ServerPagination({
  page,
  rowsPerPage,
  totalElements,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [5, 10, 20, 50],
}: ServerPaginationProps) {
  return (
    <TablePagination
      component="div"
      count={totalElements}
      page={page}
      onPageChange={(_, next) => onPageChange(next)}
      rowsPerPage={rowsPerPage}
      onRowsPerPageChange={(event) => {
        onRowsPerPageChange(Number(event.target.value));
      }}
      rowsPerPageOptions={rowsPerPageOptions}
      labelRowsPerPage="Por página"
      labelDisplayedRows={({ from, to, count }) =>
        `${from}–${to} de ${count !== -1 ? count : `mais de ${to}`}`
      }
    />
  );
}
