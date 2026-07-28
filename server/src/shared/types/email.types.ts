
export type EmailTemplate = {
    subject: string;
    html: string;
    text: string;
}

export type SendEmailOptions = {
    to: string | string[];
    replyTo?: string;
} & EmailTemplate

export type EmailButton = {
    label: string;
    url: string;
    color?: string;
}

export type EmailLayoutOptions = {
    heading: string;
    preheader: string;
    paragraphs: string[];
    button?: EmailButton;
    footnotes?: string[];
    alert?: string;
}

export type NewDeviceLoginInfo = {
    userAgent: string;
    ip: string;
    time: Date;
}

export type AppointmentEmailInfo = {
    appointmentId: string;
    recipientName: string;
    patientName: string;
    dentistName: string;
    scheduledAt: Date;
    duration: number;
    serviceName: string;
}
