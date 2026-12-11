import type { APIRoute } from 'astro';
import { Resend } from 'resend';

export const prerender = false;

const redirectToForm = (returnTo: '/' | '/visit', status: 'invalid' | 'error') =>
	new Response(null, {
		status: 303,
		headers: { Location: `${returnTo}?contact=${status}#contact` },
	});

const readText = (form: FormData, key: string) => {
	const value = form.get(key);
	return typeof value === 'string' ? value.trim() : '';
};

export const POST: APIRoute = async ({ request }) => {
	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return redirectToForm('/', 'invalid');
	}

	const returnTo = readText(form, 'returnTo') === '/visit' ? '/visit' : '/';
	const name = readText(form, 'name').replace(/[\r\n]+/g, ' ');
	const email = readText(form, 'email');
	const message = readText(form, 'message');

	if (readText(form, 'website')) {
		console.warn('Rejected contact form submission triggered the honeypot.');
		return redirectToForm(returnTo, 'invalid');
	}

	if (
		!name ||
		name.length > 100 ||
		!email ||
		email.length > 254 ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
		!message ||
		message.length > 5000
	) {
		return redirectToForm(returnTo, 'invalid');
	}

	const apiKey = import.meta.env.RESEND_API_KEY;
	const recipient = import.meta.env.CONTACT_TO_EMAIL;
	const sender = import.meta.env.CONTACT_FROM_EMAIL;

	if (!apiKey || !recipient || !sender) {
		console.error('Contact form is missing RESEND_API_KEY, CONTACT_TO_EMAIL, or CONTACT_FROM_EMAIL.');
		return redirectToForm(returnTo, 'error');
	}

	const resend = new Resend(apiKey);
	try {
		const { error } = await resend.emails.send({
			from: sender,
			to: [recipient],
			replyTo: email,
			subject: `Website message from ${name}`,
			text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
		});

		if (error) {
			console.error('Resend failed to send the contact message:', error);
			return redirectToForm(returnTo, 'error');
		}
	} catch (error) {
		console.error('Resend request failed:', error);
		return redirectToForm(returnTo, 'error');
	}

	return new Response(null, {
		status: 303,
		headers: { Location: '/thank-you' },
	});
};
