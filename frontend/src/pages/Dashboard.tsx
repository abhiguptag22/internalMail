import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useEmail } from '../context/EmailContext';
import Sidebar from '../components/Sidebar';
import EmailList from '../components/EmailList';
import EmailDetail from '../components/EmailDetail';
import ComposeEmail from '../components/ComposeEmail';
import { Mailbox } from '../api/email';

const Dashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { fetchEmails, fetchUnreadCount } = useEmail();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [composeOpen, setComposeOpen] = useState(false);
  const [currentMailbox, setCurrentMailbox] = useState<Mailbox>('inbox');

  useEffect(() => {
    fetchEmails(currentMailbox);
    fetchUnreadCount();
  }, [currentMailbox]);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const handleMailboxChange = (mailbox: Mailbox) => {
    setCurrentMailbox(mailbox);
    navigate('/');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box display="flex" height="100vh" overflow="hidden">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onMailboxChange={handleMailboxChange}
        onCompose={() => setComposeOpen(true)}
        currentMailbox={currentMailbox}
        isMobile={isMobile}
      />
      
      <Box 
        flex={1} 
        display="flex" 
        flexDirection="column" 
        overflow="hidden"
        sx={{
          marginLeft: !isMobile && sidebarOpen ? 0 : 0,
          transition: 'margin 225ms cubic-bezier(0, 0, 0.2, 1) 0ms',
          width: '100%',
        }}
      >
        <Routes>
          <Route
            path="/"
            element={
              <EmailList
                onToggleSidebar={toggleSidebar}
                currentMailbox={currentMailbox}
              />
            }
          />
          <Route
            path="/email/:id"
            element={
              <EmailDetail
                onToggleSidebar={toggleSidebar}
                onCompose={() => setComposeOpen(true)}
              />
            }
          />
        </Routes>
      </Box>

      <ComposeEmail
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
      />
    </Box>
  );
};

export default Dashboard;
