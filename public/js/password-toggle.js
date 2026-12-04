document.addEventListener('DOMContentLoaded', () => {
    const passwordInputs = document.querySelectorAll(
        'input[type="password"][name="password"], input[type="password"][name="confirmPassword"]'
    );

    passwordInputs.forEach((input) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'password-field';

        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);

        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'password-toggle';
        toggle.setAttribute('aria-label', 'Show password');
        toggle.setAttribute('aria-pressed', 'false');
        toggle.title = 'Show password';

        const eyeIcon = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            </svg>
        `;

        const eyeOffIcon = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 3l18 18"></path>
                <path d="M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8"></path>
                <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.4 0 2.7-.4 3.8-.9"></path>
                <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"></path>
            </svg>
        `;

        toggle.innerHTML = eyeIcon;
        wrapper.appendChild(toggle);

        toggle.addEventListener('click', () => {
            const isHidden = input.type === 'password';

            input.type = isHidden ? 'text' : 'password';
            toggle.innerHTML = isHidden ? eyeOffIcon : eyeIcon;

            toggle.setAttribute(
                'aria-label',
                isHidden ? 'Hide password' : 'Show password'
            );

            toggle.setAttribute(
                'aria-pressed',
                String(isHidden)
            );

            toggle.title = isHidden ? 'Hide password' : 'Show password';
        });
    });

    // Validate that both password fields match
    const form = document.querySelector('form[action="/register"]');
    const password = form?.querySelector('#password');
    const confirmPassword = form?.querySelector('#confirmPassword');

    if (form && password && confirmPassword) {
        const validateMatch = () => {
            if (
                confirmPassword.value &&
                password.value !== confirmPassword.value
            ) {
                confirmPassword.setCustomValidity('Passwords do not match.');
            } else {
                confirmPassword.setCustomValidity('');
            }
        };

        password.addEventListener('input', validateMatch);
        confirmPassword.addEventListener('input', validateMatch);
        form.addEventListener('submit', validateMatch);
    }
});