"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Grid from "@mui/material/Grid";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import DrinkImageField from "@/components/DrinkImageField";
import DrinkPhotoUpload from "@/components/DrinkPhotoUpload";
import MenuTableSkeleton from "@/components/MenuTableSkeleton";
import { drinkService } from "@/services/drink.service";
import type { Drink } from "@/types";
import { formatCurrency } from "@/utils/format";

type FormValues = {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  active: boolean;
};

const emptyForm: FormValues = {
  name: "",
  description: "",
  price: 0,
  imageUrl: "",
  active: true,
};

export default function DrinksPage() {
  const [rows, setRows] = useState<Drink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Drink | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Drink | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const dialogTitle = useMemo(
    () => (editing ? "Edit drink" : "Add new drink"),
    [editing],
  );
  const form = useForm<FormValues>({ defaultValues: emptyForm });

  async function loadDrinks(silent = false) {
    if (!silent) setLoading(true);
    setError(null);
    try {
      setRows(await drinkService.list());
    } catch {
      setError("Could not load menu. Refresh the page.");
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    void loadDrinks();
  }, []);

  function openCreate() {
    setEditing(null);
    form.reset(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(row: Drink) {
    setEditing(row);
    form.reset({
      name: row.name,
      description: row.description ?? "",
      price: row.price,
      imageUrl: row.imageUrl ?? "",
      active: row.active,
    });
    setDialogOpen(true);
  }

  async function onSubmit(values: FormValues) {
    setError(null);
    setSaving(true);
    try {
      const payload = {
        name: values.name,
        description: values.description || null,
        price: Number(values.price),
        imageUrl: values.imageUrl || null,
        active: values.active,
      };
      if (editing) await drinkService.update(editing.id, payload);
      else await drinkService.create(payload);
      setDialogOpen(false);
      await loadDrinks(true);
    } catch (e: unknown) {
      const msg =
        typeof e === "object" && e !== null && "response" in e
          ? (e as { response?: { data?: { error?: string } } }).response?.data
              ?.error
          : null;
      setError(msg ?? "Could not save drink.");
    } finally {
      setSaving(false);
    }
  }

  function openDelete(row: Drink) {
    setDeleteTarget(row);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await drinkService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadDrinks(true);
    } catch (e: unknown) {
      const msg =
        typeof e === "object" && e !== null && "response" in e
          ? (e as { response?: { data?: { error?: string } } }).response?.data
              ?.error
          : null;
      setError(msg ?? "Could not delete drink.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Menu"
        subtitle="Add drinks, set prices, and turn items on or off for the POS."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreate}
            disabled={loading}
          >
            Add drink
          </Button>
        }
      />

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell width={72}>Photo</TableCell>
                <TableCell>Drink</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right" width={96} />
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <MenuTableSkeleton />
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <EmptyState
                      icon={<LocalCafeIcon />}
                      title="No drinks yet"
                      description='Click "Add drink" to build your menu for the POS.'
                    />
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ width: 72, p: 1 }}>
                      <Box
                        sx={{
                          width: 56,
                          borderRadius: 1.5,
                          overflow: "hidden",
                        }}
                      >
                        <DrinkPhotoUpload
                          drink={row}
                          height={56}
                          rounded
                          onUpdated={(updated) =>
                            setRows((prev) =>
                              prev.map((r) => (r.id === updated.id ? updated : r)),
                            )
                          }
                        />
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                    <TableCell sx={{ maxWidth: 280, color: "text.secondary" }}>
                      {row.description ?? "—"}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {formatCurrency(row.price)}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title="Edit drink">
                          <IconButton
                            size="small"
                            aria-label="Edit drink"
                            onClick={() => openEdit(row)}
                            sx={{
                              color: "text.secondary",
                              borderRadius: 1.5,
                              "&:hover": {
                                color: "primary.main",
                                bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
                              },
                            }}
                          >
                            <EditIcon sx={{ fontSize: 17 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Remove drink">
                          <IconButton
                            size="small"
                            aria-label="Remove drink"
                            onClick={() => openDelete(row)}
                            sx={{
                              color: "text.secondary",
                              borderRadius: 1.5,
                              "&:hover": {
                                color: "error.main",
                                bgcolor: (t) => alpha(t.palette.error.main, 0.08),
                              },
                            }}
                          >
                            <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle component="div" sx={{ pb: 1 }}>
          <Typography variant="h6" component="h2" fontWeight={600}>
            {dialogTitle}
          </Typography>
          <Typography
            component="p"
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.25, fontWeight: 400 }}
          >
            {editing ? "Update details shown on POS" : "Add a new item to your menu"}
          </Typography>
        </DialogTitle>
        <Divider />
        <Box component="form" onSubmit={form.handleSubmit(onSubmit)}>
          <DialogContent sx={{ pt: 3, pb: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={7}>
                <Stack spacing={2}>
                  <TextField
                    label="Drink name"
                    fullWidth
                    {...form.register("name", { required: true })}
                  />
                  <TextField
                    label="Description"
                    fullWidth
                    multiline
                    minRows={3}
                    placeholder="Short line for the POS menu card…"
                    {...form.register("description")}
                  />
                  <TextField
                    label="Price"
                    type="number"
                    inputProps={{ step: "0.01", min: 0 }}
                    fullWidth
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                    {...form.register("price", { valueAsNumber: true, min: 0 })}
                  />
                  <Box
                    sx={{
                      px: 2,
                      py: 1.25,
                      borderRadius: 2,
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "grey.50",
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Switch
                          checked={form.watch("active")}
                          onChange={(_, v) => form.setValue("active", v)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            Visible on POS
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Customers can order this drink
                          </Typography>
                        </Box>
                      }
                      sx={{ m: 0, alignItems: "flex-start" }}
                    />
                  </Box>
                </Stack>
              </Grid>
              <Grid item xs={12} md={5}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    border: 1,
                    borderColor: "divider",
                    bgcolor: "background.default",
                    height: "100%",
                  }}
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1.5, display: "block" }}>
                    PHOTO
                  </Typography>
                  <DrinkImageField
                    compact
                    value={form.watch("imageUrl")}
                    onChange={(url) => form.setValue("imageUrl", url)}
                    drinkName={form.watch("name")}
                    drinkId={editing?.id}
                    onAutoSaved={(updated) => {
                      setEditing(updated);
                      setRows((prev) =>
                        prev.map((r) => (r.id === updated.id ? updated : r)),
                      );
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit" disabled={saving}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={18} color="inherit" /> : undefined}
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Add drink"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ pb: 1, fontWeight: 600 }}>Remove drink?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {deleteTarget ? (
              <>
                <strong>{deleteTarget.name}</strong> will be removed from your menu. This
                cannot be undone.
              </>
            ) : null}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            color="inherit"
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={deleting}
            onClick={() => void confirmDelete()}
          >
            {deleting ? "Removing…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
