
import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    LinearProgress,
    Paper,
    Skeleton,
    Typography,
} from '@mui/material';

import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';

import { useQuery } from '@tanstack/react-query';
import { getEmployeeDashboard } from '../api/dashboardApi';

const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default function EmployeeDashboardPage() {
    const {
        data,
        isPending,
        isError,
        refetch,
        isFetching,
    } = useQuery({
        queryKey: ['dashboard', 'employee'],
        queryFn: getEmployeeDashboard,
    });

    const assignedAssets = data?.assignedAssets ?? [];

    const summaryCards = data
        ? [
            {
                title: 'Assigned Assets',
                value: data.totalAssignedAssets,
                description: 'Currently assigned to you',
                icon: <Inventory2OutlinedIcon />,
                color: '#2563EB',
                bg: '#EFF6FF',
            },
            {
                title: 'Department',
                value: data.department || 'Not specified',
                description: 'Your department',
                icon: <BusinessOutlinedIcon />,
                color: '#0891B2',
                bg: '#ECFEFF',
            },
            {
                title: 'Job Title',
                value: data.jobTitle || 'Employee',
                description: 'Your current designation',
                icon: <WorkOutlineOutlinedIcon />,
                color: '#9333EA',
                bg: '#FAF5FF',
            },
        ]
        : [];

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
                        My Dashboard
                    </Typography>

                    <Typography
                        sx={{
                            color: '#718096',
                            fontSize: { xs: 13, sm: 15 },
                            mt: 0.6,
                            lineHeight: 1.6,
                            overflowWrap: 'anywhere',
                        }}
                    >
                        Welcome back, {data?.employeeName || 'Employee'}. Overview of your assigned assets.
                    </Typography>
                </Box>

                <Button
                    variant="outlined"
                    startIcon={<RefreshRoundedIcon />}
                    onClick={() => void refetch()}
                    disabled={isFetching}
                    sx={{
                        borderColor: '#9BB8E9',
                        color: '#2563EB',
                        borderRadius: 5,
                        px: 1.8,
                        py: 0.8,
                        textTransform: 'none',
                        fontSize: 14,
                        fontWeight: 600,
                        flexShrink: 0,
                    }}
                >
                    Refresh
                </Button>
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
                    {Array.from({ length: 3 }).map((_, index) => (
                        <Paper
                            key={index}
                            elevation={0}
                            sx={{
                                p: { xs: 2, sm: 2.5 },
                                minHeight: { xs: 145, sm: 198 },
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
                            onClick={() => void refetch()}
                        >
                            Retry
                        </Button>
                    }
                >
                    Unable to load your dashboard data. Please try again.
                </Alert>
            )}

            {/* Dashboard Data */}
            {data && (
                <>
                    {isFetching && (
                        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} />
                    )}

                    {/* Employee Profile */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 2, sm: 2.5 },
                            mb: { xs: 2.5, sm: 3 },
                            border: '1px solid #E8EBF0',
                            borderRadius: 3,
                            display: 'flex',
                            alignItems: 'center',
                            gap: { xs: 1.5, sm: 2 },
                            minWidth: 0,
                        }}
                    >
                        <Avatar
                            sx={{
                                width: { xs: 48, sm: 58 },
                                height: { xs: 48, sm: 58 },
                                bgcolor: '#DBEAFE',
                                color: '#1D4ED8',
                                fontSize: 21,
                                fontWeight: 700,
                                flexShrink: 0,
                            }}
                        >
                            {data.employeeName
                                .split(' ')
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((part) => part[0]?.toUpperCase())
                                .join('') || 'E'}
                        </Avatar>

                        <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                                sx={{
                                    fontSize: { xs: 16, sm: 18 },
                                    fontWeight: 700,
                                    color: '#172033',
                                    overflowWrap: 'anywhere',
                                }}
                            >
                                {data.employeeName}
                            </Typography>

                            <Typography
                                sx={{
                                    color: '#718096',
                                    fontSize: 14,
                                    mt: 0.4,
                                    overflowWrap: 'anywhere',
                                }}
                            >
                                {data.jobTitle || 'Employee'}
                                {data.department ? ` • ${data.department}` : ''}
                            </Typography>
                        </Box>
                    </Paper>

                    {/* Summary Cards */}
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, minmax(0, 1fr))',
                                lg: 'repeat(3, minmax(0, 1fr))',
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
                                    p: { xs: 2, sm: 2.5 },
                                    border: '1px solid #E8EBF0',
                                    borderRadius: 3,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    minWidth: 0,
                                    boxSizing: 'border-box',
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
                                        fontSize: card.title === 'Assigned Assets'
                                            ? { xs: 32, sm: 38 }
                                            : { xs: 20, sm: 22 },
                                        lineHeight: 1.2,
                                        fontWeight: 750,
                                        color: '#172033',
                                        mb: 1.2,
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {card.value}
                                </Typography>

                                <Typography
                                    sx={{ fontSize: 13, color: '#718096' }}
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
                        {/* Employee Information */}
                        <Paper
                            elevation={0}
                            sx={{
                                minHeight: { xs: 'auto', lg: 405 },
                                p: { xs: 2, sm: 3 },
                                border: '1px solid #E8EBF0',
                                borderRadius: 3,
                                minWidth: 0,
                                boxSizing: 'border-box',
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 19,
                                    fontWeight: 700,
                                    color: '#172033',
                                }}
                            >
                                My Information
                            </Typography>

                            <Typography
                                sx={{
                                    color: '#718096',
                                    fontSize: 13,
                                    mt: 0.5,
                                    mb: { xs: 2.5, sm: 3.5 },
                                }}
                            >
                                Your employee profile details
                            </Typography>

                            <Box sx={{ mb: 3 }}>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1.5,
                                        mb: 1,
                                    }}
                                >
                                    <BusinessOutlinedIcon
                                        sx={{ color: '#2563EB', fontSize: 21, flexShrink: 0 }}
                                    />

                                    <Typography
                                        sx={{ fontSize: 14, fontWeight: 600 }}
                                    >
                                        Department
                                    </Typography>
                                </Box>

                                <Typography
                                    sx={{
                                        fontSize: 14,
                                        color: '#718096',
                                        pl: 4,
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {data.department || 'Not specified'}
                                </Typography>
                            </Box>

                            <Box sx={{ mb: 3 }}>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1.5,
                                        mb: 1,
                                    }}
                                >
                                    <WorkOutlineOutlinedIcon
                                        sx={{ color: '#9333EA', fontSize: 21, flexShrink: 0 }}
                                    />

                                    <Typography
                                        sx={{ fontSize: 14, fontWeight: 600 }}
                                    >
                                        Job Title
                                    </Typography>
                                </Box>

                                <Typography
                                    sx={{
                                        fontSize: 14,
                                        color: '#718096',
                                        pl: 4,
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {data.jobTitle || 'Not specified'}
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: { xs: 1.5, sm: 2 },
                                    mt: { xs: 3, sm: 5 },
                                    p: { xs: 1.5, sm: 2 },
                                    bgcolor: '#EFF6FF',
                                    borderRadius: 2,
                                    minWidth: 0,
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: '#DBEAFE',
                                        color: '#2563EB',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                    }}
                                >
                                    <AssignmentTurnedInOutlinedIcon />
                                </Box>

                                <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                        sx={{
                                            color: '#718096',
                                            fontSize: 13,
                                        }}
                                    >
                                        Asset Allocation
                                    </Typography>

                                    <Typography
                                        sx={{
                                            color: '#172033',
                                            fontSize: { xs: 14, sm: 16 },
                                            fontWeight: 700,
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {data.totalAssignedAssets} assets assigned
                                    </Typography>
                                </Box>
                            </Box>
                        </Paper>

                        {/* Assigned Assets */}
                        <Paper
                            elevation={0}
                            sx={{
                                minHeight: { xs: 'auto', lg: 405 },
                                p: { xs: 2, sm: 3 },
                                border: '1px solid #E8EBF0',
                                borderRadius: 3,
                                minWidth: 0,
                                boxSizing: 'border-box',
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 19,
                                    fontWeight: 700,
                                    color: '#172033',
                                }}
                            >
                                My Assigned Assets
                            </Typography>

                            <Typography
                                sx={{
                                    color: '#718096',
                                    fontSize: 13,
                                    mt: 0.5,
                                    mb: 3,
                                }}
                            >
                                Assets currently assigned to you
                            </Typography>

                            {assignedAssets.length > 0 ? (
                                <Box
                                    sx={{
                                        width: '100%',
                                        maxWidth: '100%',
                                        overflowX: 'auto',
                                        WebkitOverflowScrolling: 'touch',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            minWidth: 450,
                                            display: 'grid',
                                            gridTemplateColumns: '1fr 1.2fr 1fr',
                                            gap: 2,
                                            px: 1.5,
                                            py: 1.5,
                                            bgcolor: '#F8FAFC',
                                            borderRadius: 1.5,
                                            mb: 1,
                                        }}
                                    >
                                        <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#718096' }}>
                                            ASSET
                                        </Typography>

                                        <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#718096' }}>
                                            CATEGORY
                                        </Typography>

                                        <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#718096' }}>
                                            ASSIGNED DATE
                                        </Typography>
                                    </Box>

                                    {assignedAssets.map((asset) => (
                                        <Box
                                            key={asset.assetId}
                                            sx={{
                                                minWidth: 450,
                                                display: 'grid',
                                                gridTemplateColumns: '1fr 1.2fr 1fr',
                                                alignItems: 'center',
                                                gap: 2,
                                                px: 1.5,
                                                py: 2,
                                                borderBottom: '1px solid #EEF1F5',
                                            }}
                                        >
                                            <Box sx={{ minWidth: 0 }}>
                                                <Typography
                                                    sx={{
                                                        fontSize: 13,
                                                        fontWeight: 700,
                                                        color: '#172033',
                                                        overflowWrap: 'anywhere',
                                                    }}
                                                >
                                                    {asset.assetName}
                                                </Typography>

                                                <Chip
                                                    label={asset.assetTag}
                                                    size="small"
                                                    sx={{
                                                        mt: 0.7,
                                                        height: 22,
                                                        bgcolor: '#EFF6FF',
                                                        color: '#2563EB',
                                                        fontSize: 11,
                                                        fontWeight: 700,
                                                    }}
                                                />
                                            </Box>

                                            <Typography
                                                sx={{
                                                    fontSize: 13,
                                                    color: '#718096',
                                                    overflowWrap: 'anywhere',
                                                }}
                                            >
                                                {asset.categoryName}
                                            </Typography>

                                            <Box>
                                                <CalendarMonthOutlinedIcon
                                                    sx={{
                                                        fontSize: 15,
                                                        color: '#94A3B8',
                                                        verticalAlign: 'middle',
                                                        mr: 0.5,
                                                    }}
                                                />

                                                <Typography
                                                    component="span"
                                                    sx={{
                                                        fontSize: 12,
                                                        color: '#718096',
                                                    }}
                                                >
                                                    {formatDate(asset.assignedAtUtc)}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            ) : (
                                <Box
                                    sx={{
                                        minHeight: 245,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        textAlign: 'center',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 58,
                                            height: 58,
                                            borderRadius: 3,
                                            bgcolor: '#EFF6FF',
                                            color: '#2563EB',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mb: 2,
                                        }}
                                    >
                                        <LaptopMacOutlinedIcon sx={{ fontSize: 30 }} />
                                    </Box>

                                    <Typography
                                        sx={{
                                            fontSize: 15,
                                            fontWeight: 700,
                                            color: '#172033',
                                            mb: 0.7,
                                        }}
                                    >
                                        No assets assigned yet
                                    </Typography>

                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            color: '#718096',
                                            maxWidth: 260,
                                        }}
                                    >
                                        Your assigned assets will appear here once they are allocated to you.
                                    </Typography>
                                </Box>
                            )}
                        </Paper>
                    </Box>
                </>
            )}
        </Box>
    );
}
