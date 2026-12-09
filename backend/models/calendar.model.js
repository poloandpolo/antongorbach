import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';

const backendDir = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '..'
);

const credentialsPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS;

const calendarId = process.env.GOOGLE_CALENDAR_ID;

const timeZone =
    process.env.APPOINTMENT_TIMEZONE || 'America/Mexico_City';

const DAILY_SLOTS = [
    { start: '09:00', end: '12:30' },
    { start: '12:30', end: '16:00' },
    { start: '16:00', end: '19:30' },
    { start: '19:30', end: '23:00' },
];

if (!credentialsPath) {
    throw new Error(
        'Falta GOOGLE_APPLICATION_CREDENTIALS en el entorno del backend.'
    );
}

if (!calendarId) {
    throw new Error(
        'Falta GOOGLE_CALENDAR_ID en el entorno del backend.'
    );
}

const keyFile = path.isAbsolute(credentialsPath)
    ? credentialsPath
    : path.resolve(backendDir, credentialsPath);

const auth = new google.auth.GoogleAuth({
    keyFile,
    scopes: [
        'https://www.googleapis.com/auth/calendar.freebusy',
        'https://www.googleapis.com/auth/calendar.events',
    ],
});

const calendar = google.calendar({
    version: 'v3',
    auth,
});

function isValidDate(value) {
    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const [year, month, day] = value.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    return parsed.toISOString().slice(0, 10) === value;
}

function parseTime(time) {
    const [hour, minute] = time.split(':').map(Number);
    return { hour, minute };
}

// Convierte una hora local de la zona configurada a una fecha UTC.
function localTimeToDate(date, hour, minute = 0) {
    const [year, month, day] = date.split('-').map(Number);

    const targetAsUtc = Date.UTC(
        year,
        month - 1,
        day,
        hour,
        minute
    );

    let utcMilliseconds = targetAsUtc;

    for (let attempt = 0; attempt < 4; attempt += 1) {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23',
        }).formatToParts(new Date(utcMilliseconds));

        const values = Object.fromEntries(
            parts
                .filter(part => part.type !== 'literal')
                .map(part => [part.type, Number(part.value)])
        );

        const representedAsUtc = Date.UTC(
            values.year,
            values.month - 1,
            values.day,
            values.hour,
            values.minute,
            values.second
        );

        const difference = targetAsUtc - representedAsUtc;
        utcMilliseconds += difference;

        if (difference === 0) break;
    }

    return new Date(utcMilliseconds);
}

async function getBusyPeriods(dayStart, dayEnd) {
    const response = await calendar.freebusy.query({
        requestBody: {
            timeMin: dayStart.toISOString(),
            timeMax: dayEnd.toISOString(),
            timeZone,
            items: [{ id: calendarId }],
        },
    });

    const calendarData = response.data.calendars?.[calendarId];

    if (calendarData?.errors?.length) {
        throw new Error(
            `Google Calendar no pudo consultar el calendario: ${calendarData.errors[0].reason}`
        );
    }

    return calendarData?.busy || [];
}

async function findEventByReference(reference) {
    if (!reference) return null;

    const response = await calendar.events.list({
        calendarId,
        privateExtendedProperty: `bookingId=${reference}`,
        maxResults: 1,
        singleEvents: true,
    });

    return response.data.items?.[0] || null;
}

export async function getAvailableSlots(date) {
    if (!isValidDate(date)) {
        throw new Error(
            'La fecha debe tener el formato válido YYYY-MM-DD.'
        );
    }

    const dayStart = localTimeToDate(date, 9, 0);
    const dayEnd = localTimeToDate(date, 23, 0);
    const busyPeriods = await getBusyPeriods(dayStart, dayEnd);
    const now = Date.now();

    const availableSlots = [];

    for (const slot of DAILY_SLOTS) {
        const startParts = parseTime(slot.start);
        const endParts = parseTime(slot.end);

        const startDateTime = localTimeToDate(
            date,
            startParts.hour,
            startParts.minute
        );

        const endDateTime = localTimeToDate(
            date,
            endParts.hour,
            endParts.minute
        );

        // No ofrecer horarios cuyo inicio ya pasó.
        if (startDateTime.getTime() <= now) continue;

        const conflicts = busyPeriods.some(period => {
            const busyStart = new Date(period.start);
            const busyEnd = new Date(period.end);

            return (
                startDateTime < busyEnd &&
                endDateTime > busyStart
            );
        });

        if (!conflicts) {
            availableSlots.push({
                start: slot.start,
                end: slot.end,
                startDateTime: startDateTime.toISOString(),
                endDateTime: endDateTime.toISOString(),
            });
        }
    }

    return availableSlots;
}

export async function createAppointmentEvent({
    date,
    startTime,
    bookingId,
    name,
    email = '',
    phone = '',
}) {
    if (!isValidDate(date)) {
        throw new Error('La fecha de la cita no es válida.');
    }

    if (
        typeof startTime !== 'string' ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)
    ) {
        throw new Error('El horario de la cita no es válido.');
    }

    const normalizedName =
        typeof name === 'string' ? name.trim() : '';

    const normalizedEmail =
        typeof email === 'string' ? email.trim() : '';

    const normalizedPhone =
        typeof phone === 'string' ? phone.trim() : '';

    if (!normalizedName) {
        throw new Error('Falta el nombre para agendar la cita.');
    }

    if (bookingId) {
        const existingEvent = await findEventByReference(bookingId);

        if (existingEvent) {
            return existingEvent;
        }
    }

    const availableSlots = await getAvailableSlots(date);

    const selectedSlot = availableSlots.find(
        slot => slot.start === startTime
    );

    if (!selectedSlot) {
        const error = new Error(
            'El horario seleccionado ya no está disponible.'
        );
        error.status = 409;
        throw error;
    }

    const description = [
        'Cita prioritaria',
        bookingId ? `Referencia: ${bookingId}` : null,
        `Nombre: ${normalizedName}`,
        normalizedEmail ? `Correo: ${normalizedEmail}` : null,
        normalizedPhone ? `Teléfono: ${normalizedPhone}` : null,
    ]
        .filter(Boolean)
        .join('\n');

    const response = await calendar.events.insert({
        calendarId,
        sendUpdates: 'none',
        requestBody: {
            summary: `Cita prioritaria - ${normalizedName}`,
            description,
            start: {
                dateTime: selectedSlot.startDateTime,
                timeZone,
            },
            end: {
                dateTime: selectedSlot.endDateTime,
                timeZone,
            },
            ...(bookingId
                ? {
                      extendedProperties: {
                          private: {
                              bookingId,
                          },
                      },
                  }
                : {}),
        },
    });

    return response.data;
}