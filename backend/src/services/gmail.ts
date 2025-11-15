import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

class GmailService {
  private oauth2Client: OAuth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
  }

  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  async getTokenFromCode(code: string) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      return tokens;
    } catch (error) {
      console.error('Error getting tokens:', error);
      throw new Error('Failed to exchange authorization code for tokens');
    }
  }

  async fetchEmails(accessToken: string, maxResults: number = 100, query?: string) {
    try {
      this.oauth2Client.setCredentials({ access_token: accessToken });
      const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });

      // Build search query for government-related emails
      const searchQuery = query || this.buildGovernmentEmailQuery();

      // List messages
      const listResponse = await gmail.users.messages.list({
        userId: 'me',
        maxResults: maxResults,
        q: searchQuery
      });

      const messages = listResponse.data.messages || [];
      const emails: EmailData[] = [];

      // Fetch full content of each message
      for (const message of messages) {
        try {
          const fullMessage = await gmail.users.messages.get({
            userId: 'me',
            id: message.id!,
            format: 'full'
          });

          const email = this.parseEmailMessage(fullMessage.data);
          if (email) {
            emails.push(email);
          }
        } catch (error) {
          console.error(`Error fetching message ${message.id}:`, error);
        }
      }

      return emails;
    } catch (error) {
      console.error('Error fetching emails:', error);
      throw new Error('Failed to fetch emails from Gmail');
    }
  }

  private buildGovernmentEmailQuery(): string {
    // Search for emails from NZ government domains and related keywords
    const govDomains = [
      'govt.nz',
      'police.govt.nz',
      'corrections.govt.nz',
      'justice.govt.nz',
      'msd.govt.nz',
      'orangatamariki.govt.nz',
      'health.govt.nz',
      'acc.co.nz',
      'education.govt.nz',
      'ird.govt.nz',
      'mbie.govt.nz',
      'dia.govt.nz',
      'customs.govt.nz',
      'immigration.govt.nz'
    ];

    const keywords = [
      'police',
      'corrections',
      'ministry',
      'department',
      'officer',
      'case number',
      'investigation',
      'complaint',
      'incident'
    ];

    // Combine domains and keywords into search query
    const domainQuery = govDomains.map(d => `from:*@${d}`).join(' OR ');
    const keywordQuery = keywords.map(k => `"${k}"`).join(' OR ');

    return `(${domainQuery}) OR (${keywordQuery})`;
  }

  private parseEmailMessage(message: any): EmailData | null {
    try {
      const headers = message.payload.headers;

      const getHeader = (name: string) => {
        const header = headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase());
        return header ? header.value : '';
      };

      const subject = getHeader('Subject');
      const from = getHeader('From');
      const to = getHeader('To');
      const date = getHeader('Date');

      // Extract email body
      let body = '';
      if (message.payload.body.data) {
        body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
      } else if (message.payload.parts) {
        body = this.extractBodyFromParts(message.payload.parts);
      }

      return {
        id: message.id,
        threadId: message.threadId,
        subject: subject,
        from: from,
        to: to,
        date: date,
        snippet: message.snippet,
        body: body,
        internalDate: message.internalDate
      };
    } catch (error) {
      console.error('Error parsing email message:', error);
      return null;
    }
  }

  private extractBodyFromParts(parts: any[]): string {
    let body = '';

    for (const part of parts) {
      if (part.mimeType === 'text/plain' && part.body.data) {
        body += Buffer.from(part.body.data, 'base64').toString('utf-8');
      } else if (part.mimeType === 'text/html' && part.body.data && !body) {
        // Use HTML if no plain text available
        body += Buffer.from(part.body.data, 'base64').toString('utf-8');
      } else if (part.parts) {
        body += this.extractBodyFromParts(part.parts);
      }
    }

    return body;
  }

  async searchEmailsByKeywords(accessToken: string, keywords: string[]): Promise<EmailData[]> {
    const query = keywords.map(k => `"${k}"`).join(' OR ');
    return this.fetchEmails(accessToken, 100, query);
  }

  async getEmailsByDateRange(
    accessToken: string,
    startDate: string,
    endDate: string
  ): Promise<EmailData[]> {
    const query = `after:${startDate} before:${endDate}`;
    return this.fetchEmails(accessToken, 500, query);
  }
}

interface EmailData {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  snippet: string;
  body: string;
  internalDate: string;
}

export default new GmailService();
