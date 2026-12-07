import { useState } from 'react';
import {
    Avatar,
    Box,
    Button,
    Menu,
    MenuItem,
    Typography,
} from '@mui/material';
import { ExpandMore, Logout } from '@mui/icons-material';
import './Header.css';

const Header = ({ currentUser, handleRequestLogout }) => {
    const [accountMenuAnchor, setAccountMenuAnchor] = useState(null);
    const accountMenuOpen = Boolean(accountMenuAnchor);

    return (
        <>
            <Box component="header" className="header">
                <Box />
                <Button
                    className="header-account-button"
                    aria-label={`${currentUser} account menu`}
                    aria-controls={accountMenuOpen ? 'header-account-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={accountMenuOpen ? 'true' : undefined}
                    onClick={(event) => setAccountMenuAnchor(event.currentTarget)}
                    endIcon={<ExpandMore />}
                >
                    <Avatar className="header-avatar">
                        {currentUser?.charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography variant="body2">Hi, {currentUser}</Typography>
                </Button>
                <Menu
                    id="header-account-menu"
                    anchorEl={accountMenuAnchor}
                    open={accountMenuOpen}
                    onClose={() => setAccountMenuAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem
                        onClick={() => {
                            setAccountMenuAnchor(null);
                            handleRequestLogout();
                        }}
                    >
                        <Logout fontSize="small" sx={{ mr: 1 }} />
                        Logout
                    </MenuItem>
                </Menu>
            </Box>

        </>
    );
};

export default Header;
