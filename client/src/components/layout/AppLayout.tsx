
import { useState } from 'react';

import {
    Avatar,
    Badge,
    Box,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Tooltip,
    useMediaQuery,
    useTheme,
} from '@mui/material';

import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';

import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/useAuth';

const SIDEBAR_WIDTH = 296;

const adminSidebarItems = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: <DashboardRoundedIcon />,
    },
    {
        label: 'Assets',
        path: '/assets',
        icon: <Inventory2RoundedIcon />,
    },
    {
        label: 'Employees',
        path: '/employees',
        icon: <GroupsRoundedIcon />,
    },
    {
        label: 'Categories',
        path: '/categories',
        icon: <CategoryRoundedIcon />,
    },
    {
        label: 'Assignments',
        path: '/assignments',
        icon: <AssignmentRoundedIcon />,
    },
    {
        label: 'Maintenance',
        path: '/maintenance',
        icon: <BuildRoundedIcon />,
    },
    {
        label: 'Reports',
        path: '/reports',
        icon: <AssessmentRoundedIcon />,
    },
];

const employeeSidebarItems = [
    {
        label: 'Dashboard',
        path: '/employee-dashboard',
        icon: <DashboardRoundedIcon />,
    },
];

export default function AppLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const theme = useTheme();

    const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const { user, logout } = useAuth();

    const isAdmin = user?.role === 'Admin';

    const sidebarItems = isAdmin
        ? adminSidebarItems
        : employeeSidebarItems;

    const displayName = user?.email?.split('@')[0] || 'User';

    const initials = displayName
        .split(/[._\s-]/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');

    const handleLogout = () => {
        logout();
        setMobileMenuOpen(false);
        navigate('/login', { replace: true });
    };

    const handleNavigation = (path: string) => {
        navigate(path);
        setMobileMenuOpen(false);
    };

    const sidebarContent = (
        <Box
            component="aside"
            sx={{
                width: SIDEBAR_WIDTH,
                height: '100%',
                bgcolor: '#111F3A',
                color: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
            }}
        >
            {/* Brand */}
            <Box
                sx={{
                    minHeight: 112,
                    display: 'flex',
                    alignItems: 'center',
                    px: 3.5,
                    gap: 1.8,
                    borderBottom: '1px solid rgba(255,255,255,0.10)',
                    flexShrink: 0,
                }}
            >
                <Box
                    sx={{
                        width: 46,
                        height: 46,
                        flexShrink: 0,
                        borderRadius: '50%',
                        bgcolor: '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 25,
                        fontWeight: 800,
                    }}
                >
                    A
                </Box>

                <Box>
                    <Typography
                        sx={{
                            fontSize: 23,
                            fontWeight: 800,
                            lineHeight: 1.2,
                        }}
                    >
                        AssetHub
                    </Typography>

                    <Typography
                        sx={{
                            color: '#9AAAC4',
                            fontSize: 12,
                            letterSpacing: 0.3,
                            mt: 0.4,
                        }}
                    >
                        MANAGEMENT PORTAL
                    </Typography>
                </Box>
            </Box>

            {/* Navigation */}
            <Box sx={{ px: 1.8, pt: 3 }}>
                <Typography
                    sx={{
                        color: '#8D9BB3',
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: 1,
                        px: 1.8,
                        mb: 1.5,
                    }}
                >
                    WORKSPACE
                </Typography>

                <List disablePadding>
                    {sidebarItems.map((item) => {
                        const selected = location.pathname === item.path;

                        return (
                            <ListItemButton
                                key={item.path}
                                selected={selected}
                                onClick={() => handleNavigation(item.path)}
                                sx={{
                                    minHeight: 54,
                                    borderRadius: 3,
                                    px: 2,
                                    mb: 0.8,
                                    color: selected ? '#FFFFFF' : '#B8C4D8',

                                    '& .MuiListItemIcon-root': {
                                        color: 'inherit',
                                        minWidth: 44,
                                    },

                                    '& .MuiListItemText-primary': {
                                        fontSize: 15,
                                        fontWeight: selected ? 700 : 500,
                                    },

                                    '&.Mui-selected': {
                                        bgcolor: '#2563EB',
                                        color: '#FFFFFF',
                                    },

                                    '&.Mui-selected:hover': {
                                        bgcolor: '#1D4ED8',
                                    },

                                    '&:hover': {
                                        bgcolor: 'rgba(255,255,255,0.07)',
                                    },
                                }}
                            >
                                <ListItemIcon>{item.icon}</ListItemIcon>
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        );
                    })}
                </List>
            </Box>

            <Box sx={{ flexGrow: 1, minHeight: 30 }} />

            {/* Sidebar Footer */}
            <Box
                sx={{
                    borderTop: '1px solid rgba(255,255,255,0.10)',
                    p: 2.8,
                    flexShrink: 0,
                }}
            >
                <Typography sx={{ color: '#9AAAC4', fontSize: 13 }}>
                    AssetHub
                </Typography>

                <Typography sx={{ color: '#71829E', fontSize: 12 }}>
                    IT Asset Management System
                </Typography>
            </Box>
        </Box>
    );

    return (
        <Box
            sx={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                bgcolor: '#F4F6FA',
            }}
        >
            {/* Desktop Sidebar */}
            {isDesktop && (
                <Box
                    sx={{
                        width: SIDEBAR_WIDTH,
                        flexShrink: 0,
                        minHeight: '100vh',
                    }}
                >
                    {sidebarContent}
                </Box>
            )}

            {/* Tablet / Mobile Drawer */}
            {!isDesktop && (
                <Drawer
                    anchor="left"
                    open={mobileMenuOpen}
                    onClose={() => setMobileMenuOpen(false)}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        '& .MuiDrawer-paper': {
                            width: SIDEBAR_WIDTH,
                            maxWidth: '85vw',
                            bgcolor: '#111F3A',
                            border: 'none',
                        },
                    }}
                >
                    {sidebarContent}
                </Drawer>
            )}

            {/* Main Area */}
            <Box
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    width: isDesktop ? `calc(100% - ${SIDEBAR_WIDTH}px)` : '100%',
                }}
            >
                {/* Top Header */}
                <Box
                    component="header"
                    sx={{
                        minHeight: 86,
                        bgcolor: '#FFFFFF',
                        borderBottom: '1px solid #E8EBF0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: {
                            xs: 1.5,
                            sm: 2.5,
                            md: 4,
                        },
                        gap: {
                            xs: 1,
                            sm: 2,
                        },
                    }}
                >
                    {/* Mobile / Tablet Menu */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            minWidth: 0,
                            flexGrow: 1,
                        }}
                    >
                        {!isDesktop && (
                            <IconButton
                                onClick={() => setMobileMenuOpen(true)}
                                aria-label="Open navigation menu"
                                sx={{
                                    color: '#172033',
                                    flexShrink: 0,
                                }}
                            >
                                <MenuRoundedIcon />
                            </IconButton>
                        )}

                        {!isDesktop && (
                            <Typography
                                sx={{
                                    fontSize: 18,
                                    fontWeight: 800,
                                    color: '#172033',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                AssetHub
                            </Typography>
                        )}
                    </Box>

                    {/* Header Actions */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: {
                                xs: 0.5,
                                sm: 1.5,
                            },
                            flexShrink: 0,
                        }}
                    >
                        <IconButton
                            aria-label="Notifications"
                            size="large"
                        >
                            <Badge color="error" variant="dot">
                                <NotificationsNoneRoundedIcon
                                    sx={{ color: '#64748B' }}
                                />
                            </Badge>
                        </IconButton>

                        <Avatar
                            sx={{
                                width: {
                                    xs: 36,
                                    sm: 44,
                                },
                                height: {
                                    xs: 36,
                                    sm: 44,
                                },
                                bgcolor: '#DBEAFE',
                                color: '#1D4ED8',
                                fontWeight: 700,
                                fontSize: 15,
                            }}
                        >
                            {initials || 'U'}
                        </Avatar>

                        <Box
                            sx={{
                                minWidth: 0,
                                maxWidth: {
                                    xs: 105,
                                    sm: 180,
                                },
                            }}
                        >
                            <Typography
                                noWrap
                                sx={{
                                    fontSize: 14,
                                    fontWeight: 700,
                                    color: '#172033',
                                    textTransform: 'capitalize',
                                }}
                            >
                                {displayName}
                            </Typography>

                            <Typography
                                noWrap
                                sx={{
                                    fontSize: 12,
                                    color: '#718096',
                                }}
                            >
                                {isAdmin ? 'Administrator' : 'Employee'}
                            </Typography>
                        </Box>

                        <Tooltip title="Logout">
                            <IconButton
                                onClick={handleLogout}
                                aria-label="Logout"
                                sx={{
                                    color: '#64748B',
                                    ml: {
                                        xs: 0,
                                        sm: 0.5,
                                    },
                                    '&:hover': {
                                        color: '#DC2626',
                                        bgcolor: '#FEF2F2',
                                    },
                                }}
                            >
                                <LogoutRoundedIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>

                {/* Page Content */}
                <Box
                    component="main"
                    sx={{
                        p: {
                            xs: 2,
                            sm: 2.5,
                            md: 3.5,
                        },
                        minHeight: 'calc(100vh - 86px)',
                        width: '100%',
                        boxSizing: 'border-box',
                        overflowX: 'hidden',
                    }}
                >
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
}
