
import { useMemo, useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  activateCategory,
  createCategory,
  deactivateCategory,
  getCategories,
  updateCategory,
} from '../api/categoriesApi';

import type {
  Category,
  CreateCategoryRequest,
} from '../types/categories';

const emptyForm: CreateCategoryRequest = {
  name: '',
  description: '',
};

const getErrorMessage = (error: unknown): string => {
  const apiError = error as {
    response?: {
      data?: {
        message?: string;
        title?: string;
      };
    };
    message?: string;
  };

  return (
    apiError.response?.data?.message ||
    apiError.response?.data?.title ||
    apiError.message ||
    'Something went wrong. Please try again.'
  );
};

export default function CategoriesPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(
    null
  );
  const [form, setForm] = useState<CreateCategoryRequest>(emptyForm);

  const [dialogError, setDialogError] = useState('');
  const [pageError, setPageError] = useState('');

  // Get categories from backend
  const {
    data: categories = [],
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  // Create category
  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['categories'],
      });

      handleCloseDialog();
    },
    onError: (error) => {
      setDialogError(getErrorMessage(error));
    },
  });

  // Update category
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: CreateCategoryRequest;
    }) => updateCategory(id, request),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['categories'],
      });

      handleCloseDialog();
    },
    onError: (error) => {
      setDialogError(getErrorMessage(error));
    },
  });

  // Activate / Deactivate category
  const statusMutation = useMutation({
    mutationFn: ({
      id,
      isActive,
    }: {
      id: string;
      isActive: boolean;
    }) => {
      return isActive
        ? deactivateCategory(id)
        : activateCategory(id);
    },
    onSuccess: async () => {
      setPageError('');

      await queryClient.invalidateQueries({
        queryKey: ['categories'],
      });
    },
    onError: (error) => {
      setPageError(getErrorMessage(error));
    },
  });

  const isSaving =
    createMutation.isPending || updateMutation.isPending;

  // Search and status filtering
  const filteredCategories = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return categories.filter((category) => {
      const matchesSearch =
        category.name.toLowerCase().includes(searchText) ||
        (category.description ?? '')
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && category.isActive) ||
        (statusFilter === 'Inactive' && !category.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  const paginatedCategories = filteredCategories.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  function handleCloseDialog() {
    setDialogOpen(false);
    setEditingCategory(null);
    setForm(emptyForm);
    setDialogError('');
  }

  const handleAddCategory = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setDialogError('');
    setDialogOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      description: category.description ?? '',
    });

    setDialogError('');
    setDialogOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDialogError('');

    const request = {
      name: form.name.trim(),
      description: form.description?.trim() || null,
    };

    if (editingCategory) {
      updateMutation.mutate({
        id: editingCategory.id,
        request,
      });
    } else {
      createMutation.mutate(request);
    }
  };

  const handleToggleStatus = (category: Category) => {
    setPageError('');

    statusMutation.mutate({
      id: category.id,
      isActive: category.isActive,
    });
  };

  return (
    <Box>
      {/* Page Heading */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 3.5,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: 29, color: '#172033' }}>
            Categories
          </Typography>

          <Typography sx={{ color: '#718096', fontSize: 15, mt: 0.6 }}>
            Organize and manage your asset categories.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.2}>
          <Button
            variant="outlined"
            startIcon={
              isFetching ? (
                <CircularProgress size={16} />
              ) : (
                <RefreshRoundedIcon />
              )
            }
            onClick={() => refetch()}
            disabled={isFetching}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={handleAddCategory}
          >
            Add Category
          </Button>
        </Stack>
      </Stack>

      {/* Total Categories */}
      <Paper
        elevation={0}
        sx={{
          width: { xs: '100%', sm: 272 },
          minHeight: 128,
          p: 2.5,
          mb: 3,
          border: '1px solid #E5E9F0',
          borderRadius: 3,
        }}
      >
        <Typography sx={{ color: '#718096', fontSize: 14, mb: 1.5 }}>
          Total Categories
        </Typography>

        <Typography
          sx={{
            fontSize: 34,
            fontWeight: 750,
            lineHeight: 1,
            color: '#172033',
          }}
        >
          {categories.length}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {categories.filter((category) => category.isActive).length} active
        </Typography>
      </Paper>

      {/* Search and Status Filter */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2.5,
          border: '1px solid #E5E9F0',
          borderRadius: 3,
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search category name or description..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ color: '#718096' }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(0);
            }}
            sx={{ minWidth: { xs: '100%', sm: 160 } }}
          >
            <MenuItem value="All">All Status</MenuItem>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </TextField>
        </Stack>
      </Paper>

      {/* Errors */}
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {getErrorMessage(error)}
          <Button
            color="inherit"
            size="small"
            onClick={() => refetch()}
            sx={{ ml: 1 }}
          >
            Retry
          </Button>
        </Alert>
      )}

      {pageError && (
        <Alert
          severity="error"
          onClose={() => setPageError('')}
          sx={{ mb: 2 }}
        >
          {pageError}
        </Alert>
      )}

      {/* Category Table */}
      <Paper
        elevation={0}
        sx={{
          border: '1px solid #E5E9F0',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 2.2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography sx={{ fontSize: 19, fontWeight: 700, color: '#172033' }}>
            Category List
          </Typography>

          <Typography sx={{ fontSize: 13, color: '#718096' }}>
            {filteredCategories.length} records
          </Typography>
        </Box>

        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                {['Category', 'Description', 'Status', 'Actions'].map(
                  (heading) => (
                    <TableCell
                      key={heading}
                      align={heading === 'Actions' ? 'center' : 'left'}
                      sx={{
                        py: 2,
                        fontWeight: 700,
                        color: '#263449',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {heading}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {isPending ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={28} />
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                      Loading categories...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !isError && paginatedCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">
                      No categories found.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedCategories.map((category) => (
                  <TableRow key={category.id} hover>
                    <TableCell sx={{ py: 2.5 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                        {category.name}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ color: '#718096' }}>
                      {category.description || '—'}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={category.isActive ? 'Active' : 'Inactive'}
                        color={category.isActive ? 'success' : 'default'}
                        size="small"
                        sx={{ fontWeight: 700, minWidth: 70 }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ justifyContent: 'center' }}
                      >
                        <Tooltip title="Edit category">
                          <IconButton
                            size="small"
                            color="primary"
                            aria-label={`Edit ${category.name}`}
                            onClick={() => handleEditCategory(category)}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip
                          title={
                            category.isActive
                              ? 'Deactivate category'
                              : 'Activate category'
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              color={category.isActive ? 'error' : 'success'}
                              aria-label={
                                category.isActive
                                  ? `Deactivate ${category.name}`
                                  : `Activate ${category.name}`
                              }
                              onClick={() => handleToggleStatus(category)}
                              disabled={statusMutation.isPending}
                            >
                              {category.isActive ? (
                                <BlockOutlinedIcon fontSize="small" />
                              ) : (
                                <CheckCircleOutlineRoundedIcon fontSize="small" />
                              )}
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredCategories.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Paper>

      {/* Add / Edit Category Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            {editingCategory ? 'Edit Category' : 'Add New Category'}
          </DialogTitle>

          <DialogContent sx={{ px: 3, py: 2 }}>
            <Stack spacing={3} sx={{ pt: 1 }}>
              {dialogError && (
                <Alert severity="error">
                  {dialogError}
                </Alert>
              )}

              <TextField
                label="Category Name"
                required
                fullWidth
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    name: event.target.value,
                  }))
                }
                slotProps={{
                  htmlInput: {
                    maxLength: 100,
                  },
                }}
              />

              <TextField
                label="Description"
                fullWidth
                multiline
                minRows={3}
                value={form.description ?? ''}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                slotProps={{
                  htmlInput: {
                    maxLength: 500,
                  },
                }}
                helperText="Maximum 500 characters"
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={handleCloseDialog}
              color="inherit"
              disabled={isSaving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={isSaving || !form.name.trim()}
              startIcon={
                isSaving ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <AddRoundedIcon />
                )
              }
            >
              {isSaving
                ? 'Saving...'
                : editingCategory
                  ? 'Update Category'
                  : 'Create Category'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
