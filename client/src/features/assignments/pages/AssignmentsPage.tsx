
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
import AssignmentReturnRoundedIcon from '@mui/icons-material/AssignmentReturnRounded';

import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import {
    createAssignment,
    getAssignments,
    returnAssignment,
} from '../api/assignmentsApi';

import { getAssets } from '../../assets/api/assetsApi';
import { getEmployees } from '../../employees/api/employeesApi';

import type { Assignment, CreateAssignmentRequest } from '../types/assignments';
import type { Asset } from '../../assets/types/assets';
import type { Employee } from '../../employees/types/employees';

const emptyForm: CreateAssignmentRequest = {
    assetId: '',
    employeeId: '',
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

export default function AssignmentsPage() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [form, setForm] = useState<CreateAssignmentRequest>(emptyForm);
    const [dialogError, setDialogError] = useState('');
    const [pageError, setPageError] = useState('');

    // Fetch all assignments
    const {
        data: assignments = [],
        isPending: assignmentsLoading,
        isError: assignmentsError,
        error: assignmentsErrorMessage,
        refetch,
        isFetching,
    } = useQuery({
        queryKey: ['assignments'],
        queryFn: getAssignments,
    });

    // Fetch assets for the assignment dropdown
    const {
        data: assets = [],
        isPending: assetsLoading,
        isError: assetsError,
    } = useQuery({
        queryKey: ['assets'],
        queryFn: getAssets,
    });

    // Fetch employees for the assignment dropdown
    const {
        data: employees = [],
        isPending: employeesLoading,
        isError: employeesError,
    } = useQuery({
        queryKey: ['employees'],
        queryFn: getEmployees,
    });

    // Only available assets can be assigned
    const availableAssets = useMemo(
        () => assets.filter((asset: Asset) => asset.status === 'Available'),
        [assets]
    );

    // Only active employees can receive assets
    const activeEmployees = useMemo(
        () => employees.filter((employee: Employee) => employee.isActive),
        [employees]
    );

    const isDropdownLoading = assetsLoading || employeesLoading;
    const isDropdownError = assetsError || employeesError;

    // Create assignment
    const createMutation = useMutation({
        mutationFn: createAssignment,
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['assignments'] }),
                queryClient.invalidateQueries({ queryKey: ['assets'] }),
            ]);

            handleCloseDialog();
        },
        onError: (error) => {
            setDialogError(getErrorMessage(error));
        },
    });

    // Return assignment
    const returnMutation = useMutation({
        mutationFn: returnAssignment,
        onSuccess: async () => {
            setPageError('');

            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['assignments'] }),
                queryClient.invalidateQueries({ queryKey: ['assets'] }),
            ]);
        },
        onError: (error) => {
            setPageError(getErrorMessage(error));
        },
    });

    // Summary counts
    const totalAssignments = assignments.length;

    const currentlyAssigned = assignments.filter(
        (item: Assignment) => !item.isReturned
    ).length;

    const returnedAssets = assignments.filter(
        (item: Assignment) => item.isReturned
    ).length;

    // Search and status filtering
    const filteredAssignments = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        return assignments.filter((item: Assignment) => {
            const matchesSearch =
                item.assetName.toLowerCase().includes(searchText) ||
                item.assetTag.toLowerCase().includes(searchText) ||
                item.employeeName.toLowerCase().includes(searchText) ||
                item.employeeEmail.toLowerCase().includes(searchText);

            const matchesStatus =
                status === 'All' ||
                (status === 'Assigned' && !item.isReturned) ||
                (status === 'Returned' && item.isReturned);

            return matchesSearch && matchesStatus;
        });
    }, [assignments, search, status]);

    const paginatedAssignments = filteredAssignments.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    function handleCloseDialog() {
        setDialogOpen(false);
        setForm(emptyForm);
        setDialogError('');
    }

    const handleOpenDialog = () => {
        setForm(emptyForm);
        setDialogError('');
        setDialogOpen(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setDialogError('');

        const request: CreateAssignmentRequest = {
            assetId: form.assetId,
            employeeId: form.employeeId,
            notes: form.notes?.trim() || null,
        };

        createMutation.mutate(request);
    };

    const handleReturn = (assignment: Assignment) => {
        const confirmed = window.confirm(
            `Are you sure you want to return "${assignment.assetName}" from ${assignment.employeeName}?`
        );

        if (!confirmed) return;

        setPageError('');
        returnMutation.mutate(assignment.id);
    };

    const handleRefresh = async () => {
        setSearch('');
        setStatus('All');
        setPage(0);

        await Promise.all([
            refetch(),
            queryClient.invalidateQueries({ queryKey: ['assets'] }),
            queryClient.invalidateQueries({ queryKey: ['employees'] }),
        ]);
    };

    const isSaving = createMutation.isPending;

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
                        Asset Assignments
                    </Typography>

                    <Typography
                        sx={{
                            color: '#718096',
                            fontSize: { xs: 13, sm: 15 },
                            mt: 0.6,
                            lineHeight: 1.6,
                        }}
                    >
                        Assign assets to employees and manage returns.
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
                        onClick={handleOpenDialog}
                        sx={{
                            flex: { xs: 1, sm: 'initial' },
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Assign Asset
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
                    { title: 'Total Assignments', value: totalAssignments },
                    { title: 'Currently Assigned', value: currentlyAssigned },
                    { title: 'Returned Assets', value: returnedAssets },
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

            {/* Search and Filter */}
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
                            md: 'minmax(0, 2.5fr) minmax(0, 1fr)',
                        },
                        gap: { xs: 1.5, sm: 2 },
                        minWidth: 0,
                    }}
                >
                    <TextField
                        placeholder="Search asset or employee..."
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
                            aria-label="Filter by assignment status"
                        >
                            <MenuItem value="All">All Status</MenuItem>
                            <MenuItem value="Assigned">Assigned</MenuItem>
                            <MenuItem value="Returned">Returned</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </Paper>

            {/* Error Messages */}
            {assignmentsError && (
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
                    {getErrorMessage(assignmentsErrorMessage)}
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

            {/* Assignment Table */}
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
                        justifyContent: 'space-between',
                        alignItems: 'center',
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
                        Assignment History
                    </Typography>

                    <Typography sx={{ fontSize: 13, color: '#718096' }}>
                        {filteredAssignments.length} records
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
                                    'Employee',
                                    'Assigned Date',
                                    'Returned Date',
                                    'Status',
                                    'Action',
                                ].map((heading) => (
                                    <TableCell
                                        key={heading}
                                        align={heading === 'Action' ? 'center' : 'left'}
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
                            {assignmentsLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                        <CircularProgress size={28} />
                                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                                            Loading assignments...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : !assignmentsError && paginatedAssignments.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                        <Typography color="text.secondary">
                                            No assignments found.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedAssignments.map((item: Assignment) => (
                                    <TableRow key={item.id} hover>
                                        <TableCell sx={{ py: 2.2 }}>
                                            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                                                {item.assetName}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    color: '#718096',
                                                    fontSize: 12,
                                                    mt: 0.5,
                                                }}
                                            >
                                                {item.assetTag}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                                                {item.employeeName}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    color: '#718096',
                                                    fontSize: 12,
                                                    mt: 0.5,
                                                }}
                                            >
                                                {item.employeeEmail}
                                            </Typography>
                                        </TableCell>

                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                            {formatDate(item.assignedAtUtc)}
                                        </TableCell>

                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                            {formatDate(item.returnedAtUtc)}
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                label={item.isReturned ? 'Returned' : 'Assigned'}
                                                color={item.isReturned ? 'success' : 'warning'}
                                                variant="outlined"
                                                size="small"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </TableCell>

                                        <TableCell align="center">
                                            {!item.isReturned ? (
                                                <Tooltip title="Return asset">
                                                    <span>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="success"
                                                            startIcon={<AssignmentReturnRoundedIcon />}
                                                            onClick={() => handleReturn(item)}
                                                            disabled={returnMutation.isPending}
                                                            sx={{ whiteSpace: 'nowrap' }}
                                                        >
                                                            Return
                                                        </Button>
                                                    </span>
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
                    count={filteredAssignments.length}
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

            {/* Assign Asset Dialog */}
            <Dialog
                open={dialogOpen}
                onClose={handleCloseDialog}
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
                <Box component="form" onSubmit={handleSubmit}>
                    <DialogTitle
                        sx={{
                            fontWeight: 700,
                            px: { xs: 2, sm: 3 },
                            fontSize: { xs: 19, sm: 21 },
                        }}
                    >
                        Assign Asset to Employee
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

                            {isDropdownError && (
                                <Alert severity="error">
                                    Could not load assets or employees. Please refresh and try again.
                                </Alert>
                            )}

                            <TextField
                                select
                                label="Select Asset"
                                required
                                fullWidth
                                value={form.assetId}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        assetId: event.target.value,
                                    }))
                                }
                                disabled={isDropdownLoading || isDropdownError || isSaving}
                                helperText={
                                    isDropdownLoading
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
                                select
                                label="Select Employee"
                                required
                                fullWidth
                                value={form.employeeId}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        employeeId: event.target.value,
                                    }))
                                }
                                disabled={isDropdownLoading || isDropdownError || isSaving}
                                helperText={
                                    isDropdownLoading
                                        ? 'Loading employees...'
                                        : `${activeEmployees.length} active employees`
                                }
                            >
                                {activeEmployees.map((employee: Employee) => (
                                    <MenuItem key={employee.id} value={employee.id}>
                                        {employee.firstName} {employee.lastName} ({employee.email})
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Notes"
                                fullWidth
                                multiline
                                minRows={3}
                                value={form.notes ?? ''}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        notes: event.target.value,
                                    }))
                                }
                                slotProps={{
                                    htmlInput: { maxLength: 1000 },
                                }}
                                helperText="Optional, maximum 1000 characters"
                            />

                            {availableAssets.length === 0 && !assetsLoading && !assetsError && (
                                <Alert severity="info">
                                    No available assets to assign. Add an asset or return an assigned asset first.
                                </Alert>
                            )}

                            {activeEmployees.length === 0 && !employeesLoading && !employeesError && (
                                <Alert severity="info">
                                    No active employees are available for assignment.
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
                                isDropdownLoading ||
                                isDropdownError ||
                                !form.assetId ||
                                !form.employeeId
                            }
                            startIcon={
                                isSaving ? (
                                    <CircularProgress size={16} color="inherit" />
                                ) : (
                                    <AddRoundedIcon />
                                )
                            }
                        >
                            {isSaving ? 'Assigning...' : 'Assign Asset'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </Box>
    );
}
