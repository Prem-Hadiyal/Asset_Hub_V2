
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    MenuItem,
    Paper,
    Stack,
    Tab,
    Tabs,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import {
    AssessmentOutlined,
    BuildOutlined,
    Refresh,
} from "@mui/icons-material";

import {
    getAssetInventoryReport,
    getMaintenanceReport,
} from "../api/reportsApi";

type ReportTab = "assets" | "maintenance";

const PAGE_SIZE = 10;

const formatDate = (value: string | null) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatCurrency = (value: number | null) => {
    if (value === null || value === undefined) return "—";

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value);
};

const getStatusColor = (
    status: string | number,
): "success" | "warning" | "error" | "default" | "info" => {
    const normalizedStatus = String(status).toLowerCase();

    switch (normalizedStatus) {
        case "available":
            return "success";
        case "assigned":
            return "info";
        case "undermaintenance":
        case "under maintenance":
            return "warning";
        case "retired":
            return "error";
        default:
            return "default";
    }
};

export default function ReportsPage() {
    const [activeTab, setActiveTab] = useState<ReportTab>("assets");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [page, setPage] = useState(0);

    const assetsQuery = useQuery({
        queryKey: ["reports", "assets"],
        queryFn: getAssetInventoryReport,
        enabled: activeTab === "assets",
    });

    const maintenanceQuery = useQuery({
        queryKey: ["reports", "maintenance"],
        queryFn: getMaintenanceReport,
        enabled: activeTab === "maintenance",
    });

    const assets = useMemo(
        () => assetsQuery.data ?? [],
        [assetsQuery.data],
    );

    const maintenanceRecords = useMemo(
        () => maintenanceQuery.data ?? [],
        [maintenanceQuery.data],
    );

    const currentQuery =
        activeTab === "assets" ? assetsQuery : maintenanceQuery;

    const statusOptions = useMemo(() => {
        const values =
            activeTab === "assets"
                ? assets.map((item) => String(item.status))
                : maintenanceRecords.map((item) =>
                    item.isCompleted ? "Completed" : "In Progress",
                );

        return ["All", ...Array.from(new Set(values))];
    }, [activeTab, assets, maintenanceRecords]);

    const filteredAssets = useMemo(() => {
        const term = search.trim().toLowerCase();

        return assets.filter((item) => {
            const matchesSearch =
                !term ||
                [
                    item.assetTag,
                    item.assetName,
                    item.categoryName,
                    item.manufacturer ?? "",
                    item.model ?? "",
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(term);

            const matchesStatus =
                statusFilter === "All" || String(item.status) === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [assets, search, statusFilter]);

    const filteredMaintenance = useMemo(() => {
        const term = search.trim().toLowerCase();

        return maintenanceRecords.filter((item) => {
            const status = item.isCompleted ? "Completed" : "In Progress";

            const matchesSearch =
                !term ||
                [
                    item.assetTag,
                    item.assetName,
                    item.problemDescription,
                    item.workPerformed ?? "",
                    item.serviceProvider ?? "",
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(term);

            const matchesStatus =
                statusFilter === "All" || status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [maintenanceRecords, search, statusFilter]);

    const handleTabChange = (_: React.SyntheticEvent, value: ReportTab) => {
        setActiveTab(value);
        setSearch("");
        setStatusFilter("All");
        setPage(0);
    };

    const handleRefresh = () => {
        void currentQuery.refetch();
    };

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(0);
    };

    const handleStatusChange = (value: string) => {
        setStatusFilter(value);
        setPage(0);
    };

    const totalRows =
        activeTab === "assets"
            ? filteredAssets.length
            : filteredMaintenance.length;

    const paginatedAssets = filteredAssets.slice(
        page * PAGE_SIZE,
        page * PAGE_SIZE + PAGE_SIZE,
    );

    const paginatedMaintenance = filteredMaintenance.slice(
        page * PAGE_SIZE,
        page * PAGE_SIZE + PAGE_SIZE,
    );

    return (
        <Box
            sx={{
                width: "100%",
                minWidth: 0,
                boxSizing: "border-box",
            }}
        >
            {/* Page Heading */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                    mb: { xs: 2.5, sm: 3 },
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    minWidth: 0,
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 600,
                            fontSize: { xs: 24, sm: 26 },
                        }}
                        color="text.primary"
                    >
                        Reports
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                            mt: 0.5,
                            fontSize: { xs: 13, sm: 14 },
                            lineHeight: 1.6,
                        }}
                    >
                        View and analyze your organization's asset and maintenance records.
                    </Typography>
                </Box>

                <Button
                    variant="outlined"
                    startIcon={
                        currentQuery.isFetching ? (
                            <CircularProgress size={16} />
                        ) : (
                            <Refresh />
                        )
                    }
                    onClick={handleRefresh}
                    disabled={currentQuery.isFetching}
                    sx={{
                        width: { xs: "100%", sm: "auto" },
                        flexShrink: 0,
                    }}
                >
                    Refresh
                </Button>
            </Stack>

            {/* Report Tabs */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    mb: { xs: 2, sm: 3 },
                    overflow: "hidden",
                    minWidth: 0,
                }}
            >
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    sx={{
                        px: { xs: 0.5, sm: 2 },
                        minHeight: 56,
                        "& .MuiTab-root": {
                            minHeight: 56,
                            minWidth: { xs: 145, sm: 170 },
                            px: { xs: 1.5, sm: 2 },
                            fontSize: { xs: 12, sm: 14 },
                            whiteSpace: "nowrap",
                        },
                    }}
                >
                    <Tab
                        value="assets"
                        icon={<AssessmentOutlined />}
                        iconPosition="start"
                        label="Asset Inventory"
                    />

                    <Tab
                        value="maintenance"
                        icon={<BuildOutlined />}
                        iconPosition="start"
                        label="Maintenance Report"
                    />
                </Tabs>
            </Paper>

            {/* Search and Status Filters */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{
                    mb: { xs: 2, sm: 2.5 },
                    width: "100%",
                    minWidth: 0,
                }}
            >
                <TextField
                    size="small"
                    fullWidth
                    placeholder={
                        activeTab === "assets"
                            ? "Search by asset, tag, category..."
                            : "Search by asset, problem, provider..."
                    }
                    value={search}
                    onChange={(event) => handleSearchChange(event.target.value)}
                    sx={{
                        flex: 1,
                        minWidth: 0,
                    }}
                />

                <TextField
                    select
                    size="small"
                    label="Status"
                    value={statusFilter}
                    onChange={(event) => handleStatusChange(event.target.value)}
                    sx={{
                        width: { xs: "100%", sm: 190 },
                        flexShrink: 0,
                    }}
                >
                    {statusOptions.map((status) => (
                        <MenuItem key={status} value={status}>
                            {status}
                        </MenuItem>
                    ))}
                </TextField>
            </Stack>

            {/* Loading State */}
            {currentQuery.isLoading ? (
                <Paper
                    elevation={0}
                    sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        p: { xs: 4, sm: 6 },
                        display: "flex",
                        justifyContent: "center",
                    }}
                >
                    <CircularProgress />
                </Paper>
            ) : currentQuery.isError ? (
                /* Error State */
                <Alert
                    severity="error"
                    sx={{ borderRadius: 2 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={() => void currentQuery.refetch()}
                        >
                            Retry
                        </Button>
                    }
                >
                    Failed to load report. Please try again.
                </Alert>
            ) : (
                <>
                    {/* Report Table */}
                    <TableContainer
                        component={Paper}
                        elevation={0}
                        sx={{
                            width: "100%",
                            maxWidth: "100%",
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 2,
                            overflowX: "auto",
                            WebkitOverflowScrolling: "touch",
                        }}
                    >
                        <Table
                            sx={{
                                minWidth: activeTab === "assets" ? 900 : 1100,
                            }}
                        >
                            {activeTab === "assets" ? (
                                <>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: "background.default" }}>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Asset Tag
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Asset Name
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Category
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Manufacturer / Model
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Status
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Purchase Date
                                            </TableCell>
                                            <TableCell
                                                align="right"
                                                sx={{ whiteSpace: "nowrap" }}
                                            >
                                                Purchase Cost
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {paginatedAssets.map((asset) => (
                                            <TableRow hover key={asset.assetId}>
                                                <TableCell>
                                                    <Typography
                                                        sx={{ fontWeight: 600 }}
                                                        variant="body2"
                                                    >
                                                        {asset.assetTag}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>{asset.assetName}</TableCell>
                                                <TableCell>{asset.categoryName}</TableCell>

                                                <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                    {[
                                                        asset.manufacturer,
                                                        asset.model,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" / ") || "—"}
                                                </TableCell>

                                                <TableCell>
                                                    <Chip
                                                        size="small"
                                                        label={asset.status}
                                                        color={getStatusColor(asset.status)}
                                                    />
                                                </TableCell>

                                                <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                    {formatDate(asset.purchaseDate)}
                                                </TableCell>

                                                <TableCell
                                                    align="right"
                                                    sx={{ whiteSpace: "nowrap" }}
                                                >
                                                    {formatCurrency(asset.purchaseCost)}
                                                </TableCell>
                                            </TableRow>
                                        ))}

                                        {paginatedAssets.length === 0 && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={7}
                                                    align="center"
                                                    sx={{ py: 5 }}
                                                >
                                                    No asset records found.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </>
                            ) : (
                                <>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: "background.default" }}>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Asset Tag
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Asset Name
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Problem Description
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Service Provider
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Reported Date
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Completed Date
                                            </TableCell>
                                            <TableCell
                                                align="right"
                                                sx={{ whiteSpace: "nowrap" }}
                                            >
                                                Cost
                                            </TableCell>
                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                Status
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {paginatedMaintenance.map((item) => (
                                            <TableRow hover key={item.maintenanceId}>
                                                <TableCell>
                                                    <Typography
                                                        sx={{ fontWeight: 600 }}
                                                        variant="body2"
                                                    >
                                                        {item.assetTag}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>{item.assetName}</TableCell>

                                                <TableCell sx={{ maxWidth: 240 }}>
                                                    {item.problemDescription}
                                                </TableCell>

                                                <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                    {item.serviceProvider ?? "—"}
                                                </TableCell>

                                                <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                    {formatDate(item.reportedAtUtc)}
                                                </TableCell>

                                                <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                    {formatDate(item.completedAtUtc)}
                                                </TableCell>

                                                <TableCell
                                                    align="right"
                                                    sx={{ whiteSpace: "nowrap" }}
                                                >
                                                    {formatCurrency(item.cost)}
                                                </TableCell>

                                                <TableCell>
                                                    <Chip
                                                        size="small"
                                                        label={item.isCompleted ? "Completed" : "In Progress"}
                                                        color={item.isCompleted ? "success" : "warning"}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}

                                        {paginatedMaintenance.length === 0 && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={8}
                                                    align="center"
                                                    sx={{ py: 5 }}
                                                >
                                                    No maintenance records found.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </>
                            )}
                        </Table>
                    </TableContainer>

                    {/* Pagination */}
                    <TablePagination
                        component="div"
                        count={totalRows}
                        page={page}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        rowsPerPage={PAGE_SIZE}
                        rowsPerPageOptions={[PAGE_SIZE]}
                        sx={{
                            overflow: "hidden",
                            "& .MuiTablePagination-toolbar": {
                                px: { xs: 1, sm: 2 },
                                flexWrap: { xs: "wrap", sm: "nowrap" },
                                justifyContent: {
                                    xs: "center",
                                    sm: "flex-end",
                                },
                                minHeight: { xs: 72, sm: 52 },
                                py: { xs: 1, sm: 0 },
                            },
                            "& .MuiTablePagination-displayedRows": {
                                fontSize: { xs: 12, sm: 13 },
                            },
                        }}
                    />
                </>
            )}
        </Box>
    );
}
