// Auth System JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const authModal = document.getElementById('authModal');
    const loginBtn = document.querySelector('.btn-outline');
    const signupBtn = document.querySelector('.btn-primary');
    const closeModal = document.querySelector('.close-modal');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const switchToSignup = document.querySelector('.switch-to-signup');
    const switchToLogin = document.querySelectorAll('.switch-to-login');
    const forgotPasswordLink = document.querySelector('.forgot-password');

    // Check if elements exist before adding event listeners
    if (!authModal || !loginBtn || !signupBtn) {
        console.error('Required elements not found');
        return;
    }

    // Show Login Form
    loginBtn.addEventListener('click', () => {
        showModal('login');
    });

    // Show Signup Form
    signupBtn.addEventListener('click', () => {
        showModal('signup');
    });

    // Close Modal
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            hideModal();
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            hideModal();
        }
    });

    // Switch between forms
    if (switchToSignup) {
        switchToSignup.addEventListener('click', (e) => {
            e.preventDefault();
            showForm('signup');
        });
    }

    if (switchToLogin && switchToLogin.length > 0) {
        switchToLogin.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showForm('login');
            });
        });
    }

    // Forgot Password
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            showForm('forgot-password');
        });
    }

    // Password toggle visibility
    document.querySelectorAll('.toggle-password').forEach(toggle => {
        toggle.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            if (passwordInput) {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                this.classList.toggle('fa-eye');
                this.classList.toggle('fa-eye-slash');
            }
        });
    });

    // Password strength checker
    const passwordInput = document.getElementById('signup-password');
    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');

    if (passwordInput && strengthBar && strengthText) {
        passwordInput.addEventListener('input', checkPasswordStrength);
    }

    // Form Submissions
    const loginFormElement = document.getElementById('login-form');
    const signupFormElement = document.getElementById('signup-form');
    const forgotPasswordFormElement = document.getElementById('forgot-password-form');

    if (loginFormElement) {
        loginFormElement.addEventListener('submit', handleLogin);
    }

    if (signupFormElement) {
        signupFormElement.addEventListener('submit', handleSignup);
    }

    if (forgotPasswordFormElement) {
        forgotPasswordFormElement.addEventListener('submit', handleForgotPassword);
    }

    // CSS Variables
    const getCssVariable = (name) => {
        return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
    };

    // Functions
    function showModal(formType = 'login') {
        if (!authModal) return;
        
        authModal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent scrolling
        showForm(formType);
    }

    function hideModal() {
        if (!authModal) return;
        
        authModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        clearAllErrors();
        resetForms();
    }

    function showForm(formType) {
        if (!loginForm || !signupForm || !forgotPasswordForm) return;
        
        // Hide all forms
        loginForm.classList.remove('active');
        signupForm.classList.remove('active');
        forgotPasswordForm.classList.remove('active');
        
        // Clear any errors
        clearAllErrors();
        
        // Show selected form
        switch(formType) {
            case 'login':
                loginForm.classList.add('active');
                break;
            case 'signup':
                signupForm.classList.add('active');
                break;
            case 'forgot-password':
                forgotPasswordForm.classList.add('active');
                break;
        }
    }

    function clearAllErrors() {
        document.querySelectorAll('.error-message').forEach(error => {
            if (error) error.textContent = '';
        });
    }

    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            // Add shake animation for error
            errorElement.parentElement.classList.add('error-shake');
            setTimeout(() => {
                errorElement.parentElement.classList.remove('error-shake');
            }, 500);
        }
    }

    function resetForms() {
        document.querySelectorAll('form').forEach(form => {
            if (form) form.reset();
        });
        
        // Reset password strength indicator
        if (strengthBar && strengthText) {
            strengthBar.style.width = '0%';
            strengthBar.style.backgroundColor = '';
            strengthText.textContent = 'Password strength: None';
        }
        
        // Reset all password visibility toggles
        document.querySelectorAll('.toggle-password').forEach(toggle => {
            if (toggle) {
                toggle.classList.remove('fa-eye-slash');
                toggle.classList.add('fa-eye');
            }
        });
    }

    function checkPasswordStrength() {
        const password = passwordInput.value;
        let strength = 0;
        
        if (!password) {
            strengthBar.style.width = '0%';
            strengthBar.style.backgroundColor = '';
            strengthText.textContent = 'Password strength: None';
            return;
        }
        
        // Length check
        if (password.length >= 8) strength += 25;
        
        // Lowercase check
        if (/[a-z]/.test(password)) strength += 25;
        
        // Uppercase check
        if (/[A-Z]/.test(password)) strength += 25;
        
        // Number/Special char check
        if (/[0-9]/.test(password)) strength += 12.5;
        if (/[^A-Za-z0-9]/.test(password)) strength += 12.5;
        
        // Cap at 100
        strength = Math.min(strength, 100);
        
        // Update UI
        if (strengthBar && strengthText) {
            strengthBar.style.width = strength + '%';
            
            // Get CSS variables safely
            const dangerColor = getCssVariable('danger') || '#ef4444';
            const warningColor = getCssVariable('warning') || '#f59e0b';
            const successColor = getCssVariable('success') || '#4ade80';
            const primaryColor = getCssVariable('primary') || '#4361ee';
            
            if (strength <= 25) {
                strengthBar.style.backgroundColor = dangerColor;
                strengthText.textContent = 'Password strength: Weak';
            } else if (strength <= 50) {
                strengthBar.style.backgroundColor = warningColor;
                strengthText.textContent = 'Password strength: Fair';
            } else if (strength <= 75) {
                strengthBar.style.backgroundColor = '#3b82f6'; // Blue color
                strengthText.textContent = 'Password strength: Good';
            } else {
                strengthBar.style.backgroundColor = successColor;
                strengthText.textContent = 'Password strength: Strong';
            }
        }
    }

    async function handleLogin(e) {
        e.preventDefault();
        clearAllErrors();
        
        const emailInput = document.getElementById('login-email');
        const passwordInput = document.getElementById('login-password');
        const rememberMe = document.getElementById('remember-me');
        
        if (!emailInput || !passwordInput) return;
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const remember = rememberMe ? rememberMe.checked : false;
        
        let isValid = true;
        
        // Validation
        if (!email) {
            showError('login-email-error', 'Please enter your email or username');
            isValid = false;
        }
        
        if (!password) {
            showError('login-password-error', 'Please enter your password');
            isValid = false;
        }
        
        if (!isValid) return;
        
        // Simulate API call
        try {
            // Show loading state
            const submitBtn = e.target.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // For demo purposes, accept any non-empty credentials
            if (email && password) {
                // Success
                showNotification('Login successful! Welcome back to Rensell.', 'success');
                hideModal();
                
                // Update UI to show user is logged in
                updateAuthUI(email);
                
                // Store session if remember me is checked
                if (remember) {
                    localStorage.setItem('userEmail', email);
                    localStorage.setItem('rememberMe', 'true');
                }
            } else {
                showError('login-password-error', 'Invalid credentials. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('login-password-error', 'Login failed. Please try again.');
        } finally {
            // Reset button
            const submitBtn = e.target.querySelector('.submit-btn');
            if (submitBtn) {
                submitBtn.textContent = 'Login';
                submitBtn.disabled = false;
            }
        }
    }

    async function handleSignup(e) {
        e.preventDefault();
        clearAllErrors();
        
        const firstName = document.getElementById('signup-firstname');
        const lastName = document.getElementById('signup-lastname');
        const email = document.getElementById('signup-email');
        const username = document.getElementById('signup-username');
        const password = document.getElementById('signup-password');
        const confirmPassword = document.getElementById('signup-confirm-password');
        const userType = document.getElementById('user-type');
        const terms = document.getElementById('terms');
        
        // Check if all required elements exist
        if (!firstName || !lastName || !email || !username || !password || !confirmPassword || !userType || !terms) {
            console.error('Signup form elements not found');
            return;
        }
        
        const firstNameVal = firstName.value.trim();
        const lastNameVal = lastName.value.trim();
        const emailVal = email.value.trim();
        const usernameVal = username.value.trim();
        const passwordVal = password.value;
        const confirmPasswordVal = confirmPassword.value;
        const userTypeVal = userType.value;
        const termsVal = terms.checked;
        
        let isValid = true;
        
        // Validation
        if (!firstNameVal) {
            showError('signup-firstname-error', 'Please enter your first name');
            isValid = false;
        }
        
        if (!lastNameVal) {
            showError('signup-lastname-error', 'Please enter your last name');
            isValid = false;
        }
        
        if (!emailVal) {
            showError('signup-email-error', 'Please enter your email');
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            showError('signup-email-error', 'Please enter a valid email address');
            isValid = false;
        }
        
        if (!usernameVal) {
            showError('signup-username-error', 'Please choose a username');
            isValid = false;
        } else if (usernameVal.length < 3) {
            showError('signup-username-error', 'Username must be at least 3 characters');
            isValid = false;
        }
        
        if (!passwordVal) {
            showError('signup-password-error', 'Please create a password');
            isValid = false;
        } else if (passwordVal.length < 8) {
            showError('signup-password-error', 'Password must be at least 8 characters');
            isValid = false;
        }
        
        if (passwordVal !== confirmPasswordVal) {
            showError('signup-confirm-password-error', 'Passwords do not match');
            isValid = false;
        }
        
        if (!userTypeVal) {
            // Create error element if it doesn't exist
            let errorElement = document.getElementById('user-type-error');
            if (!errorElement) {
                errorElement = document.createElement('div');
                errorElement.id = 'user-type-error';
                errorElement.className = 'error-message';
                userType.parentNode.appendChild(errorElement);
            }
            errorElement.textContent = 'Please select your user type';
            isValid = false;
        }
        
        if (!termsVal) {
            showError('terms-error', 'You must agree to the terms and conditions');
            isValid = false;
        }
        
        if (!isValid) return;
        
        // Simulate API call
        try {
            const submitBtn = e.target.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Creating Account...';
            submitBtn.disabled = true;
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Success
            showNotification(`Welcome to Rensell, ${firstNameVal}! Your account has been created successfully.`, 'success');
            hideModal();
            
            // Update UI
            updateAuthUI(emailVal);
            
            // Store user data (in real app, this would be handled by backend)
            const userData = {
                firstName: firstNameVal,
                lastName: lastNameVal,
                email: emailVal,
                username: usernameVal,
                userType: userTypeVal,
                joined: new Date().toISOString()
            };
            localStorage.setItem('userData', JSON.stringify(userData));
            
        } catch (error) {
            console.error('Signup error:', error);
            showError('signup-email-error', 'Signup failed. Please try again.');
        } finally {
            const submitBtn = e.target.querySelector('.submit-btn');
            if (submitBtn) {
                submitBtn.textContent = 'Create Account';
                submitBtn.disabled = false;
            }
        }
    }

    async function handleForgotPassword(e) {
        e.preventDefault();
        clearAllErrors();
        
        const email = document.getElementById('reset-email');
        if (!email) return;
        
        const emailVal = email.value.trim();
        
        if (!emailVal) {
            showError('reset-email-error', 'Please enter your email address');
            return;
        }
        
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            showError('reset-email-error', 'Please enter a valid email address');
            return;
        }
        
        try {
            const submitBtn = e.target.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Success
            showNotification(`Password reset link has been sent to ${emailVal}. Please check your inbox.`, 'info');
            showForm('login');
            
        } catch (error) {
            console.error('Forgot password error:', error);
            showError('reset-email-error', 'Failed to send reset link. Please try again.');
        } finally {
            const submitBtn = e.target.querySelector('.submit-btn');
            if (submitBtn) {
                submitBtn.textContent = 'Send Reset Link';
                submitBtn.disabled = false;
            }
        }
    }

    function updateAuthUI(email) {
        // Update header buttons
        const authButtons = document.querySelector('.auth-buttons');
        if (!authButtons) return;
        
        const userName = email.split('@')[0];
        
        authButtons.innerHTML = `
            <div class="user-profile">
                <i class="fas fa-user-circle"></i>
                <span>${userName}</span>
                <div class="user-dropdown">
                    <a href="#"><i class="fas fa-user"></i> My Profile</a>
                    <a href="#"><i class="fas fa-shopping-cart"></i> My Items</a>
                    <a href="#"><i class="fas fa-cog"></i> Settings</a>
                    <a href="#" id="logout-btn"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </div>
            </div>
        `;
        
        // Add logout functionality
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('userData');
                localStorage.removeItem('userEmail');
                localStorage.removeItem('rememberMe');
                location.reload();
            });
        }
        
        // Add CSS for user profile
        const style = document.createElement('style');
        style.textContent = `
            .user-profile {
                position: relative;
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 8px 15px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 50px;
                cursor: pointer;
                transition: all 0.3s;
            }
            
            .user-profile:hover {
                background: rgba(255, 255, 255, 0.2);
            }
            
            .user-profile i {
                font-size: 1.5rem;
            }
            
            .user-profile span {
                font-weight: 600;
            }
            
            .user-dropdown {
                display: none;
                position: absolute;
                top: 100%;
                right: 0;
                background: white;
                min-width: 200px;
                border-radius: 8px;
                box-shadow: var(--card-shadow);
                padding: 10px 0;
                z-index: 1000;
            }
            
            .user-profile:hover .user-dropdown {
                display: block;
            }
            
            .user-dropdown a {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 10px 20px;
                color: var(--dark);
                text-decoration: none;
                transition: background 0.3s;
            }
            
            .user-dropdown a:hover {
                background: var(--light-gray);
            }
            
            .user-dropdown i {
                font-size: 1rem;
                width: 20px;
                text-align: center;
            }
            
            #logout-btn {
                color: var(--danger);
                border-top: 1px solid var(--light-gray);
                margin-top: 5px;
            }
        `;
        document.head.appendChild(style);
    }

    // Notification system
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // Add styles
        const notificationStyle = document.createElement('style');
        notificationStyle.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-left: 4px solid var(--primary);
                border-radius: 8px;
                box-shadow: var(--card-shadow);
                padding: 15px 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 15px;
                z-index: 9999;
                animation: slideInRight 0.3s ease;
                max-width: 400px;
            }
            
            .notification-success {
                border-left-color: var(--success);
            }
            
            .notification-error {
                border-left-color: var(--danger);
            }
            
            .notification-info {
                border-left-color: var(--primary);
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .notification-content i {
                font-size: 1.2rem;
            }
            
            .notification-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: var(--gray);
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .notification-close:hover {
                color: var(--dark);
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(notificationStyle);
        
        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
            notificationStyle.remove();
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
                notificationStyle.remove();
            }
        }, 5000);
    }

    // Check if user is already logged in
    function checkExistingLogin() {
        const userData = localStorage.getItem('userData');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                updateAuthUI(user.email);
            } catch (error) {
                console.error('Error parsing user data:', error);
                localStorage.removeItem('userData');
            }
        }
    }

    // Add CSS for error shake animation
    const errorStyle = document.createElement('style');
    errorStyle.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        
        .error-shake {
            animation: shake 0.5s ease-in-out;
        }
    `;
    document.head.appendChild(errorStyle);

    // Initialize
    checkExistingLogin();
});