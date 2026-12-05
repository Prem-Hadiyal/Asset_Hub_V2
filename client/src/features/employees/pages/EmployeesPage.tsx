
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
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getEmployees, createEmployee } from '../api/employeesApi';

import type {
  CreateEmployeeRequest,
  Employee,
} from '../types/employees';

const emptyForm: CreateEmployeeRequest = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  department: '',
  jobTitle: '',
  phoneNumber: '',
};

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
            title?: string;
          };
        };
      }
    ).response;

    return (
      response?.data?.message ??
      response?.data?.title ??
      'Something went wrong. Please try again.'
    );
  }

  return 'Unable to connect to the server. Please try again.';
}

export default function EmployeesPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CreateEmployeeRequest>(emptyForm);
  const [successMessage, setSuccessMessage] = useState('');

  const {
    data: employees = [],
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['employees'],
    queryFn: getEmployees,
  });

  const createMutation = useMutation({
    mutationFn: createEmployee,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['employees'],
      });

      setDialogOpen(false);
      setForm(emptyForm);
      setSuccessMessage('Employee created successfully.');
    },
  });

  const departments = useMemo(() => {
    return Array.from(
      new Set(
        employees
          .map((employee) => employee.department?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    ).sort();
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const fullName =
        `${employee.firstName} ${employee.lastName}`.toLowerCase();

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        fullName.includes(searchText) ||
        employee.email.toLowerCase().includes(searchText);

      const matchesDepartment =
        department === 'All' ||
        employee.department === department;

      const employeeStatus = employee.isActive ? 'Active' : 'Inactive';

      const matchesStatus =
        status === 'All' || employeeStatus === status;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesStatus
      );
    });
  }, [employees, search, department, status]);

  const paginatedEmployees = filteredEmployees.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const handleFormChange = (
    field: keyof CreateEmployeeRequest,
    value: string,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCreateEmployee = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    createMutation.mutate({
      ...form,
      email: form.email.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      department: form.department?.trim() || null,
      jobTitle: form.jobTitle?.trim() || null,
      phoneNumber: form.phoneNumber?.trim() || null,
    });
  };

  const handleCloseDialog = () => {
    if (createMutation.isPending) return;

    setDialogOpen(false);
    setForm(emptyForm);
    createMutation.reset();
  };

  const handleRefresh = () => {
    setSearch('');
    setDepartment('All');
    setStatus('All');
    setPage(0);
    void refetch();
  };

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
            Employees
          </Typography>

          <Typography
            sx={{
              color: '#718096',
              fontSize: { xs: 13, sm: 15 },
              mt: 0.6,
              lineHeight: 1.6,
            }}
          >
            Manage your organization's employees.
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
            startIcon={<RefreshRoundedIcon />}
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
            onClick={() => {
              createMutation.reset();
              setDialogOpen(true);
            }}
            sx={{
              flex: { xs: 1, sm: 'initial' },
              whiteSpace: 'nowrap',
            }}
          >
            Add Employee
          </Button>
        </Stack>
      </Stack>

      {/* Error Message */}
      {isError && (
        <Alert
          severity="error"
          sx={{ mb: 2.5, borderRadius: 2 }}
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
          {getErrorMessage(error)}
        </Alert>
      )}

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
            placeholder="Search name or email..."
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
                    <SearchRoundedIcon
                      sx={{ color: '#718096' }}
                    />
                  </InputAdornment>
                ),
              },
            }}
          />

          <FormControl fullWidth>
            <Select
              value={department}
              onChange={(event) => {
                setDepartment(event.target.value);
                setPage(0);
              }}
              displayEmpty
              aria-label="Filter by department"
            >
              <MenuItem value="All">
                All Departments
              </MenuItem>

              {departments.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(0);
              }}
              displayEmpty
              aria-label="Filter by status"
            >
              <MenuItem value="All">All Status</MenuItem>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Employee Table */}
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
        {isFetching && (
          <Box sx={{ height: 3 }}>
            <Box
              sx={{
                height: '100%',
                bgcolor: '#2563EB',
                width: '100%',
                opacity: 0.7,
              }}
            />
          </Box>
        )}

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
                  'Employee',
                  'Email',
                  'Department',
                  'Job Title',
                  'Phone',
                  'Status',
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
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {isPending &&
                Array.from({ length: 4 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={6} sx={{ py: 2.5 }}>
                      <Box
                        sx={{
                          height: 18,
                          bgcolor: '#F1F5F9',
                          borderRadius: 1,
                          width: `${70 - index * 8}%`,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}

              {!isPending &&
                paginatedEmployees.map((employee: Employee) => (
                  <TableRow key={employee.id} hover>
                    <TableCell sx={{ py: 2.5 }}>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: 14,
                        }}
                      >
                        {employee.firstName}{' '}
                        {employee.lastName}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ color: '#718096' }}>
                      {employee.email}
                    </TableCell>

                    <TableCell>
                      {employee.department || '—'}
                    </TableCell>

                    <TableCell>
                      {employee.jobTitle || '—'}
                    </TableCell>

                    <TableCell>
                      {employee.phoneNumber || '—'}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={
                          employee.isActive
                            ? 'Active'
                            : 'Inactive'
                        }
                        size="small"
                        color={
                          employee.isActive
                            ? 'success'
                            : 'default'
                        }
                        sx={{
                          fontWeight: 700,
                          minWidth: 70,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}

              {!isPending &&
                !isError &&
                paginatedEmployees.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      align="center"
                      sx={{ py: 6 }}
                    >
                      <Typography color="text.secondary">
                        No employees found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredEmployees.length}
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

      {/* Add Employee Dialog */}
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
        <Box
          component="form"
          onSubmit={handleCreateEmployee}
        >
          <DialogTitle
            sx={{
              fontSize: 21,
              fontWeight: 700,
              color: '#172033',
              px: { xs: 2, sm: 3 },
            }}
          >
            Add Employee
          </DialogTitle>

          <DialogContent
            dividers
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
            }}
          >
            <Typography
              sx={{
                color: '#718096',
                fontSize: 13,
                mb: 2.5,
              }}
            >
              Enter the employee's account and profile details.
            </Typography>

            {createMutation.isError && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
              >
                {getErrorMessage(createMutation.error)}
              </Alert>
            )}

            <Stack spacing={{ xs: 2, sm: 3 }}>
              <TextField
                label="Email Address"
                type="email"
                value={form.email}
                onChange={(event) =>
                  handleFormChange('email', event.target.value)
                }
                required
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: 256 },
                }}
              />

              <TextField
                label="Password"
                type="password"
                value={form.password}
                onChange={(event) =>
                  handleFormChange('password', event.target.value)
                }
                required
                fullWidth
                helperText="Minimum 8 characters"
                slotProps={{
                  htmlInput: {
                    minLength: 8,
                    maxLength: 100,
                  },
                }}
              />

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                  },
                  gap: 2,
                  minWidth: 0,
                }}
              >
                <TextField
                  label="First Name"
                  value={form.firstName}
                  onChange={(event) =>
                    handleFormChange(
                      'firstName',
                      event.target.value,
                    )
                  }
                  required
                  fullWidth
                  slotProps={{
                    htmlInput: { maxLength: 100 },
                  }}
                />

                <TextField
                  label="Last Name"
                  value={form.lastName}
                  onChange={(event) =>
                    handleFormChange(
                      'lastName',
                      event.target.value,
                    )
                  }
                  required
                  fullWidth
                  slotProps={{
                    htmlInput: { maxLength: 100 },
                  }}
                />
              </Box>

              <TextField
                label="Department"
                value={form.department ?? ''}
                onChange={(event) =>
                  handleFormChange(
                    'department',
                    event.target.value,
                  )
                }
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: 100 },
                }}
              />

              <TextField
                label="Job Title"
                value={form.jobTitle ?? ''}
                onChange={(event) =>
                  handleFormChange(
                    'jobTitle',
                    event.target.value,
                  )
                }
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: 100 },
                }}
              />

              <TextField
                label="Phone Number"
                value={form.phoneNumber ?? ''}
                onChange={(event) =>
                  handleFormChange(
                    'phoneNumber',
                    event.target.value,
                  )
                }
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: 20 },
                }}
              />
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{
              p: { xs: 2, sm: 2.5 },
              gap: 1,
              flexWrap: 'wrap',
            }}
          >
            <Button
              onClick={handleCloseDialog}
              color="inherit"
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={createMutation.isPending}
              startIcon={
                createMutation.isPending ? (
                  <CircularProgress
                    size={17}
                    color="inherit"
                  />
                ) : (
                  <AddRoundedIcon />
                )
              }
            >
              {createMutation.isPending
                ? 'Creating...'
                : 'Create Employee'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Success Message */}
      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={4000}
        onClose={() => setSuccessMessage('')}
        message={successMessage}
      />
    </Box>
  );
}
