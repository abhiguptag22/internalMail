import React, { createContext, useContext, useState, ReactNode } from 'react';
import { emailAPI, Email, Mailbox } from '../api/email';

interface EmailContextType {
  emails: Email[];
  currentEmail: Email | null;
  loading: boolean;
  currentMailbox: Mailbox;
  unreadCount: number;
  fetchEmails: (mailbox: Mailbox) => Promise<void>;
  fetchEmail: (id: number) => Promise<void>;
  sendEmail: (data: any) => Promise<void>;
  saveDraft: (data: any) => Promise<void>;
  toggleStar: (id: number) => Promise<void>;
  toggleArchive: (id: number) => Promise<void>;
  moveToTrash: (id: number) => Promise<void>;
  restoreFromTrash: (id: number) => Promise<void>;
  deleteEmail: (id: number) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
}

const EmailContext = createContext<EmailContextType | undefined>(undefined);

export const EmailProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [emails, setEmails] = useState<Email[]>([]);
  const [currentEmail, setCurrentEmail] = useState<Email | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentMailbox, setCurrentMailbox] = useState<Mailbox>('inbox');
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchEmails = async (mailbox: Mailbox) => {
    setLoading(true);
    try {
      const data = await emailAPI.getEmails(mailbox);
      setEmails(data.results || data);
      setCurrentMailbox(mailbox);
    } catch (error) {
      console.error('Failed to fetch emails:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmail = async (id: number) => {
    setLoading(true);
    try {
      const data = await emailAPI.getEmail(id);
      setCurrentEmail(data);
    } catch (error) {
      console.error('Failed to fetch email:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendEmail = async (data: any) => {
    await emailAPI.createEmail({ ...data, is_draft: false });
    await fetchEmails('sent');
    await fetchUnreadCount();
  };

  const saveDraft = async (data: any) => {
    await emailAPI.createEmail({ ...data, is_draft: true });
    await fetchEmails('drafts');
  };

  const toggleStar = async (id: number) => {
    await emailAPI.toggleStar(id);
    await fetchEmails(currentMailbox);
  };

  const toggleArchive = async (id: number) => {
    await emailAPI.toggleArchive(id);
    await fetchEmails(currentMailbox);
  };

  const moveToTrash = async (id: number) => {
    await emailAPI.moveToTrash(id);
    await fetchEmails(currentMailbox);
  };

  const restoreFromTrash = async (id: number) => {
    await emailAPI.restoreFromTrash(id);
    await fetchEmails(currentMailbox);
  };

  const deleteEmail = async (id: number) => {
    await emailAPI.permanentDelete(id);
    await fetchEmails(currentMailbox);
  };

  const fetchUnreadCount = async () => {
    try {
      const data = await emailAPI.getUnreadCount();
      setUnreadCount(data.unread_count);
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  };

  return (
    <EmailContext.Provider
      value={{
        emails,
        currentEmail,
        loading,
        currentMailbox,
        unreadCount,
        fetchEmails,
        fetchEmail,
        sendEmail,
        saveDraft,
        toggleStar,
        toggleArchive,
        moveToTrash,
        restoreFromTrash,
        deleteEmail,
        fetchUnreadCount,
      }}
    >
      {children}
    </EmailContext.Provider>
  );
};

export const useEmail = () => {
  const context = useContext(EmailContext);
  if (!context) {
    throw new Error('useEmail must be used within EmailProvider');
  }
  return context;
};
