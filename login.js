/* ============================================
   LOGIN PAGE - JAVASCRIPT
   ============================================ */

class LoginManager {
    constructor() {
        this.form = document.getElementById('loginForm');
        this.emailInput = document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.togglePasswordBtn = document.getElementById('togglePassword');
        this.rememberCheckbox = document.getElementById('remember');
        this.successMessage = document.getElementById('successMessage');
        this.loginButton = this.form.querySelector('.login-button');

        this.init();
    }

    init() {
        // Event listeners
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.togglePasswordBtn.addEventListener('click', (e) => this.togglePasswordVisibility(e));
        this.emailInput.addEventListener('blur', () => this.validateEmail());
        this.passwordInput.addEventListener('blur', () => this.validatePassword());
        this.emailInput.addEventListener('input', () => this.clearError('email'));
        this.passwordInput.addEventListener('input', () => this.clearError('password'));

        // Load saved email if remembered
        this.loadSavedCredentials();
    }

    // Toggle Password Visibility
    togglePasswordVisibility(e) {
        e.preventDefault();
        const isPassword = this.passwordInput.type === 'password';
        this.passwordInput.type = isPassword ? 'text' : 'password';
        this.togglePasswordBtn.textContent = isPassword ? '🙈' : '👁';
    }

    // Email Validation
    validateEmail() {
        const email = this.emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            this.showError('email', 'Email is required');
            return false;
        }

        if (!emailRegex.test(email)) {
            this.showError('email', 'Please enter a valid email address');
            return false;
        }

        this.clearError('email');
        return true;
    }

    // Password Validation
    validatePassword() {
        const password = this.passwordInput.value;

        if (!password) {
            this.showError('password', 'Password is required');
            return false;
        }

        if (password.length < 6) {
            this.showError('password', 'Password must be at least 6 characters');
            return false;
        }

        this.clearError('password');
        return true;
    }

    // Show Error Message
    showError(field, message) {
        const errorElement = document.getElementById(`${field}Error`);
        const inputElement = field === 'email' ? this.emailInput : this.passwordInput;

        errorElement.textContent = message;
        errorElement.classList.add('show');
        inputElement.classList.add('error');
    }

    // Clear Error Message
    clearError(field) {
        const errorElement = document.getElementById(`${field}Error`);
        const inputElement = field === 'email' ? this.emailInput : this.passwordInput;

        errorElement.textContent = '';
        errorElement.classList.remove('show');
        inputElement.classList.remove('error');
    }

    // Form Submission
    async handleSubmit(e) {
        e.preventDefault();

        // Validate all fields
        const emailValid = this.validateEmail();
        const passwordValid = this.validatePassword();

        if (!emailValid || !passwordValid) {
            return;
        }

        // Show loading state
        this.setLoading(true);

        try {
            // Simulate API call
            await this.simulateLogin();

            // Save credentials if remembered
            if (this.rememberCheckbox.checked) {
                this.saveCredentials();
            } else {
                this.clearSavedCredentials();
            }

            // Show success message
            this.showSuccess();

            // Reset form
            setTimeout(() => {
                this.form.reset();
                this.setLoading(false);
                // In a real app, redirect to dashboard
                // window.location.href = '/dashboard';
            }, 2000);

        } catch (error) {
            this.setLoading(false);
            this.showError('email', 'Login failed. Please try again.');
            console.error('Login error:', error);
        }
    }

    // Simulate Login API Call
    simulateLogin() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve();
            }, 1500);
        });
    }

    // Set Loading State
    setLoading(isLoading) {
        if (isLoading) {
            this.loginButton.classList.add('loading');
            this.loginButton.disabled = true;
        } else {
            this.loginButton.classList.remove('loading');
            this.loginButton.disabled = false;
        }
    }

    // Show Success Message
    showSuccess() {
        this.successMessage.classList.add('show');
    }

    // Save Credentials to LocalStorage
    saveCredentials() {
        const credentials = {
            email: this.emailInput.value,
            timestamp: Date.now()
        };
        localStorage.setItem('loginCredentials', JSON.stringify(credentials));
    }

    // Load Saved Credentials
    loadSavedCredentials() {
        const saved = localStorage.getItem('loginCredentials');
        if (saved) {
            const credentials = JSON.parse(saved);
            this.emailInput.value = credentials.email;
            this.rememberCheckbox.checked = true;
        }
    }

    // Clear Saved Credentials
    clearSavedCredentials() {
        localStorage.removeItem('loginCredentials');
    }
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    new LoginManager();
});

// Social Login Handlers (placeholder)
document.querySelectorAll('.social-button').forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        const provider = button.classList.contains('google') ? 'Google' : 'GitHub';
        console.log(`Logging in with ${provider}`);
        // Implement OAuth flow here
    });
});

// Forgot Password Handler
document.querySelector('.forgot-password').addEventListener('click', (e) => {
    e.preventDefault();
    alert('Forgot password? Implement password reset flow here.');
    // Implement password reset flow
});

// Sign Up Link Handler
document.querySelector('.signup-link a').addEventListener('click', (e) => {
    e.preventDefault();
    // Navigate to signup page
    window.location.href = '/signup';
});
