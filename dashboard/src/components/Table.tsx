// src/components/Table.tsx
import React from 'react';

type Column<T> = {
  header: string;
  accessor: (row: T) => React.ReactNode;
};

type TableProps<T> = {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (id: string | number) => void;
};

const Table = <T extends { id: string | number }>(props: TableProps<T>) => {
  const { data, columns, onRowClick } = props;

  return (
    <div className="table-wrapper">
      <table className="styled-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(Array.isArray(data) ? data : []).map((row) => (
            <tr
              key={row.id}
              className={onRowClick ? 'clickable' : undefined}
              onClick={() => onRowClick && onRowClick(row.id)}
            >
              {columns.map((col, idx) => (
                <td key={idx}>{col.accessor(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
