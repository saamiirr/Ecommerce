import { ConfigService } from '@nestjs/config';
import { BadRequestException, Injectable } from '@nestjs/common';

import nodemailer from 'nodemailer';
import Mail from 'nodemailer/lib/mailer/index.js';

@Injectable()
export class EmailService {
  private APPLICATION_NAME: string;
  private EMAIL_APP_PASSWORD: string;
  private EMAIL_APP: string;
  constructor(private readonly configService: ConfigService) {
    this.APPLICATION_NAME = this.configService.get<string>(
      'APPLICATION_NAME',
    ) as string;
    this.EMAIL_APP_PASSWORD = this.configService.get<string>(
      'EMAIL_APP_PASSWORD',
    ) as string;
    this.EMAIL_APP = this.configService.get<string>('EMAIL_APP') as string;
  }

  async sendEmail({
    to,
    cc,
    bcc,
    subject,
    html,
    attachments = [],
  }: Mail.Options): Promise<void> {
    if (!to && !cc && !bcc) {
      throw new BadRequestException('Invalid Recipient');
    }

    if (!(html as string)?.length && attachments?.length) {
      throw new BadRequestException('Invalid mail content');
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.EMAIL_APP,
        pass: this.EMAIL_APP_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${this.APPLICATION_NAME}" <${this.EMAIL_APP}>`,
      to,

      subject,
      html,
      attachments,
    });

    console.log('Message sent: %s', info.messageId);
  }

  emailTemplate({ code, title }: { code: number; title: string }): string {
    return `
  <!DOCTYPE html>
  <html lang="en"> 
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>${title}</title>
  </head>
  <body style="margin:0; padding:0; font-family:Arial, sans-serif; background-color:#f4f4f4;">
    
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4; padding:20px;">
      <tr>
        <td align="center">
          
          <table width="500" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; padding:20px;">
            
            <tr>
              <td align="center" style="font-size:24px; font-weight:bold; color:#333;">
                ${title}
              </td>
            </tr>

            <tr>
              <td align="center" style="padding:20px 0; font-size:16px; color:#555;">
                Use the verification code below to complete your action:
              </td>
            </tr>

            <tr>
              <td align="center">
                <div style="
                  display:inline-block;
                  padding:15px 30px;
                  font-size:28px;
                  font-weight:bold;
                  letter-spacing:5px;
                  color:#ffffff;
                  background-color:#4CAF50;
                  border-radius:6px;
                ">
                  ${code}
                </div>
              </td>
            </tr>

            <tr>
              <td align="center" style="padding-top:20px; font-size:14px; color:#888;">
                This code will expire soon. If you didn’t request this, please ignore this email.
              </td>
            </tr>

          </table>

          <p style="font-size:12px; color:#aaa; margin-top:10px;">
            © ${new Date().getFullYear()} Your App. All rights reserved.
          </p>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `;
  }
}
