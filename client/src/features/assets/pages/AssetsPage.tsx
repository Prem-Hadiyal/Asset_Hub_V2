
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
    FormControl,
    IconButton,
    InputAdornment,
    MenuItem,
    Paper,
    Select,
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
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';

import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import {
    createAsset,
    getAssets,
    retireAsset,
    updateAsset,
} from '../api/assetsApi';

import { getCategories } from '../../categories/api/categoriesApi';

import type {
    Asset,
    CreateAssetRequest,
} from '../types/assets';

import type { Category } from '../../categories/types/categories';

const emptyForm: CreateAssetRequest = {
    categoryId: '',
    assetTag: '',
    name: '',
    serialNumber: '',
    manufacturer: '',
    model: '',
    description: '',
    purchaseDate: null,
    purchaseCost: null,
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

const formatPrice = (price: number | null) => {
    if (price === null) return '—';

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(price);
};

const formatDate = (date: string | null) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const normalizeStatus = (status: string) => {
    return status.toLowerCase().replace(/[\s_-]/g, '');
};

const getStatusLabel = (status: string) => {
    const normalized = normalizeStatus(status);

    switch (normalized) {
        case 'available':
            return 'Available';
        case 'assigned':
            return 'Assigned';
        case 'undermaintenance':
            return 'Under Maintenance';
        case 'retired':
            return 'Retired';
        default:
            return status;
    }
};

const getStatusColor = (
    status: string
): 'success' | 'info' | 'warning' | 'error' | 'default' => {
    const normalized = normalizeStatus(status);

    switch (normalized) {
        case 'available':
            return 'success';
        case 'assigned':
            return 'info';
        case 'undermaintenance':
            return 'warning';
        case 'retired':
            return 'error';
        default:
            return 'default';
    }
};

export default function AssetsPage() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
    const [form, setForm] = useState<CreateAssetRequest>(emptyForm);

    const [dialogError, setDialogError] = useState('');
    const [pageError, setPageError] = useState('');

    const {
        data: assets = [],
        isPending: assetsLoading,
        isError: assetsError,
        error: assetsErrorMessage,
        refetch,
        isFetching,
    } = useQuery({
        queryKey: ['assets'],
        queryFn: getAssets,
    });

    const {
        data: categories = [],
        isPending: categoriesLoading,
        isError: categoriesError,
        error: categoriesErrorMessage,
    } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
    });

    const activeCategories = useMemo(
        () => categories.filter((category: Category) => category.isActive),
        [categories]
    );

    const createMutation = useMutation({
        mutationFn: createAsset,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['assets'],
            });

            handleCloseDialog();
        },
        onError: (error) => {
            setDialogError(getErrorMessage(error));
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({
            id,
            request,
        }: {
            id: string;
            request: CreateAssetRequest;
        }) => updateAsset(id, request),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['assets'],
            });

            handleCloseDialog();
        },
        onError: (error) => {
            setDialogError(getErrorMessage(error));
        },
    });

    const retireMutation = useMutation({
        mutationFn: retireAsset,
        onSuccess: async () => {
            setPageError('');

            await queryClient.invalidateQueries({
                queryKey: ['assets'],
            });
        },
        onError: (error) => {
            setPageError(getErrorMessage(error));
        },
    });

    const isSaving =
        createMutation.isPending || updateMutation.isPending;

    const filteredAssets = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        return assets.filter((asset) => {
            const matchesSearch =
                asset.name.toLowerCase().includes(searchText) ||
                asset.assetTag.toLowerCase().includes(searchText) ||
                (asset.serialNumber ?? '').toLowerCase().includes(searchText);

            const matchesCategory =
                categoryFilter === 'All' ||
                asset.categoryId === categoryFilter;

            const matchesStatus =
                statusFilter === 'All' ||
                normalizeStatus(asset.status) === normalizeStatus(statusFilter);

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [assets, search, categoryFilter, statusFilter]);

    const paginatedAssets = filteredAssets.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    function handleCloseDialog() {
        setDialogOpen(false);
        setEditingAsset(null);
        setForm(emptyForm);
        setDialogError('');
    }

    const handleAddAsset = () => {
        setEditingAsset(null);
        setForm(emptyForm);
        setDialogError('');
        setDialogOpen(true);
    };

    const handleEditAsset = (asset: Asset) => {
        setEditingAsset(asset);

        setForm({
            categoryId: asset.categoryId,
            assetTag: asset.assetTag,
            name: asset.name,
            serialNumber: asset.serialNumber ?? '',
            manufacturer: asset.manufacturer ?? '',
            model: asset.model ?? '',
            description: asset.description ?? '',
            purchaseDate: asset.purchaseDate
                ? asset.purchaseDate.substring(0, 10)
                : null,
            purchaseCost: asset.purchaseCost,
        });

        setDialogError('');
        setDialogOpen(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setDialogError('');

        const request: CreateAssetRequest = {
            categoryId: form.categoryId,
            assetTag: form.assetTag.trim(),
            name: form.name.trim(),
            serialNumber: form.serialNumber?.trim() || null,
            manufacturer: form.manufacturer?.trim() || null,
            model: form.model?.trim() || null,
            description: form.description?.trim() || null,
            purchaseDate: form.purchaseDate
                ? new Date(`${form.purchaseDate}T00:00:00`).toISOString()
                : null,
            purchaseCost:
                form.purchaseCost === null || form.purchaseCost === undefined
                    ? null
                    : Number(form.purchaseCost),
        };

        if (editingAsset) {
            updateMutation.mutate({
                id: editingAsset.id,
                request,
            });
        } else {
            createMutation.mutate(request);
        }
    };

    const handleRetireAsset = (asset: Asset) => {
        const confirmed = window.confirm(
            `Are you sure you want to retire "${asset.name}"?`
        );

        if (!confirmed) return;

        setPageError('');
        retireMutation.mutate(asset.id);
    };

    const handleFormChange = (
        field: keyof CreateAssetRequest,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: field === 'purchaseCost'
                ? value === '' ? null : Number(value)
                : value,
        }));
    };

    const activeAssetCount = assets.filter(
        (asset) => normalizeStatus(asset.status) !== 'retired'
    ).length;

    return (
        <Box sx={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}>

            {/* Page Heading */}
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    gap: 2,
                    mb: { xs: 2.5, sm: 3.5 },
                    minWidth: 0,
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="h4"
                        sx={{
                            fontSize: { xs: 25, sm: 29 },
                            fontWeight: 700,
                            color: '#172033',
                        }}
                    >
                        Assets
                    </Typography>

                    <Typography
                        sx={{
                            color: '#718096',
                            fontSize: { xs: 13, sm: 15 },
                            mt: 0.6,
                            lineHeight: 1.6,
                        }}
                    >
                        Manage and monitor your organization's assets.
                    </Typography>
                </Box>

                <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{
                        width: { xs: '100%', sm: 'auto' },
                        flexWrap: 'wrap',
                    }}
                >
                    <Button
                        variant="outlined"
                        startIcon={
                            isFetching ? (
                                <CircularProgress size={16} />
                            ) : (
                                <RefreshRoundedIcon />
                            )
                        }
                        onClick={() => void refetch()}
                        disabled={isFetching}
                        sx={{
                            flex: { xs: 1, sm: 'initial' },
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Refresh
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<AddRoundedIcon />}
                        onClick={handleAddAsset}
                        sx={{
                            flex: { xs: 1, sm: 'initial' },
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Add Asset
                    </Button>
                </Stack>
            </Stack>

            {/* Total Assets Card */}
            <Paper
                elevation={0}
                sx={{
                    width: { xs: '100%', sm: 272 },
                    minHeight: 128,
                    p: { xs: 2, sm: 2.5 },
                    mb: { xs: 2.5, sm: 3 },
                    border: '1px solid #E5E9F0',
                    borderRadius: 3,
                    boxSizing: 'border-box',
                }}
            >
                <Typography sx={{ color: '#718096', fontSize: 14, mb: 1.5 }}>
                    Total Assets
                </Typography>

                <Typography
                    sx={{
                        fontSize: 34,
                        fontWeight: 750,
                        lineHeight: 1,
                        color: '#172033',
                    }}
                >
                    {assets.length}
                </Typography>

                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {activeAssetCount} not retired
                </Typography>
            </Paper>

            {/* Filters */}
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 1.5, sm: 2 },
                    mb: { xs: 2.5, sm: 3 },
                    border: '1px solid #E5E9F0',
                    borderRadius: 3,
                    minWidth: 0,
                }}
            >
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: 'minmax(0, 1fr)',
                            md: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)',
                        },
                        gap: { xs: 1.5, sm: 2 },
                        minWidth: 0,
                    }}
                >
                    <TextField
                        placeholder="Search by name, asset tag or serial number..."
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(0);
                        }}
                        size="medium"
                        fullWidth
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

                    <FormControl fullWidth>
                        <Select
                            value={categoryFilter}
                            onChange={(event) => {
                                setCategoryFilter(event.target.value);
                                setPage(0);
                            }}
                            displayEmpty
                            aria-label="Filter by category"
                        >
                            <MenuItem value="All">All Categories</MenuItem>

                            {categories.map((category) => (
                                <MenuItem key={category.id} value={category.id}>
                                    {category.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <Select
                            value={statusFilter}
                            onChange={(event) => {
                                setStatusFilter(event.target.value);
                                setPage(0);
                            }}
                            displayEmpty
                            aria-label="Filter by status"
                        >
                            <MenuItem value="All">All Status</MenuItem>
                            <MenuItem value="Available">Available</MenuItem>
                            <MenuItem value="Assigned">Assigned</MenuItem>
                            <MenuItem value="UnderMaintenance">Under Maintenance</MenuItem>
                            <MenuItem value="Retired">Retired</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </Paper>

            {/* Errors */}
            {assetsError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {getErrorMessage(assetsErrorMessage)}
                    <Button color="inherit" size="small" onClick={() => void refetch()}>
                        Retry
                    </Button>
                </Alert>
            )}

            {categoriesError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Could not load categories: {getErrorMessage(categoriesErrorMessage)}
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

            {/* Asset Table */}
            <Paper
                elevation={0}
                sx={{
                    border: '1px solid #E5E9F0',
                    borderRadius: 3,
                    overflow: 'hidden',
                    minWidth: 0,
                    width: '100%',
                }}
            >
                <Box
                    sx={{
                        px: { xs: 2, sm: 2.5 },
                        py: { xs: 1.8, sm: 2.2 },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: { xs: 17, sm: 19 },
                            fontWeight: 700,
                            color: '#172033',
                        }}
                    >
                        Asset List
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 13,
                            color: '#718096',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {filteredAssets.length} records
                    </Typography>
                </Box>

                <TableContainer
                    sx={{
                        width: '100%',
                        maxWidth: '100%',
                        overflowX: 'auto',
                        WebkitOverflowScrolling: 'touch',
                    }}
                >
                    <Table sx={{ minWidth: 850 }}>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                                {[
                                    'Asset',
                                    'Asset Tag',
                                    'Category',
                                    'Purchase Date',
                                    'Price',
                                    'Status',
                                    'Actions',
                                ].map((heading) => (
                                    <TableCell
                                        key={heading}
                                        sx={{
                                            py: 2,
                                            px: { xs: 1.5, sm: 2 },
                                            fontWeight: 700,
                                            color: '#263449',
                                            whiteSpace: 'nowrap',
                                        }}
                                        align={heading === 'Actions' ? 'center' : 'left'}
                                    >
                                        {heading}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {assetsLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                        <CircularProgress size={28} />
                                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                                            Loading assets...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : !assetsError && paginatedAssets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                        <Typography color="text.secondary">
                                            No assets found.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedAssets.map((asset: Asset) => (
                                    <TableRow key={asset.id} hover>
                                        <TableCell sx={{ py: 2.2 }}>
                                            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                                                {asset.name}
                                            </Typography>

                                            <Typography sx={{ color: '#718096', fontSize: 12, mt: 0.5 }}>
                                                {asset.serialNumber || 'No serial number'}
                                            </Typography>
                                        </TableCell>

                                        <TableCell sx={{ color: '#718096', fontWeight: 600 }}>
                                            {asset.assetTag}
                                        </TableCell>

                                        <TableCell>{asset.categoryName}</TableCell>

                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                            {formatDate(asset.purchaseDate)}
                                        </TableCell>

                                        <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                                            {formatPrice(asset.purchaseCost)}
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                label={getStatusLabel(asset.status)}
                                                color={getStatusColor(asset.status)}
                                                size="small"
                                                sx={{ fontWeight: 700 }}
                                            />
                                        </TableCell>

                                        <TableCell align="center">
                                            <Stack
                                                direction="row"
                                                spacing={0.5}
                                                sx={{ justifyContent: 'center' }}
                                            >
                                                <Tooltip title="Edit asset">
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        aria-label={`Edit ${asset.name}`}
                                                        onClick={() => handleEditAsset(asset)}
                                                    >
                                                        <EditOutlinedIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>

                                                {normalizeStatus(asset.status) === 'available' && (
                                                    <Tooltip title="Retire asset">
                                                        <span>
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                aria-label={`Retire ${asset.name}`}
                                                                onClick={() => handleRetireAsset(asset)}
                                                                disabled={retireMutation.isPending}
                                                            >
                                                                <ArchiveOutlinedIcon fontSize="small" />
                                                            </IconButton>
                                                        </span>
                                                    </Tooltip>
                                                )}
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
                    count={filteredAssets.length}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(event) => {
                        setRowsPerPage(Number(event.target.value));
                        setPage(0);
                    }}
                    rowsPerPageOptions={[5, 10, 25]}
                    sx={{
                        overflow: 'hidden',
                        '& .MuiTablePagination-toolbar': {
                            px: { xs: 1, sm: 2 },
                            flexWrap: { xs: 'wrap', sm: 'nowrap' },
                            justifyContent: { xs: 'center', sm: 'flex-end' },
                            minHeight: { xs: 80, sm: 52 },
                            py: { xs: 1, sm: 0 },
                        },
                        '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                            fontSize: { xs: 12, sm: 13 },
                        },
                    }}
                />
            </Paper>

            {/* Add / Edit Asset Dialog */}
            <Dialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                fullWidth
                maxWidth="sm"
                sx={{
                    '& .MuiDialog-paper': {
                        m: { xs: 1, sm: 2 },
                        width: { xs: 'calc(100% - 16px)', sm: '100%' },
                        maxHeight: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
                    },
                }}
            >
                <Box component="form" onSubmit={handleSubmit}>
                    <DialogTitle
                        sx={{
                            fontWeight: 700,
                            px: { xs: 2, sm: 3 },
                            py: 2,
                        }}
                    >
                        {editingAsset ? 'Edit Asset' : 'Add New Asset'}
                    </DialogTitle>

                    <DialogContent
                        sx={{
                            px: { xs: 2, sm: 3 },
                            py: 2,
                        }}
                    >
                        <Stack spacing={2.5} sx={{ pt: 1 }}>
                            {dialogError && (
                                <Alert severity="error">
                                    {dialogError}
                                </Alert>
                            )}

                            {categoriesError && (
                                <Alert severity="error">
                                    Categories could not be loaded. Please refresh and try again.
                                </Alert>
                            )}

                            <TextField
                                select
                                label="Category"
                                required
                                fullWidth
                                value={form.categoryId}
                                onChange={(event) =>
                                    handleFormChange('categoryId', event.target.value)
                                }
                                disabled={categoriesLoading || categoriesError || isSaving}
                                helperText="Select the category for this asset"
                            >
                                {activeCategories.map((category) => (
                                    <MenuItem key={category.id} value={category.id}>
                                        {category.name}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Asset Name"
                                required
                                fullWidth
                                value={form.name}
                                onChange={(event) =>
                                    handleFormChange('name', event.target.value)
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 150 },
                                }}
                            />

                            <TextField
                                label="Asset Tag"
                                required
                                fullWidth
                                value={form.assetTag}
                                onChange={(event) =>
                                    handleFormChange('assetTag', event.target.value)
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 50 },
                                }}
                            />

                            <TextField
                                label="Serial Number"
                                fullWidth
                                value={form.serialNumber ?? ''}
                                onChange={(event) =>
                                    handleFormChange('serialNumber', event.target.value)
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 100 },
                                }}
                            />

                            <TextField
                                label="Manufacturer"
                                fullWidth
                                value={form.manufacturer ?? ''}
                                onChange={(event) =>
                                    handleFormChange('manufacturer', event.target.value)
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 100 },
                                }}
                            />

                            <TextField
                                label="Model"
                                fullWidth
                                value={form.model ?? ''}
                                onChange={(event) =>
                                    handleFormChange('model', event.target.value)
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 100 },
                                }}
                            />

                            <TextField
                                label="Purchase Date"
                                type="date"
                                fullWidth
                                value={form.purchaseDate ?? ''}
                                onChange={(event) =>
                                    handleFormChange('purchaseDate', event.target.value)
                                }
                                slotProps={{
                                    inputLabel: { shrink: true },
                                }}
                            />

                            <TextField
                                label="Purchase Cost (₹)"
                                type="number"
                                fullWidth
                                value={form.purchaseCost ?? ''}
                                onChange={(event) =>
                                    handleFormChange('purchaseCost', event.target.value)
                                }
                                slotProps={{
                                    htmlInput: {
                                        min: 0,
                                        step: '0.01',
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
                                    handleFormChange('description', event.target.value)
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 1000 },
                                }}
                            />
                        </Stack>
                    </DialogContent>

                    <DialogActions
                        sx={{
                            px: { xs: 2, sm: 3 },
                            pb: 2,
                            gap: 1,
                            flexWrap: 'wrap',
                        }}
                    >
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
                            disabled={
                                isSaving ||
                                categoriesLoading ||
                                categoriesError ||
                                activeCategories.length === 0 ||
                                !form.categoryId ||
                                !form.name.trim() ||
                                !form.assetTag.trim()
                            }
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
                                : editingAsset
                                    ? 'Update Asset'
                                    : 'Create Asset'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </Box>
    );
}
