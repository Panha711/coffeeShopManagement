"use client";

import { Skeleton, TableCell, TableRow } from "@mui/material";

const ROWS = 5;

export default function MenuTableSkeleton() {
  return (
    <>
      {Array.from({ length: ROWS }, (_, i) => (
        <TableRow key={i}>
          <TableCell sx={{ width: 72, p: 1 }}>
            <Skeleton variant="rounded" width={56} height={56} />
          </TableCell>
          <TableCell>
            <Skeleton width="45%" height={22} />
          </TableCell>
          <TableCell>
            <Skeleton width="70%" height={20} />
          </TableCell>
          <TableCell align="right">
            <Skeleton width={48} height={22} sx={{ ml: "auto" }} />
          </TableCell>
          <TableCell align="right">
            <Skeleton variant="rounded" width={72} height={32} sx={{ ml: "auto" }} />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}
