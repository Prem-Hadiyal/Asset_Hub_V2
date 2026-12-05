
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
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';

import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import {
    createMaintenance,
    getMaintenanceRecords,
    completeMaintenance,
} from '../api/maintenanceApi';

import { getAssets } from '../../assets/api/assetsApi';

import type { Asset } from '../../assets/types/assets';

import type {
    MaintenanceRecord,
    CreateMaintenanceRequest,
    CompleteMaintenanceRequest,
} from '../types/maintenance';

const emptyCreateForm: CreateMaintenanceRequest = {
    assetId: '',
    problemDescription: '',
    serviceProvider: '',
    notes: '',
};

const emptyCompleteForm: CompleteMaintenanceRequest = {
    workPerformed: '',
    cost: null,
    notes: '',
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

const formatDate = (date: string | null) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const formatPrice = (price: number | null) => {
    if (price === null) return '—';

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(price);
};

export default function MaintenancePage() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [completeDialogOpen, setCompleteDialogOpen] = useState(false);

    const [createForm, setCreateForm] =
        useState<CreateMaintenanceRequest>(emptyCreateForm);

    const [completeForm, setCompleteForm] =
        useState<CompleteMaintenanceRequest>(emptyCompleteForm);

    const [selectedRecord, setSelectedRecord] =
        useState<MaintenanceRecord | null>(null);

    const [dialogError, setDialogError] = useState('');
    const [pageError, setPageError] = useState('');

    // Fetch maintenance records
    const {
        data: records = [],
        isPending: recordsLoading,
        isError: recordsError,
        error: recordsErrorMessage,
        refetch,
        isFetching,
    } = useQuery({
        queryKey: ['maintenance'],
        queryFn: getMaintenanceRecords,
    });

    // Fetch assets for maintenance dropdown
    const {
        data: assets = [],
        isPending: assetsLoading,
        isError: assetsError,
    } = useQuery({
        queryKey: ['assets'],
        queryFn: getAssets,
    });

    // Only available assets can be sent for maintenance
    const availableAssets = useMemo(
        () => assets.filter((asset: Asset) => asset.status === 'Available'),
        [assets],
    );

    // Summary counts
    const totalRecords = records.length;

    const inProgress = records.filter(
        (record: MaintenanceRecord) => !record.isCompleted,
    ).length;

    const completed = records.filter(
        (record: MaintenanceRecord) => record.isCompleted,
    ).length;

    // Search and status filtering
    const filteredRecords = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        return records.filter((record: MaintenanceRecord) => {
            const matchesSearch =
                record.assetName.toLowerCase().includes(searchText) ||
                record.assetTag.toLowerCase().includes(searchText) ||
                record.problemDescription.toLowerCase().includes(searchText);

            const matchesStatus =
                status === 'All' ||
                (status === 'In Progress' && !record.isCompleted) ||
                (status === 'Completed' && record.isCompleted);

            return matchesSearch && matchesStatus;
        });
    }, [records, search, status]);

    const paginatedRecords = filteredRecords.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage,
    );

    // Create maintenance mutation
    const createMutation = useMutation({
        mutationFn: createMaintenance,
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['maintenance'] }),
                queryClient.invalidateQueries({ queryKey: ['assets'] }),
                queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
            ]);

            handleCloseCreateDialog();
        },
        onError: (error) => {
            setDialogError(getErrorMessage(error));
        },
    });

    // Complete maintenance mutation
    const completeMutation = useMutation({
        mutationFn: ({
            id,
            request,
        }: {
            id: string;
            request: CompleteMaintenanceRequest;
        }) => completeMaintenance(id, request),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['maintenance'] }),
                queryClient.invalidateQueries({ queryKey: ['assets'] }),
                queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
            ]);

            handleCloseCompleteDialog();
        },

        onError: (error) => {
            setDialogError(getErrorMessage(error));
        },
    });

    const handleOpenCreateDialog = () => {
        setCreateForm(emptyCreateForm);
        setDialogError('');
        setCreateDialogOpen(true);
    };

    function handleCloseCreateDialog() {
        setCreateDialogOpen(false);
        setCreateForm(emptyCreateForm);
        setDialogError('');
    }

    const handleOpenCompleteDialog = (record: MaintenanceRecord) => {
        setSelectedRecord(record);
        setCompleteForm(emptyCompleteForm);
        setDialogError('');
        setCompleteDialogOpen(true);
    };

    function handleCloseCompleteDialog() {
        setCompleteDialogOpen(false);
        setSelectedRecord(null);
        setCompleteForm(emptyCompleteForm);
        setDialogError('');
    }

    const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setDialogError('');

        const request: CreateMaintenanceRequest = {
            assetId: createForm.assetId,
            problemDescription: createForm.problemDescription.trim(),
            serviceProvider: createForm.serviceProvider?.trim() || null,
            notes: createForm.notes?.trim() || null,
        };

        createMutation.mutate(request);
    };

    const handleCompleteSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setDialogError('');

        if (!selectedRecord) return;

        const request: CompleteMaintenanceRequest = {
            workPerformed: completeForm.workPerformed.trim(),
            cost: completeForm.cost,
            notes: completeForm.notes?.trim() || null,
        };

        completeMutation.mutate({
            id: selectedRecord.id,
            request,
        });
    };

    const handleRefresh = async () => {
        setSearch('');
        setStatus('All');
        setPage(0);
        setPageError('');

        await Promise.all([
            refetch(),
            queryClient.invalidateQueries({ queryKey: ['assets'] }),
        ]);
    };

    const isCreating = createMutation.isPending;
    const isCompleting = completeMutation.isPending;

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
                        Maintenance
                    </Typography>

                    <Typography
                        sx={{
                            color: '#718096',
                            fontSize: { xs: 13, sm: 15 },
                            mt: 0.6,
                            lineHeight: 1.6,
                        }}
                    >
                        Track and manage asset maintenance records.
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
                        onClick={handleRefresh}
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
                        onClick={handleOpenCreateDialog}
                        sx={{
                            flex: { xs: 1, sm: 'initial' },
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Add Maintenance
                    </Button>
                </Stack>
            </Stack>

            {/* Summary Cards */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        sm: 'repeat(2, minmax(0, 1fr))',
                        md: 'repeat(3, minmax(0, 1fr))',
                    },
                    gap: { xs: 1.5, sm: 2.5 },
                    mb: { xs: 2.5, sm: 3 },
                    minWidth: 0,
                }}
            >
                {[
                    { title: 'Total Records', value: totalRecords },
                    { title: 'In Progress', value: inProgress },
                    { title: 'Completed', value: completed },
                ].map((card) => (
                    <Paper
                        key={card.title}
                        elevation={0}
                        sx={{
                            minHeight: { xs: 112, sm: 122 },
                            p: { xs: 2, sm: 2.5 },
                            border: '1px solid #E5E9F0',
                            borderRadius: 3,
                            minWidth: 0,
                        }}
                    >
                        <Typography
                            sx={{
                                color: '#718096',
                                fontSize: 14,
                                mb: 1.5,
                            }}
                        >
                            {card.title}
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: { xs: 30, sm: 34 },
                                fontWeight: 750,
                                lineHeight: 1,
                                color: '#172033',
                            }}
                        >
                            {card.value}
                        </Typography>
                    </Paper>
                ))}
            </Box>

            {/* Search and Status Filter */}
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 1.5, sm: 2 },
                    mb: { xs: 2, sm: 2.5 },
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
                            md: 'minmax(0, 2fr) minmax(0, 1fr)',
                        },
                        gap: { xs: 1.5, sm: 2 },
                        minWidth: 0,
                    }}
                >
                    <TextField
                        placeholder="Search asset or issue..."
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(0);
                        }}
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
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                setPage(0);
                            }}
                            displayEmpty
                            aria-label="Filter by maintenance status"
                        >
                            <MenuItem value="All">All Status</MenuItem>
                            <MenuItem value="In Progress">In Progress</MenuItem>
                            <MenuItem value="Completed">Completed</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </Paper>

            {/* Error Messages */}
            {recordsError && (
                <Alert
                    severity="error"
                    sx={{ mb: 2, borderRadius: 2 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={() => void refetch()}
                        >
                            Retry
                        </Button>
                    }
                >
                    {getErrorMessage(recordsErrorMessage)}
                </Alert>
            )}

            {pageError && (
                <Alert
                    severity="error"
                    onClose={() => setPageError('')}
                    sx={{ mb: 2, borderRadius: 2 }}
                >
                    {pageError}
                </Alert>
            )}

            {/* Maintenance Table */}
            <Paper
                elevation={0}
                sx={{
                    border: '1px solid #E5E9F0',
                    borderRadius: 3,
                    overflow: 'hidden',
                    width: '100%',
                    minWidth: 0,
                }}
            >
                <Box
                    sx={{
                        px: { xs: 2, sm: 2.5 },
                        py: { xs: 1.8, sm: 2.2 },
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: { xs: 17, sm: 19 },
                            fontWeight: 700,
                            color: '#172033',
                        }}
                    >
                        Maintenance Records
                    </Typography>

                    <Typography sx={{ fontSize: 13, color: '#718096' }}>
                        {filteredRecords.length} records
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
                    <Table sx={{ minWidth: 950 }}>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                                {[
                                    'Asset',
                                    'Problem',
                                    'Reported Date',
                                    'Cost',
                                    'Status',
                                    'Actions',
                                ].map((heading) => (
                                    <TableCell
                                        key={heading}
                                        align={heading === 'Actions' ? 'center' : 'left'}
                                        sx={{
                                            py: 2,
                                            px: { xs: 1.5, sm: 2 },
                                            fontWeight: 700,
                                            color: '#263449',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {heading}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {recordsLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                        <CircularProgress size={28} />
                                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                                            Loading maintenance records...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : !recordsError && paginatedRecords.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                        <Typography color="text.secondary">
                                            No maintenance records found.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedRecords.map((record: MaintenanceRecord) => (
                                    <TableRow key={record.id} hover>
                                        <TableCell sx={{ py: 2.2 }}>
                                            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                                                {record.assetName}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    color: '#718096',
                                                    fontSize: 12,
                                                    mt: 0.5,
                                                }}
                                            >
                                                {record.assetTag}
                                            </Typography>
                                        </TableCell>

                                        <TableCell sx={{ maxWidth: 230 }}>
                                            <Typography
                                                sx={{
                                                    fontSize: 14,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {record.problemDescription}
                                            </Typography>
                                        </TableCell>

                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                            {formatDate(record.reportedAtUtc)}
                                        </TableCell>

                                        <TableCell
                                            sx={{
                                                fontWeight: 600,
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {formatPrice(record.cost)}
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                label={record.isCompleted ? 'Completed' : 'In Progress'}
                                                color={record.isCompleted ? 'success' : 'warning'}
                                                size="small"
                                                variant="outlined"
                                                sx={{ fontWeight: 700 }}
                                            />
                                        </TableCell>

                                        <TableCell align="center">
                                            {!record.isCompleted ? (
                                                <Tooltip title="Complete maintenance">
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color="success"
                                                        startIcon={<CheckCircleOutlineRoundedIcon />}
                                                        onClick={() => handleOpenCompleteDialog(record)}
                                                        sx={{ whiteSpace: 'nowrap' }}
                                                    >
                                                        Complete
                                                    </Button>
                                                </Tooltip>
                                            ) : (
                                                <Typography
                                                    sx={{
                                                        color: '#16A34A',
                                                        fontSize: 13,
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    Completed
                                                </Typography>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={filteredRecords.length}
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

            {/* Add Maintenance Dialog */}
            <Dialog
                open={createDialogOpen}
                onClose={handleCloseCreateDialog}
                fullWidth
                maxWidth="sm"
                sx={{
                    '& .MuiDialog-paper': {
                        m: { xs: 1, sm: 2 },
                        width: { xs: 'calc(100% - 16px)', sm: '100%' },
                        maxHeight: {
                            xs: 'calc(100% - 16px)',
                            sm: 'calc(100% - 64px)',
                        },
                    },
                }}
            >
                <Box component="form" onSubmit={handleCreateSubmit}>
                    <DialogTitle
                        sx={{
                            fontWeight: 700,
                            fontSize: { xs: 19, sm: 21 },
                            px: { xs: 2, sm: 3 },
                        }}
                    >
                        Add Maintenance
                    </DialogTitle>

                    <DialogContent
                        sx={{
                            px: { xs: 2, sm: 3 },
                            py: 2,
                        }}
                    >
                        <Stack spacing={{ xs: 2, sm: 3 }} sx={{ pt: 1 }}>
                            {dialogError && (
                                <Alert severity="error">
                                    {dialogError}
                                </Alert>
                            )}

                            {assetsError && (
                                <Alert severity="error">
                                    Could not load assets. Please refresh and try again.
                                </Alert>
                            )}

                            <TextField
                                select
                                label="Select Asset"
                                required
                                fullWidth
                                value={createForm.assetId}
                                onChange={(event) =>
                                    setCreateForm((previous) => ({
                                        ...previous,
                                        assetId: event.target.value,
                                    }))
                                }
                                disabled={assetsLoading || assetsError || isCreating}
                                helperText={
                                    assetsLoading
                                        ? 'Loading assets...'
                                        : `${availableAssets.length} available assets`
                                }
                            >
                                {availableAssets.map((asset: Asset) => (
                                    <MenuItem key={asset.id} value={asset.id}>
                                        {asset.name} ({asset.assetTag})
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Problem Description"
                                required
                                fullWidth
                                multiline
                                minRows={3}
                                value={createForm.problemDescription}
                                onChange={(event) =>
                                    setCreateForm((previous) => ({
                                        ...previous,
                                        problemDescription: event.target.value,
                                    }))
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 1000 },
                                }}
                            />

                            <TextField
                                label="Service Provider"
                                fullWidth
                                value={createForm.serviceProvider ?? ''}
                                onChange={(event) =>
                                    setCreateForm((previous) => ({
                                        ...previous,
                                        serviceProvider: event.target.value,
                                    }))
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 200 },
                                }}
                                helperText="Optional"
                            />

                            <TextField
                                label="Notes"
                                fullWidth
                                multiline
                                minRows={2}
                                value={createForm.notes ?? ''}
                                onChange={(event) =>
                                    setCreateForm((previous) => ({
                                        ...previous,
                                        notes: event.target.value,
                                    }))
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 1000 },
                                }}
                                helperText="Optional"
                            />

                            {availableAssets.length === 0 &&
                                !assetsLoading &&
                                !assetsError && (
                                    <Alert severity="info">
                                        No available assets to send for maintenance.
                                    </Alert>
                                )}
                        </Stack>
                    </DialogContent>

                    <DialogActions
                        sx={{
                            px: { xs: 2, sm: 3 },
                            pb: { xs: 2, sm: 2.5 },
                            gap: 1,
                            flexWrap: 'wrap',
                        }}
                    >
                        <Button
                            onClick={handleCloseCreateDialog}
                            color="inherit"
                            disabled={isCreating}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            disabled={
                                isCreating ||
                                assetsLoading ||
                                assetsError ||
                                !createForm.assetId ||
                                !createForm.problemDescription.trim()
                            }
                            startIcon={
                                isCreating ? (
                                    <CircularProgress size={16} color="inherit" />
                                ) : (
                                    <BuildRoundedIcon />
                                )
                            }
                        >
                            {isCreating ? 'Saving...' : 'Add Maintenance'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Complete Maintenance Dialog */}
            <Dialog
                open={completeDialogOpen}
                onClose={handleCloseCompleteDialog}
                fullWidth
                maxWidth="sm"
                sx={{
                    '& .MuiDialog-paper': {
                        m: { xs: 1, sm: 2 },
                        width: { xs: 'calc(100% - 16px)', sm: '100%' },
                        maxHeight: {
                            xs: 'calc(100% - 16px)',
                            sm: 'calc(100% - 64px)',
                        },
                    },
                }}
            >
                <Box component="form" onSubmit={handleCompleteSubmit}>
                    <DialogTitle
                        sx={{
                            fontWeight: 700,
                            fontSize: { xs: 19, sm: 21 },
                            px: { xs: 2, sm: 3 },
                        }}
                    >
                        Complete Maintenance
                    </DialogTitle>

                    <DialogContent
                        sx={{
                            px: { xs: 2, sm: 3 },
                            py: 2,
                        }}
                    >
                        <Stack spacing={{ xs: 2, sm: 3 }} sx={{ pt: 1 }}>
                            {dialogError && (
                                <Alert severity="error">
                                    {dialogError}
                                </Alert>
                            )}

                            {selectedRecord && (
                                <Alert severity="info">
                                    Completing maintenance for{' '}
                                    <strong>{selectedRecord.assetName}</strong>
                                </Alert>
                            )}

                            <TextField
                                label="Work Performed"
                                required
                                fullWidth
                                multiline
                                minRows={3}
                                value={completeForm.workPerformed}
                                onChange={(event) =>
                                    setCompleteForm((previous) => ({
                                        ...previous,
                                        workPerformed: event.target.value,
                                    }))
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 2000 },
                                }}
                            />

                            <TextField
                                label="Cost (₹)"
                                type="number"
                                fullWidth
                                value={completeForm.cost ?? ''}
                                onChange={(event) => {
                                    const value = event.target.value;

                                    setCompleteForm((previous) => ({
                                        ...previous,
                                        cost: value === '' ? null : Number(value),
                                    }));
                                }}
                                slotProps={{
                                    htmlInput: {
                                        min: 0,
                                        max: '9999999999999999.99',
                                        step: '0.01',
                                    },
                                }}
                                helperText="Optional"
                            />

                            <TextField
                                label="Notes"
                                fullWidth
                                multiline
                                minRows={2}
                                value={completeForm.notes ?? ''}
                                onChange={(event) =>
                                    setCompleteForm((previous) => ({
                                        ...previous,
                                        notes: event.target.value,
                                    }))
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 1000 },
                                }}
                                helperText="Optional"
                            />
                        </Stack>
                    </DialogContent>

                    <DialogActions
                        sx={{
                            px: { xs: 2, sm: 3 },
                            pb: { xs: 2, sm: 2.5 },
                            gap: 1,
                            flexWrap: 'wrap',
                        }}
                    >
                        <Button
                            onClick={handleCloseCompleteDialog}
                            color="inherit"
                            disabled={isCompleting}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            color="success"
                            disabled={
                                isCompleting ||
                                !completeForm.workPerformed.trim() ||
                                (completeForm.cost !== null &&
                                    (!Number.isFinite(completeForm.cost) ||
                                        completeForm.cost < 0 ||
                                        completeForm.cost > 1e16))
                            }
                            startIcon={
                                isCompleting ? (
                                    <CircularProgress size={16} color="inherit" />
                                ) : (
                                    <CheckCircleOutlineRoundedIcon />
                                )
                            }
                        >
                            {isCompleting ? 'Completing...' : 'Complete Maintenance'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </Box>
    );
}
