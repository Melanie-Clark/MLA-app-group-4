import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';

const LogoutConfirmationDialog = ({ open, onCancel, onConfirm }) => (
  <Dialog
    open={open}
    onClose={onCancel}
    aria-labelledby="logout-confirmation-title"
    maxWidth={false}
    sx={{
      '& .MuiDialog-paper': {
        width: '100%',
        maxWidth: 492,
        borderRadius: '14px',
      },
    }}
  >
    <DialogTitle
      id="logout-confirmation-title"
      sx={{ fontSize: 28, fontWeight: 500, pb: 1 }}
    >
      Log out?
    </DialogTitle>
    <DialogContent sx={{ fontSize: 18 }}>
      Are you sure you want to log out?
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
      <Button
        onClick={onCancel}
        sx={{
          color: '#EC4099',
          fontWeight: 600,
          '&:hover': { backgroundColor: '#FFEDF6' },
        }}
      >
        Cancel
      </Button>
      <Button
        onClick={onConfirm}
        variant="contained"
        sx={{
          height: 41,
          backgroundColor: '#EC4099',
          color: '#FFFFFF',
          fontSize: 14,
          fontWeight: 600,
          borderRadius: '6px',
          boxShadow: '0 2px 3px #0003',
          '&:hover': { backgroundColor: '#D92D86' },
        }}
      >
        Logout
      </Button>
    </DialogActions>
  </Dialog>
);

export default LogoutConfirmationDialog;
