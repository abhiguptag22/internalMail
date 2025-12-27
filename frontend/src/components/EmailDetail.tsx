import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Toolbar,
  IconButton,
  Typography,
  CircularProgress,
  Paper,
  Divider,
  Chip,
  Button,
  TextField,
  Collapse,
} from '@mui/material';
import {
  ArrowBack,
  Star,
  StarBorder,
  Archive,
  Delete,
  Reply,
  Menu as MenuIcon,
  AttachFile,
  Download,
  Send,
  RestoreFromTrash,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useEmail } from '../context/EmailContext';
import { useAuth } from '../context/AuthContext';

interface EmailDetailProps {
  onToggleSidebar: () => void;
  onCompose: () => void;
}

const EmailDetail: React.FC<EmailDetailProps> = ({ onToggleSidebar }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentEmail, loading, fetchEmail, toggleStar, toggleArchive, moveToTrash, restoreFromTrash, sendEmail, currentMailbox } = useEmail();
  const [showReply, setShowReply] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (id) {
      fetchEmail(parseInt(id));
    }
  }, [id]);

  if (loading || !currentEmail) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  const isStarred = currentEmail.recipients?.find(r => r.user === user?.id)?.is_starred ?? false;
  const isSender = currentEmail.sender === user?.id;

  const handleBack = () => {
    navigate('/');
  };

  const handleStar = () => {
    toggleStar(currentEmail.id);
  };

  const handleArchive = () => {
    toggleArchive(currentEmail.id);
    navigate('/');
  };

  const handleDelete = () => {
    moveToTrash(currentEmail.id);
    navigate('/');
  };

  const handleRestore = () => {
    restoreFromTrash(currentEmail.id);
    navigate('/');
  };

  const handleReply = async () => {
    if (!replyBody.trim()) return;
    
    setSending(true);
    try {
      await sendEmail({
        subject: currentEmail.subject.startsWith('Re: ') ? currentEmail.subject : `Re: ${currentEmail.subject}`,
        body: replyBody,
        to_users: [currentEmail.sender],
        cc_users: [],
        bcc_users: [],
        attachments: [],
        is_draft: false,
      });
      setReplyBody('');
      setShowReply(false);
      navigate('/');
    } catch (error) {
      console.error('Failed to send reply:', error);
      alert('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
  };

  const getRecipientsList = (type: 'to' | 'cc' | 'bcc') => {
    return currentEmail.recipients
      ?.filter(r => r.recipient_type === type)
      .map(r => r.user_name || r.user_email)
      .join(', ');
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      }}
    >
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            onClick={onToggleSidebar}
            sx={{
              mr: 2,
              display: { md: 'none' },
              color: 'white',
              '&:hover': { background: 'rgba(255,255,255,0.2)' },
            }}
          >
            <MenuIcon />
          </IconButton>
          <IconButton
            edge="start"
            onClick={handleBack}
            sx={{
              mr: 2,
              color: 'white',
              '&:hover': { background: 'rgba(255,255,255,0.2)' },
            }}
          >
            <ArrowBack />
          </IconButton>
          <Box sx={{ flexGrow: 1 }} />
          {!isSender && (
            <>
              <IconButton
                onClick={handleStar}
                sx={{
                  color: isStarred ? '#f39c12' : 'white',
                  '&:hover': { background: 'rgba(255,255,255,0.2)' },
                }}
              >
                {isStarred ? <Star /> : <StarBorder />}
              </IconButton>
              {currentMailbox !== 'trash' && (
                <IconButton
                  onClick={handleArchive}
                  sx={{
                    color: 'white',
                    '&:hover': { background: 'rgba(255,255,255,0.2)' },
                  }}
                >
                  <Archive />
                </IconButton>
              )}
            </>
          )}
          {currentMailbox === 'trash' ? (
            <IconButton
              onClick={handleRestore}
              sx={{
                color: 'white',
                '&:hover': { background: 'rgba(255,255,255,0.2)' },
              }}
            >
              <RestoreFromTrash />
            </IconButton>
          ) : (
            <IconButton
              onClick={handleDelete}
              sx={{
                color: 'white',
                '&:hover': { background: 'rgba(255,255,255,0.2)' },
              }}
            >
              <Delete />
            </IconButton>
          )}
        </Toolbar>
      </Box>

      <Box flex={1} overflow="auto" p={{ xs: 2, sm: 3, md: 4 }}>
        <Paper
          elevation={0}
          sx={{
            maxWidth: '900px',
            mx: 'auto',
            p: { xs: 3, sm: 4, md: 5 },
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: 4,
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            border: '1px solid rgba(255,255,255,0.3)',
          }}
        >
          {/* Subject */}
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              fontSize: { xs: '1.5rem', sm: '2rem' },
              fontWeight: 700,
              color: '#2c3e50',
              mb: 2,
            }}
          >
            {currentEmail.subject || '(no subject)'}
          </Typography>

          {currentEmail.is_draft && (
            <Chip
              label="Draft"
              sx={{
                mb: 2,
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                color: 'white',
                fontWeight: 600,
              }}
            />
          )}

          <Divider sx={{ my: 3, borderColor: 'rgba(0,0,0,0.08)' }} />

          {/* Sender Info */}
          <Box display="flex" alignItems="flex-start" mb={3}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '1.5rem',
                mr: 2,
                boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
              }}
            >
              {currentEmail.sender_name[0]?.toUpperCase() || 'U'}
            </Box>
            <Box flex={1}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap">
                <Box>
                  <Typography variant="subtitle1" fontWeight={700} color="#2c3e50">
                    {currentEmail.sender_name}
                  </Typography>
                  <Typography variant="body2" color="#7f8c8d">
                    {currentEmail.sender_email}
                  </Typography>
                </Box>
                <Typography variant="caption" color="#7f8c8d" fontWeight={500}>
                  {formatDateTime(currentEmail.created_at)}
                </Typography>
              </Box>

              {/* Recipients */}
              {getRecipientsList('to') && (
                <Typography variant="body2" color="#7f8c8d" sx={{ mt: 1.5 }}>
                  <strong style={{ color: '#34495e' }}>To:</strong> {getRecipientsList('to')}
                </Typography>
              )}
              {getRecipientsList('cc') && (
                <Typography variant="body2" color="#7f8c8d">
                  <strong style={{ color: '#34495e' }}>CC:</strong> {getRecipientsList('cc')}
                </Typography>
              )}
            </Box>
          </Box>

          <Divider sx={{ my: 3, borderColor: 'rgba(0,0,0,0.08)' }} />

          {/* Email Body */}
          <Box sx={{ mb: 4 }}>
            <Typography
              variant="body1"
              component="div"
              sx={{
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                lineHeight: 1.8,
                color: '#34495e',
                fontSize: '1rem',
              }}
            >
              {currentEmail.body}
            </Typography>
          </Box>

          {/* Attachments */}
          {currentEmail.attachments && currentEmail.attachments.length > 0 && (
            <>
              <Divider sx={{ my: 3, borderColor: 'rgba(0,0,0,0.08)' }} />
              <Box>
                <Typography variant="subtitle2" gutterBottom fontWeight={700} color="#2c3e50">
                  Attachments ({currentEmail.attachments.length})
                </Typography>
                {currentEmail.attachments.map((attachment) => (
                  <Box
                    key={attachment.id}
                    sx={{
                      p: 2.5,
                      mb: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'rgba(102, 126, 234, 0.05)',
                      borderRadius: 2,
                      border: '1px solid rgba(102, 126, 234, 0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'rgba(102, 126, 234, 0.08)',
                        borderColor: 'rgba(102, 126, 234, 0.3)',
                        transform: 'translateX(4px)',
                      },
                    }}
                  >
                    <Box display="flex" alignItems="center">
                      <AttachFile sx={{ mr: 2, color: '#667eea' }} />
                      <Box>
                        <Typography variant="body2" fontWeight={600} color="#2c3e50">
                          {attachment.filename}
                        </Typography>
                        <Typography variant="caption" color="#7f8c8d">
                          {(attachment.file_size / 1024).toFixed(2)} KB
                        </Typography>
                      </Box>
                    </Box>
                    <IconButton
                      component="a"
                      href={`http://localhost:8001${attachment.file}`}
                      download
                      target="_blank"
                      size="small"
                      sx={{
                        color: '#667eea',
                        '&:hover': {
                          background: 'rgba(102, 126, 234, 0.15)',
                          transform: 'scale(1.1)',
                        },
                      }}
                    >
                      <Download />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            </>
          )}

          {/* Inline Reply */}
          {!isSender && !currentEmail.is_draft && currentMailbox !== 'trash' && (
            <Box mt={4}>
              {!showReply ? (
                <Button
                  variant="contained"
                  startIcon={<Reply />}
                  onClick={() => setShowReply(true)}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '1rem',
                    boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  Reply
                </Button>
              ) : (
                <Collapse in={showReply}>
                  <Box
                    sx={{
                      p: 3,
                      background: 'rgba(102, 126, 234, 0.05)',
                      borderRadius: 3,
                      border: '1px solid rgba(102, 126, 234, 0.2)',
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700} color="#2c3e50" mb={2}>
                      Reply to {currentEmail.sender_name}
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={6}
                      placeholder="Type your reply..."
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                          background: 'white',
                          borderRadius: 2,
                        },
                      }}
                    />
                    <Box display="flex" gap={2}>
                      <Button
                        variant="contained"
                        startIcon={<Send />}
                        onClick={handleReply}
                        disabled={sending || !replyBody.trim()}
                        sx={{
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          color: 'white',
                          px: 4,
                          py: 1.2,
                          borderRadius: 2,
                          fontWeight: 600,
                          textTransform: 'none',
                          boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                            boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                          },
                          '&:disabled': {
                            background: '#ccc',
                            color: '#999',
                          },
                        }}
                      >
                        {sending ? 'Sending...' : 'Send Reply'}
                      </Button>
                      <Button
                        variant="outlined"
                        onClick={() => {
                          setShowReply(false);
                          setReplyBody('');
                        }}
                        sx={{
                          borderColor: '#667eea',
                          color: '#667eea',
                          px: 3,
                          py: 1.2,
                          borderRadius: 2,
                          fontWeight: 600,
                          textTransform: 'none',
                          '&:hover': {
                            background: 'rgba(102, 126, 234, 0.1)',
                            borderColor: '#667eea',
                          },
                        }}
                      >
                        Cancel
                      </Button>
                    </Box>
                  </Box>
                </Collapse>
              )}
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default EmailDetail;
