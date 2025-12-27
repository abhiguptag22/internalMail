import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  IconButton,
  Chip,
  Typography,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import {
  Close,
  AttachFile,
  Send,
  SaveAlt,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useEmail } from '../context/EmailContext';
import { authAPI, User } from '../api/auth';

interface ComposeEmailProps {
  open: boolean;
  onClose: () => void;
  replyTo?: {
    subject: string;
    sender: string;
    body: string;
  };
}

const ComposeEmail: React.FC<ComposeEmailProps> = ({ open, onClose, replyTo }) => {
  const { sendEmail, saveDraft } = useEmail();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [toUsers, setToUsers] = useState<User[]>([]);
  const [ccUsers, setCcUsers] = useState<User[]>([]);
  const [bccUsers, setBccUsers] = useState<User[]>([]);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);

  useEffect(() => {
    if (open) {
      loadUsers();
      if (replyTo) {
        setSubject(replyTo.subject.startsWith('Re: ') ? replyTo.subject : `Re: ${replyTo.subject}`);
        setBody(`\n\n--- Original Message ---\nFrom: ${replyTo.sender}\n\n${replyTo.body}`);
      }
    }
  }, [open, replyTo]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await authAPI.getUsers();
      setUsers(data.results || data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSubject('');
    setBody('');
    setToUsers([]);
    setCcUsers([]);
    setBccUsers([]);
    setAttachments([]);
    setShowCc(false);
    setShowBcc(false);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments([...attachments, ...Array.from(e.target.files)]);
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if (toUsers.length === 0) {
      alert('Please add at least one recipient');
      return;
    }

    setSending(true);
    try {
      await sendEmail({
        subject,
        body,
        to_users: toUsers.map(u => u.id),
        cc_users: ccUsers.map(u => u.id),
        bcc_users: bccUsers.map(u => u.id),
        attachments,
        is_draft: false,
      });
      handleClose();
    } catch (error) {
      console.error('Failed to send email:', error);
      alert('Failed to send email');
    } finally {
      setSending(false);
    }
  };

  const handleSaveDraft = async () => {
    setSending(true);
    try {
      await saveDraft({
        subject,
        body,
        to_users: toUsers.map(u => u.id),
        cc_users: ccUsers.map(u => u.id),
        bcc_users: bccUsers.map(u => u.id),
        attachments,
        is_draft: true,
      });
      handleClose();
    } catch (error) {
      console.error('Failed to save draft:', error);
      alert('Failed to save draft');
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      fullScreen={window.innerWidth < 600}
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 4 },
          overflow: 'hidden',
        },
      }}
    >
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          p: 3,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" sx={{ color: 'white', fontWeight: 700 }}>
            New Message
          </Typography>
          <IconButton
            onClick={handleClose}
            sx={{
              color: 'white',
              '&:hover': { background: 'rgba(255,255,255,0.2)' },
            }}
          >
            <Close />
          </IconButton>
        </Box>
      </Box>

      <DialogContent
        sx={{
          p: 3,
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        }}
      >
        <Box display="flex" flexDirection="column" gap={2.5}>
          {/* To Field */}
          <Autocomplete
            multiple
            options={users}
            getOptionLabel={(option) => `${option.first_name} ${option.last_name} (${option.email})`.trim()}
            value={toUsers}
            onChange={(_, newValue) => setToUsers(newValue)}
            loading={loading}
            renderInput={(params) => (
              <TextField
                {...params}
                label="To"
                placeholder="Select recipients"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    background: 'rgba(255,255,255,0.9)',
                    borderRadius: 2,
                  },
                }}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading ? <CircularProgress size={20} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />

          {/* CC/BCC Toggle */}
          <Box>
            {!showCc && (
              <Button
                size="small"
                onClick={() => setShowCc(true)}
                sx={{
                  color: '#667eea',
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { background: 'rgba(102, 126, 234, 0.1)' },
                }}
              >
                Add CC
              </Button>
            )}
            {!showBcc && (
              <Button
                size="small"
                onClick={() => setShowBcc(true)}
                sx={{
                  color: '#667eea',
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { background: 'rgba(102, 126, 234, 0.1)' },
                }}
              >
                Add BCC
              </Button>
            )}
          </Box>

          {/* CC Field */}
          {showCc && (
            <Autocomplete
              multiple
              options={users}
              getOptionLabel={(option) => `${option.first_name} ${option.last_name} (${option.email})`.trim()}
              value={ccUsers}
              onChange={(_, newValue) => setCcUsers(newValue)}
              loading={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="CC"
                  placeholder="Select CC recipients"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      background: 'rgba(255,255,255,0.9)',
                      borderRadius: 2,
                    },
                  }}
                />
              )}
            />
          )}

          {/* BCC Field */}
          {showBcc && (
            <Autocomplete
              multiple
              options={users}
              getOptionLabel={(option) => `${option.first_name} ${option.last_name} (${option.email})`.trim()}
              value={bccUsers}
              onChange={(_, newValue) => setBccUsers(newValue)}
              loading={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="BCC"
                  placeholder="Select BCC recipients"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      background: 'rgba(255,255,255,0.9)',
                      borderRadius: 2,
                    },
                  }}
                />
              )}
            />
          )}

          {/* Subject */}
          <TextField
            fullWidth
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255,255,255,0.9)',
                borderRadius: 2,
              },
            }}
          />

          {/* Body */}
          <TextField
            fullWidth
            label="Message"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            multiline
            rows={12}
            placeholder="Compose your email..."
            sx={{
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255,255,255,0.9)',
                borderRadius: 2,
              },
            }}
          />

          {/* Attachments */}
          {attachments.length > 0 && (
            <Box
              sx={{
                p: 2.5,
                background: 'rgba(255,255,255,0.9)',
                borderRadius: 2,
                border: '1px solid rgba(102, 126, 234, 0.2)',
              }}
            >
              <Typography variant="subtitle2" gutterBottom fontWeight={700} color="#2c3e50">
                Attachments ({attachments.length})
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1}>
                {attachments.map((file, index) => (
                  <Chip
                    key={index}
                    label={`${file.name} (${(file.size / 1024).toFixed(2)} KB)`}
                    onDelete={() => handleRemoveAttachment(index)}
                    deleteIcon={<DeleteIcon />}
                    icon={<AttachFile />}
                    sx={{
                      background: 'linear-gradient(135deg, rgba(7, 15, 52, 0.1) 0%, rgba(33, 31, 34, 0.1) 100%)',
                      border: '1px solid rgba(102, 126, 234, 0.2)',
                      '& .MuiChip-icon': { color: '#667eea' },
                      '&:hover': { background: 'rgba(102, 126, 234, 0.2)' },
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          justifyContent: 'space-between',
          px: 3,
          py: 2.5,
          background: 'rgba(255,255,255,0.95)',
        }}
      >
        <Box>
          <Button
            component="label"
            startIcon={<AttachFile />}
            disabled={sending}
            sx={{
              color: '#667eea',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { background: 'rgba(102, 126, 234, 0.1)' },
            }}
          >
            Attach
            <input
              type="file"
              hidden
              multiple
              onChange={handleFileChange}
            />
          </Button>
        </Box>
        <Box display="flex" gap={1.5}>
          <Button
            onClick={handleSaveDraft}
            startIcon={<SaveAlt />}
            disabled={sending}
            sx={{
              color: '#667eea',
              borderColor: '#667eea',
              textTransform: 'none',
              fontWeight: 600,
              px: 3,
              '&:hover': {
                background: 'rgba(102, 126, 234, 0.1)',
                borderColor: '#667eea',
              },
            }}
            variant="outlined"
          >
            Save Draft
          </Button>
          <Button
            onClick={handleSend}
            startIcon={<Send />}
            disabled={sending || toUsers.length === 0}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              textTransform: 'none',
              fontWeight: 600,
              px: 4,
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
            variant="contained"
          >
            {sending ? 'Sending...' : 'Send'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ComposeEmail;
