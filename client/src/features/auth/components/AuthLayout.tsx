
import type { ReactNode } from 'react';
import { Box, Container, Paper, Typography } from '@mui/material';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';

interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

export default function AuthLayout({
    title,
    subtitle,
    children,
}: AuthLayoutProps) {
    return (
        <Box
            sx={{
                width: '100%',
                height: '100dvh',
                minHeight: 0,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                backgroundColor: '#F4F6FA',
                backgroundImage:
                    'radial-gradient(circle at 10% 10%, rgba(37,99,235,0.07), transparent 30%), radial-gradient(circle at 90% 90%, rgba(37,99,235,0.06), transparent 30%)',
                px: 2,
            }}
        >
            <Container
                maxWidth="sm"
                disableGutters
                sx={{
                    zoom: 0.88,
                }}
            >
                <Box sx={{ textAlign: 'center', mb: 1.5 }}>
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: '13px',
                            backgroundColor: '#2563EB',
                            color: '#FFFFFF',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 20px rgba(37,99,235,0.22)',
                            mb: 0.5,
                        }}
                    >
                        <Inventory2RoundedIcon sx={{ fontSize: 24 }} />
                    </Box>

                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 800,
                            color: '#172033',
                            letterSpacing: '-0.5px',
                        }}
                    >
                        AssetHub
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                        IT Asset Management System
                    </Typography>
                </Box>

                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 2.5, sm: 3 },
                        border: '1px solid #E5E9F0',
                        borderRadius: 3,
                        boxShadow: '0 12px 40px rgba(15, 23, 42, 0.06)',
                    }}
                >
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 750,
                            color: '#172033',
                            mb: 0.5,
                        }}
                    >
                        {title}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                    >
                        {subtitle}
                    </Typography>

                    {children}
                </Paper>

                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                        display: 'block',
                        textAlign: 'center',
                        mt: 1.5,
                    }}
                >
                    © {new Date().getFullYear()} AssetHub. All rights reserved.
                </Typography>
            </Container>
        </Box>
    );
}
