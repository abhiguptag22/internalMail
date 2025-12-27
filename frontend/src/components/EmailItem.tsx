import {
  Box,
  Typography,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Star,
  StarBorder,
  Archive,
  Delete,
  AttachFile,
  RestoreFromTrash,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { Email, Mailbox } from '../api/email';

interface EmailItemProps {
  email: Email;
  onClick: () => void;
  onStar: (e: React.MouseEvent) => void;
  onArchive: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onRestore: (e: React.MouseEvent) => void;
  currentMailbox: Mailbox;
}

const EmailItem: React.FC<EmailItemProps> = ({
  email,
  onClick,
  onStar,
  onArchive,
  onDelete,
  onRestore,
  currentMailbox,
}) => {
  const isRead = email.recipient_info?.is_read ?? true;
  const isStarred = email.recipient_info?.is_starred ?? false;

  const handleStarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onStar(e);
  };

  const handleArchiveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onArchive(e);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(e);
  };

  const handleRestoreClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRestore(e);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return format(date, 'HH:mm');
    } else if (date.getFullYear() === now.getFullYear()) {
      return format(date, 'MMM dd');
    } else {
      return format(date, 'MM/dd/yyyy');
    }
  };

  const getSenderName = () => {
    if (currentMailbox === 'sent') {
      const recipients = email.recipients || [];
      if (recipients.length > 0) {
        const toRecipients = recipients.filter(r => r.recipient_type === 'to');
        if (toRecipients.length > 0) {
          return `To: ${toRecipients[0].user_name || toRecipients[0].user_email}`;
        }
      }
      return 'To: (no recipients)';
    }
    return email.sender_name || email.sender_email;
  };

  return (
    <Box
      onClick={onClick}
      sx={{
        background: isRead
          ? 'rgba(255,255,255,0.7)'
          : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
        backdropFilter: 'blur(10px)',
        borderRadius: 3,
        p: 2.5,
        cursor: 'pointer',
        border: '1px solid',
        borderColor: isRead ? 'rgba(0,0,0,0.05)' : 'rgba(102, 126, 234, 0.2)',
        boxShadow: isRead
          ? '0 2px 8px rgba(0,0,0,0.04)'
          : '0 4px 16px rgba(102, 126, 234, 0.12)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: 4,
          height: '100%',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          opacity: isRead ? 0 : 1,
          transition: 'opacity 0.3s ease',
        },
        '&:hover': {
          transform: 'translateY(-4px) scale(1.01)',
          boxShadow: '0 12px 32px rgba(102, 126, 234, 0.2)',
          borderColor: 'rgba(102, 126, 234, 0.4)',
        },
      }}
    >
      <Box display="flex" alignItems="flex-start" gap={2}>
        {/* Avatar */}
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
          }}
        >
          {getSenderName()[0]?.toUpperCase() || 'U'}
        </Box>

        {/* Content */}
        <Box flex={1} minWidth={0}>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: isRead ? 500 : 700,
                color: '#2c3e50',
                fontSize: '1rem',
              }}
            >
              {getSenderName()}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Typography
                variant="caption"
                sx={{
                  color: '#7f8c8d',
                  fontWeight: 500,
                  fontSize: '0.8rem',
                }}
              >
                {formatDate(email.created_at)}
              </Typography>
              {email.has_attachments && (
                <AttachFile sx={{ fontSize: 16, color: '#95a5a6' }} />
              )}
            </Box>
          </Box>

          <Typography
            variant="body1"
            sx={{
              fontWeight: isRead ? 400 : 600,
              color: '#34495e',
              mb: 0.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {email.subject || '(no subject)'}
          </Typography>

          {email.body && (
            <Typography
              variant="body2"
              sx={{
                color: '#7f8c8d',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                lineHeight: 1.5,
              }}
            >
              {email.body}
            </Typography>
          )}

          {/* Actions */}
          <Box
            display="flex"
            gap={0.5}
            mt={1.5}
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton
              size="small"
              onClick={handleStarClick}
              sx={{
                color: isStarred ? '#f39c12' : '#95a5a6',
                '&:hover': {
                  background: 'rgba(243, 156, 18, 0.1)',
                  transform: 'scale(1.2)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {isStarred ? <Star fontSize="small" /> : <StarBorder fontSize="small" />}
            </IconButton>

            {currentMailbox === 'trash' ? (
              <IconButton
                size="small"
                onClick={handleRestoreClick}
                sx={{
                  color: '#95a5a6',
                  '&:hover': {
                    background: 'rgba(46, 204, 113, 0.1)',
                    color: '#2ecc71',
                    transform: 'scale(1.2)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <RestoreFromTrash fontSize="small" />
              </IconButton>
            ) : currentMailbox !== 'sent' && (
              <>
                <IconButton
                  size="small"
                  onClick={handleArchiveClick}
                  sx={{
                    color: '#95a5a6',
                    '&:hover': {
                      background: 'rgba(52, 152, 219, 0.1)',
                      color: '#3498db',
                      transform: 'scale(1.2)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Archive fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={handleDeleteClick}
                  sx={{
                    color: '#95a5a6',
                    '&:hover': {
                      background: 'rgba(231, 76, 60, 0.1)',
                      color: '#e74c3c',
                      transform: 'scale(1.2)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </>
            )}

            {email.is_draft && (
              <Chip
                label="Draft"
                size="small"
                sx={{
                  ml: 'auto',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                }}
              />
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default EmailItem;
