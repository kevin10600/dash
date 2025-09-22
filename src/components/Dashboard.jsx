import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    TextField,
    Button,
    Box
} from '@mui/material';
import { getApiUrl, API_ENDPOINTS } from '../config/api';

const Dashboard = () => {
    const [month, setMonth] = useState('');
    const [kpis, setKpis] = useState([]);
    const [editing, setEditing] = useState({});
    const [kpiTypes, setKpiTypes] = useState([]);
    const [fabs, setFabs] = useState([]);
    const [csvFile, setCsvFile] = useState(null);

    const downloadSampleCSV = () => {
        const sampleData = `name,fab,month,value
Yield,Fab1,2025-09,95.5
Yield,Fab2,2025-09,94.8
Output,Fab1,2025-09,1000
Output,Fab2,2025-09,1200`;
        
        const blob = new Blob([sampleData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sample_kpi.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    };

    useEffect(() => {
        if (month) {
            axios.get(`${getApiUrl(API_ENDPOINTS.kpis)}?month=${month}`)
                .then(res => {
                    setKpis(res.data);
                    setKpiTypes([...new Set(res.data.map(k => k.name))]);
                    setFabs([...new Set(res.data.map(k => k.fab))]);
                })
                .catch(error => {
                    console.error('Error fetching KPIs:', error);
                    alert('Failed to fetch KPI data. Please try again.');
                });
        }
    }, [month]);

    const handleEdit = (id, value) => {
        setEditing({ ...editing, [id]: value });
    };

    const handleSave = (kpi) => {
        axios.put(`${getApiUrl(API_ENDPOINTS.kpis)}${kpi.id}/`, 
            {
                ...kpi,
                value: editing[kpi.id]
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        )
        .then(res => {
            setKpis(kpis.map(item => item.id === kpi.id ? res.data : item));
            setEditing({ ...editing, [kpi.id]: undefined });
        })
        .catch(error => {
            console.error('Error updating KPI:', error);
            alert('Failed to update KPI value. Please try again.');
        });
    };

    const [uploadStatus, setUploadStatus] = useState('');
    const [uploadError, setUploadError] = useState('');

    const handleUpload = () => {
        if (!csvFile) {
            setUploadError('Please select a file first');
            return;
        }
        
        setUploadStatus('Uploading...');
        setUploadError('');
        
        const formData = new FormData();
        formData.append('file', csvFile);
        
        axios.post(getApiUrl(API_ENDPOINTS.upload), formData)
            .then(response => {
                setUploadStatus(`Success! ${response.data.message}`);
                setCsvFile(null);
                // Reset file input
                const fileInput = document.querySelector('input[type="file"]');
                if (fileInput) fileInput.value = '';
                // Refresh data if month is selected
                if (month) {
                    axios.get(`http://localhost:8000/api/kpis/?month=${month}`)
                        .then(res => {
                            setKpis(res.data);
                            setKpiTypes([...new Set(res.data.map(k => k.name))]);
                            setFabs([...new Set(res.data.map(k => k.fab))]);
                        });
                }
            })
            .catch(error => {
                setUploadError(
                    error.response?.data?.message || 
                    error.response?.data?.error || 
                    'Upload failed. Please check your file format.'
                );
                setUploadStatus('');
            });
    };

    const tableData = kpiTypes.map(type => {
        const row = { type };
        fabs.forEach(fab => {
            row[fab] = kpis.find(k => k.name === type && k.fab === fab);
        });
        return row;
    });

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ mb: 3 }}>
                <TextField
                    type="month"
                    label="Select Month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    sx={{ mr: 2 }}
                />
                <Button
                    variant="outlined"
                    onClick={downloadSampleCSV}
                    sx={{ mr: 2 }}
                >
                    Download Sample CSV
                </Button>
                <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => {
                        setCsvFile(e.target.files[0]);
                        setUploadStatus('');
                        setUploadError('');
                    }}
                    style={{ marginRight: 16 }}
                />
                <Button
                    variant="contained"
                    onClick={handleUpload}
                    disabled={!csvFile}
                >
                    Upload CSV
                </Button>
                {uploadStatus && (
                    <Box sx={{ ml: 2, color: 'success.main', display: 'inline' }}>
                        {uploadStatus}
                    </Box>
                )}
                {uploadError && (
                    <Box sx={{ ml: 2, color: 'error.main', display: 'inline' }}>
                        {uploadError}
                    </Box>
                )}
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>KPI Type</TableCell>
                            {fabs.map(fab => (
                                <TableCell key={fab}>{fab}</TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tableData.map(row => (
                            <TableRow key={row.type}>
                                <TableCell>{row.type}</TableCell>
                                {fabs.map(fab => {
                                    const kpi = row[fab];
                                    return (
                                        <TableCell key={fab}>
                                            {kpi ? (
                                                editing[kpi.id] !== undefined ? (
                                                    <>
                                                        <TextField
                                                            type="number"
                                                            value={editing[kpi.id]}
                                                            onChange={(e) => handleEdit(kpi.id, e.target.value)}
                                                            size="small"
                                                            sx={{ width: 100 }}
                                                        />
                                                        <Button
                                                            size="small"
                                                            onClick={() => handleSave(kpi)}
                                                            sx={{ ml: 1 }}
                                                        >
                                                            Save
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <>
                                                        {kpi.value}
                                                        <Button
                                                            size="small"
                                                            onClick={() => handleEdit(kpi.id, kpi.value)}
                                                            sx={{ ml: 1 }}
                                                        >
                                                            Edit
                                                        </Button>
                                                    </>
                                                )
                                            ) : (
                                                '-'
                                            )}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default Dashboard;
