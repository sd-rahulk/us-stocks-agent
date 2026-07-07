import { Resend } from 'resend';
import { NEWS_SUMMARY_EMAIL_TEMPLATE, WELCOME_EMAIL_TEMPLATE } from '@/lib/resend/templates';

const resend = new Resend(process.env.RESEND_API_KEY);

const getFromEmail = (name: string) => {
    const fromEmail = process.env.RESEND_FROM_EMAIL;

    if(!fromEmail) throw new Error('RESEND_FROM_EMAIL must be set within .env');

    return `"${name}" <${fromEmail}>`;
}

const sendEmail = async ({
    fromName,
    to,
    subject,
    text,
    html,
}: {
    fromName: string;
    to: string;
    subject: string;
    text: string;
    html: string;
}) => {
    if(!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY must be set within .env');

    const { error } = await resend.emails.send({
        from: getFromEmail(fromName),
        to,
        subject,
        text,
        html,
    });

    if(error) throw new Error(`Resend email failed: ${error.message}`);
}

export const sendWelcomeEmail = async ({ email, name, intro }: WelcomeEmailData) => {
    const htmlTemplate = WELCOME_EMAIL_TEMPLATE
        .replace('{{name}}', name)
        .replace('{{intro}}', intro);

    await sendEmail({
        fromName: 'Signalist',
        to: email,
        subject: 'Welcome to Signalist - your stock market toolkit is ready!',
        text: 'Thanks for joining Signalist',
        html: htmlTemplate,
    });
}

export const sendNewsSummaryEmail = async (
    { email, date, newsContent }: { email: string; date: string; newsContent: string }
): Promise<void> => {
    const htmlTemplate = NEWS_SUMMARY_EMAIL_TEMPLATE
        .replace('{{date}}', date)
        .replace('{{newsContent}}', newsContent);

    await sendEmail({
        fromName: 'Signalist News',
        to: email,
        subject: `Market News Summary Today - ${date}`,
        text: "Today's market news summary from Signalist",
        html: htmlTemplate,
    });
};
