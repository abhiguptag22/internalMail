import api from './axios';

export interface Email {
  id: number;
  sender: number;
  sender_email: string;
  sender_name: string;
  subject: string;
  body: string;
  created_at: string;
  is_draft: boolean;
  recipient_info?: {
    is_read: boolean;
    is_starred: boolean;
    is_archived: boolean;
    recipient_type: string;
  };
  has_attachments: boolean;
  recipients?: EmailRecipient[];
  attachments?: Attachment[];
}

export interface EmailRecipient {
  id: number;
  user: number;
  user_email: string;
  user_name: string;
  recipient_type: 'to' | 'cc' | 'bcc';
  is_read: boolean;
  is_starred: boolean;
  is_archived: boolean;
  is_deleted: boolean;
  read_at?: string;
}

export interface Attachment {
  id: number;
  filename: string;
  file: string;
  file_size: number;
  uploaded_at: string;
}

export interface EmailCreateData {
  subject: string;
  body: string;
  to_users: number[];
  cc_users?: number[];
  bcc_users?: number[];
  attachments?: File[];
  is_draft: boolean;
}

export type Mailbox = 'inbox' | 'sent' | 'drafts' | 'starred' | 'archived' | 'trash';

export const emailAPI = {
  getEmails: async (mailbox: Mailbox = 'inbox') => {
    const response = await api.get('/emails/', {
      params: { mailbox },
    });
    return response.data;
  },

  getEmail: async (id: number) => {
    const response = await api.get(`/emails/${id}/`);
    return response.data;
  },

  createEmail: async (data: EmailCreateData) => {
    const formData = new FormData();
    formData.append('subject', data.subject);
    formData.append('body', data.body);
    formData.append('is_draft', String(data.is_draft));

    data.to_users.forEach((userId) => {
      formData.append('to_users', String(userId));
    });

    data.cc_users?.forEach((userId) => {
      formData.append('cc_users', String(userId));
    });

    data.bcc_users?.forEach((userId) => {
      formData.append('bcc_users', String(userId));
    });

    data.attachments?.forEach((file) => {
      formData.append('attachments', file);
    });

    const response = await api.post('/emails/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  toggleStar: async (id: number) => {
    const response = await api.post(`/emails/${id}/star/`);
    return response.data;
  },

  toggleArchive: async (id: number) => {
    const response = await api.post(`/emails/${id}/archive/`);
    return response.data;
  },

  moveToTrash: async (id: number) => {
    const response = await api.post(`/emails/${id}/trash/`);
    return response.data;
  },

  restoreFromTrash: async (id: number) => {
    const response = await api.post(`/emails/${id}/restore/`);
    return response.data;
  },

  permanentDelete: async (id: number) => {
    const response = await api.delete(`/emails/${id}/delete/`);
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/emails/unread-count/');
    return response.data;
  },
};
