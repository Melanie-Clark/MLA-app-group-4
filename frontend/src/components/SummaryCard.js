import { Card, CardContent, Typography, Box } from '@mui/material';

const SummaryCard = ({ title, value, icon, supportingText, supportingTextAction, iconColor = '#EC4099' }) => {
    return (
        <Card
            elevation={0}
            sx={{
                height: '100%',
                borderRadius: '12px',
                border: '1px solid #f0f0f0',
                boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                alignItems: 'center',
            }}
        >
            <CardContent sx={{ display: 'flex', alignItems: 'center', width: '100%', p: 3, '&:last-child': { pb: 3 } }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: iconColor,
                        mr: 2,
                    }}
                >
                    {icon}
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h5" component="div" sx={{ fontWeight: 700, lineHeight: 1.2, mb: 0.5, wordBreak: 'break-word' }}>
                        {value}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontSize: '0.85rem' }}
                        >
                            {supportingText || title}
                        </Typography>
                        {supportingTextAction}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};


export default SummaryCard; 