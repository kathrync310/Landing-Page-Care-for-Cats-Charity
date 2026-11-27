const EMAILJS_PUBLIC_KEY = "ZTaqG0OwgQtgPECe-";
const EMAILJS_SERVICE_ID = "service_ojdhgmf";
const EMAILJS_TEMPLATE_ID = "template_pvvkxkf";

const emailConfigured = ![
	EMAILJS_PUBLIC_KEY,
	EMAILJS_SERVICE_ID,
	EMAILJS_TEMPLATE_ID,
].some((value) => value.startsWith("YOUR_"));

if (emailConfigured && window.emailjs) {
	window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

function isValidEmail(value) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function showMessage(element, text, ok) {
	element.textContent = text;
	element.className = "msg " + (ok ? "ok" : "err");
}

document.querySelectorAll(".js-signup").forEach((form) => {
	const message = form.parentElement.querySelector(".msg");

	form.addEventListener("submit", async (event) => {
		event.preventDefault();

		const fields = form.elements;
		const email = fields.email.value.trim();
		const hasNameFields = Boolean(fields.first_name);

		if (
			hasNameFields &&
			(!fields.first_name.value.trim() || !fields.last_name.value.trim())
		) {
			return showMessage(
				message,
				"Please enter your first and last name.",
				false,
			);
		}

		if (!email) {
			return showMessage(message, "Please enter your email address.", false);
		}

		if (!isValidEmail(email)) {
			return showMessage(
				message,
				"That email doesn't look right. Example: name@example.com",
				false,
			);
		}

		if (!emailConfigured || !window.emailjs) {
			return showMessage(
				message,
				"Sign-up isn't connected yet, so nothing was sent. Add your EmailJS keys in script.js.",
				false,
			);
		}

		const button = form.querySelector("button");
		button.disabled = true;

		try {
			await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
				first_name: hasNameFields ? fields.first_name.value.trim() : "",
				last_name: hasNameFields ? fields.last_name.value.trim() : "",
				email: email,
				source: form.dataset.source,
			});

			showMessage(
				message,
				"Thanks for signing up! Welcome to the Care for Cats family.",
				true,
			);
			form.reset();

			if (form.dataset.redirect) {
				window.location.href = form.dataset.redirect;
			}
		} catch (error) {
			console.error("EmailJS sign-up failed:", error);
			const detail = error?.text || error?.message || String(error);
			const status = error?.status ? ` (${error.status})` : "";
			showMessage(
				message,
				`EmailJS couldn't send the signup${status}: ${detail}`,
				false,
			);
		} finally {
			button.disabled = false;
		}
	});
});

const donationForm = document.getElementById("donation-form");

if (donationForm) {
	const customInput = document.getElementById("custom");
	const customWrap = document.getElementById("custom-wrap");
	const donateMsg = document.getElementById("donate-msg");

	donationForm.addEventListener("change", () => {
		customWrap.hidden = donationForm.elements.amount.value !== "other";
	});

	donationForm.addEventListener("submit", (event) => {
		event.preventDefault();

		let amount = donationForm.elements.amount.value;

		if (!amount) {
			return showMessage(
				donateMsg,
				"Please choose a donation amount.",
				false,
			);
		}

		if (amount === "other") {
			amount = parseFloat(customInput.value);

			if (!(amount >= 1)) {
				return showMessage(
					donateMsg,
					"Please enter a custom amount of $1 or more.",
					false,
				);
			}
		}

		showMessage(
			donateMsg,
			"Thank you for your donation!",
			true,
		);
	});
}
