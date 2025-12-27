import { useNavigate } from 'react-router-dom';
import {
  Box,
  IconButton,
  Typography,
  CircularProgress,
} from '@mui/material';
import { Menu as MenuIcon, Refresh } from '@mui/icons-material';
import { useEmail } from '../context/EmailContext';
import EmailItem from './EmailItem';
import { Mailbox } from '../api/email';

interface EmailListProps {
  onToggleSidebar: () => void;
  currentMailbox: Mailbox;
}

const EmailList: React.FC<EmailListProps> = ({ onToggleSidebar, currentMailbox }) => {
  const navigate = useNavigate();
  const { emails, loading, fetchEmails, toggleStar, toggleArchive, moveToTrash, restoreFromTrash } = useEmail();

  const getMailboxTitle = (mailbox: Mailbox): string => {
    const titles: Record<Mailbox, string> = {
      inbox: 'Inbox',
      sent: 'Sent',
      drafts: 'Drafts',
      starred: 'Starred',
      archived: 'Archived',
      trash: 'Trash',
    };
    return titles[mailbox];
  };

  const handleEmailClick = (id: number) => {
    navigate(`/email/${id}`);
  };

  const handleRefresh = () => {
    fetchEmails(currentMailbox);
  };

  return (
    <Box display="flex" flexDirection="column" height="100%" sx={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          p: 2.5,
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton
              color="inherit"
              onClick={onToggleSidebar}
              sx={{
                '&:hover': {
                  background: 'rgba(255,255,255,0.1)',
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <MenuIcon />
            </IconButton>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: '-0.5px' }}>
                {getMailboxTitle(currentMailbox)}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {emails.length} {emails.length === 1 ? 'email' : 'emails'}
              </Typography>
            </Box>
          </Box>
          <IconButton
            color="inherit"
            onClick={handleRefresh}
            sx={{
              '&:hover': {
                background: 'rgba(255,255,255,0.1)',
                transform: 'rotate(180deg)',
              },
              transition: 'all 0.4s ease',
            }}
          >
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      <Box flex={1} overflow="auto" sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress sx={{ color: '#667eea' }} />
          </Box>
        ) : emails.length === 0 ? (
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            minHeight="400px"
            sx={{
              background: 'rgba(255,255,255,0.6)',
              backdropFilter: 'blur(10px)',
              borderRadius: 4,
              p: 4,
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            }}
          >
            <Box
              sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3,
                boxShadow: '0 12px 40px rgba(102, 126, 234, 0.3)',
              }}
            >
              <Typography sx={{ fontSize: '3rem' }}>📭</Typography>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: '#333' }}>
              No emails here
            </Typography>
            <Typography variant="body1" color="textSecondary" sx={{ textAlign: 'center', maxWidth: 400 }}>
              Your {getMailboxTitle(currentMailbox).toLowerCase()} is empty. Start composing to connect with your team!
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {emails.map((email, index) => (
              <Box
                key={email.id}
                sx={{
                  animation: `fadeSlideIn 0.4s ease-out ${index * 0.05}s both`,
                  '@keyframes fadeSlideIn': {
                    from: {
                      opacity: 0,
                      transform: 'translateY(20px)',
                    },
                    to: {
                      opacity: 1,
                      transform: 'translateY(0)',
                    },
                  },
                }}
              >
                <EmailItem
                  email={email}
                  onClick={() => handleEmailClick(email.id)}
                  onStar={() => toggleStar(email.id)}
                  onArchive={() => toggleArchive(email.id)}
                  onDelete={() => moveToTrash(email.id)}
                  onRestore={() => restoreFromTrash(email.id)}
                  currentMailbox={currentMailbox}
                />
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default EmailList;
