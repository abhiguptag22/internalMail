import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  Box,
  Typography,
  Divider,
  Badge,
  Avatar,
  Fade,
} from '@mui/material';
import {
  Inbox,
  Send,
  Drafts,
  Star,
  Archive,
  Delete,
  Edit,
  Logout,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useEmail } from '../context/EmailContext';
import { Mailbox } from '../api/email';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onMailboxChange: (mailbox: Mailbox) => void;
  onCompose: () => void;
  currentMailbox: Mailbox;
  isMobile: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  open,
  onClose,
  onMailboxChange,
  onCompose,
  currentMailbox,
  isMobile,
}) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useEmail();

  const mailboxes = [
    { id: 'inbox' as Mailbox, label: 'Inbox', icon: <Inbox />, badge: unreadCount },
    { id: 'starred' as Mailbox, label: 'Starred', icon: <Star /> },
    { id: 'sent' as Mailbox, label: 'Sent', icon: <Send /> },
    { id: 'drafts' as Mailbox, label: 'Drafts', icon: <Drafts /> },
    { id: 'archived' as Mailbox, label: 'Archived', icon: <Archive /> },
    { id: 'trash' as Mailbox, label: 'Trash', icon: <Delete /> },
  ];

  const handleMailboxClick = (mailbox: Mailbox) => {
    onMailboxChange(mailbox);
    if (isMobile) {
      onClose();
    }
  };

  const drawerContent = (
    <Box
      sx={{
        width: 280,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width="100" height="100" xmlns="http://www.w3.org/2000/svg"%3E%3Cdefs%3E%3Cpattern id="a" width="20" height="20" patternUnits="userSpaceOnUse"%3E%3Ccircle cx="10" cy="10" r="1" fill="rgba(255,255,255,0.05)"%3E%3C/circle%3E%3C/pattern%3E%3C/defs%3E%3Crect width="100" height="100" fill="url(%23a)"%3E%3C/rect%3E%3C/svg%3E")',
          opacity: 0.5,
        },
      }}
    >
      <Fade in={true} timeout={800}>
        <Box sx={{ p: 3, position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                background: 'linear-gradient(135deg, #fff 0%, #f0f0f0 100%)',
                color: '#667eea',
                fontWeight: 'bold',
                fontSize: '1.5rem',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              }}
            >
              {user?.first_name?.[0] || user?.email?.[0] || 'U'}
            </Avatar>
            <Box flex={1}>
              <Typography variant="h6" fontWeight="700" sx={{ color: 'white', fontSize: '1.1rem' }}>
                InternalMail
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                {user?.email}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            fullWidth
            startIcon={<Edit />}
            onClick={onCompose}
            sx={{
              py: 1.5,
              borderRadius: 3,
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1rem',
              background: 'rgba(255,255,255,0.95)',
              color: '#667eea',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                background: 'white',
                transform: 'translateY(-2px)',
                boxShadow: '0 12px 32px rgba(0,0,0,0.2)',
              },
            }}
          >
            Compose
          </Button>
        </Box>
      </Fade>

      <List sx={{ flex: 1, px: 1.5, position: 'relative', zIndex: 1 }}>
        {mailboxes.map((mailbox, index) => (
          <Fade in={true} timeout={600 + index * 100} key={mailbox.id}>
            <ListItem disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={currentMailbox === mailbox.id}
                onClick={() => handleMailboxClick(mailbox.id)}
                sx={{
                  borderRadius: 2.5,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  color: 'rgba(255,255,255,0.9)',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.15)',
                    transform: 'translateX(4px)',
                  },
                  '&.Mui-selected': {
                    background: 'rgba(255,255,255,0.25)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    fontWeight: 600,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    '&:hover': {
                      background: 'rgba(255,255,255,0.3)',
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                  {mailbox.badge ? (
                    <Badge
                      badgeContent={mailbox.badge}
                      sx={{
                        '& .MuiBadge-badge': {
                          background: '#ff4757',
                          color: 'white',
                          fontWeight: 'bold',
                          boxShadow: '0 2px 8px rgba(255,71,87,0.4)',
                        },
                      }}
                    >
                      {mailbox.icon}
                    </Badge>
                  ) : (
                    mailbox.icon
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={mailbox.label}
                  primaryTypographyProps={{
                    fontWeight: currentMailbox === mailbox.id ? 600 : 500,
                    fontSize: '0.95rem',
                  }}
                />
              </ListItemButton>
            </ListItem>
          </Fade>
        ))}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)' }} />
      
      <Box sx={{ p: 2, position: 'relative', zIndex: 1 }}>
        <Button
          fullWidth
          startIcon={<Logout />}
          onClick={logout}
          sx={{
            color: 'rgba(255,255,255,0.9)',
            borderRadius: 2,
            py: 1.2,
            textTransform: 'none',
            fontWeight: 500,
            transition: 'all 0.3s ease',
            '&:hover': {
              background: 'rgba(255,255,255,0.1)',
              transform: 'translateY(-2px)',
            },
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        anchor="left"
        open={open}
        onClose={onClose}
        ModalProps={{
          keepMounted: true,
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open}
      sx={{
        width: 280,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box',
          border: 'none',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
