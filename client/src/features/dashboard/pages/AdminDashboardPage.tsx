
import {
    Alert,
    Box,
    Button,
    LinearProgress,
    Paper,
    Skeleton,
    Typography,
} from '@mui/material';

import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import DoNotDisturbOnOutlinedIcon from '@mui/icons-material/DoNotDisturbOnOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';

import { useQuery } from '@tanstack/react-query';
import { getAdminDashboard } from '../api/dashboardApi';

export default function AdminDashboardPage() {
    const {
        data,
        isPending,
        isError,
        refetch,
        isFetching,
    } = useQuery({
        queryKey: ['admin-dashboard'],
        queryFn: getAdminDashboard,
    });

    const summaryCards = data
        ? [
            {
                title: 'Total Assets',
                value: data.totalAssets,
                description: 'Asset records',
                icon: <Inventory2OutlinedIcon />,
                color: '#2563EB',
                bg: '#EFF6FF',
            },
            {
                title: 'Available Assets',
                value: data.availableAssets,
                description: 'Asset records',
                icon: <CheckCircleOutlineRoundedIcon />,
                color: '#16A34A',
                bg: '#F0FDF4',
            },
            {
                title: 'Assigned Assets',
                value: data.assignedAssets,
                description: 'Asset records',
                icon: <AssignmentIndOutlinedIcon />,
                color: '#9333EA',
                bg: '#FAF5FF',
            },
            {
                title: 'Under Maintenance',
                value: data.underMaintenanceAssets,
                description: 'Asset records',
                icon: <BuildOutlinedIcon />,
                color: '#D97706',
                bg: '#FFFBEB',
            },
            {
                title: 'Retired Assets',
                value: data.retiredAssets,
                description: 'Asset records',
                icon: <DoNotDisturbOnOutlinedIcon />,
                color: '#DC2626',
                bg: '#FEF2F2',
            },
            {
                title: 'Total Employees',
                value: data.totalEmployees,
                description: 'Registered employees',
                icon: <GroupsOutlinedIcon />,
                color: '#0891B2',
                bg: '#ECFEFF',
            },
        ]
        : [];

    const statusData = data
        ? [
            {
                name: 'Available',
                count: data.availableAssets,
                color: '#16A34A',
            },
            {
                name: 'Assigned',
                count: data.assignedAssets,
                color: '#9333EA',
            },
            {
                name: 'Under Maintenance',
                count: data.underMaintenanceAssets,
                color: '#D97706',
            },
            {
                name: 'Retired',
                count: data.retiredAssets,
                color: '#DC2626',
            },
        ].map((item) => ({
            ...item,
            percentage:
                data.totalAssets > 0
                    ? Math.round((item.count / data.totalAssets) * 100)
                    : 0,
        }))
        : [];

    const activeEmployeePercentage =
        data && data.totalEmployees > 0
            ? Math.round(
                (data.activeEmployees / data.totalEmployees) * 100
            )
            : 0;

    return (
        <Box sx={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}>

            {/* Page Heading */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 2,
                    mb: { xs: 2.5, sm: 3.5 },
                    minWidth: 0,
                }}
            >
                <Box sx={{ minWidth: 0, flex: '1 1 280px' }}>
                    <Typography
                        variant="h4"
                        sx={{
                            fontSize: { xs: 25, sm: 29 },
                            fontWeight: 700,
                            color: '#172033',
                        }}
                    >
                        Dashboard
                    </Typography>

                    <Typography
                        sx={{
                            color: '#718096',
                            fontSize: { xs: 13, sm: 15 },
                            mt: 0.6,
                            lineHeight: 1.6,
                        }}
                    >
                        Overview of your organization's assets and assignments.
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        border: '1px solid #9BB8E9',
                        color: '#2563EB',
                        borderRadius: 5,
                        px: 1.8,
                        py: 0.8,
                        fontSize: 14,
                        fontWeight: 600,
                        flexShrink: 0,
                    }}
                >
                    <TrendingUpRoundedIcon fontSize="small" />
                    System Overview
                </Box>
            </Box>

            {/* Loading */}
            {isPending && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'repeat(2, minmax(0, 1fr))',
                            lg: 'repeat(3, minmax(0, 1fr))',
                        },
                        gap: { xs: 1.5, sm: 2.5 },
                    }}
                >
                    {Array.from({ length: 6 }).map((_, index) => (
                        <Paper
                            key={index}
                            elevation={0}
                            sx={{
                                p: { xs: 2, sm: 2.5 },
                                border: '1px solid #E8EBF0',
                                borderRadius: 3,
                                minWidth: 0,
                            }}
                        >
                            <Skeleton width="65%" height={25} />
                            <Skeleton width="40%" height={55} />
                            <Skeleton width="55%" height={20} />
                        </Paper>
                    ))}
                </Box>
            )}

            {/* Error */}
            {isError && (
                <Alert
                    severity="error"
                    sx={{ mb: 3, borderRadius: 2 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={() => refetch()}
                        >
                            Retry
                        </Button>
                    }
                >
                    Unable to load dashboard data. Please try again.
                </Alert>
            )}

            {/* Dashboard Data */}
            {data && (
                <>
                    {isFetching && (
                        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} />
                    )}

                    {/* Summary Cards */}
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, minmax(0, 1fr))',
                                md: 'repeat(3, minmax(0, 1fr))',
                                xl: 'repeat(6, minmax(0, 1fr))',
                            },
                            gap: { xs: 1.5, sm: 2.5 },
                            mb: { xs: 2.5, sm: 3 },
                            minWidth: 0,
                        }}
                    >
                        {summaryCards.map((card) => (
                            <Paper
                                key={card.title}
                                elevation={0}
                                sx={{
                                    minHeight: { xs: 145, sm: 198 },
                                    minWidth: 0,
                                    boxSizing: 'border-box',
                                    p: { xs: 2, sm: 2.5 },
                                    border: '1px solid #E8EBF0',
                                    borderRadius: 3,
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                            >
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 1,
                                        mb: { xs: 2, sm: 2.5 },
                                        minWidth: 0,
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            color: '#718096',
                                            fontSize: { xs: 13, sm: 14 },
                                            fontWeight: 600,
                                            minWidth: 0,
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {card.title}
                                    </Typography>

                                    <Box
                                        sx={{
                                            width: { xs: 40, sm: 48 },
                                            height: { xs: 40, sm: 48 },
                                            borderRadius: 2.5,
                                            bgcolor: card.bg,
                                            color: card.color,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            '& svg': {
                                                fontSize: { xs: 22, sm: 26 },
                                            },
                                        }}
                                    >
                                        {card.icon}
                                    </Box>
                                </Box>

                                <Typography
                                    sx={{
                                        fontSize: { xs: 32, sm: 38 },
                                        lineHeight: 1,
                                        fontWeight: 750,
                                        color: '#172033',
                                        mb: 1.2,
                                    }}
                                >
                                    {card.value}
                                </Typography>

                                <Typography
                                    sx={{
                                        fontSize: 13,
                                        color: '#718096',
                                    }}
                                >
                                    {card.description}
                                </Typography>
                            </Paper>
                        ))}
                    </Box>

                    {/* Dashboard Panels */}
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: 'minmax(0, 1fr)',
                                lg: 'minmax(0, 1fr) minmax(0, 1.45fr)',
                            },
                            gap: { xs: 1.5, sm: 2.5 },
                            minWidth: 0,
                        }}
                    >
                        {/* Employee Overview */}
                        <Paper
                            elevation={0}
                            sx={{
                                minHeight: { xs: 'auto', lg: 405 },
                                minWidth: 0,
                                boxSizing: 'border-box',
                                p: { xs: 2, sm: 3 },
                                border: '1px solid #E8EBF0',
                                borderRadius: 3,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 19,
                                    fontWeight: 700,
                                    color: '#172033',
                                }}
                            >
                                Employee Overview
                            </Typography>

                            <Typography
                                sx={{
                                    color: '#718096',
                                    fontSize: 13,
                                    mt: 0.5,
                                    mb: { xs: 2.5, sm: 3.5 },
                                }}
                            >
                                Current employee status
                            </Typography>

                            <Box sx={{ mb: 3, minWidth: 0 }}>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 1,
                                        mb: 1,
                                    }}
                                >
                                    <Typography
                                        sx={{ fontSize: 14, fontWeight: 600 }}
                                    >
                                        Active Employees
                                    </Typography>

                                    <Typography
                                        sx={{
                                            fontSize: 14,
                                            color: '#718096',
                                            fontWeight: 600,
                                        }}
                                    >
                                        {data.activeEmployees} / {data.totalEmployees}
                                    </Typography>
                                </Box>

                                <LinearProgress
                                    variant="determinate"
                                    value={activeEmployeePercentage}
                                    sx={{
                                        height: 10,
                                        borderRadius: 10,
                                        bgcolor: '#E8EDF4',
                                        '& .MuiLinearProgress-bar': {
                                            borderRadius: 10,
                                            bgcolor: '#16A34A',
                                        },
                                    }}
                                />

                                <Typography
                                    sx={{
                                        fontSize: 12,
                                        color: '#718096',
                                        mt: 1,
                                    }}
                                >
                                    {activeEmployeePercentage}% active
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2,
                                    mt: { xs: 3, sm: 5 },
                                    p: { xs: 1.5, sm: 2 },
                                    bgcolor: '#FFFBEB',
                                    borderRadius: 2,
                                    minWidth: 0,
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: '#FEF3C7',
                                        color: '#D97706',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}
                                >
                                    <PendingActionsOutlinedIcon />
                                </Box>

                                <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                        sx={{
                                            color: '#718096',
                                            fontSize: 13,
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        Pending Maintenance
                                    </Typography>

                                    <Typography
                                        sx={{
                                            color: '#172033',
                                            fontSize: 25,
                                            fontWeight: 700,
                                        }}
                                    >
                                        {data.pendingMaintenance}
                                    </Typography>
                                </Box>
                            </Box>
                        </Paper>

                        {/* Asset Status Overview */}
                        <Paper
                            elevation={0}
                            sx={{
                                minHeight: { xs: 'auto', lg: 405 },
                                minWidth: 0,
                                boxSizing: 'border-box',
                                p: { xs: 2, sm: 3 },
                                border: '1px solid #E8EBF0',
                                borderRadius: 3,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 19,
                                    fontWeight: 700,
                                    color: '#172033',
                                }}
                            >
                                Asset Status Overview
                            </Typography>

                            <Typography
                                sx={{
                                    color: '#718096',
                                    fontSize: 13,
                                    mt: 0.5,
                                    mb: { xs: 2.5, sm: 3.5 },
                                }}
                            >
                                Current status of all registered assets
                            </Typography>

                            {statusData.map((item) => (
                                <Box
                                    key={item.name}
                                    sx={{ mb: { xs: 2, sm: 2.5 }, minWidth: 0 }}
                                >
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            flexWrap: 'wrap',
                                            gap: 1,
                                            mb: 1,
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                fontSize: 14,
                                                fontWeight: 600,
                                            }}
                                        >
                                            {item.name}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                fontSize: 13,
                                                color: '#718096',
                                            }}
                                        >
                                            {item.count} ({item.percentage}%)
                                        </Typography>
                                    </Box>

                                    <LinearProgress
                                        variant="determinate"
                                        value={item.percentage}
                                        sx={{
                                            height: 10,
                                            borderRadius: 10,
                                            bgcolor: '#E8EDF4',
                                            '& .MuiLinearProgress-bar': {
                                                borderRadius: 10,
                                                bgcolor: item.color,
                                            },
                                        }}
                                    />
                                </Box>
                            ))}
                        </Paper>
                    </Box>
                </>
            )}
        </Box>
    );
}
